# 0.2.0

Code-first agent release for Structured Data Auditor. Adds a coordinator, bounded worker roles, a replayable JSON receipt, an MCP tool and optional model ordering. The verified agent path runs without workflow orchestration setup.

- Generate `Article`, `BlogPosting`, `NewsArticle`, and `Car` JSON-LD with HTML-safe serialization and checks for known dates, author, and vehicle facts.
- Delegate generation and existing-markup comparison independently. Process one to five records and retain valid sibling results when an individual record fails.
- Flag changed and unexpected fields separately. The original single-page formatter remains available at `node tools/demo.mjs input.json`.
