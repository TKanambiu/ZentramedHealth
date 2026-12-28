import { procurementPackages } from "../data/procurement-packages";
import { supplyTopics } from "../data/supply-topics";
import type { PublicProduct } from "./product-seo";

// Exact public catalogue IDs, not a list of best sellers or verified stock.
export const HOME_PRIORITY_PRODUCT_IDS = [
  "2383773d-b1ac-450b-aec1-048e4d7bc456", // Olyset
  "44b677a7-0b18-47ce-a11a-0f20ea5e92ec", // PermaNet 2.0
  "7ef4b229-be89-4969-97db-1a4cc400f7a7", // Safety goggles
  "03815dd8-1868-4a16-a31e-2a195e645614", // Tyvek 800J
  "4b3db88b-534e-45e6-970b-7636adc79803", // Generic BP machine
  "0b7fc807-0814-48ad-83c8-41d34d1e18df", // HemoCue analyser
  "6069761f-1a69-4ef3-a83c-d2e25134e8ce", // Mindray DP-20
  "4ab15f96-37f9-4ab6-ab8d-0f0a512d32c4", // Ward bed
  "efac06ee-f097-4350-909d-95a5c00e36f1", // Wesley dialysis
];

export function priorityProducts(rows: PublicProduct[]): PublicProduct[] {
  return HOME_PRIORITY_PRODUCT_IDS.flatMap(id => rows.filter(p => p.id === id));
}

// These links are taxonomy navigation, not a recommendation of interchangeable products.
const tokens = (name: string) => new Set(name.toLowerCase().match(/[a-z0-9]+/g) ?? []);
export function relatedRangeProducts(product: PublicProduct, rows: PublicProduct[]) {
  const own = tokens(product.name);
  const similarity = (other: PublicProduct) => [...tokens(other.name)].filter(x => own.has(x)).length;
  return rows.filter(x => x.id !== product.id && x.category_slug === product.category_slug && x.subcategory === product.subcategory)
    .sort((a,b) => similarity(b)-similarity(a) || a.sort_order-b.sort_order || a.name.localeCompare(b.name)).slice(0,4);
}

export function relatedSupplyTopics(rows: PublicProduct[]) {
  return supplyTopics.filter(topic => rows.some(topic.match));
}

export function relatedProcurementPackages(rows: PublicProduct[]) {
  const names = new Set(rows.map(p=>p.name));
  return procurementPackages.filter(pack => pack.items.some(item=>names.has(item)));
}
