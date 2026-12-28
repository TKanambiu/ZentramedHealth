import { procurementPackages } from "../data/procurement-packages";
import { supplyTopics } from "../data/supply-topics";
import snapshot from "../data/public-catalogue.generated.json";
export const SITE_ORIGIN = "https://www.zentramedhealth.co.ke";
export const canonical = (path: string) => ({ rel: "canonical", href: SITE_ORIGIN + path });
export const absoluteImage = (url: string) => new URL(url, SITE_ORIGIN).href;
export type PublicProduct = {
  id: string; name: string; category_slug: string; subcategory: string; image_url: string | null; sort_order: number; representative_photo?: boolean;
};
export const PUBLIC_PRODUCTS: PublicProduct[] = snapshot;
export function productSlug(name: string, id: string) {
  const label = name.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 90).replace(/-+$/, "");
  return (label || "item") + "-" + id;
}
export const productPath = (product: Pick<PublicProduct, "name" | "id">) => "/product/" + productSlug(product.name, product.id);
export const jsonLd = (data: object) => ({ type: "application/ld+json", children: JSON.stringify(data).replace(/</g, "\\u003c") });
export const categoryPaths = ["/products/ppe-protective-wear", "/products/wound-care-dressings", "/products/laboratory-diagnostics", "/products/monitoring-homecare", "/products/respiratory-oxygen", "/products/neonatal-maternity", "/products/hospital-furniture", "/products/theater-emergency", "/products/imaging-radiology"];
export const publicPaths = ["/", "/about", "/contact", "/services", "/products", "/featured-products", "/request-quote", "/buying-guides", "/returns-and-refunds", ...procurementPackages.map(p=>"/procurement/"+p.slug), ...categoryPaths, ...supplyTopics.map(t => "/supplies/" + t.slug), ...PUBLIC_PRODUCTS.map(productPath)];
