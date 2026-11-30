import { readFile } from "node:fs/promises";
import { checkPage } from "./check.mjs";
import { isObject } from "./agent-harness/json.mjs";

const fixture = async name => JSON.parse(await readFile(new URL("../fixtures/" + name + ".json", import.meta.url)));

function prepare(input) {
  const pages = input.pages ?? [input];
  if (!Array.isArray(pages) || pages.length < 1 || pages.length > 5 || !pages.every(isObject)) {
    throw new TypeError("Supply one to five page records");
  }
  return pages;
}

export const workflow = {
  name: "structured-data-auditor",
  toolName: "audit_structured_data",
  description: "Generate and audit JSON-LD for one to five supplied page records.",
  inputDescription: "A page with optional primary JSON-LD, or pages containing one to five such records.",
  async demo() {
    const article = await fixture("article");
    const car = await fixture("car");
    return { pages: [
      { page: article, primary: { ...checkPage({ page: article }).entity, headline: "Unsupported headline" } },
      { page: { ...article, type: "BlogPosting" } },
      { page: { ...article, type: "NewsArticle" } },
      { page: car },
    ] };
  },
  prepare,
  allowPartial: true,
  roles: {
    generate_markup: page => checkPage({ page }),
    compare_markup: ({ page, primary }) => checkPage({ page, primary }).audit,
  },
  stages: [pages => pages.flatMap(({ page, primary }, index) => [
    { id: "generate-" + index, role: "generate_markup", input: page },
    ...(primary === undefined ? [] : [{ id: "compare-" + index, role: "compare_markup", input: { page, primary } }]),
  ])],
  finish(pages, outcomes) {
    const records = pages.map(({ primary }, index) => {
      const generated = outcomes.get("generate-" + index);
      const compared = outcomes.get("compare-" + index);
      if (generated.state !== "completed" || (primary !== undefined && compared.state !== "completed")) {
        return { index, status: "held", reason: generated.reason ?? compared.reason };
      }
      return { index, status: compared?.output.status ?? "completed", ...generated.output,
        ...(compared ? { audit: compared.output } : {}) };
    });
    const held = records.filter(row => row.status === "held").length;
    return { status: held === records.length ? "held" : held ? "partial"
      : records.some(row => row.status === "review_required") ? "review_required" : "completed", records };
  },
};
