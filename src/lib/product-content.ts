import curated from "../data/product-content.json";
import type { PublicProduct } from "./product-seo";

// Public copy only. Source files, historical seller identifiers and unverified
// manufacturer model candidates must never be included in this JSON.
type ProductContent = { name: string; description: string; specs: {label:string; value:string}[] };
const content: Record<string, ProductContent> = curated;

export function getProductContent(product: Pick<PublicProduct,"id"|"name">) {
  const found = content[product.id];
  return found?.name === product.name ? found : undefined;
}

export function productMetaDescription(product: Pick<PublicProduct,"id"|"name">, fallback: string) {
  const copy = getProductContent(product)?.description;
  if (!copy) return fallback;
  const tail = " Request a quote in Kenya.";
  const budget = 158 - tail.length;
  if (copy.length<=budget) return copy + tail;
  const firstSentence = copy.match(/^.*?[.!?](?:\s|$)/)?.[0].trim();
  if(firstSentence && firstSentence.length>=45 && firstSentence.length<=budget) return firstSentence + tail;
  const clipped = copy.slice(0,budget-1);
  return clipped.slice(0,clipped.lastIndexOf(" "))+"…"+tail;
}
