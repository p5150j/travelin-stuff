/**
 * Everything in the bag. The /gear page renders the list from GEAR and the
 * wiring diagram from GEAR + WIRES, so one edit here updates both.
 *
 * Each item's photo is public/gear/<id>.webp: grayscale, white ground, 480px
 * square.
 *
 * `at` is the node's [column, row] on the diagram. Power flows left to right;
 * on a phone the whole grid turns on its side and flows top to bottom.
 */

export type GearGroup = "Internet" | "Power" | "Desk" | "Off the clock";

export interface GearItem {
  id: string;
  /** Short name for the diagram node. */
  short: string;
  name: string;
  spec?: string;
  note?: string;
  url?: string;
  group: GearGroup;
  at?: [number, number];
}

/** Things on the diagram that aren't gear you buy. No card in the list. */
export interface RigPoint {
  id: string;
  short: string;
  kind: string;
  at: [number, number];
}

export const GEAR: GearItem[] = [
  {
    id: "starlink",
    short: "Starlink",
    name: "Starlink",
    spec: "Roam plan · 300GB",
    note: "The office. Satellite internet that works where the café wifi doesn't. Sometimes it's plugged into the wall, sometimes it runs on the batteries.",
    url: "https://www.starlink.com/roam",
    group: "Internet",
    at: [3, 0],
  },
  {
    id: "cable",
    short: "75ft dish cable",
    name: "75ft Starlink cable",
    spec: "Gen3 standard replacement cable",
    note: "For when it rains or snows. The dish stays outside, I stay in, hardwired.",
    url: "https://www.amazon.com/dp/B0DRJW3T1L",
    group: "Internet",
    at: [3, 1],
  },
  {
    id: "booster",
    short: "Wifi booster",
    name: "TP-Link RE315 wifi extender",
    spec: "AC1200 dual band",
    note: "A booster is always good.",
    url: "https://www.amazon.com/dp/B08RHD97QY",
    group: "Internet",
    at: [4, 0],
  },
  {
    id: "tailscale",
    short: "Tailscale",
    name: "Tailscale",
    spec: "Private network across every device",
    note: "Tailscale to all my devices and the remote machines.",
    url: "https://tailscale.com",
    group: "Internet",
    at: [5, 2],
  },
  {
    id: "case",
    short: "Hard case",
    name: "Apache 3800 hard case",
    spec: "Watertight, custom foam",
    url: "https://www.amazon.com/dp/B079KTVRC9",
    group: "Internet",
  },
  {
    id: "banks",
    short: "Power banks ×5",
    name: "INIU 27,000mAh laptop power bank, ×5",
    spec: "140W USB-C",
    note: "I carry five. They're plane safe.",
    url: "https://www.amazon.com/dp/B0CB1FWNMK",
    group: "Power",
    at: [1, 0],
  },
  {
    id: "dc",
    short: "USB-C → DC",
    name: "USB-C to DC adapter kit",
    spec: "100W PD, 5.5×2.1 plug",
    note: "Runs the Starlink straight off a battery pack.",
    url: "https://www.amazon.com/dp/B0C6DSS97R",
    group: "Power",
    at: [2, 0],
  },
  {
    id: "solar",
    short: "200W solar",
    name: "Renogy 200W portable solar panel",
    spec: "Folds to backpack size",
    note: "Extra protection on an island. When there's a brownout, you charge every battery bank in the day so you can work at night.",
    url: "https://www.amazon.com/dp/B0F4J9WFY8",
    group: "Power",
    at: [0, 0],
  },
  {
    id: "socket",
    short: "Light socket outlet",
    name: "Light socket outlet adapter",
    spec: "E26/E27, three outlets",
    note: "In a city brownout there's normally one emergency light that has backup power but no outlet. This screws in where the bulb goes.",
    url: "https://www.amazon.com/dp/B0B2RFFTLM",
    group: "Power",
    at: [0, 2],
  },
  {
    id: "strip",
    short: "Voltage converter",
    name: "International power strip with voltage converter",
    spec: "300W · 3 outlets · USB and USB-C · plug adapters",
    note: "One strip for every country's wall.",
    url: "https://www.amazon.com/dp/B076S2WGYL",
    group: "Power",
    at: [1, 2],
  },
  {
    id: "laptop",
    short: "2 × MacBook Pro",
    name: "MacBook Pro, ×2",
    spec: "The 16-inch and the small one",
    url: "https://www.apple.com/macbook-pro/",
    group: "Desk",
    at: [4, 2],
  },
  {
    id: "ipad",
    short: "iPad Pro",
    name: "iPad Pro, the big one",
    spec: "With the magnetic folding stand",
    url: "https://www.apple.com/ipad-pro/",
    group: "Desk",
  },
  {
    id: "airpods",
    short: "AirPods",
    name: "AirPods and AirPods Max",
    spec: "The small ones and the big chunky ones",
    url: "https://www.apple.com/airpods/",
    group: "Desk",
    at: [4, 3],
  },
  {
    id: "hub",
    short: "USB-C hub",
    name: "Acer 6-in-1 USB-C hub",
    spec: "Ethernet · HDMI 4K · USB-A and USB-C · 100W pass-through",
    note: "The dock. Ethernet, monitors, mouse and keyboard all plug into it, and one cable goes to the laptop.",
    url: "https://www.amazon.com/dp/B0G81K4C12",
    group: "Desk",
    at: [3, 2],
  },
  {
    id: "dual",
    short: "Dual 15.6\" screens",
    name: "InnoView dual portable monitor",
    spec: "2 × 15.6\" 1080p, stacked, folds flat",
    url: "https://www.amazon.com/dp/B0DS4N8YJT",
    group: "Desk",
    at: [3, 3],
  },
  {
    id: "acer",
    short: "27\" touchscreen",
    name: "Acer UT272 touchscreen monitor",
    spec: "27\" 1080p touch",
    url: "https://www.cdw.com/product/acer-ut272-bmipzx-27-inch-full-hd-touchscreen-monitor/8408692",
    group: "Desk",
    at: [2, 3],
  },
  {
    id: "keyboard",
    short: "Keychron K2",
    name: "Keychron K2 keyboard",
    spec: "75% wireless mechanical, brown switches",
    url: "https://www.amazon.com/dp/B07QBPDWLS",
    group: "Desk",
    at: [0, 3],
  },
  {
    id: "mouse",
    short: "G305 mouse",
    name: "Logitech G305 wireless mouse",
    spec: "Lightspeed wireless",
    url: "https://www.amazon.com/dp/B07CMS5Q6P",
    group: "Desk",
    at: [1, 3],
  },
  {
    id: "pad",
    short: "Desk mat",
    name: "XL desk mat",
    spec: "31.5 × 11.8in, topographic lines",
    url: "https://www.amazon.com/dp/B0C3ZYQPZY",
    group: "Desk",
  },
  {
    id: "roku",
    short: "Roku stick",
    name: "Roku Streaming Stick 4K",
    note: "Keep your normal media, with your passwords. Plug it into whatever TV the apartment has.",
    url: "https://www.amazon.com/dp/B09BKCDXZC",
    group: "Off the clock",
    at: [5, 0],
  },
  {
    id: "bands",
    short: "Resistance bands",
    name: "Resistance bands with door anchor",
    note: "Stay fit no matter how long the layover is.",
    url: "https://www.amazon.com/dp/B0CHMJSDWR",
    group: "Off the clock",
  },
];

