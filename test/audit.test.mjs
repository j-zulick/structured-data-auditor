import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { checkPage } from "../src/check.mjs";

const read = path => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), "utf8"));
const article = read("fixtures/article.json");
test("generates the four documented types and flags a disputed headline", () => {
  for (const type of ["Article", "BlogPosting", "NewsArticle"]) {
    const page = { ...article, type };
    const { entity, markup } = checkPage({ page });
    assert.equal(entity["@type"], type);
    assert.match(markup, /application\/ld\+json/);
    const primary = { ...entity, headline: "Unsupported", invented: "value" };
    assert.deepEqual(checkPage({ page, primary }).audit, {
      status: "review_required", differences: ["headline"], unexpected: ["invented"],
    });
  }
  const car = checkPage({ page: read("fixtures/car.json") }).entity;
  assert.equal(car["@type"], "Car");
  assert.equal("vehicleModelDate" in car, false);
});

test("JSON object property order does not trigger an audit finding", () => {
  const { entity } = checkPage({ page: article });
  const author = Object.fromEntries(Object.entries(entity.author).reverse());
  assert.equal(checkPage({ page: article, primary: { ...entity, author } }).audit.status, "matches_input");
});

test("escapes markup and rejects inconsistent dates or invalid audit input", () => {
  const page = { ...article, title: "</script> test" };
  assert.equal(checkPage({ page }).markup.includes("</script> test"), false);
  assert.throws(() => checkPage({ page: { ...article, modified_at: "2001-01-01T00:00:00Z" } }), /predates/);
  assert.throws(() => checkPage({ page, primary: [] }), /JSON-LD object/);
});
