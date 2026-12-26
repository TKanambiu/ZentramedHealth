export const MAX_LINES = 100;
export const MAX_QUANTITY = 10_000_000;
export type QuoteLine = { key: string; productId?: string; name: string; quantity: number; notes: string };
export type ImportedLine = Pick<QuoteLine, "name" | "quantity" | "notes">;
export const cleanText = (value: string, limit = 200) => value.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, limit);
export const normalText = (value: string) => cleanText(value, 500).normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();

export function safeQuantity(value: number | string): number | undefined {
  const n = Number(value);
  return Number.isSafeInteger(n) && n >= 1 && n <= MAX_QUANTITY ? n : undefined;
}

/** CSV is read locally only. Quoted fields, escaped quotes and newlines are supported. */
export function parseQuoteCsv(raw: string): ImportedLine[] {
  const source = raw.replace(/^\uFEFF/, "");
  if (!source.trim()) throw new Error("The CSV file is empty.");
  if (source.length > 200_000) throw new Error("Please use a CSV file smaller than 200 KB.");
  const table: string[][] = [];
  let row: string[] = [], cell = "", quoted = false, closedQuote = false;
  for (let i = 0; i < source.length; i++) {
    const c = source[i];
    if (quoted) {
      if (c === '"') {
        if (source[i+1] === '"') { cell += '"'; i++; }
        else { quoted = false; closedQuote = true; }
      } else cell += c;
      continue;
    }
    if (c === '"' && !cell && !closedQuote) { quoted = true; continue; }
    if (c === ',') { row.push(cell); cell = ""; closedQuote = false; continue; }
    if (c === '\n' || c === '\r') {
      if (c === '\r' && source[i+1] === '\n') i++;
      row.push(cell); if (row.some(v => v.trim())) table.push(row);
      row = []; cell = ""; closedQuote = false; continue;
    }
    if (closedQuote && c.trim()) throw new Error("A quoted CSV field is not formatted correctly.");
    if (c === '"') throw new Error("A CSV field contains an unexpected quote.");
    if (!closedQuote) cell += c;
  }
  if (quoted) throw new Error("A quoted CSV field is not closed.");
  row.push(cell); if (row.some(v => v.trim())) table.push(row);
  if (table.length < 2) throw new Error("Include the header and at least one product row.");
  const headings = table.shift()!.map(normalText);
  const nameIndex = headings.findIndex(h => ["product","item","description","product name","item description"].includes(h));
  const qtyIndex = headings.findIndex(h => ["quantity","qty","units"].includes(h));
  const noteIndex = headings.findIndex(h => ["notes","specifications","variant","pack size","details"].includes(h));
  if (nameIndex < 0 || qtyIndex < 0) throw new Error("CSV needs Product and Quantity columns; Notes is optional.");
  if (table.length > MAX_LINES) throw new Error("Please import no more than 100 items at once.");
  return table.map((r, i) => {
    const name = cleanText(r[nameIndex] ?? "");
    const quantity = safeQuantity(r[qtyIndex] ?? "");
    if (!name || !quantity) throw new Error("Check the product name and whole-number quantity on CSV row " + (i + 2) + ".");
    return { name, quantity, notes: cleanText(noteIndex < 0 ? "" : r[noteIndex] ?? "", 300) };
  });
}

export function quotationText(rows: QuoteLine[], organization: string, details: string) {
  return [
    "Hello Zentramed Health, please prepare a consolidated quotation.",
    "Reference: Website RFQ",
    ...(organization.trim() ? ["Organization: " + cleanText(organization, 120)] : []),
    "",
    ...rows.map((r,i)=>`${i+1}. ${r.name} — Qty: ${r.quantity}${r.notes ? " ("+r.notes+")" : ""}`),
    ...(details.trim() ? ["", "Requirements: " + cleanText(details, 500)] : []),
    "", "Please confirm the exact model, unit or pack size, current availability, price, delivery terms and applicable documentation.",
  ].join("\n");
}

export function restoreDraft(raw: string | null): QuoteLine[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    return parsed.slice(0,MAX_LINES).flatMap(r => {
      if (!r || typeof r !== "object" || typeof r.key !== "string" || typeof r.name !== "string" || typeof r.notes !== "string" || seen.has(r.key)) return [];
      const quantity = safeQuantity(r.quantity), name = cleanText(r.name);
      if (!name || !quantity) return [];
      seen.add(r.key);
      return [{key:cleanText(r.key,100), ...(typeof r.productId === "string" && /^[a-z0-9-]+$/i.test(r.productId) ? {productId:r.productId} : {}), name,quantity,notes:cleanText(r.notes,300)}];
    });
  } catch { return []; }
}

/** Match familiar Kenyan sales terms without merging distinct brands or variants. */
function searchText(value: string) {
  return normalText(value)
    .replace(/\b(?:blood pressure|bp) (?:monitor|machine|apparatus)\b/g,"bp")
    .replace(/\b(?:hair cover|head cap|hair net)\b/g,"hairnet")
    .replace(/\bmosquito nets\b/g,"mosquito net")
    .replace(/\bcoveralls\b/g,"coverall");
}
export function productMatches(name: string, category: string, query: string) {
  const terms = searchText(query).split(" ").filter(Boolean);
  const haystack = searchText(name + " " + category);
  return terms.every(term => haystack.includes(term));
}
