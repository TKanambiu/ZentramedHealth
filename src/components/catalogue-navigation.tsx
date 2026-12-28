import { Link } from "@tanstack/react-router";
import { relatedSupplyTopics, relatedProcurementPackages } from "@/lib/catalogue-navigation";
import type { PublicProduct } from "@/lib/product-seo";

export function ProcurementNavigation({ rows }: { rows: PublicProduct[] }) {
  const topics = relatedSupplyTopics(rows);
  const checklists = relatedProcurementPackages(rows);
  if (!topics.length && !checklists.length) return null;
  return <section aria-label="Related procurement resources" className="mt-8 rounded-xl border border-border bg-muted/30 p-5">
    <h2 className="font-display text-xl font-bold text-brand">Related procurement resources</h2>
    {topics.length>0 && <ul className="mt-3 grid gap-3 sm:grid-cols-2">{topics.map(topic => <li key={topic.slug}><Link to="/supplies/$topic" params={{topic:topic.slug}} className="text-sm font-semibold text-brand underline underline-offset-4">{topic.title}</Link></li>)}</ul>}
    {checklists.length>0 && <div className="mt-4"><h3 className="text-sm font-semibold">Planning checklists</h3><ul className="mt-2 grid gap-3 sm:grid-cols-2">{checklists.map(pack => <li key={pack.slug}><Link to="/procurement/$package" params={{package:pack.slug}} className="text-sm font-semibold text-brand underline underline-offset-4">{pack.title}</Link></li>)}</ul></div>}
  </section>;
}
