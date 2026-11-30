import { readFileSync } from "node:fs";
import { checkPage } from "../src/check.mjs";

const path = process.argv[2];
const read = name => JSON.parse(readFileSync(new URL(`../fixtures/${name}.json`, import.meta.url)));
try {
  if (path) {
    const value = JSON.parse(readFileSync(path === "-" ? 0 : path, "utf8"));
    console.log(JSON.stringify(checkPage(value), null, 2));
  } else {
    const article = read("article");
    const pages = ["Article", "BlogPosting", "NewsArticle"].map(type => ({ ...article, type }));
    pages.push(read("car"));
    const examples = pages.map(page => checkPage({ page }));
    const disputed = checkPage({ page: article, primary: { ...examples[0].entity, headline: "Unsupported headline" } });
    console.log(JSON.stringify({ examples, disputed }, null, 2));
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
