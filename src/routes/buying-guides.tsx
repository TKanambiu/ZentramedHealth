import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader, SiteFooter } from "@/components/site-chrome";
import { WhatsAppFloat } from "@/components/whatsapp-float";
import { productGuides } from "@/data/product-guides";
import { procurementPackages } from "@/data/procurement-packages";
import { canonical, productSlug, PUBLIC_PRODUCTS } from "@/lib/product-seo";

export const Route = createFileRoute("/buying-guides")({
  head: () => ({
    links:[canonical("/buying-guides")],
    meta:[
      {title:"Medical equipment and supplies buying guides | Zentramed Health Kenya"},
      {name:"description",content:"Practical procurement references for medical equipment, diagnostic devices, PPE, mosquito nets and humanitarian supplies, with manufacturer and WHO source links."},
    ],
  }),
  component: BuyingGuides,
});

const resources = [
  {group:"Relief and humanitarian", title:"Plan a mosquito-net or relief supplies purchase", text:"Identify the exact net manufacturer and model, sizes, shape, pack count, labelling and lot documentation. If you are comparing procurement submissions, record these fields separately so that superficially similar products are not treated as equivalent."},
  {group:"PPE", title:"Compare protective wear by model and intended workplace need", text:"A respirator rating, gown classification or coverall standard is not interchangeable with every other model. Confirm the intended application, exact product code and model documentation, check pack count and sizing, and coordinate selection with your workplace's safety or infection-prevention lead."},
  {group:"Patient monitoring", title:"Select BP monitors and compatible supplies", text:"Start with the exact model, required cuff sizes and power arrangement. Compare what is included and verify regional labelling and compatibility before ordering replacement cuffs, sensors or other model-specific accessories."},
  {group:"Diagnostic equipment", title:"Prepare a laboratory or diagnostic RFQ", text:"Specify the intended workflow, sample types, instrument model and required accessories with your technical team. Request model-specific documentation, compatibility, calibration or commissioning requirements, and whether the quotation includes consumables or support."},
  {group:"Institutional equipment", title:"Plan installation and after-sales requirements", text:"For facility equipment, include the proposed site, utilities, required configuration, accessories, handover, training, service requirements and any programme terms. Ask for written terms that identify the exact equipment model."},
];

function BuyingGuides() {
  return <div><SiteHeader/><main className="mx-auto max-w-7xl px-4 py-10 md:py-14">
    <div className="rounded-xl bg-brand p-7 md:p-10 text-brand-foreground"><p className="uppercase tracking-widest font-bold text-xs text-accent">Procurement knowledge centre</p><h1 className="mt-3 font-display text-3xl md:text-5xl font-bold">Medical equipment and supplies buying guides</h1><p className="mt-4 max-w-3xl text-brand-foreground/85">Manufacturer and WHO model references to help Kenyan buyers compare procurement specifications and prepare reliable quotation requests.</p></div>
    <p className="mt-6 text-sm text-muted-foreground">These are procurement references, not clinical advice, approval or current-stock verification. Confirm the exact supplied model, product documentation and applicable Kenyan requirements with our sales and technical team before purchasing.</p>
    <div className="mt-8 space-y-5">{resources.map(r=><section key={r.group} className="rounded-xl border border-border p-6"><h2 className="font-display text-2xl font-bold text-brand">{r.title}</h2><p className="mt-3 max-w-4xl leading-relaxed text-muted-foreground">{r.text}</p><ul className="mt-4 grid gap-3 sm:grid-cols-2">{Object.entries(productGuides).filter(([,g])=>g.group===r.group).map(([name,guide])=>{const p=PUBLIC_PRODUCTS.find(x=>x.name===name);return <li key={name} className="rounded-lg border border-border p-3 text-sm">{p?<Link to="/product/$productSlug" params={{productSlug:productSlug(p.name,p.id)}} className="font-semibold text-brand hover:underline">{name}</Link>:<strong>{name}</strong>}<a href={guide.source} target="_blank" rel="noopener noreferrer" className="mt-2 block text-xs text-muted-foreground underline">{guide.reference}</a></li>;})}</ul></section>)}</div>
    <section className="mt-10"><h2 className="font-display text-2xl font-bold text-brand">Facility procurement checklists</h2><p className="mt-2 text-muted-foreground">Draft a list for a clinic, laboratory, maternity area or other buying need.</p><div className="mt-4 grid gap-3 sm:grid-cols-2">{procurementPackages.map(p=><Link key={p.slug} to="/procurement/$package" params={{package:p.slug}} className="rounded-lg border border-border p-4 font-semibold text-brand hover:underline">{p.title}</Link>)}</div><Link to="/request-quote" className="mt-6 inline-flex rounded-md bg-brand px-5 py-3 font-semibold text-brand-foreground">Build a consolidated quotation</Link></section>
  </main><SiteFooter/><WhatsAppFloat/></div>;
}
