import { Link, useNavigate } from "@tanstack/react-router";
import { Menu, X, Search, ChevronDown, Phone, Mail, MapPin } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { COMPANY, CATEGORIES } from "@/data/catalogue";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { Button } from "@/components/ui/button";
const LOGO_URL = "/logo-wide.png";
const LOWER_LOGO_URL = "/logo-wide.png";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/products", label: "Products" },
  { to: "/services", label: "Services" },
  { to: "/request-quote", label: "Request quote" },
  { to: "/buying-guides", label: "Buying guides" },
  { to: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [cats, setCats] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [selectedCat, setSelectedCat] = useState<{ slug: string; name: string } | null>(null);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const catRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setOpen(false); setCats(false); }
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  useEffect(() => {
    if (!catOpen) return;
    const onDoc = (e: MouseEvent) => {
      if (catRef.current && !catRef.current.contains(e.target as Node)) setCatOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [catOpen]);

  const primaryPhone = COMPANY.phones[0];
  const primaryPhoneHref = primaryPhone.replace(/\s/g, "");

  const submitSearch = () => {
    if (selectedCat) {
      navigate({ to: "/products/$slug", params: { slug: selectedCat.slug }, search: query ? { q: query } : {} });
    } else {
      navigate({ to: "/products", search: query ? { q: query } : {} });
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-background">
      {/* Compact contact strip with no stacked rows on small screens. */}
      <div className="bg-topbar text-topbar-foreground">
        <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-3 py-1 text-[11px] md:flex md:justify-between md:gap-4 md:px-4 md:py-1 md:text-xs">
          <a
            href={`https://maps.google.com/?q=${encodeURIComponent(COMPANY.address)}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-w-0 items-center gap-2 font-medium hover:text-topbar-foreground/80"
          >
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Nairobi, Kenya</span>
          </a>
          <div className="flex shrink-0 items-center gap-3 md:gap-4">
            <a href={`mailto:${COMPANY.email}`} aria-label={`Email ${COMPANY.email}`} title={COMPANY.email} className="hidden items-center gap-2 font-medium hover:text-topbar-foreground/80 xl:inline-flex">
              <Mail className="h-4 w-4 shrink-0" />
              <span>{COMPANY.email}</span>
            </a>
            <a
              href={`tel:${primaryPhoneHref}`}
              className="inline-flex min-h-7 items-center gap-1.5 whitespace-nowrap font-semibold text-topbar-foreground hover:text-topbar-foreground/80 md:min-h-8 md:gap-2"
            >
              <Phone className="h-3.5 w-3.5 shrink-0" />
              <span>{primaryPhone}</span>
            </a>
          </div>
          <nav aria-label="Main navigation" className="hidden shrink-0 items-center md:flex">
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} className="border-l border-topbar-foreground/20 px-3 py-2 font-medium transition hover:bg-topbar-foreground/10" activeProps={{ className: "bg-topbar-foreground/15 font-semibold" }} activeOptions={{ exact: n.to === "/" }}>
                {n.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      <div className="border-b border-border">
        <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-3 py-1.5 md:flex md:justify-between md:gap-6 md:px-4 md:py-2">
          <Link to="/" className="flex h-12 min-w-0 items-center md:h-16 md:shrink-0" aria-label="Zentramed Health home">
            <img
              src={LOGO_URL}
              alt="Zentramed Health — Advancing Healthcare and Humanitarian Solutions"
              loading="eager"
              decoding="sync"
              fetchPriority="high"
              width={1000}
              height={296}
              className="h-auto max-h-11 w-full max-w-[14rem] object-contain object-left md:max-h-full md:w-auto md:max-w-[18rem] lg:max-w-[22rem]"
            />
          </Link>
          <form
            onSubmit={(e) => { e.preventDefault(); submitSearch(); }}
            className="hidden flex-1 md:block"
          >
            <div className="relative flex items-stretch rounded-md border-2 border-brand bg-background shadow-sm ring-4 ring-brand/10 transition focus-within:ring-brand/25">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={selectedCat ? `Search in ${selectedCat.name}` : "Search for products"}
                className="min-w-0 flex-1 rounded-l-sm bg-transparent px-4 py-2.5 text-sm font-medium text-foreground outline-none placeholder:text-muted-foreground"
              />
              <div ref={catRef} className="relative border-l border-border">
                <button
                  type="button"
                  onClick={() => setCatOpen((o) => !o)}
                  aria-expanded={catOpen}
                  aria-haspopup="listbox"
                  className="flex h-full items-center gap-2 whitespace-nowrap px-4 text-sm font-semibold text-brand hover:bg-muted"
                >
                  {selectedCat?.name ?? "Select Category"}
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                </button>
                {catOpen && (
                  <div role="listbox" aria-label="Product categories" className="absolute right-0 top-full z-[60] mt-2 max-h-80 w-72 overflow-auto rounded-md border border-border bg-background text-foreground shadow-xl">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCat(null);
                        setCatOpen(false);
                      }}
                      className={`block w-full border-b border-border px-4 py-2.5 text-left text-sm hover:bg-muted ${selectedCat ? "text-muted-foreground" : "font-semibold text-brand"}`}
                    >
                      All Categories
                    </button>
                    {CATEGORIES.map((c) => (
                      <button
                        type="button"
                        key={c.slug}
                        onClick={() => {
                          setSelectedCat({ slug: c.slug, name: c.name });
                          setCatOpen(false);
                        }}
                        className={`block w-full border-b border-border px-4 py-2.5 text-left text-sm hover:bg-muted hover:text-brand ${selectedCat?.slug === c.slug ? "bg-muted font-semibold text-brand" : ""}`}
                      >
                        {c.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <button
                type="submit"
                aria-label="Search"
                className="flex items-center justify-center rounded-r-sm bg-brand px-5 text-brand-foreground hover:bg-brand/90"
              >
                <Search className="h-5 w-5" />
              </button>
            </div>
          </form>
          <div className="hidden shrink-0 lg:block">
            <WhatsAppButton size="sm" badge={null} />
          </div>
          <Button variant="ghost" size="icon" className="h-10 w-10 shrink-0 text-brand-accent md:hidden" onClick={() => { setOpen((o) => !o); setCats(false); }} aria-label="Toggle menu" aria-expanded={open} aria-controls="mobile-navigation">
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </div>

      <nav aria-label="Product categories" className="border-b border-border bg-brand text-brand-foreground">
        <div className="mx-auto hidden max-w-7xl grid-cols-5 items-stretch px-3 md:grid lg:px-4">
          {CATEGORIES.map((category) => (
            <Link
              key={category.slug}
              to="/products/$slug"
              params={{ slug: category.slug }}
              className="flex min-h-9 min-w-0 items-center justify-center border-b border-r border-brand-foreground/20 px-2 py-2 text-center text-[10px] font-semibold leading-snug transition hover:bg-accent hover:text-accent-foreground lg:text-[11px] xl:text-xs"
              activeProps={{ className: "bg-accent text-accent-foreground" }}
            >
              {category.name}
            </Link>
          ))}
          <Link
            to="/featured-products"
            className="flex min-h-9 items-center justify-center bg-featured px-2 py-2 text-center text-[10px] font-bold text-featured-foreground transition hover:brightness-105 lg:text-[11px] xl:text-xs"
            activeProps={{ className: "ring-2 ring-featured-foreground/70" }}
          >
            Featured Products
          </Link>
        </div>

        {open && (
          <div id="mobile-navigation" className="max-h-[calc(100dvh-110px)] overflow-y-auto overscroll-contain md:hidden">
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} className="block border-b border-brand-foreground/10 px-4 py-3 text-sm" activeProps={{ className: "bg-brand-accent font-semibold" }} onClick={() => setOpen(false)}>
                {n.label}
              </Link>
            ))}
            <Button variant="ghost" onClick={() => setCats((value) => !value)} aria-expanded={cats} aria-controls="mobile-categories" className="h-auto w-full justify-between rounded-none border-b border-brand-foreground/10 px-4 py-3 text-brand-foreground">
              Categories <ChevronDown className="h-4 w-4" />
            </Button>
            {cats && <div id="mobile-categories" className="bg-background text-foreground">
              {CATEGORIES.map((category) => <Link key={category.slug} to="/products/$slug" params={{ slug: category.slug }} onClick={() => { setOpen(false); setCats(false); }} className="block border-b border-border px-6 py-3 text-sm hover:bg-muted">{category.name}</Link>)}
            </div>}
            <Link
              to="/featured-products"
              className="block border-b border-brand-foreground/10 bg-featured px-4 py-3 text-sm font-bold text-featured-foreground"
              onClick={() => setOpen(false)}
            >
              Featured Products
            </Link>
            <div className="p-3">
              <WhatsAppButton size="sm" badge={null} className="w-full justify-center" />
              <a href={`mailto:${COMPANY.email}`} className="mt-2 flex min-h-11 items-center justify-center gap-2 text-sm text-brand-foreground"><Mail className="h-4 w-4 shrink-0" />{COMPANY.email}</a>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-footer text-footer-foreground">
      {/* Newsletter / CTA band */}
      <div className="border-b border-white/10 bg-gradient-to-r from-brand to-topbar">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-4 py-8">
          <div>
            <h3 className="font-display text-xl font-semibold text-white md:text-2xl">Need a quote or product advice?</h3>
            <p className="mt-1 text-sm text-white/70">Our specialists respond within one business day.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <WhatsAppButton size="sm" label="WhatsApp Us" badge={null} />
            <Link to="/contact" className="inline-flex items-center rounded-full border border-white/40 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10">
              Contact Sales
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-10 sm:grid-cols-2 lg:grid-cols-[1.35fr_0.7fr_1.1fr_1fr] lg:gap-12 lg:px-8">
        <div className="min-w-0 sm:col-span-2 lg:col-span-1 lg:pr-8">
          <img src={LOWER_LOGO_URL} alt="Zentramed Health — Advancing Healthcare and Humanitarian Solutions" width={1000} height={296} loading="lazy" decoding="async" className="block h-auto w-full max-w-lg object-contain object-left" />
          <p className="mt-10 max-w-lg text-base leading-8 text-footer-muted">Medical supplies, clinical equipment and humanitarian healthcare solutions for hospitals, clinics, NGOs and institutions across Africa.</p>
          <div className="mt-9 flex items-center gap-4 border-t border-footer-border pt-6 font-mono text-xs text-footer-accent"><span className="h-2.5 w-2.5 shrink-0 rounded-full bg-footer-accent" />NAIROBI BASE / REGIONAL DELIVERY</div>
        </div>
        <div className="min-w-0">
          <h4 className="text-sm font-bold uppercase text-footer-foreground">Company</h4>
          <ul className="mt-7 text-base text-footer-muted">
            {NAV.map((n, index) => <li key={n.to} className="border-b border-footer-border last:border-b-0"><Link to={n.to} className="flex items-center gap-4 py-4 transition hover:text-footer-accent"><span className="font-mono text-xs text-footer-accent">{String(index + 1).padStart(2, "0")}</span>{n.label}</Link></li>)}
          </ul>
        </div>
        <div className="min-w-0">
          <h4 className="text-sm font-bold uppercase text-footer-foreground">Clinical Categories</h4>
          <ul className="mt-7 text-base text-footer-muted">
            {CATEGORIES.slice(0, 5).map((c, index) => <li key={c.slug} className="border-b border-footer-border last:border-b-0"><Link to="/products/$slug" params={{ slug: c.slug }} className="flex items-center gap-4 py-4 transition hover:text-footer-accent"><span className="grid h-7 w-7 shrink-0 place-items-center border border-footer-border font-mono text-xs text-footer-accent">{index + 1}</span><span>{c.name}</span></Link></li>)}
          </ul>
        </div>
        <div className="min-w-0">
          <h4 className="text-sm font-bold uppercase text-footer-foreground">Contact Desk</h4>
          <ul className="mt-9 space-y-6 text-base text-footer-muted">
            <li><a href={`https://maps.google.com/?q=${encodeURIComponent(COMPANY.address)}`} target="_blank" rel="noreferrer" className="flex items-start gap-4 hover:text-footer-accent"><MapPin className="mt-1 h-5 w-5 shrink-0 text-footer-accent" /><span>{COMPANY.address}</span></a></li>
            <li className="flex items-start gap-4"><Phone className="mt-1 h-5 w-5 shrink-0 text-footer-accent" /><div>{COMPANY.phones.map((phone) => <a key={phone} href={`tel:${phone.replace(/\s/g, "")}`} className="block font-semibold text-footer-foreground hover:text-footer-accent">{phone}</a>)}</div></li>
            <li><a href={`mailto:${COMPANY.email}`} className="flex items-start gap-4 hover:text-footer-accent"><Mail className="mt-1 h-5 w-5 shrink-0 text-footer-accent" /><span className="break-all">{COMPANY.email}</span></a></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-footer-border">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs text-footer-muted">
          <div>© {new Date().getFullYear()} Zentramed Health. All rights reserved.</div>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/returns-and-refunds" className="hover:text-footer-accent">Returns &amp; refunds</Link>
            <span>{COMPANY.social}</span>
            <span className="hidden h-3 w-px bg-footer-border sm:block" />
            <span>Nairobi · Kenya</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
