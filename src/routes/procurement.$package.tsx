import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SiteHeader, SiteFooter } from "@/components/site-chrome";
import { WhatsAppFloat } from "@/components/whatsapp-float";
import { procurementPackages } from "@/data/procurement-packages";
import { useLiveProducts } from "@/lib/live-catalogue";
import { canonical, productSlug, PUBLIC_PRODUCTS } from "@/lib/product-seo";

export const Route = createFileRoute("/procurement/$package")({
  loader: ({ params }) => {
    const found = procurementPackages.find((candidate) => candidate.slug === params.package);
    if (!found) throw notFound();
    return found;
  },
  head: ({ loaderData }) => loaderData ? {
    links: [canonical("/procurement/" + loaderData.slug)],
    meta: [
      { title: `${loaderData.title} procurement checklist | Zentramed Health` },
      { name: "description", content: loaderData.intro },
      { property: "og:title", content: `${loaderData.title} procurement checklist` },
      { property: "og:description", content: loaderData.intro },
      { property: "og:type", content: "website" },
    ],
  } : {},
  component: ProcurementPackagePage,
});

function ProcurementPackagePage() {
  const pack = Route.useLoaderData();
  const { data } = useLiveProducts();
  const rows = data ?? PUBLIC_PRODUCTS;
  const products = pack.items.flatMap((name) => {
    const matches = rows.filter((row) => row.name === name);
    return matches.length === 1 ? matches : [];
  });
  return (
    <>
      <SiteHeader />
      <main>
        <section className="bg-brand px-4 py-14 text-brand-foreground">
          <div className="mx-auto max-w-5xl">
            <Link to="/products" className="text-sm underline underline-offset-4">Product catalogue</Link>
            <p className="mt-5 text-sm font-semibold">Draft procurement checklist</p>
            <h1 className="mt-2 font-display text-4xl font-bold md:text-5xl">{pack.title}</h1>
            <p className="mt-4 max-w-2xl text-lg">{pack.intro}</p>
          </div>
        </section>
        <section className="mx-auto grid max-w-5xl gap-8 px-4 py-12 md:grid-cols-2">
          <div className="rounded-xl border border-border bg-background p-6">
            <h2 className="font-display text-2xl font-bold text-brand">What to confirm</h2>
            <ul className="mt-4 list-disc space-y-3 pl-5 text-sm">
              {pack.checklist.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
          <div className="rounded-xl border border-border bg-background p-6">
            <h2 className="font-display text-2xl font-bold text-brand">Catalogue examples</h2>
            {products.length > 0 ? (
              <ul className="mt-4 divide-y divide-border text-sm">
                {products.map((product) => (
                  <li key={product.id}>
                    <Link
                      to="/product/$productSlug"
                      params={{ productSlug: productSlug(product.name, product.id) }}
                      className="block py-2 text-brand underline underline-offset-4"
                    >
                      {product.name}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : <p className="mt-4 text-sm">No exact catalogue matches are currently displayed.</p>}
          </div>
          <div className="md:col-span-2">
            <p className="max-w-2xl text-sm text-muted-foreground">
              This is a planning aid, not a complete clinical equipment list, fixed bundle or confirmation of availability.
            </p>
            <Link
              to="/request-quote"
              search={{ package: pack.slug }}
              className="mt-5 inline-flex rounded-lg bg-brand px-5 py-3 font-semibold text-brand-foreground hover:opacity-90"
            >
              Request a procurement quote
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
      <WhatsAppFloat />
    </>
  );
}