export const RIG_POINTS: RigPoint[] = [
  { id: "wall", short: "The wall", kind: "Grid", at: [0, 1] },
];

export type WireKind = "power" | "data" | "video";

/**
 * [from, to, kind, late]. Desk gear hangs off the hub's bottom edge as one bus,
 * so those wires run hub → device. `late` wires turn in the last gap before
 * their target instead of halfway, to get past whatever sits in between.
 */
export const WIRES: [string, string, WireKind, "late"?][] = [
  ["solar", "banks", "power"],
  ["wall", "strip", "power"],
  ["socket", "strip", "power"],
  ["strip", "banks", "power"],
  ["strip", "hub", "power"],
  ["hub", "laptop", "power"],
  ["banks", "dc", "power"],
  ["dc", "starlink", "power"],
  ["strip", "starlink", "power", "late"],
  ["starlink", "booster", "data"],
  ["starlink", "cable", "data"],
  ["cable", "hub", "data"],
  ["booster", "laptop", "data"],
  ["booster", "roku", "data"],
  ["laptop", "tailscale", "data"],
  ["hub", "dual", "video"],
  ["hub", "acer", "video"],
  ["hub", "mouse", "video"],
  ["hub", "keyboard", "video"],
  ["laptop", "airpods", "video"],
];

export const GEAR_GROUPS: GearGroup[] = ["Internet", "Power", "Desk", "Off the clock"];
