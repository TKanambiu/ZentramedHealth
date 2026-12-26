export type ProcurementPackage = {
  slug: string;
  title: string;
  intro: string;
  checklist: string[];
  items: string[];
};

export const procurementPackages: ProcurementPackage[] = [
  {
    "slug": "clinic-consultation-room",
    "title": "Clinic consultation room",
    "intro": "A starting checklist for setting up or refreshing a consultation room.",
    "checklist": [
      "List the measurements and examinations the room needs to support.",
      "Confirm cuff sizes, units of measurement and the exact model with the clinical team.",
      "Check available space, power and cleaning requirements."
    ],
    "items": [
      "Omron M2 BP Machine",
      "Extra Large BP Cuff",
      "Digital Thermometer",
      "Digital Height & Weight Scale",
      "LED Adjustable Examination Lamp",
      "Doctor’s Stool"
    ]
  },
  {
    "slug": "laboratory",
    "title": "Laboratory setup",
    "intro": "A starting checklist for planning the bench, sample workflow and equipment support.",
    "checklist": [
      "List the planned tests and sample types before selecting instruments.",
      "Confirm bench space, electrical supply and any temperature requirements.",
      "Specify required accessories, consumables, commissioning and service support."
    ],
    "items": [
      "Olympus Microscope CX23",
      "Electronic Lab Centrifuge 4000RPM",
      "Laboratory Refrigerator",
      "Fridge Thermometer",
      "Vacutainer Tubes (Red / Yellow / Purple)",
      "Stool Container"
    ]
  },
  {
    "slug": "maternity",
    "title": "Maternity and newborn area",
    "intro": "A starting checklist for preparing space, measurement equipment and bedside supplies.",
    "checklist": [
      "Separate maternal consultation, delivery and newborn-area requirements.",
      "Confirm scale units, physical layout, cleaning and privacy arrangements.",
      "Have the maternity and biomedical teams confirm equipment selection and service requirements."
    ],
    "items": [
      "Digital Baby Scale",
      "4 Fold Ward Screen",
      "LED Adjustable Examination Lamp",
      "Pino Tex Underpads 60 × 90 cm (Pack of 30)",
      "Pedal Bins"
    ]
  },
  {
    "slug": "ward",
    "title": "Ward setup",
    "intro": "A starting checklist for beds, bedside furniture and ward support. It is not an ICU specification.",
    "checklist": [
      "Record bed count, room measurements and clearances for movement.",
      "Confirm mattress sizes and compatibility with the selected bed frames.",
      "Agree on cleaning, privacy, maintenance and spare-parts requirements."
    ],
    "items": [
      "2 Crank ABS Hospital Bed",
      "Ward Bed with Mattress",
      "Hospital Bed Sheet",
      "Bedside Cabinet",
      "3 Fold Ward Screen",
      "3 Shelf Medicine Trolley"
    ]
  },
  {
    "slug": "workplace-first-aid",
    "title": "Workplace first aid",
    "intro": "A starting checklist for workplace first-aid supplies and how to keep them ready.",
    "checklist": [
      "Use the site risk assessment and headcount to decide placement and quantities.",
      "Check the exact contents, per-item units and expiry dates of any stocked kit.",
      "Assign responsibility for inspections and replacing used or expired supplies."
    ],
    "items": [
      "First Aid Box",
      "First Aid Kit (Stocked)",
      "Crepe Bandage (2 inches)",
      "Absorbent Cotton Balls (500 g)",
      "Safety Goggles",
      "Disposable Nitrile Blend Gloves"
    ]
  },
  {
    "slug": "humanitarian-relief",
    "title": "Humanitarian relief supplies",
    "intro": "A starting checklist for assembling relief supplies around household needs and programme specifications.",
    "checklist": [
      "Use the programme specification to set sizes, pack quantities and model requirements.",
      "Confirm batch labels, storage needs and distribution-unit markings.",
      "Set delivery points and check packaging, documentation and lead times before ordering."
    ],
    "items": [
      "Olyset Mosquito Net",
      "PermaNet 2.0 Mosquito Net",
      "Relief Foam Mattress",
      "Relief Blanket",
      "Tarpaulin",
      "S.Health 280 mm Sanitary Pads (Minimum 10 Cartons)"
    ]
  },
  {
    "slug": "pharmacy-supplies",
    "title": "Pharmacy and homecare supplies",
    "intro": "A checklist for selected non-medicine supplies listed in the catalogue. It does not cover licensing or medicines.",
    "checklist": [
      "Record sizes, pack units and exact variants so replenishment orders match.",
      "Check strip and device compatibility against the exact model label where applicable.",
      "Separate shelf stock from items you plan to source only on request."
    ],
    "items": [
      "Pill Organizer",
      "Pill Crusher",
      "Adult Diapers",
      "Pino Tex Underpads 60 × 90 cm (Pack of 30)",
      "Crutches",
      "Four-Legged Walking Stick"
    ]
  }
];
