"""Validate the actual static site output before cPanel upload."""
import json
import re
import sys
from collections import Counter, deque
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse
from xml.etree import ElementTree as ET

root = Path("dist")
base = "https://www.zentramedhealth.co.ke"
snapshot = json.loads(Path("src/data/public-catalogue.generated.json").read_text())
content = json.loads(Path("src/data/product-content.json").read_text())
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
assert base+"/returns-and-refunds" in urls, "Returns policy missing from sitemap"
assert all(u.startswith(base + "/") and "?" not in u and "/admin" not in u and "/_shell" not in u for u in urls), "Non-public URL in sitemap"

class Document(HTMLParser):
    def __init__(self, source):
        super().__init__(convert_charrefs=True)
        self.canonical, self.description, self.titles, self.headings, self.schemas, self.links = [], [], [], [], [], []
        self.visible_text = []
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
        if self.capture != "script": self.visible_text.append(data)
    def handle_endtag(self, tag):
        if self.capture == tag:
            if tag == "title": self.titles.append(self.buffer.strip())
            elif tag == "h1": self.headings.append(self.buffer.strip())
            elif tag == "script": self.schemas.append(json.loads(self.buffer))
            self.capture = None

ids = {p["id"]: p for p in snapshot}
titles = []
page_paths = {urlparse(u).path for u in urls}
links_by_path = {}
shown_content = 0
exact_content = {id:row for id,row in content.items() if id in ids and row["name"] == ids[id]["name"]}
if len(exact_content) != len(content): print("Curated data skipped for removed/renamed entries:", sorted(set(content)-set(exact_content)))
assert len({row["description"] for row in content.values()}) == len(content), "Duplicate curated descriptions"
assert all(set(row) <= {"name","description","specs"} for row in content.values()), "Private source, unverified model or pricing leaked into curated public data"
for url in urls:
    path = urlparse(url).path
    file = root / ("index.html" if path == "/" else path.lstrip("/") + ".html")
    assert file.is_file(), f"Missing output: {path}"
    doc = Document(file.read_text())
    crawlable = set()
    for link in doc.links:
        u = urlparse(link)
        if u.query or (u.netloc and u.netloc != urlparse(base).netloc) or (u.scheme and u.scheme not in ("http","https")): continue
        if not u.path.startswith("/"): continue
        target = u.path.rstrip("/") or "/"
        if target in page_paths and target != path: crawlable.add(target)
    links_by_path[path] = crawlable
    assert doc.canonical == [url], f"Incorrect canonical: {path} {doc.canonical}"
    assert len(doc.description) == 1 and doc.description[0], f"Metadata missing or duplicate: {path}"
    assert len(doc.titles) == 1 and doc.titles[0], f"Title missing: {path}"
    titles.append(doc.titles[0])
    assert doc.headings, f"No crawlable heading: {path}"
    assert "/returns-and-refunds" in doc.links, f"Returns footer link absent: {path}"
    if path == "/returns-and-refunds":
        assert "/contact" in doc.links and "mailto:info@zentramedhealth.co.ke" in doc.links, "Returns contact unavailable"
    if path.startswith("/procurement/"):
        assert any(l.startswith("/request-quote?package=") for l in doc.links), f"Package quotation link missing: {path}"
    if path.startswith("/product/"):
        assert any(l.startswith("/request-quote?item=") for l in doc.links), f"Product quotation link missing: {path}"
    if path.startswith("/product/"):
        item = next((r for id,r in ids.items() if path.endswith("-"+id)), None)
        assert item and item["name"] in doc.headings, f"Product heading mismatch: {path}"
        assert len(doc.schemas) == 1 and doc.schemas[0]["@type"] == "Product" and doc.schemas[0]["name"] == item["name"] and doc.schemas[0]["url"] == url
        assert "offers" not in doc.schemas[0], "Unverified cached offers"
        if item["id"] in exact_content:
            copy = exact_content[item["id"]]
            assert doc.schemas[0]["description"] == copy["description"], f"Missing curated structured description: {path}"
            assert copy["description"] in doc.visible_text, f"Missing curated visible description: {path}"
            assert "id=\"product-description\"" in file.read_text(), f"Curated content section absent: {path}"
            assert len(doc.description[0]) <= 160 and "Kenya" in doc.description[0], f"Curated metadata not concise and locally relevant: {path}"
            for spec in copy["specs"]: assert spec["value"] in doc.visible_text, f"Missing visible detail for {path}"
            shown_content += 1
        if item.get("representative_photo"):
            assert "Representative image (not the exact stock model)" in file.read_text(), "Representative disclosure missing"
            assert "image" not in doc.schemas[0], "Representative image must not be described as specific structured product image"
        assert any("phone=254759228552" in link for link in doc.links), f"Missing WhatsApp link: {path}"
    if path.startswith("/products/"):
        expected = [p for p in snapshot if p["category_slug"] == path.split("/")[-1]]
        for item in expected:
            assert any(l.startswith("/product/") and l.endswith("-"+item["id"]) for l in doc.links), f"Missing internal product link: {item['id']}"
assert len(titles) == len(set(titles)), "Duplicate page titles"
assert shown_content == len(exact_content), "Not all exact curated records rendered"
# Verify the network is crawlable from the home page using actual static anchor markup.
distances = {"/": 0}; queue = deque(["/"])
while queue:
    path = queue.popleft()
    for target in links_by_path[path]:
        if target not in distances:
            distances[target] = distances[path] + 1
            queue.append(target)
assert set(distances) == page_paths, f"Canonical orphan URLs: {page_paths - set(distances)}"
assert all(distances[path]<=2 for path in page_paths if path.startswith("/product/")), "Product requires more than two crawlable clicks from homepage"
assert {path for path in page_paths if path.startswith("/supplies/")} <= links_by_path["/"], "Home procurement links missing"
priority_ids = ["2383773d-b1ac-450b-aec1-048e4d7bc456","44b677a7-0b18-47ce-a11a-0f20ea5e92ec","7ef4b229-be89-4969-97db-1a4cc400f7a7","03815dd8-1868-4a16-a31e-2a195e645614","4b3db88b-534e-45e6-970b-7636adc79803","0b7fc807-0814-48ad-83c8-41d34d1e18df","6069761f-1a69-4ef3-a83c-d2e25134e8ce","4ab15f96-37f9-4ab6-ab8d-0f0a512d32c4","efac06ee-f097-4350-909d-95a5c00e36f1"]
for id in priority_ids:
    if id in ids: assert any(path.endswith("-"+id) for path in links_by_path["/"]), f"Home priority link absent: {id}"
print(f"Verified static homepage crawl reachability: all {len(distances)} URLs; {sum(path.startswith('/product/') and depth==1 for path,depth in distances.items())} directly linked product pages; {shown_content} curated descriptions and details rendered.")
shell = root / "_shell.html"
assert shell.is_file(), "SPA fallback absent"
assert "Sitemap: "+base+"/sitemap.xml" in (root/"robots.txt").read_text()
print(f"Verified {len(urls)} canonical, crawlable URLs, {len(snapshot)} product pages, five procurement pages and correct WhatsApp links; no cached offer/stock claims.")
