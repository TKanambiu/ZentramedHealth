import { ProcurementNavigation } from "@/components/catalogue-navigation";
import { getProductContent, productMetaDescription } from "@/lib/product-content";
import { relatedRangeProducts } from "@/lib/catalogue-navigation";
import { productGuides } from "@/data/product-guides";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SiteHeader, SiteFooter } from "@/components/site-chrome";
import { WhatsAppFloat } from "@/components/whatsapp-float";
import { OptimizedImage } from "@/components/optimized-image";
import { COMPANY, formatKES, getCategory } from "@/data/catalogue";
import { fetchDbProducts, useLiveProducts } from "@/lib/live-catalogue";
import { absoluteImage, canonical, jsonLd, productPath, productSlug, PUBLIC_PRODUCTS, SITE_ORIGIN, type PublicProduct } from "@/lib/product-seo";
import { whatsappLink } from "@/lib/whatsapp";
import { MessageCircle } from "lucide-react";

export const Route = createFileRoute("/product/$productSlug")({
  loader: async ({ params }): Promise<{ product: PublicProduct }> => {
    const existing = PUBLIC_PRODUCTS.find(p => productSlug(p.name, p.id) === params.productSlug || params.productSlug.endsWith("-" + p.id));
    if (existing) return { product: existing };
    // An item newly published by staff receives a live page even before the next build.
    if (typeof window !== "undefined") {
      const row = (await fetchDbProducts()).find(p => productSlug(p.name, p.id) === params.productSlug);
      if (row) {
        const { id, name, category_slug, subcategory, image_url, sort_order, representative_photo } = row;
        return { product: { id, name, category_slug, subcategory, image_url, sort_order, representative_photo } };
      }
    }
    throw notFound();
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Product not found | Zentramed Health" }, { name: "robots", content: "noindex" }] };
    const p = loaderData.product;
    const url = SITE_ORIGIN + productPath(p);
    const category = getCategory(p.category_slug)?.name ?? p.subcategory;
    const fallback = p.name + " | " + p.subcategory + ", " + category + ". Contact Zentramed Health in Nairobi, Kenya for price, specifications and availability.";
    const description = productMetaDescription(p, fallback);
    const detailedDescription = getProductContent(p)?.description ?? fallback;
    return {
      links: [canonical(productPath(p))],
      meta: [
        { title: p.name + " in Kenya | Zentramed Health" },
        { name: "description", content: description },
        { property: "og:title", content: p.name + " | Zentramed Health" },
        { property: "og:description", content: description },
        { property: "og:url", content: url },
        ...(p.image_url && !p.representative_photo ? [{ property: "og:image", content: absoluteImage(p.image_url) }] : []),
      ],
      scripts: [jsonLd({ "@context": "https://schema.org", "@type": "Product", name: p.name, url, category, description: detailedDescription, ...(p.image_url && !p.representative_photo ? { image: absoluteImage(p.image_url) } : {}) })],
    };
  },
  notFoundComponent: () => <div><SiteHeader/><main className="mx-auto max-w-4xl px-4 py-16"><h1 className="text-3xl font-bold">Product not found</h1><Link to="/products">Browse the catalogue</Link></main><SiteFooter/></div>,
  component: ProductPage,
});

