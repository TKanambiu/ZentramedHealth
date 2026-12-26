import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { SiteHeader, SiteFooter } from "@/components/site-chrome";
import { WhatsAppFloat } from "@/components/whatsapp-float";
import { COMPANY, CATEGORIES } from "@/data/catalogue";
import { useLiveProducts } from "@/lib/live-catalogue";
import { canonical, PUBLIC_PRODUCTS } from "@/lib/product-seo";
import { procurementPackages } from "@/data/procurement-packages";
import { whatsappLink } from "@/lib/whatsapp";
import { cleanText, normalText, safeQuantity, parseQuoteCsv, quotationText, restoreDraft, productMatches, MAX_LINES, MAX_QUANTITY, type QuoteLine } from "@/lib/rfq";
import { ClipboardList, Plus, Trash2, Download, Mail, MessageCircle, Search, FileUp } from "lucide-react";

const STORAGE_KEY = "zentramed.rfq.v1";
const initLink = (value: unknown) => typeof value === "string" ? cleanText(value,100) : undefined;
export const Route = createFileRoute("/request-quote")({
  validateSearch: (search: Record<string, unknown>): {item?: string; package?: string} => ({ item:initLink(search.item), package:initLink(search.package) }),
  head: () => ({
    links: [canonical("/request-quote")],
    meta: [
      { title: "Request a medical supplies quotation | Zentramed Health Kenya" },
      { name: "description", content: "Build one consolidated request for medical equipment, PPE and humanitarian supplies. Select catalogue products, quantities and specifications, then request a quotation from Zentramed Health." },
      { property: "og:title", content: "Build a consolidated quotation request | Zentramed Health" },
      { property: "og:description", content: "Select multiple products or start from a procurement checklist, then contact our Nairobi sales team." },
    ],
  }),
  component: RequestQuotePage,
});

type CatalogItem = Pick<(typeof PUBLIC_PRODUCTS)[number],"id"|"name"|"category_slug">;
const newKey = () => crypto.randomUUID();

