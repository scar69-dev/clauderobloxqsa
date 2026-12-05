// Alexander (Babylon, June 323 BC) — cast looks. Generic period costume, no real portraits.
import { Look } from "../../style/puppet";

const SANDAL = "#5a3a1e";
/** Alexander in armour: linen cuirass, crimson tunic, purple cloak, golden curls, white royal diadem */
export const alex: Look = { skin: "#f7d6b4", body: "#f1e6c8", outfit: "armor", shirt: "#e2cf9e", collar: "#b8893f", skirt: "#b8243a", skirtLen: 0.36, cape: "#6a2a96", hair: "curls", hairColor: "#cf9440", diadem: "#fbf8ef", shoe: SANDAL };
/** Alexander in bed: plain white sleeping tunic */
export const alexBed: Look = { ...alex, outfit: "shirt", body: "#f4efe2", cape: undefined, skirt: undefined };
const soldier = (skin: string, crest: string, beard?: string, skirt = "#b02a2a"): Look => ({ skin, body: "#ece0c0", outfit: "armor", shirt: "#d7c393", collar: "#8d5d2c", skirt, skirtLen: 0.34, helmet: "#c9913c", crest, beard, shoe: SANDAL });
export const soldiers: Look[] = [
  soldier("#f2cca6", "#c8202e"), soldier("#e0ad84", "#f2efe6", "#3a2416"), soldier("#f6d8ba", "#c8202e", undefined, "#2f5fae"), soldier("#c98f62", "#1f1f2a", "#1c120c"),
  soldier("#f0c9a2", "#f2efe6"), soldier("#e6b48c", "#c8202e", "#5a3a22", "#2f5fae"), soldier("#f4d2b0", "#1f1f2a"), soldier("#d9a074", "#f2efe6", "#2a1a10"),
];
/** bodyguards at the bedchamber doors */
export const guardA: Look = { ...soldier("#f0c9a2", "#f6f3ea"), cape: "#a3202e" };
export const guardB: Look = { ...soldier("#e3b088", "#f6f3ea", "#3a2416"), cape: "#a3202e" };
/** generals: one cloak colour each so they read across scenes */
export const perdiccas: Look = { skin: "#f1cba6", body: "#c99b4a", outfit: "armor", shirt: "#b07f34", collar: "#6b4420", skirt: "#7a1f2a", skirtLen: 0.36, cape: "#2457a8", hair: "short", hairColor: "#2e1c10", beard: "#2e1c10", shoe: SANDAL };
export const ptolemy: Look = { skin: "#eec39c", body: "#e9ddbd", outfit: "armor", shirt: "#cbb47c", collar: "#6e4a24", skirt: "#1f7a5e", skirtLen: 0.36, cape: "#159a7a", hair: "short", hairColor: "#20150d", shoe: SANDAL };
export const seleucus: Look = { skin: "#e8b991", body: "#d9c9a0", outfit: "armor", shirt: "#b89a5c", collar: "#5a3a1c", skirt: "#8a3a12", skirtLen: 0.36, cape: "#d0561e", hair: "curls", hairColor: "#1b120c", beard: "#1b120c", shoe: SANDAL };
export const antipater: Look = { skin: "#f0c8a4", body: "#dcd2bc", outfit: "armor", shirt: "#a8a08a", collar: "#4a3a2a", skirt: "#4a4a62", skirtLen: 0.36, cape: "#5d5d78", hair: "grey", beard: "#c6c6d0", age: 0.5, shoe: SANDAL };
export const generals = [perdiccas, ptolemy, seleucus, antipater];
/** court */
export const physician: Look = { skin: "#f0caa6", body: "#f1ead8", outfit: "robe", shirt: "#d8ccb0", skirt: "#f1ead8", skirtLen: 1, hair: "elder", hairColor: "#e4e4ec", beard: "#e4e4ec", ears: true, age: 0.6, shoe: SANDAL };
export const servant: Look = { skin: "#c58c5c", body: "#2f9e8e", outfit: "shirt", skirt: "#2f9e8e", skirtLen: 0.5, hair: "short", hairColor: "#1a1410", shoe: SANDAL };
export const roxana: Look = { skin: "#f0c8a0", body: "#1d6fae", outfit: "robe", shirt: "#e8b84a", skirt: "#1d6fae", skirtLen: 1, hair: "long", hairColor: "#1d120c", tiara: "#ffd34a", belly: 1, shoe: "#c8913c" };
