import assert from "node:assert/strict";
import test from "node:test";
import { workflow } from "../src/agent-workflow.mjs";
import { runWorkflow } from "../src/agent-harness/run.mjs";

import { checkPage } from "../src/check.mjs";

test("parallel generation and audit preserve all types and isolate invalid rows", async () => {
  const { pages } = await workflow.demo();
  const report = await runWorkflow(workflow, { pages: [...pages, { page: {} }] });
  assert.equal(report.status, "partial");
  assert.deepEqual(report.result.records.slice(0, 4).map(record => record.entity["@type"]),
    ["Article", "BlogPosting", "NewsArticle", "Car"]);
  assert.deepEqual(report.result.records[0].audit, checkPage(pages[0]).audit);
  assert.equal(report.result.records[0].status, "review_required");
  assert.equal(report.result.records[4].status, "held");
});
