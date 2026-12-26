import { test, expect } from "bun:test";
import { parseQuoteCsv, productMatches, quotationText, restoreDraft, safeQuantity } from "../src/lib/rfq";
import { procurementPackages } from "../src/data/procurement-packages";
import { productGuides } from "../src/data/product-guides";
import snapshot from "../src/data/public-catalogue.generated.json";

test("imports valid quotations locally without sending", () => {
  expect(parseQuoteCsv('Product,Quantity,Notes\r\nOlyset Mosquito Net,2000,"white, 4x6"\r\nCustom item,2,"size \"\"L\"\""')).toEqual([
    {name:"Olyset Mosquito Net",quantity:2000,notes:"white, 4x6"},
    {name:"Custom item",quantity:2,notes:'size "L"'},
  ]);
  expect(()=>parseQuoteCsv("Product,Quantity\nNet,0")).toThrow();
  expect(()=>parseQuoteCsv("Wrong,Quantity\nNet,3")).toThrow();
  expect(()=>parseQuoteCsv('Product,Quantity\n"Open quote,5')).toThrow();
  expect(safeQuantity(1.5)).toBeUndefined();
  expect(safeQuantity(1000000)).toBe(1000000);
});
test("query aliases preserve product type distinctions", () => {
  expect(productMatches("Hairnet / Head Cap","PPE & Protective Wear","  hair cover ")).toBe(true);
  expect(productMatches("Generic BP Machine","Monitoring & Homecare","blood pressure monitor")).toBe(true);
  expect(productMatches("Pill Crusher","Monitoring & Homecare","pill cutter")).toBe(false);
});
test("quotation text and saved drafts validate product lines", () => {
  const rows=[{key:"abc",name:"Generic BP Machine",quantity:5,notes:"Arm type"}];
  const text=quotationText(rows,"Test Facility","");
  expect(text).toContain("Website RFQ");
  expect(text).toContain("Generic BP Machine — Qty: 5 (Arm type)");
  expect(restoreDraft(JSON.stringify(rows))).toEqual(rows);
  expect(restoreDraft('{"not":"a list"}')).toEqual([]);
  expect(restoreDraft(JSON.stringify([{...rows[0],quantity:0}]))).toEqual([]);
});
test("procurement checklists and sourced notes use unique currently published names", () => {
  const names=new Set(snapshot.map(p=>p.name));
  expect(procurementPackages.length).toBe(7);
  for(const p of procurementPackages) {
    expect(new Set(p.items).size).toBe(p.items.length);
    expect(p.items.every(n=>names.has(n))).toBe(true);
  }
  for(const [name,guide] of Object.entries(productGuides)) {
    expect(names.has(name)).toBe(true);
    expect(guide.source.startsWith("https://")).toBe(true);
    expect(guide.checklist.length).toBeGreaterThan(0);
  }
});
