# Structured Data Auditor

Generate JSON-LD from supplied page facts and identify the fields that disagree with existing markup.

## Run the agent

Use Node.js 22 or newer. The default run uses the bundled evidence and runs locally.

```sh
npm run agent --silent
npm run agent --silent -- input.json
npm run agent --silent -- -
```

Supply `{ "page": { ... }, "primary": { ... } }` or `{ "pages": [ ... ] }`. `primary` is optional for every page. The default run includes all four supported types and a deliberate headline mismatch.

### Compare a headline mismatch with an invalid record

Run this offline example with the bundled article facts. It submits two records in one batch.

```sh
node --input-type=module <<'JS' | npm run agent --silent -- -
import { readFileSync } from 'node:fs';
import { checkPage } from './src/check.mjs';

const page = JSON.parse(readFileSync('fixtures/article.json', 'utf8'));
const { entity } = checkPage({ page });

console.log(JSON.stringify({ pages: [
  { page, primary: { ...entity, headline: 'A different headline' } },
  { page, primary: [] },
] }));
JS
```

- The first record returns `review_required` with `headline` in `audit.differences`. Compare that field with the supplied page title.
- The second record returns `held` with reason `invalid_input`. This input expects a JSON-LD object for `primary`. Supply that object before comparing its fields.

The batch returns `partial`, and the first record retains its generated markup and audit.

## Features

- Generate `Article`, `BlogPosting`, `NewsArticle`, and `Car` JSON-LD with HTML-safe serialization and checks for known dates, author, and vehicle facts.
- Delegate generation and existing-markup comparison independently. Process one to five records and retain valid sibling results when an individual record fails.
- Flag changed and unexpected fields separately. The original single-page formatter remains available at `node tools/demo.mjs input.json`.

## Agent runtime and MCP

A Node.js coordinator dispatches named worker roles with at most four active workers and a fixed role and time budget. Receipts include the input digest, planning order, per-worker outcome and output digest, and final result digest. Worker threads separate execution contexts for trusted built-in tools.

To run the MCP server, use `npm run mcp --silent` or configure an MCP client to launch `node /absolute/path/to/tools/agent.mjs --mcp`. The server exposes `audit_structured_data`. Pass a JSON object in the tool's `input` argument, or omit the argument for the demo. It supports modern `2026-07-28` discovery and legacy initialization.

The default coordinator uses code to determine role eligibility and execution order. To experiment with model ordering, provide `OPENAI_API_KEY` through your environment and set `--model MODEL_ID`. The Responses API receives eligible role IDs and role types. The coordinator requires the model to return the exact eligible set and uses the local workers to determine results. MCP always uses the keyless path.

## Verify

Run `npm run build`, `git diff --exit-code`, and `npm test`. The tests exercise the domain result, subprocess MCP protocol, cancellation and worker budgets, and a simulated model response.

Based on the domain code from Innotui’s Evidence Workflow Suite at `8bc4bee4436d29e7599308a4e358bfb316188450`.

## Publication and release

The [published releases](https://github.com/j-zulick/structured-data-auditor/releases) include the source archive, a local demo receipt, and SHA-256 checksums. The [verification workflow](.github/workflows/verify.yml) runs on pull requests and publishes only when a maintainer dispatches it with a verified `main` commit.