function RequestQuotePage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const {data, isPending} = useLiveProducts();
  const catalog = useMemo(() => data ?? PUBLIC_PRODUCTS, [data]);
  const [rows,setRows] = useState<QuoteLine[]>([]);
  const [ready,setReady] = useState(false);
  const [query,setQuery] = useState("");
  const [category,setCategory] = useState("");
  const [customName,setCustomName] = useState("");
  const [customQty,setCustomQty] = useState("1");
  const [organization,setOrganization] = useState("");
  const [requirements,setRequirements] = useState("");
  const [feedback,setFeedback] = useState("");
  const [notice,setNotice] = useState("");
  const applied = useRef("");
  useEffect(() => {
    try { setRows(restoreDraft(localStorage.getItem(STORAGE_KEY))); } catch { /* Browser storage is optional. */ }
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) {
      try { localStorage.setItem(STORAGE_KEY,JSON.stringify(rows)); } catch { /* Browser storage is optional. */ }
    }
  }, [rows,ready]);

  useEffect(() => {
    if (!ready || (!search.item && !search.package)) return;
    const requested = (search.item ?? "") + "|" + (search.package ?? "");
    if (applied.current === requested) return;
    const item = search.item ? catalog.find(p=>p.id===search.item) : undefined;
    if (search.item && !item && isPending) return;
    const preset = procurementPackages.find(p=>p.slug===search.package);
    const names = [...(item ? [item.name] : []), ...(preset?.items ?? [])];
    const matches = names.map(name=>catalog.find(p=>p.name===name)).filter(p=>p !== undefined);
    setRows(prev => {
      const next = prev.slice();
      for (const p of matches) {
        if (next.length >= MAX_LINES) break;
        if (!next.some(r=>r.productId===p.id)) next.push({ key:p.id, productId:p.id, name:p.name, quantity:1, notes:"" });
      }
      return next;
    });
    if (matches.length) setFeedback(preset ? "Checklist added. Adjust quantities and specifications before requesting a quote." : "Product added to your request.");
    else setNotice("The selected product is not currently in the catalogue. You can add it as a custom requirement.");
    applied.current = requested;
    void navigate({to:"/request-quote",search:{},replace:true});
  }, [ready,search.item,search.package,catalog,isPending,navigate]);

  useEffect(() => { if (!search.item && !search.package) applied.current = ""; }, [search.item,search.package]);

  const addProduct = (p: CatalogItem) => {
    setNotice("");
    setRows(prev=>{
      const existing=prev.find(r=>r.productId===p.id);
      if(existing) return prev.map(r=>r.key===existing.key?{...r,quantity:Math.min(MAX_QUANTITY,r.quantity+1)}:r);
      if(prev.length>=MAX_LINES) return prev;
      return [...prev,{key:p.id,productId:p.id,name:p.name,quantity:1,notes:""}];
    });
    setFeedback(p.name+" added to your request.");
  };
  function addCustom() {
    const name=cleanText(customName), quantity=safeQuantity(customQty);
    if(!name || !quantity) {setNotice("Enter a product or requirement and a valid whole-number quantity.");return;}
    if(rows.length>=MAX_LINES){setNotice("Your request already contains 100 lines.");return;}
    setRows(prev=>[...prev,{key:newKey(),name,quantity,notes:""}]);setCustomName("");setCustomQty("1");setNotice("");setFeedback(name+" added.");
  }
  function patchLine(key: string, patch: Partial<Pick<QuoteLine,"quantity"|"notes">>) {
    setRows(prev=>prev.map(row=>row.key===key?{...row,...patch}:row));
  }
  async function importCsv(file: File | undefined) {
    if(!file)return;
    setNotice("");setFeedback("");
    try {
      if(file.size>200_000)throw new Error("Please choose a CSV file smaller than 200 KB.");
      const imported=parseQuoteCsv(await file.text());
      if(rows.length+imported.length>MAX_LINES)throw new Error("This import would exceed 100 request lines. Remove a few items first.");
      const newRows=imported.map(r=>{
        const match=catalog.find(p=>normalText(p.name)===normalText(r.name));
        return {key:newKey(), ...r, ...(match ? {productId:match.id,name:match.name} : {})};
      });
      setRows(prev=>[...prev,...newRows].slice(0,MAX_LINES));
      setFeedback(imported.length+" CSV lines added. Review your quantities before sharing.");
    } catch(e) {setNotice(e instanceof Error?e.message:"Could not read that CSV.");}
  }
  const results=useMemo(()=>{
    return catalog.filter(p=>(!category||p.category_slug===category)&&productMatches(p.name,CATEGORIES.find(c=>c.slug===p.category_slug)?.name??"",query)).sort((a,b)=>a.name.localeCompare(b.name));
  },[catalog,query,category]);
  const text=quotationText(rows,organization,requirements);
  const long=encodeURIComponent(text).length>6000;
  const message=long?"Hello Zentramed Health, I'd like a consolidated quotation. Reference: Website RFQ. I will attach my list in this conversation.":text;
  const email="mailto:"+COMPANY.email+"?subject="+encodeURIComponent("Website RFQ – consolidated quotation request")+"&body="+encodeURIComponent(message);
  const updateFeedback=(s:string)=>{setFeedback(s);setNotice("");};
  function downloadRequest() {
    if(!rows.length){setNotice("Add at least one item first.");return;}
    const url=URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"}));
    const anchor=document.createElement("a");anchor.href=url;anchor.download="Zentramed RFQ Request.txt";anchor.click();setTimeout(()=>URL.revokeObjectURL(url),1000);updateFeedback("Request downloaded. Attach it in WhatsApp or email.");
  }
  async function copyRequest() {
    try {await navigator.clipboard.writeText(text);updateFeedback("Request copied. Paste it into WhatsApp or email.");}
    catch {setNotice("Copy is unavailable in this browser. Use Download request instead.");}
  }

  return <div><SiteHeader/><main className="mx-auto max-w-7xl px-4 py-10 md:py-14">
    <nav aria-label="Breadcrumbs" className="mb-6 text-sm text-muted-foreground"><Link to="/">Home</Link> / <Link to="/products">Product catalogue</Link></nav>
    <div className="rounded-2xl bg-brand px-6 py-9 md:px-10 text-brand-foreground">
      <div className="flex items-center gap-3 text-accent"><ClipboardList className="h-5 w-5"/><span className="text-xs font-bold uppercase tracking-widest">Institutional procurement</span></div>
      <h1 className="mt-3 font-display text-3xl md:text-5xl font-bold">Build one consolidated quotation request</h1>
      <p className="mt-4 max-w-3xl text-brand-foreground/85">Select medical equipment, PPE or relief supplies. Add quantities and specifications, then send the complete list to our sales team in one WhatsApp message or email.</p>
      <p className="mt-3 text-sm text-brand-foreground/80">For hospitals, clinics, NGOs, pharmacies, companies and individual buyers. This is a request for a formal quotation, not an order confirmation or a fixed price.</p>
    </div>
    {feedback&&<p role="status" className="mt-5 rounded-md bg-emerald-50 p-3 text-emerald-900 text-sm">{feedback}</p>}
    {notice&&<p role="alert" className="mt-5 rounded-md bg-amber-50 p-3 text-amber-900 text-sm">{notice}</p>}
    <section aria-labelledby="checklist-heading" className="mt-8">
      <h2 id="checklist-heading" className="font-display text-xl font-bold text-brand">Start with a procurement checklist</h2>
      <div className="mt-3 flex flex-wrap gap-2">{procurementPackages.map(p=><Link key={p.slug} to="/procurement/$package" params={{package:p.slug}} className="rounded-full border border-brand/30 px-4 py-2 text-sm font-semibold text-brand hover:bg-muted">{p.title}</Link>)}</div>
    </section>
    <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <section className="min-w-0 rounded-xl border border-border p-5" aria-labelledby="catalogue-select">
        <h2 id="catalogue-select" className="font-display text-2xl font-bold text-brand">1. Choose items</h2>
        <label htmlFor="rfq-search" className="mt-4 block text-sm font-semibold">Search catalogue</label>
        <div className="mt-2 flex items-center gap-2 rounded-md border border-border p-2.5"><Search className="h-4 w-4 text-muted-foreground"/><input id="rfq-search" className="min-w-0 w-full outline-none bg-transparent" value={query} onChange={e=>setQuery(e.target.value)} placeholder="e.g. BP monitor, gloves, mosquito net"/></div>
        <label htmlFor="rfq-category" className="mt-3 block text-sm font-semibold">Category</label>
        <select id="rfq-category" className="mt-2 w-full rounded-md border border-border bg-background p-2.5 text-sm" value={category} onChange={e=>setCategory(e.target.value)}><option value="">All categories</option>{CATEGORIES.map(c=><option key={c.slug} value={c.slug}>{c.name}</option>)}</select>
        <p className="mt-4 text-xs text-muted-foreground">{results.length} matching products{results.length>30?" · showing first 30":""}</p>
        <div className="mt-2 max-h-96 overflow-y-auto divide-y divide-border border border-border rounded-lg">{results.slice(0,30).map(p=><div key={p.id} className="flex items-center justify-between gap-3 px-3 py-2.5"><span className="min-w-0 break-words text-sm">{p.name}</span><button type="button" className="inline-flex shrink-0 items-center gap-1 rounded-md border border-brand/30 px-3 py-2 text-xs font-semibold text-brand hover:bg-muted" aria-label={"Add "+p.name} disabled={!ready||rows.length>=MAX_LINES} onClick={()=>addProduct(p)}><Plus className="h-3.5 w-3.5"/>Add</button></div>)}{!results.length&&<p className="p-4 text-sm text-muted-foreground">No matches. Add your exact requirement below.</p>}</div>
        <div className="mt-6 border-t border-border pt-5"><h3 className="font-semibold">Add a custom requirement</h3><p className="mt-1 text-xs text-muted-foreground">For items not listed in our catalogue.</p><label htmlFor="custom-item" className="sr-only">Custom product or requirement</label><input id="custom-item" value={customName} onChange={e=>setCustomName(e.target.value)} maxLength={200} placeholder="Product name or requirement" className="mt-3 w-full rounded-md border border-border p-2.5 text-sm bg-background"/><div className="mt-2 flex gap-2"><label htmlFor="custom-qty" className="sr-only">Custom quantity</label><input id="custom-qty" type="number" min={1} max={MAX_QUANTITY} value={customQty} onChange={e=>setCustomQty(e.target.value)} className="w-24 rounded-md border border-border bg-background p-2.5 text-sm"/><button className="rounded-md bg-brand px-4 py-2 text-sm font-semibold text-brand-foreground" type="button" disabled={!ready} onClick={addCustom}>Add requirement</button></div></div>
        <div className="mt-6 border-t border-border pt-5"><h3 className="font-semibold">Have your own RFQ spreadsheet?</h3><p className="mt-2 text-sm text-muted-foreground">Import a CSV with Product, Quantity and optional Notes columns. The file is read only on your device, not uploaded to a server.</p><label htmlFor="rfq-csv" className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-md border border-brand/30 px-4 py-2 font-semibold text-brand text-sm"><FileUp className="h-4 w-4"/>Import CSV</label><input id="rfq-csv" type="file" accept=".csv,text/csv" className="block mt-2 max-w-full text-xs" disabled={!ready} onChange={e=>{const f=e.target.files?.[0];void importCsv(f);e.target.value="";}}/><p className="mt-2 text-xs text-muted-foreground">PDF or Excel RFQ? Use the WhatsApp or email option below and attach your own document directly.</p></div>
      </section>
      <section className="min-w-0 rounded-xl border border-border p-5" aria-labelledby="request-list">
        <div className="flex flex-wrap items-center justify-between gap-2"><h2 id="request-list" className="font-display text-2xl font-bold text-brand">2. Review your request</h2><span className="rounded-full bg-muted px-3 py-1 text-sm font-semibold">{rows.length} lines</span></div>
        <p className="mt-2 text-xs text-muted-foreground">The list is saved on this device until cleared. Do not enter patient names, medical records or other sensitive information.</p>
        {!rows.length&&<div className="mt-5 rounded-lg border border-dashed p-5 text-sm text-muted-foreground">Your quotation list is empty. Add products, a checklist or a CSV file.</div>}
        <ol className="mt-4 space-y-3">{rows.map((r,i)=><li key={r.key} className="rounded-lg border border-border p-3"><div className="flex items-start justify-between gap-2"><h3 className="text-sm font-semibold break-words">{i+1}. {r.name}</h3><button type="button" aria-label={"Remove "+r.name} className="shrink-0 p-1 text-muted-foreground hover:text-destructive" onClick={()=>setRows(prev=>prev.filter(x=>x.key!==r.key))}><Trash2 className="h-4 w-4"/></button></div><div className="mt-2 flex flex-wrap gap-2"><label className="text-xs font-semibold">Quantity<input aria-label={"Quantity for "+r.name} type="number" min={1} max={MAX_QUANTITY} value={r.quantity} onChange={e=>{const good=safeQuantity(e.target.value);if(good)patchLine(r.key,{quantity:good});}} className="mt-1 block w-24 rounded-md border border-border p-2 text-sm bg-background"/></label><label className="flex-1 min-w-[150px] text-xs font-semibold">Unit, size or specification<input aria-label={"Notes for "+r.name} value={r.notes} onChange={e=>patchLine(r.key,{notes:e.target.value.slice(0,300)})} placeholder="e.g. box of 100, size M" className="mt-1 block w-full rounded-md border border-border p-2 text-sm bg-background"/></label></div></li>)}</ol>
        {!!rows.length&&<button type="button" className="mt-3 text-sm text-muted-foreground underline" onClick={()=>{setRows([]);setFeedback("Quotation list cleared.");}}>Clear all items</button>}
        <div className="mt-6 border-t border-border pt-5"><h3 className="font-display text-xl font-bold text-brand">3. Contact sales</h3>
          <label className="mt-3 block text-sm font-semibold" htmlFor="rfq-org">Organization (optional)</label><input id="rfq-org" value={organization} onChange={e=>setOrganization(e.target.value)} maxLength={120} className="mt-1 w-full rounded-md border border-border p-2.5 text-sm bg-background" placeholder="Hospital, NGO, company or pharmacy"/>
          <label className="mt-3 block text-sm font-semibold" htmlFor="rfq-details">Other requirements (optional)</label><textarea id="rfq-details" value={requirements} onChange={e=>setRequirements(e.target.value)} maxLength={500} rows={3} className="mt-1 w-full rounded-md border border-border p-2.5 text-sm bg-background" placeholder="Delivery requirements, requested specifications or deadline"/>
          {long&&<p className="mt-3 text-sm text-amber-900 bg-amber-50 rounded-md p-3">Your list is long. Download the request and attach it after opening WhatsApp or email.</p>}
          <p className="mt-4 text-sm text-muted-foreground">Open a message draft, review it and press Send in your chosen app. We will confirm specifications, pricing and availability.</p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <a href={whatsappLink(message)} target="_blank" rel="noopener noreferrer" className="flex justify-center items-center gap-2 rounded-md bg-brand px-3 py-3 text-sm font-semibold text-brand-foreground"><MessageCircle className="h-4 w-4"/>Open WhatsApp</a>
            <a href={email} className="flex justify-center items-center gap-2 rounded-md border border-brand px-3 py-3 text-sm font-semibold text-brand"><Mail className="h-4 w-4"/>Open email draft</a>
            <button type="button" disabled={!rows.length} className="flex justify-center items-center gap-2 rounded-md border border-border px-3 py-3 text-sm font-semibold disabled:opacity-50" onClick={downloadRequest}><Download className="h-4 w-4"/>Download request</button>
            <button type="button" disabled={!rows.length} className="flex justify-center items-center gap-2 rounded-md border border-border px-3 py-3 text-sm font-semibold disabled:opacity-50" onClick={()=>void copyRequest()}><ClipboardList className="h-4 w-4"/>Copy request</button>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">{COMPANY.phones[0]} · {COMPANY.email}. Have an existing RFQ PDF or spreadsheet? Attach it in WhatsApp or email after opening the draft.</p>
        </div>
      </section>
    </div>
  </main><SiteFooter/><WhatsAppFloat/></div>;
}
