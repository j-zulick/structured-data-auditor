import { auditStructuredData, renderJsonLd, structuredData } from "./structured.mjs";

export function checkPage({ page, primary }) {
  if (!page || typeof page !== "object" || Array.isArray(page)) throw new TypeError("Supply a page object");
  if (primary !== undefined && (!primary || typeof primary !== "object" || Array.isArray(primary))) {
    throw new TypeError("Supply a JSON-LD object to audit");
  }
  const entity = structuredData(page);
  return { entity, markup: renderJsonLd(entity), ...(primary !== undefined ? { audit: auditStructuredData({ page, primary }) } : {}) };
}
