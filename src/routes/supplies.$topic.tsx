import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SiteHeader, SiteFooter } from "@/components/site-chrome";
import { WhatsAppFloat } from "@/components/whatsapp-float";
import { supplyTopics } from "@/data/supply-topics";
import { canonical, PUBLIC_PRODUCTS, productSlug } from "@/lib/product-seo";
import { useLiveProducts } from "@/lib/live-catalogue";
import { getCategory } from "@/data/catalogue";
import { relatedProcurementPackages } from "@/lib/catalogue-navigation";
import { whatsappLink } from "@/lib/whatsapp";

export const Route = createFileRoute("/supplies/$topic")({
  loader: ({ params }) => {
    if (!supplyTopics.some(t => t.slug === params.topic)) throw notFound();
    return { slug: params.topic };
  },
  head: ({ loaderData }) => {
    const topic = supplyTopics.find(t => t.slug === loaderData?.slug);
    return topic ? {
      links: [canonical("/supplies/" + topic.slug)],
      meta: [{title:topic.title+" | Zentramed Health"}, {name:"description",content:topic.intro}, {property:"og:title",content:topic.title}, {property:"og:description",content:topic.intro}],
    } : { meta: [{name:"robots",content:"noindex"}] };
  },
  component: SupplyPage,
});

function SupplyPage() {
  const { slug } = Route.useLoaderData();
  const topic = supplyTopics.find(t => t.slug === slug)!;
  const { data } = useLiveProducts();
  const items = (data ?? PUBLIC_PRODUCTS).filter(topic.match);
  const categories = [...new Set(items.map(p=>p.category_slug))].map(getCategory).filter(c=>c!==undefined);
  const checklists = relatedProcurementPackages(items);
  return <div><SiteHeader/><main className="mx-auto max-w-7xl px-4 py-12">
    <nav aria-label="Breadcrumbs" className="mb-6 text-sm text-muted-foreground"><Link to="/">Home</Link> / <Link to="/products">Product catalogue</Link></nav>
    <h1 className="font-display font-bold text-3xl md:text-5xl text-brand">{topic.title}</h1>
    <p className="mt-5 max-w-3xl text-lg text-muted-foreground">{topic.intro}</p>
    <section className="mt-8 rounded-xl border border-border p-6"><h2 className="font-display text-2xl font-semibold text-brand">Procurement checklist</h2><p className="mt-3">{topic.criteria}</p><a href={whatsappLink("Hello Zentramed Health, I would like a quotation for " + topic.title.toLowerCase() + ".")} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex rounded-md bg-brand px-5 py-3 font-semibold text-brand-foreground">Request a quotation via WhatsApp</a><Link to="/request-quote" className="mt-3 ml-0 sm:ml-3 inline-flex rounded-md border border-brand px-5 py-3 font-semibold text-brand">Build a consolidated quote</Link></section>
    <section className="mt-10"><h2 className="font-display text-2xl font-bold text-brand">Explore the catalogue</h2><p className="mt-2 text-sm text-muted-foreground">Select a product to see current pricing and contact our team. Availability and specifications are confirmed separately.</p><ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{items.map(p=><li key={p.id}><Link to="/product/$productSlug" params={{productSlug:productSlug(p.name,p.id)}} className="block rounded-lg border border-border p-4 font-semibold text-brand hover:underline">{p.name}</Link></li>)}</ul></section>
    <section aria-label="Catalogue and planning resources" className="mt-10 rounded-xl border border-border p-5"><h2 className="font-display text-xl font-bold text-brand">Catalogue and planning resources</h2><ul className="mt-3 grid gap-3 sm:grid-cols-2">{categories.map(c=><li key={c.slug}><Link to="/products/$slug" params={{slug:c.slug}} className="text-sm font-semibold text-brand underline underline-offset-4">Browse {c.name}</Link></li>)}{checklists.map(pack=><li key={pack.slug}><Link to="/procurement/$package" params={{package:pack.slug}} className="text-sm font-semibold text-brand underline underline-offset-4">{pack.title} checklist</Link></li>)}<li><Link to="/buying-guides" className="text-sm font-semibold text-brand underline underline-offset-4">Model buying guides</Link></li></ul></section>
  </main><SiteFooter/><WhatsAppFloat/></div>;
}
