import { readFileSync, writeFileSync } from "node:fs";
import { loadEnvFile } from "node:process";
try { loadEnvFile(".env"); } catch (e) { if (e.code !== "ENOENT") throw e; }
const url = process.env.VITE_SUPABASE_URL;
const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
if (!url || !key || !(key.startsWith("sb_publishable_") || key.startsWith("ey"))) throw new Error("Public catalogue configuration missing");
if (key.startsWith("ey") && JSON.parse(Buffer.from(key.split(".")[1], "base64url").toString()).role !== "anon") throw new Error("Only the public anonymous key may be used");
const api = new URL("/rest/v1/products", url);
api.searchParams.set("select", "id,category_slug,subcategory,name,image_url,sort_order");
api.searchParams.set("order", "sort_order.asc,id.asc");
const headers = { apikey: key, ...(key.startsWith("sb_publishable_") ? {} : { Authorization: "Bearer " + key }) };
const rows = [];
for (let start = 0; ; start += 500) {
  api.searchParams.set("offset", String(start));
  api.searchParams.set("limit","500");
  const r = await fetch(api, { headers, signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw new Error(`Public catalogue returned HTTP ${r.status}`);
  const page = await r.json();
  if (!Array.isArray(page)) throw new Error("Invalid public catalogue response");
  rows.push(...page);
  if (page.length < 500) break;
}
if (!rows.length || rows.length > 5000) throw new Error("Unexpected public catalogue size");
const image = (value) => {
  if (typeof value !== "string") return null;
  if (value.startsWith("/") && !value.startsWith("//") && !value.includes("?") && !value.includes("#")) return value;
  try { const u = new URL(value); if (u.protocol === "https:" && !u.username && !u.password && !u.search && !u.hash) return u.href; } catch {}
  return null;
};
const verifiedOriginals = JSON.parse(readFileSync("src/data/catalogue-photo-fallbacks.json", "utf8"));
const clean = rows.map(r => {
  if (!/^[a-z0-9-]+$/i.test(r.id) || typeof r.name !== "string" || !r.name.trim() || !/^[a-z-]+$/.test(r.category_slug) || typeof r.subcategory !== "string") throw new Error("Invalid public product row");
  const uploaded = image(r.image_url);
  const fallback = verifiedOriginals[r.id]?.name === r.name ? verifiedOriginals[r.id] : null;
  return { id:r.id, name:r.name, category_slug:r.category_slug, subcategory:r.subcategory, image_url:uploaded ?? fallback?.path ?? null, sort_order:r.sort_order, ...(uploaded == null && fallback?.representative ? { representative_photo: true } : {}) };
});
if (new Set(clean.map(r=>r.id)).size !== clean.length) throw new Error("Duplicate public product identifiers");
writeFileSync("src/data/public-catalogue.generated.json", JSON.stringify(clean, null, 2)+"\n");
console.log(`Prepared ${clean.length} public product names and images (no prices or stock snapshots)`);
