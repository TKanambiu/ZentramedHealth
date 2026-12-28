import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader, SiteFooter } from "@/components/site-chrome";
import { WhatsAppFloat } from "@/components/whatsapp-float";
import { canonical } from "@/lib/product-seo";

export const Route = createFileRoute("/returns-and-refunds")({
  head: () => ({
    links: [canonical("/returns-and-refunds")],
    meta: [
      { title: "Returns and Refunds | Zentramed Health Kenya" },
      { name: "description", content: "Read Zentramed Health's returns and refunds policy for eligible retail goods, wrong or defective items, exchanges and how to contact our sales team in Kenya." },
    ],
  }),
  component: ReturnsPage,
});

function ReturnsPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-5 py-12 md:px-8 md:py-16">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand">Zentramed Health Limited</p>
        <h1 className="mt-3 font-display text-3xl font-bold text-brand md:text-4xl">Returns and refunds</h1>
        <div className="mt-8 space-y-8 text-base leading-7 text-muted-foreground">
          <section>
            <h2 className="mb-3 text-xl font-semibold text-foreground">Change of mind</h2>
            <p>For eligible retail products, contact us within seven calendar days after delivery to request a return or exchange. Products must be unused, unopened and in their original packaging. Keep your receipt or order reference and contact our sales team before sending goods back. The customer covers return transport for a voluntary change-of-mind return. Exchanges depend on availability.</p>
          </section>
          <section>
            <h2 className="mb-3 text-xl font-semibold text-foreground">Wrong or defective goods</h2>
            <p>If you receive the wrong product or a defective item, contact us with your order reference and details of the issue. We will assess and arrange the appropriate remedy, including covering return transport for wrong or defective goods. Applicable warranty rights remain in effect.</p>
          </section>
          <section>
            <h2 className="mb-3 text-xl font-semibold text-foreground">How to return goods</h2>
            <p>Contact our sales team before returning an item so we can confirm the correct return location or transport arrangements. Call <a className="font-medium text-brand underline" href="tel:+254759228552">+254 759 228 552</a>, message us on <a className="font-medium text-brand underline" href="https://wa.me/254759228552">WhatsApp</a>, email <a className="break-all font-medium text-brand underline" href="mailto:info@zentramedhealth.co.ke">info@zentramedhealth.co.ke</a> or visit our <Link className="font-medium text-brand underline" to="/contact">contact page</Link>.</p>
          </section>
          <section>
            <h2 className="mb-3 text-xl font-semibold text-foreground">Refunds</h2>
            <p>No restocking fee applies to eligible returns. Approved refunds will be processed within seven calendar days of approval. Nothing in this policy limits your statutory consumer rights or any applicable warranty.</p>
          </section>
        </div>
      </main>
      <SiteFooter />
      <WhatsAppFloat />
    </>
  );
}
