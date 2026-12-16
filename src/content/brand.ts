export interface ServiceItem {
  id: string;
  name: string;
  shortName: string;
  durationMin: number;
  priceFrom: number;
  priceLabel: string;
  description: string;
  chapterId?: string;
}

export interface MockPlate {
  plate: string;
  year: number;
  make: string;
  model: string;
}

export interface LoyaltyTier {
  id: "deckhand" | "navigator" | "captain";
  name: string;
  minPoints: number;
  perks: string[];
  accent: string;
}

export interface LoyaltyReward {
  id: string;
  name: string;
  pointsCost: number;
  description: string;
}

export interface VisitRecord {
  id: string;
  date: string;
  services: string[];
  vehicle: string;
  pointsEarned: number;
  totalFrom: number;
}

export interface ChapterCopy {
  id: string;
  number: string;
  label: string;
  eyebrow: string;
  headline: string;
  body: string;
  serviceId?: string;
  ctaLabel?: string;
}

export const BRAND = {
  name: "Saltline Garage",
  shortName: "SALTLINE",
  tagline: "Every part has a story.",
  city: "Halifax, Nova Scotia",
  address: "2140 Barrington St, Halifax, NS B3K 2W6",
  phone: "(902) 555-0148",
  email: "service@saltlinegarage.ca",
  timezone: "America/Halifax",
  hours: {
    weekday: { label: "Mon – Fri", open: 8, close: 18, display: "8:00 AM – 6:00 PM" },
    saturday: { label: "Saturday", open: 9, close: 15, display: "9:00 AM – 3:00 PM" },
    sunday: { label: "Sunday", closed: true, display: "Closed" },
  },
  hero: {
    preLine: "Salt. Snow. Potholes. Repeat.",
    headline: "The Atlantic is hard on your car. We take it apart so you don't have to.",
    subcopy:
      "Honest mechanical work built for Nova Scotia winters. Scroll to inspect every component from lug nut to strut.",
    nextSlotLabel: "Next free slot: Thu 9:30",
    nextSlotDayOffset: 2,
    nextSlotTime: "09:30",
  },
  reassemblyLine: "Put back better than we found it.",
  footerCredits: [
    "Studio & Workshop HDRIs and Garage Floor texture via Poly Haven (CC0).",
  ],
} as const;

export const SERVICES: ServiceItem[] = [
  {
    id: "tire-swap",
    name: "Tire swap and storage",
    shortName: "Tire Swap & Storage",
    durationMin: 45,
    priceFrom: 89,
    priceLabel: "from $89",
    description:
      "Seasonal changeover, torque-wrench star tightening, tread-depth check, and climate-controlled off-season storage.",
    chapterId: "tires",
  },
  {
    id: "brake-inspection",
    name: "Brake inspection",
    shortName: "Brake Inspection",
    durationMin: 30,
    priceFrom: 0,
    priceLabel: "Free",
    description:
      "Full caliper slide check, rotor runout measurement, pad thickness gauge, and fluid moisture test.",
    chapterId: "brakes",
  },
  {
    id: "brake-pads",
    name: "Brake pads",
    shortName: "Brake Pads & Rotors",
    durationMin: 90,
    priceFrom: 189,
    priceLabel: "from $189",
    description:
      "Salt-resistant coated rotors, ceramic or semi-metallic pads, and hardware cleaned and lubricated.",
    chapterId: "brakes",
  },
  {
    id: "wheel-alignment",
    name: "Wheel alignment",
    shortName: "Wheel Alignment",
    durationMin: 60,
    priceFrom: 119,
    priceLabel: "from $119",
    description:
      "Four-wheel laser toe, camber, and caster calibration after Halifax pothole season.",
    chapterId: "suspension",
  },
  {
    id: "oil-filter",
    name: "Oil and filter",
    shortName: "Oil & Filter",
    durationMin: 30,
    priceFrom: 79,
    priceLabel: "from $79",
    description:
      "Full synthetic cold-weather oil, OEM-grade filter, underbody salt-wash inspection, and fluid top-up.",
    chapterId: "diagnostics",
  },
  {
    id: "diagnostics-scan",
    name: "Diagnostics scan",
    shortName: "Diagnostics Scan",
    durationMin: 45,
    priceFrom: 99,
    priceLabel: "from $99",
    description:
      "OBD-II live telemetry, battery load test, charging system check, and clear plain-English report.",
    chapterId: "diagnostics",
  },
  {
    id: "seasonal-check",
    name: "Seasonal check",
    shortName: "Seasonal Check",
    durationMin: 30,
    priceFrom: 49,
    priceLabel: "from $49",
    description:
      "32-point pre-winter or spring thaw inspection covering battery, wipers, belts, and rust protection.",
  },
];

export const MOCK_PLATES: MockPlate[] = [
  { plate: "HFX 412", year: 2021, make: "Subaru", model: "Crosstrek" },
  { plate: "NSX 889", year: 2019, make: "Toyota", model: "RAV4" },
  { plate: "BLU 204", year: 2022, make: "Honda", model: "CR-V" },
  { plate: "ATL 731", year: 2018, make: "Mazda", model: "CX-5" },
  { plate: "SLG 105", year: 2023, make: "Volkswagen", model: "Golf R" },
];

