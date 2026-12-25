export type Lang = "en" | "bn";
export type T = { en: string; bn: string };
export type Role = "farmer" | "officer" | "buyer";
export type CropId = "rice" | "brinjal" | "potato" | "tomato" | "chilli" | "onion" | "maize" | "mustard";
export type Need = "problem" | "sell" | "plant" | "loan";

export interface User { id: string; name: T; role: Role; district: string; about: T; createdAt: string }
export interface FarmProfile { id: string; userId: string; crop: CropId; landDec: number; district: string; own: boolean; createdAt: string }

/* knowledge records: kept apart from user data */
export interface Crop { id: CropId; kb: string; name: T; yieldPerDec: number; basePrice: number; costPerDec: number; days: number; sow: number[]; spoil: number; risk: 1 | 2 | 3; needs: T; steps: { day: number; t: T }[] }
export interface Problem { id: string; crops: CropId[] | "any"; name: T; signs: string[]; loss: number; urgent: boolean; about: T }
export interface Treatment { id: string; problems: string[]; kind: "hand" | "natural" | "chemical" | "feed"; name: T; how: T; costPerDec: number; effect: number; waitDays: number }
export interface Market { id: string; name: T; district: string; mult: number; fee: number }
export interface Buyer { id: string; userId: string; name: T; district: string; crops: CropId[]; mult: number; minKg: number; payDays: number; pickupKm: number; onTime: number }
export interface Loan { id: string; name: T; about: T; ratePct: number; maxTk: number; papers: string[]; days: number; tied: boolean }
export interface Rule { id: string; name: T; does: T }

export type StepId = "listener" | "book" | "weigher" | "guard";
export interface AgentStep { id: StepId; input: string; output: T }
export interface Fields {
  need: Need | null; crop: CropId | null; otherCrop?: string; signs: string[]; landDec: number | null; qtyKg: number | null;
  days: number | null; district: string | null; money: number | null; month: number | null; many: boolean | null;
  noChem: boolean; cheap: boolean; near: boolean; fast: boolean; sellToo: boolean;
}
export interface Heard { key: string; label: T; value: T; from: "text" | "profile" | "assumed" }
export interface Flag { level: "block" | "warn" | "info"; rule: string; t: T }
export interface Factor { k?: "money" | "safety" | "speed" | "ease"; t: T; pts: number }
export interface Option {
  id: string; ref: string; kind: string; title: T; how: T; net: number; cost: number; wait: number; score: number;
  factors: Factor[]; cites: string[]; blocked?: T; memory?: T; lines: { t: T; tk: number }[]; buyerId?: string; price?: number;
}
export interface Baseline { title: T; net: number }
export type Outcome = "ok" | "ask" | "notsure" | "emergency";
export interface Result {
  outcome: Outcome; fields: Fields; heard: Heard[]; missing: T[]; steps: AgentStep[]; options: Option[]; baseline: Baseline | null;
  diagnosis: { id: string; name: T; about: T; match: number }[]; flags: Flag[]; confidence: number; message: T; ask?: { field: "crop" | "need" | "signs"; q: T };
}

export type Status = "waiting" | "on_hold" | "needs_info" | "approved" | "rejected" | "withdrawn" | "done";
export interface Req {
  id: string; userId: string; text: string; need: Need; crop: CropId | null; result: Result; pickedId: string; finalId: string | null;
  status: Status; urgent: boolean; note: string; createdAt: string; updatedAt: string; decidedBy: string | null; reply?: string; photo?: string;
}
export type DealStatus = "offered" | "accepted" | "declined" | "paid" | "cancelled";
export interface Deal { id: string; reqId: string; farmerId: string; buyerId: string; crop: CropId; qtyKg: number; price: number; status: DealStatus; createdAt: string; updatedAt: string; pool?: string[] }
export interface Cost { id: string; userId: string; crop: CropId; kind: "seed" | "fertiliser" | "medicine" | "labour" | "water" | "transport" | "other" | "sale"; tk: number; date: string; note: string }
export interface Task { id: string; userId: string; t: T; date: string; kind: "plan" | "safety" | "money"; done: boolean; reqId?: string }
export interface Draft { id: string; userId: string; reqId: string; to: T; body: string; status: "draft" | "sent" | "discarded"; createdAt: string }
export type PrefKey = "noChem" | "cheap" | "near" | "fast";
export interface Pref { id: string; userId: string; key: PrefKey; on: boolean; source: "you" | "learned"; createdAt: string }
export interface Note { id: string; role: Role; userId: string | null; t: T; href: string; read: boolean; at: string }
export interface Audit { id: string; at: string; actor: string; role: Role | "system"; action: string; target: string; why: string; before: string; after: string }
export interface PriceReport { id: string; userId: string; crop: CropId; marketId: string; price: number; at: string; odd: boolean }
export interface Weights { money: number; safety: number; speed: number; ease: number }
export interface Rules { weights: Weights; loanHold: number; minConfidence: number; blockUnsafe: boolean }
/** What a buyer is looking for. Farmers growing the crop are told. */
export interface Want { id: string; userId: string; buyerId: string; crop: CropId; kg: number; price: number; at: string; open: boolean }
export interface State {
  v: 1; seq: number; lang: Lang; role: Role; userId: string; farmerId: string; memoryOn: boolean;
  users: User[]; profiles: FarmProfile[]; reqs: Req[]; deals: Deal[]; costs: Cost[]; tasks: Task[]; drafts: Draft[]; prefs: Pref[];
  notes: Note[]; audit: Audit[]; reports: PriceReport[]; rules: Rules; papers: Record<string, string[]>; wants?: Want[];
}
export const NEXT: Record<Status, Status[]> = {
  waiting: ["approved", "rejected", "needs_info", "withdrawn"],
  on_hold: ["approved", "rejected", "needs_info", "withdrawn"],
  needs_info: ["waiting", "withdrawn", "rejected"],
  approved: ["done", "waiting"],
  rejected: ["waiting"],
  withdrawn: [], done: [],
};
