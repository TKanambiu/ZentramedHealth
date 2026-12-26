"""Validate the actual static site output before cPanel upload."""
import json
import re
import sys
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse
from xml.etree import ElementTree as ET

root = Path("dist")
base = "https://www.zentramedhealth.co.ke"
snapshot = json.loads(Path("src/data/public-catalogue.generated.json").read_text())
photo_fallbacks = json.loads(Path("src/data/catalogue-photo-fallbacks.json").read_text())
for original in photo_fallbacks.values():
    assert (root / original["path"].lstrip("/")).is_file(), "Missing verified original photo"

ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
urls = [n.text for n in ET.parse(root / "sitemap.xml").findall(".//s:loc", ns)]
assert len(urls) == len(set(urls)), "Duplicate sitemap URL"
assert len([u for u in urls if "/product/" in u]) == len(snapshot), "Missing product pages"
assert len([u for u in urls if "/supplies/" in u]) == 5, "Missing procurement pages"
assert len([u for u in urls if "/procurement/" in u]) == 7, "Missing facility procurement checklists"
assert base+"/request-quote" in urls and base+"/buying-guides" in urls, "RFQ or guide page missing from sitemap"
assert all(u.startswith(base + "/") and "?" not in u and "/admin" not in u and "/_shell" not in u for u in urls), "Non-public URL in sitemap"

class Document(HTMLParser):
    def __init__(self, source):
        super().__init__(convert_charrefs=True)
        self.canonical, self.description, self.titles, self.headings, self.schemas, self.links = [], [], [], [], [], []
        self.capture, self.buffer = None, ""
        self.feed(source)
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "link" and a.get("rel") == "canonical": self.canonical.append(a.get("href"))
        if tag == "meta" and a.get("name") == "description": self.description.append(a.get("content"))
        if tag == "a" and a.get("href"): self.links.append(a["href"])
        if tag in ("title", "h1") or (tag == "script" and a.get("type") == "application/ld+json"):
            self.capture, self.buffer = tag, ""
    def handle_data(self, data):
        if self.capture: self.buffer += data
    def handle_endtag(self, tag):
        if self.capture == tag:
            if tag == "title": self.titles.append(self.buffer.strip())
            elif tag == "h1": self.headings.append(self.buffer.strip())
            elif tag == "script": self.schemas.append(json.loads(self.buffer))
            self.capture = None

ids = {p["id"]: p for p in snapshot}
titles = []
for url in urls:
    path = urlparse(url).path
    file = root / ("index.html" if path == "/" else path.lstrip("/") + ".html")
    assert file.is_file(), f"Missing output: {path}"
    doc = Document(file.read_text())
    assert doc.canonical == [url], f"Incorrect canonical: {path} {doc.canonical}"
    assert len(doc.description) == 1 and doc.description[0], f"Metadata missing or duplicate: {path}"
    assert len(doc.titles) == 1 and doc.titles[0], f"Title missing: {path}"
    titles.append(doc.titles[0])
    assert doc.headings, f"No crawlable heading: {path}"
    if path.startswith("/procurement/"):
        assert any(l.startswith("/request-quote?package=") for l in doc.links), f"Package quotation link missing: {path}"
    if path.startswith("/product/"):
        assert any(l.startswith("/request-quote?item=") for l in doc.links), f"Product quotation link missing: {path}"
    if path.startswith("/product/"):
        item = next((r for id,r in ids.items() if path.endswith("-"+id)), None)
        assert item and item["name"] in doc.headings, f"Product heading mismatch: {path}"
        assert len(doc.schemas) == 1 and doc.schemas[0]["@type"] == "Product" and doc.schemas[0]["name"] == item["name"] and doc.schemas[0]["url"] == url
        assert "offers" not in doc.schemas[0], "Unverified cached offers"
        if item.get("representative_photo"):
            assert "Representative image (not the exact stock model)" in file.read_text(), "Representative disclosure missing"
            assert "image" not in doc.schemas[0], "Representative image must not be described as specific structured product image"
        assert any("phone=254759228552" in link for link in doc.links), f"Missing WhatsApp link: {path}"
    if path.startswith("/products/"):
        expected = [p for p in snapshot if p["category_slug"] == path.split("/")[-1]]
        for item in expected:
            assert any(l.startswith("/product/") and l.endswith("-"+item["id"]) for l in doc.links), f"Missing internal product link: {item['id']}"
assert len(titles) == len(set(titles)), "Duplicate page titles"
shell = root / "_shell.html"
assert shell.is_file(), "SPA fallback absent"
assert "Sitemap: "+base+"/sitemap.xml" in (root/"robots.txt").read_text()
print(f"Verified {len(urls)} canonical, crawlable URLs, {len(snapshot)} product pages, five procurement pages and correct WhatsApp links; no cached offer/stock claims.")