export const LOYALTY_TIERS: LoyaltyTier[] = [
  {
    id: "deckhand",
    name: "Deckhand",
    minPoints: 0,
    accent: "#C9D1D9",
    perks: ["Birthday month bonus (+150 pts)", "Digital service logbook"],
  },
  {
    id: "navigator",
    name: "Navigator",
    minPoints: 1500,
    accent: "#6FD3C1",
    perks: [
      "Free winter tire storage",
      "Priority morning booking slots",
      "Birthday month bonus (+150 pts)",
    ],
  },
  {
    id: "captain",
    name: "Captain",
    minPoints: 5000,
    accent: "#FF5A1F",
    perks: [
      "Free seasonal check twice a year",
      "Loaner car when available",
      "Free winter tire storage & priority slots",
    ],
  },
];

export const LOYALTY_REWARDS: LoyaltyReward[] = [
  {
    id: "wiper-blades",
    name: "Free wiper blades",
    pointsCost: 300,
    description: "Pair of winter-grade beam wiper blades installed at your next visit.",
  },
  {
    id: "brake-discount",
    name: "$25 off brakes",
    pointsCost: 800,
    description: "Instant $25 credit toward any pad or rotor replacement.",
  },
  {
    id: "alignment-check",
    name: "Free alignment check",
    pointsCost: 1200,
    description: "Full laser suspension geometry check with printed spec sheet.",
  },
];

export const MOCK_MEMBER = {
  name: "Jordan MacLeod",
  memberId: "SLG-M-2048",
  points: 2180,
  visits: [
    {
      id: "v-1",
      date: "2026-10-14",
      services: ["Tire swap and storage"],
      vehicle: "2021 Subaru Crosstrek",
      pointsEarned: 890,
      totalFrom: 89,
    },
    {
      id: "v-2",
      date: "2026-07-02",
      services: ["Oil and filter", "Seasonal check"],
      vehicle: "2021 Subaru Crosstrek",
      pointsEarned: 1280,
      totalFrom: 128,
    },
    {
      id: "v-3",
      date: "2026-04-11",
      services: ["Wheel alignment"],
      vehicle: "2021 Subaru Crosstrek",
      pointsEarned: 1190,
      totalFrom: 119,
    },
    {
      id: "v-4",
      date: "2025-11-08",
      services: ["Brake inspection", "Oil and filter"],
      vehicle: "2021 Subaru Crosstrek",
      pointsEarned: 790,
      totalFrom: 79,
    },
  ] as VisitRecord[],
};

export const CHAPTERS: ChapterCopy[] = [
  {
    id: "hero",
    number: "00 / STUDIO",
    label: "Overview",
    eyebrow: "Halifax, Nova Scotia",
    headline: BRAND.hero.headline,
    body: BRAND.hero.subcopy,
  },
  {
    id: "disassembly",
    number: "01 / EXPLODED",
    label: "Disassembly",
    eyebrow: "Every part has a story",
    headline: "Nine assemblies. One Atlantic winter.",
    body: "From chrome lug nuts to the strut tower, harbour salt and freeze-thaw cycles test every tolerance. We inspect the whole corner, never just the symptom.",
  },
  {
    id: "tires",
    number: "02 / TIRES",
    label: "Tires",
    eyebrow: "Grip below 7°C",
    headline: "Winter rubber, torqued to spec.",
    body: "Zig-zag sipes clear slush and brine. We measure every groove, balance on the road-force rig, and store your off-season set in a dry bay.",
    serviceId: "tire-swap",
    ctaLabel: "Book this",
  },
  {
    id: "brakes",
    number: "03 / BRAKES",
    label: "Brakes",
    eyebrow: "Stopping power",
    headline: "Heat, brine, and millimetre precision.",
    body: "Coastal humidity seizes caliper slides faster than mileage wears pads. We service the hardware, measure pad depth down to the millimetre, and bed coated rotors.",
    serviceId: "brake-pads",
    ctaLabel: "Book this",
  },
  {
    id: "suspension",
    number: "04 / SUSPENSION",
    label: "Suspension",
    eyebrow: "Pothole recovery",
    headline: "Laser-true alignment after the spring thaw.",
    body: "One sharp curb or frost heave knocks toe and camber out of spec—scrubbing tread and pulling the wheel. We compress, inspect, and laser-align all four corners.",
    serviceId: "wheel-alignment",
    ctaLabel: "Book this",
  },
  {
    id: "diagnostics",
    number: "05 / DIAGNOSTICS",
    label: "Diagnostics",
    eyebrow: "Telemetry & oil",
    headline: "X-ray clarity before a wrench turns.",
    body: "Live battery load, oil life telemetry, and fault-code scanning pinpoint what's actually wearing—so you never pay for guesswork.",
    serviceId: "diagnostics-scan",
    ctaLabel: "Book this",
  },
  {
    id: "reassembly",
    number: "06 / REASSEMBLY",
    label: "Reassembly",
    eyebrow: "Star pattern · 110 Nm",
    headline: BRAND.reassemblyLine,
    body: "Every fastener returns in calibrated star sequence, torqued to factory spec and logged to your Saltline Card.",
  },
];