function ProductPage() {
  const { product } = Route.useLoaderData();
  const { data, isError } = useLiveProducts();
  const live = data?.find(row => row.id === product.id);
  const removed = data !== undefined && !live;
  const p = live ?? product;
  const category = getCategory(p.category_slug);
  const price = live?.price ?? 0;
  const guide = productGuides[p.name];
  const content = getProductContent(p);
  const related = relatedRangeProducts(p, data ?? PUBLIC_PRODUCTS);
  return (
    <div>
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-4 py-10 md:py-14">
        <nav aria-label="Breadcrumbs" className="flex flex-wrap gap-2 text-sm text-muted-foreground mb-8">
          <Link to="/">Home</Link><span>/</span><Link to="/products">Products</Link>
          {category && <><span>/</span><Link to="/products/$slug" params={{slug: category.slug}}>{category.name}</Link></>}
        </nav>
        {removed ? <section><h1 className="text-3xl font-bold">Product no longer listed</h1><p className="mt-4">Browse the current catalogue for alternatives.</p><Link to="/products" className="mt-4 inline-block text-brand font-semibold">View products</Link></section> :
        <div className="grid gap-8 md:grid-cols-2 lg:gap-14">
          <div className="aspect-[4/3] grid place-items-center rounded-xl border border-border bg-white p-6 overflow-hidden">
            {p.image_url ? <OptimizedImage src={p.image_url} alt={p.representative_photo ? "Representative example of " + p.name : p.name} sizes="(min-width: 768px) 50vw, 100vw" width={800} height={600} loading="eager" className="h-full w-full object-contain"/> :
             <p className="text-sm text-muted-foreground">Product photo not available</p>}
          </div>
          <section>
            {p.representative_photo && <p className="mb-3 text-sm text-muted-foreground">Representative image (not the exact stock model).</p>}
            <p className="text-sm font-semibold uppercase tracking-wide text-brand">{p.subcategory}</p>
            <h1 className="mt-2 font-display text-3xl font-bold text-foreground md:text-4xl">{p.name}</h1>
            {content ? <div id="product-description" className="mt-4"><p className="leading-relaxed text-muted-foreground">{content.description}</p>{content.specs.length>0 && <section aria-labelledby="product-specifications" className="mt-5 rounded-lg border border-border p-4"><h2 id="product-specifications" className="font-display text-lg font-semibold text-brand">Catalogue details</h2><ul className="mt-2 list-disc space-y-2 pl-5 text-sm">{content.specs.map((detail,index)=><li key={detail.value+index}>{detail.label!=="Product detail" && <strong>{detail.label}: </strong>}{detail.value}</li>)}</ul><p className="mt-3 text-xs text-muted-foreground">Historical listings and model references are guidance only; confirm the exact supplied model, pack and availability with our Nairobi sales team.</p></section>}</div> : <p className="mt-4 text-muted-foreground">Listed in {category?.name ?? p.subcategory} at Zentramed Health, Nairobi, Kenya. Contact our sales team for current availability and the exact model, pack size or specifications.</p>}
            <div className="mt-6 rounded-xl border border-border p-5">
              <p className="text-xs uppercase font-semibold text-muted-foreground">{price > 0 ? "Retail price" : "Pricing"}</p>
              <p className="mt-1 text-2xl font-bold text-brand">{formatKES(price)}</p>
              {live && live.reseller !== null && live.reseller > 0 && live.reseller < price && <p className="mt-2 font-semibold text-emerald-800">Offer {formatKES(live.reseller)}</p>}
              {isError && <p className="mt-2 text-sm text-muted-foreground">Live pricing is temporarily unavailable. Request a quote.</p>}
              <a className="mt-4 inline-flex items-center gap-2 rounded-md bg-brand px-5 py-3 font-bold text-brand-foreground" href={whatsappLink("Hi Zentramed Health, please send me a quote for: " + p.name + (price > 0 ? " (" + formatKES(price) + ")" : "") + ".")} target="_blank" rel="noopener noreferrer"><MessageCircle className="h-5 w-5"/>Order via WhatsApp</a>
              <Link to="/request-quote" search={{item:p.id}} className="mt-3 flex items-center justify-center rounded-md border border-brand px-5 py-3 font-semibold text-brand hover:bg-muted">Add to consolidated quotation</Link>
              <p className="mt-4 text-sm text-muted-foreground">{COMPANY.phones[0]} · {COMPANY.email}</p>
              <Link to="/contact" className="mt-2 inline-block text-sm font-semibold text-brand hover:underline">Contact Zentramed Health</Link>
            </div>
          </section>
        </div>}
        {!removed && guide && <section className="mt-10 rounded-xl border border-border p-6 max-w-4xl"><h2 className="font-display text-2xl font-bold text-brand">Model reference and procurement checklist</h2><p className="mt-3 text-muted-foreground">{guide.modelNote}</p><ul className="mt-4 list-disc space-y-2 pl-5 text-sm">{guide.checklist.map(point=><li key={point}>{point}</li>)}</ul><p className="mt-4 text-sm"><a href={guide.source} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand underline">{guide.reference}</a> · Reference documentation; confirm the supplied model and applicable local requirements with our team.</p></section>}
        {!removed && <>
          {guide && <Link to="/buying-guides" className="mt-5 inline-block font-semibold text-brand underline underline-offset-4">Browse all model buying guides</Link>}
          {p.id === "efac06ee-f097-4350-909d-95a5c00e36f1" && <Link to="/featured-products" hash="dialysis" className="mt-5 block font-semibold text-brand underline underline-offset-4">View the W-T6008S facility placement programme</Link>}
          <ProcurementNavigation rows={[p]} />
          {related.length>0 && <section aria-labelledby="same-range-heading" className="mt-10"><h2 id="same-range-heading" className="font-display text-xl font-bold text-brand">Explore more in {p.subcategory}</h2><p className="mt-2 text-sm text-muted-foreground">Other items in this catalogue range, not a compatibility or substitution recommendation.</p><ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{related.map(other=><li key={other.id}><Link to="/product/$productSlug" params={{productSlug:productSlug(other.name,other.id)}} className="block h-full rounded-lg border border-border p-4 text-sm font-semibold text-brand hover:underline">{other.name}</Link></li>)}</ul></section>}
        </>}
        {category && <Link to="/products/$slug" params={{ slug: category.slug }} className="mt-10 inline-block font-semibold text-brand hover:underline">Browse more {category.name}</Link>}
      </main>
      <SiteFooter />
      <WhatsAppFloat />
    </div>
  );
}
