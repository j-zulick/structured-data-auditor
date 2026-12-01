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

## Features

- Generate `Article`, `BlogPosting`, `NewsArticle`, and `Car` JSON-LD with HTML-safe serialization and checks for known dates, author, and vehicle facts.
- Delegate generation and existing-markup comparison independently. Process one to five records and retain valid sibling results when an individual record fails.
- Flag changed and unexpected fields separately. The original single-page formatter remains available at `node tools/demo.mjs input.json`.

## Agent runtime and MCP

A Node.js coordinator dispatches named worker roles with at most four active workers and a fixed role and time budget. Receipts include the input digest, planning order, per-worker outcome and output digest, and final result digest. Worker threads separate execution contexts for trusted built-in tools.

To run the MCP server, use `npm run mcp --silent` or configure an MCP client to launch `node /absolute/path/to/tools/agent.mjs --mcp`. The server exposes `audit_structured_data`. Pass a JSON object in the tool's `input` argument, or omit the argument for the demo. It supports modern `2026-07-28` discovery and legacy initialization.

The default coordinator uses code to determine role eligibility and execution order. To experiment with model ordering, provide `OPENAI_API_KEY` through your environment and set `--model MODEL_ID`. The Responses API receives eligible role IDs and role types. The coordinator requires the model to return the exact eligible set and uses the local workers to determine results. MCP always uses the keyless path.

## Verify

Run `npm run build`, `git diff --exit-code`, and `npm test`. The tests exercise the domain result, subprocess MCP protocol, cancellation and worker budgets, and a simulated model response. The release workflow packages the source archive, a local demo receipt, and SHA-256 checksums.

Based on the domain code from Innotui’s Evidence Workflow Suite at `8bc4bee4436d29e7599308a4e358bfb316188450`.

## Publication and release

- Check the default branch, relevant PRs, tags, releases, assets, and workflow
  triggers before publishing. Continue matching work. If the requested result
  already exists, verify it and report the existing URL.
- Keep documentation-only changes on the default branch through the normal
  review process. Create a release when requested or when this repository's
  distribution process requires one. Preserve published tags. If a write times
  out, inspect the remote state before retrying.
- Run this repository's required checks on the candidate being delivered.
  Verify the actual user path. Open the rendered docs or demo, or download
  and run the published asset when the task includes a release.
- Lead public examples with the user, their decision, and a working result.
  Label fixtures, recorded observations, and measured outcomes. Link evidence
  for claims, preserve upstream credit, and review public files and assets
  for confidential material and credentials.
