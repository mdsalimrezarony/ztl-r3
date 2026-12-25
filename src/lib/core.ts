import { bnDigits, clean, DEFAULT_RULES, MAX_TEXT, num, redact, run, tk, type Ctx } from "./agents";
import { BUYERS, crop, CROPS, DISTRICTS, LOANS, MARKETS, priceHistory, TREATS, km } from "./kb";
import { NEXT, type Audit, type Cost, type CropId, type Deal, type DealStatus, type FarmProfile, type Fields, type Option, type PrefKey, type Req, type Result, type Role, type Rules, type State, type Status, type T, type User } from "./types";

const t = (en: string, bn: string): T => ({ en, bn });
export interface Out { s: State; ok: boolean; msg: T; id?: string }
export const addDays = (iso: string, d: number) => new Date(new Date(iso).getTime() + d * 864e5).toISOString();
const bad = (s: State, en: string, bn: string, id?: string): Out => ({ s, ok: false, msg: t(en, bn), id });
const copy = (s: State): State => structuredClone(s);
const nid = (s: State, p: string) => `${p}-${100 + ++s.seq}`;

export const STATUS: Record<Status, T> = {
  waiting: t("Waiting for officer", "কর্মকর্তার অপেক্ষায়"), on_hold: t("Held for safety check", "নিরাপত্তা যাচাইয়ে থামানো"), needs_info: t("Officer has a question", "কর্মকর্তার প্রশ্ন আছে"),
  approved: t("Approved", "অনুমোদিত"), rejected: t("Not approved", "অনুমোদন হয়নি"), withdrawn: t("Taken back", "ফিরিয়ে নেওয়া"), done: t("Done", "সম্পন্ন"),
};
export const DEAL: Record<DealStatus, T> = { offered: t("Waiting for buyer", "ক্রেতার অপেক্ষায়"), accepted: t("Buyer accepted", "ক্রেতা রাজি"), declined: t("Buyer declined", "ক্রেতা রাজি নন"), paid: t("Paid", "টাকা দেওয়া হয়েছে"), cancelled: t("Cancelled", "বাতিল") };
export const PREFS: Record<PrefKey, T> = { noChem: t("I prefer no spray", "আমি স্প্রে ছাড়া চাই"), cheap: t("I prefer low cost", "আমি কম খরচ চাই"), near: t("I prefer nearby", "আমি কাছের জায়গা চাই"), fast: t("I prefer fast money", "আমি দ্রুত টাকা চাই") };
export const KINDS: Record<Cost["kind"], T> = { seed: t("Seed", "বীজ"), fertiliser: t("Fertiliser", "সার"), medicine: t("Crop medicine", "ফসলের ওষুধ"), labour: t("Labour", "মজুর"), water: t("Water", "সেচ"), transport: t("Transport", "পরিবহন"), other: t("Other", "অন্যান্য"), sale: t("Sale (money in)", "বিক্রি (টাকা এসেছে)") };

function log(s: State, at: string, action: string, target: string, why: string, before: string, after: string, actor?: string, role?: Audit["role"]) {
  s.audit.unshift({ id: nid(s, "A"), at, actor: actor ?? s.userId, role: role ?? s.role, action, target, why, before, after });
}
function tell(s: State, at: string, role: Role, userId: string | null, msg: T, href: string) { s.notes.unshift({ id: nid(s, "N"), role, userId, t: msg, href, read: false, at }); }

export const user = (s: State, id: string): User | undefined => s.users.find((u) => u.id === id);
export const profileOf = (s: State, id: string): FarmProfile | null => s.profiles.find((p) => p.userId === id) ?? null;
export const chosen = (r: Req): Option | undefined => r.result.options.find((o) => o.id === (r.finalId ?? r.pickedId));
export function safeUntil(s: State, uid: string, now: string): Ctx["safeUntil"] {
  const x = s.tasks.filter((k) => k.userId === uid && k.kind === "safety" && k.date > now && k.reqId).sort((a, b) => (a.date < b.date ? 1 : -1))[0];
  const r = x && s.reqs.find((q) => q.id === x.reqId);
  return r?.crop ? { crop: r.crop, date: x!.date } : null;
}
export function ctxFor(s: State, uid: string, now: string, overrides?: Partial<Fields>, extra?: Partial<Ctx>): Ctx {
  return { profile: profileOf(s, uid), prefs: s.memoryOn ? s.prefs.filter((p) => p.userId === uid && p.on).map((p) => p.key) : [], rules: s.rules, now, papers: s.papers[uid] ?? [], overrides, safeUntil: safeUntil(s, uid, now), ...extra };
}

const key = (x: string) => clean(x).replace(/[|•\s]+/g, " ").trim();

/* ---- farmer ---- */
export function submit(s0: State, text: string, result: Result, pickedId: string, now: string, photo?: string): Out {
  const body = text.trim();
  if (!body) return bad(s0, "Write one sentence about your crop first.", "আগে আপনার ফসল নিয়ে এক বাক্য লিখুন।");
  if (body.length > MAX_TEXT) return bad(s0, `Please shorten this to ${MAX_TEXT} letters. Nothing you typed was lost.`, `${bnDigits(String(MAX_TEXT))} অক্ষরের মধ্যে ছোট করুন। আপনার লেখা মুছে যায়নি।`);
  if (result.outcome === "emergency") return bad(s0, "Please call 999 first.", "আগে ৯৯৯-এ ফোন করুন।");
  const same = s0.reqs.find((r) => r.userId === s0.userId && ["waiting", "on_hold", "needs_info"].includes(r.status) && key(r.text) === key(redact(body).text));
  if (same) return bad(s0, `You already sent this. It is ${same.id} and an officer has it.`, `এটি আগেই পাঠিয়েছেন। নম্বর ${same.id}, কর্মকর্তার কাছে আছে।`, same.id);
  const o = result.options.find((x) => x.id === pickedId);
  if (result.options.length && !o) return bad(s0, "Choose one option first.", "আগে একটি পথ বেছে নিন।");
  if (o?.blocked) return bad(s0, "This choice is locked for safety. Pick another one.", "নিরাপত্তার জন্য এটি বন্ধ। অন্যটি বেছে নিন।");
  const s = copy(s0), id = nid(s, "R");
  const hold = result.flags.some((f) => f.level === "block") || result.confidence < s.rules.minConfidence || !o;
  const urgent = !!result.diagnosis[0] && ["KP-02", "KP-03", "KP-04", "KP-10", "KP-12"].includes(result.diagnosis[0].id);
  const pic = photo && /^data:image\/jpeg;base64,/.test(photo) && photo.length < 200000 ? photo : undefined;
  s.reqs.unshift({ id, ...(pic ? { photo: pic } : {}), userId: s.userId, text: redact(body).text, need: result.fields.need ?? "problem", crop: result.fields.crop, result, pickedId: o?.id ?? "", finalId: null, status: hold ? "on_hold" : "waiting", urgent, note: "", createdAt: now, updatedAt: now, decidedBy: null });
  log(s, now, pic ? "Sent a request with a photo" : "Sent a request", id, o ? `Chose ${o.title.en}` : "Asked an officer to look", "-", hold ? "on_hold" : "waiting");
  const who = user(s, s.userId)!.name;
  tell(s, now, "officer", null, t(`${who.en} sent ${id}: ${o?.title.en ?? "needs your advice"}`, `${who.bn} পাঠিয়েছেন ${id}: ${o?.title.bn ?? "আপনার পরামর্শ দরকার"}`), "/admin");
  tell(s, now, "farmer", s.userId, t(`${id} is with the officer. You do not need to do anything yet.`, `${id} কর্মকর্তার কাছে গেছে। এখন কিছু করতে হবে না।`), "/app?tab=requests");
  /* memory: two sprays-free choices teach a preference the farmer can delete */
  if (o && ["hand", "natural"].includes(o.kind) && result.options.some((x) => x.kind === "chemical" && !x.blocked) && s.memoryOn && !s.prefs.some((p) => p.userId === s.userId && p.key === "noChem")) {
    const past = s.reqs.filter((r) => r.userId === s.userId && ["hand", "natural"].includes(r.result.options.find((x) => x.id === r.pickedId)?.kind ?? "")).length;
    if (past >= 2) { s.prefs.push({ id: nid(s, "M"), userId: s.userId, key: "noChem", on: true, source: "learned", createdAt: now }); log(s, now, "Learned a preference", "noChem", "Chose no-spray options twice", "-", "on", "system", "system"); }
  }
  return { s, ok: true, id, msg: hold ? t(`Sent as ${id}. An officer will check safety first, then answer you here.`, `${id} নম্বরে পাঠানো হয়েছে। কর্মকর্তা আগে নিরাপত্তা দেখবেন, তারপর এখানে উত্তর দেবেন।`) : t(`Sent as ${id}. The officer will answer here. Nothing happens until they approve.`, `${id} নম্বরে পাঠানো হয়েছে। কর্মকর্তা এখানেই উত্তর দেবেন। অনুমোদনের আগে কিছু হবে না।`) };
}
function move(s: State, r: Req, to: Status, now: string): boolean { if (!NEXT[r.status].includes(to)) return false; r.status = to; r.updatedAt = now; return true; }

export function withdraw(s0: State, id: string, now: string): Out {
  const s = copy(s0), r = s.reqs.find((x) => x.id === id);
  if (!r) return bad(s0, "We could not find that request.", "অনুরোধটি পাওয়া যায়নি।");
  const b = r.status;
  if (!move(s, r, "withdrawn", now)) return bad(s0, `This request is already ${STATUS[b].en.toLowerCase()}, so it cannot be taken back.`, `এটি এখন "${STATUS[b].bn}", তাই ফেরানো যাবে না।`);
  log(s, now, "Took back a request", id, "Farmer changed their mind", b, "withdrawn");
  tell(s, now, "officer", null, t(`${id} was taken back by the farmer.`, `কৃষক ${id} ফিরিয়ে নিয়েছেন।`), "/admin");
  return { s, ok: true, msg: t(`${id} is taken back. Your text is kept so you can ask again.`, `${id} ফিরিয়ে নেওয়া হয়েছে। আবার জিজ্ঞাসা করতে পারেন।`) };
}
export function answer(s0: State, id: string, reply: string, now: string): Out {
  if (!reply.trim()) return bad(s0, "Write your answer first.", "আগে উত্তর লিখুন।");
  const s = copy(s0), r = s.reqs.find((x) => x.id === id);
  if (!r || r.status !== "needs_info") return bad(s0, "This question is already answered.", "এই প্রশ্নের উত্তর আগেই দেওয়া হয়েছে।");
  r.reply = redact(reply.trim().slice(0, 300)).text; move(s, r, "waiting", now);
  log(s, now, "Answered the officer", id, r.reply, "needs_info", "waiting");
  tell(s, now, "officer", null, t(`${id}: the farmer answered your question.`, `${id}: কৃষক আপনার প্রশ্নের উত্তর দিয়েছেন।`), "/admin");
  return { s, ok: true, msg: t("Answer sent to the officer.", "উত্তর কর্মকর্তার কাছে গেছে।") };
}
export function finish(s0: State, id: string, now: string): Out {
  const s = copy(s0), r = s.reqs.find((x) => x.id === id);
  if (!r || !move(s, r, "done", now)) return bad(s0, "Only approved work can be marked done.", "শুধু অনুমোদিত কাজ সম্পন্ন করা যায়।");
  s.tasks.filter((k) => k.reqId === id && k.kind !== "safety").forEach((k) => (k.done = true));
  const o = chosen(r);
  if (r.need === "problem" && o && r.crop) s.costs.unshift({ id: nid(s, "C"), userId: r.userId, crop: r.crop, kind: o.kind === "chemical" ? "medicine" : o.kind === "feed" ? "fertiliser" : "labour", tk: o.cost, date: now.slice(0, 10), note: `${o.title.en} (${id})` });
  log(s, now, "Marked as done", id, "Farmer finished the work", "approved", "done");
  tell(s, now, "officer", null, t(`${id}: the farmer finished the work.`, `${id}: কৃষক কাজ শেষ করেছেন।`), "/admin");
  return { s, ok: true, msg: r.need === "problem" && o ? t(`Well done. We added ${tk(o.cost).en} to your cost book.`, `ভালো কাজ। খরচের খাতায় ${tk(o.cost).bn} যোগ হয়েছে।`) : t("Well done. Marked as finished.", "ভালো কাজ। সম্পন্ন হয়েছে।") };
}

/* ---- officer ---- */
export function decide(s0: State, id: string, act: "approve" | "reject" | "ask", now: string, optionId?: string, note = ""): Out {
  const s = copy(s0), r = s.reqs.find((x) => x.id === id);
  if (!r) return bad(s0, "We could not find that request.", "অনুরোধটি পাওয়া যায়নি।");
  if (s.role !== "officer") return bad(s0, "Only an officer can decide this.", "শুধু কর্মকর্তা এটি ঠিক করতে পারেন।");
  if (r.status === "approved" || r.status === "done") return bad(s0, `${id} is already approved. Nothing was changed.`, `${id} আগেই অনুমোদিত। কিছু বদলানো হয়নি।`);
  const before = r.status, n = redact(note.trim().slice(0, 400)).text, to: Status = act === "approve" ? "approved" : act === "reject" ? "rejected" : "needs_info";
  if (!NEXT[before].includes(to)) return bad(s0, `${id} is "${STATUS[before].en}", so this step is not possible.`, `${id} এখন "${STATUS[before].bn}", তাই এটি করা যাবে না।`);
  const farmer = user(s, r.userId)!;
  if (act !== "approve" && n.length < 5) return bad(s0, act === "reject" ? "Write a short reason so the farmer understands." : "Write your question for the farmer.", act === "reject" ? "কৃষক যেন বোঝেন, ছোট করে কারণ লিখুন।" : "কৃষকের জন্য আপনার প্রশ্ন লিখুন।");
  if (act === "approve") {
    const oid = optionId ?? r.pickedId, o = r.result.options.find((x) => x.id === oid);
    const flagged = r.result.flags.some((f) => f.level === "block");
    if (!o && n.length < 10) return bad(s0, "There is no ranked choice here. Write your advice (10 letters or more).", "এখানে কোনো সাজানো পথ নেই। আপনার পরামর্শ লিখুন (অন্তত ১০ অক্ষর)।");
    if ((o?.blocked || flagged || oid !== r.pickedId) && n.length < 10) return bad(s0, "This changes or overrides a check. Write why (10 letters or more).", "এতে পছন্দ বা নিরাপত্তা যাচাই বদলাচ্ছে। কেন, লিখুন (অন্তত ১০ অক্ষর)।");
    r.finalId = o?.id ?? null; r.note = n; r.decidedBy = s.userId; move(s, r, "approved", now);
    const c = r.crop ? crop(r.crop).name : t("crop", "ফসল");
    if (o && r.need === "problem") {
      s.tasks.push({ id: nid(s, "K"), userId: r.userId, t: t(`${c.en}: ${o.title.en}`, `${c.bn}: ${o.title.bn}`), date: now, kind: "plan", done: false, reqId: id });
      if (o.wait) s.tasks.push({ id: nid(s, "K"), userId: r.userId, t: t(`${c.en}: safe to harvest and sell from today`, `${c.bn}: আজ থেকে তোলা ও বিক্রি নিরাপদ`), date: addDays(now, o.wait), kind: "safety", done: false, reqId: id });
    } else if (o && r.need === "plant") {
      const cr = CROPS.find((x) => x.kb === o.ref)!;
      cr.steps.forEach((st) => s.tasks.push({ id: nid(s, "K"), userId: r.userId, t: t(`${cr.name.en}: ${st.t.en}`, `${cr.name.bn}: ${st.t.bn}`), date: addDays(now, st.day), kind: "plan", done: false, reqId: id }));
    } else if (o && r.need === "sell" && r.crop) {
      const kg = qtyOf(r);
      if (o.buyerId) {
        const by = BUYERS.find((x) => x.id === o.buyerId)!, did = nid(s, "D");
        s.deals.unshift({ id: did, reqId: id, farmerId: r.userId, buyerId: by.id, crop: r.crop, qtyKg: kg, price: o.price!, status: "offered", createdAt: now, updatedAt: now });
        tell(s, now, "buyer", by.userId, t(`New offer ${did}: ${kg} kg ${c.en.toLowerCase()} at Tk ${o.price} per kg.`, `নতুন প্রস্তাব ${did}: ${bnDigits(String(kg))} কেজি ${c.bn}, কেজি ৳${bnDigits(String(o.price))}।`), "/buyer");
      } else s.tasks.push({ id: nid(s, "K"), userId: r.userId, t: t(`Take ${kg} kg ${c.en.toLowerCase()} to ${o.title.en}`, `${bnDigits(String(kg))} কেজি ${c.bn} ${o.title.bn}-এ নিন`), date: addDays(now, r.result.fields.days ?? 1), kind: "money", done: false, reqId: id });
    } else if (o && r.need === "loan") s.tasks.push({ id: nid(s, "K"), userId: r.userId, t: t(`Take your papers to: ${o.title.en}`, `কাগজপত্র নিয়ে যান: ${o.title.bn}`), date: addDays(now, 1), kind: "money", done: false, reqId: id });
    const changed = oid !== r.pickedId;
    log(s, now, changed ? "Changed and approved" : "Approved", id, n || "Agrees with the farmer's choice", before, "approved");
    tell(s, now, "farmer", r.userId, t(`${id} is approved${o ? `: ${o.title.en}` : ""}. See your next step.`, `${id} অনুমোদিত${o ? `: ${o.title.bn}` : ""}। পরের কাজ দেখুন।`), "/app?tab=requests");
    tell(s, now, "officer", s.userId, t(`You approved ${id} for ${farmer.name.en}.`, `আপনি ${farmer.name.bn}-এর ${id} অনুমোদন করেছেন।`), "/admin");
    return { s, ok: true, id, msg: t(`${id} approved. ${farmer.name.en} has been told${r.need === "sell" && o?.buyerId ? ", and the buyer has the offer" : ""}.`, `${id} অনুমোদিত। ${farmer.name.bn}-কে জানানো হয়েছে${r.need === "sell" && o?.buyerId ? ", ক্রেতাও প্রস্তাব পেয়েছেন" : ""}।`) };
  }
  r.note = n; r.decidedBy = s.userId; move(s, r, to, now);
  log(s, now, act === "reject" ? "Rejected" : "Asked a question", id, n, before, to);
  tell(s, now, "farmer", r.userId, act === "reject" ? t(`${id} was not approved. Reason: ${n}`, `${id} অনুমোদন হয়নি। কারণ: ${n}`) : t(`The officer asks about ${id}: ${n}`, `${id} নিয়ে কর্মকর্তার প্রশ্ন: ${n}`), "/app?tab=requests");
  tell(s, now, "officer", s.userId, t(`You ${act === "reject" ? "rejected" : "asked about"} ${id}.`, `আপনি ${id} ${act === "reject" ? "বাতিল করেছেন" : "নিয়ে প্রশ্ন করেছেন"}।`), "/admin");
  return { s, ok: true, id, msg: act === "reject" ? t(`${id} rejected. The farmer can see your reason.`, `${id} বাতিল। কৃষক আপনার কারণ দেখতে পাবেন।`) : t(`Question sent to ${farmer.name.en}.`, `${farmer.name.bn}-কে প্রশ্ন পাঠানো হয়েছে।`) };
}
export function qtyOf(r: Req): number {
  if (r.result.fields.qtyKg) return r.result.fields.qtyKg;
  const v = r.result.heard.find((h) => h.key === "qty")?.value.en.replace(/[^\d]/g, "");
  return v ? +v : 200;
}
export function undo(s0: State, id: string, now: string): Out {
  const s = copy(s0), r = s.reqs.find((x) => x.id === id);
  if (!r || !["approved", "rejected"].includes(r.status)) return bad(s0, "There is no decision to undo.", "ফেরানোর মতো সিদ্ধান্ত নেই।");
  const d = s.deals.find((x) => x.reqId === id && x.status !== "cancelled");
  if (d && d.status !== "offered") return bad(s0, "The buyer has already answered, so this cannot be undone.", "ক্রেতা উত্তর দিয়েছেন, তাই ফেরানো যাবে না।");
  const b = r.status; move(s, r, "waiting", now); r.finalId = null; r.decidedBy = null;
  if (d) { d.status = "cancelled"; d.updatedAt = now; }
  s.tasks = s.tasks.filter((k) => k.reqId !== id);
  log(s, now, "Undid a decision", id, "Officer reopened the request", b, "waiting");
  tell(s, now, "farmer", r.userId, t(`${id} is open again. Please wait before you act.`, `${id} আবার খোলা হয়েছে। কাজ শুরুর আগে অপেক্ষা করুন।`), "/app?tab=requests");
  return { s, ok: true, msg: t(`${id} is open again. The farmer has been told to wait.`, `${id} আবার খোলা। কৃষককে অপেক্ষা করতে বলা হয়েছে।`) };
}
export function setRules(s0: State, rules: Rules, now: string): Out {
  const w = rules.weights;
  if (Object.values(w).some((v) => !(v >= 0 && v <= 100)) || w.money + w.safety + w.speed + w.ease === 0) return bad(s0, "Use numbers from 0 to 100, and keep at least one above 0.", "০ থেকে ১০০ সংখ্যা দিন, অন্তত একটি ০-এর বেশি রাখুন।");
  const s = copy(s0), f = (r: Rules) => `money ${r.weights.money}, safety ${r.weights.safety}, speed ${r.weights.speed}, ease ${r.weights.ease}, loan check ${r.loanHold}, sureness ${r.minConfidence}`;
  log(s, now, "Changed ranking rules", "rules", "Officer adjusted the weights", f(s.rules), f(rules)); s.rules = rules;
  return { s, ok: true, msg: t("Saved. New requests use these rules.", "জমা হয়েছে। নতুন অনুরোধে এই নিয়ম চলবে।") };
}

/* ---- buyer ---- */
export function dealAct(s0: State, id: string, to: DealStatus, now: string): Out {
  const allow: Record<DealStatus, DealStatus[]> = { offered: ["accepted", "declined", "cancelled"], accepted: ["paid", "cancelled"], declined: [], paid: [], cancelled: [] };
  const s = copy(s0), d = s.deals.find((x) => x.id === id);
  if (!d) return bad(s0, "We could not find that offer.", "প্রস্তাবটি পাওয়া যায়নি।");
  if (!allow[d.status].includes(to)) return bad(s0, `This offer is already "${DEAL[d.status].en}".`, `এই প্রস্তাব এখন "${DEAL[d.status].bn}"।`);
  const b = d.status; d.status = to; d.updatedAt = now;
  const by = BUYERS.find((x) => x.id === d.buyerId)!, total = Math.round(d.qtyKg * d.price);
  if (to === "paid") {
    s.costs.unshift({ id: nid(s, "C"), userId: d.farmerId, crop: d.crop, kind: "sale", tk: total, date: now.slice(0, 10), note: `${by.name.en} (${d.id})` });
    s.papers[d.farmerId] = [...new Set([...(s.papers[d.farmerId] ?? []), "sale"])];
    const r = s.reqs.find((x) => x.id === d.reqId); if (r && NEXT[r.status].includes("done")) move(s, r, "done", now);
  }
  log(s, now, to === "accepted" ? "Accepted an offer" : to === "paid" ? "Recorded payment" : to === "declined" ? "Declined an offer" : "Cancelled an offer", id, `${by.name.en}, ${d.qtyKg} kg at Tk ${d.price}`, b, to);
  tell(s, now, "farmer", d.farmerId, to === "paid" ? t(`${by.name.en} paid ${tk(total).en}. It is in your cost book.`, `${by.name.bn} ${tk(total).bn} দিয়েছে। খরচের খাতায় যোগ হয়েছে।`) : t(`${by.name.en}: ${DEAL[to].en.toLowerCase()} (${id}).`, `${by.name.bn}: ${DEAL[to].bn} (${id})।`), "/app?tab=requests");
  tell(s, now, "buyer", by.userId, t(`${id}: ${DEAL[to].en.toLowerCase()}.`, `${id}: ${DEAL[to].bn}।`), "/buyer");
  tell(s, now, "officer", null, t(`${id}: ${DEAL[to].en.toLowerCase()}, ${by.name.en}.`, `${id}: ${DEAL[to].bn}, ${by.name.bn}।`), "/admin");
  return { s, ok: true, msg: to === "paid" ? t(`Payment of ${tk(total).en} recorded (demo, no real money moved). The farmer has been told.`, `${tk(total).bn} পরিশোধ লেখা হয়েছে (ডেমো, আসল টাকা নয়)। কৃষককে জানানো হয়েছে।`) : t(`${DEAL[to].en}. The farmer has been told.`, `${DEAL[to].bn}। কৃষককে জানানো হয়েছে।`) };
}

/* ---- books, memory, messages ---- */
export function addCost(s0: State, c: Omit<Cost, "id" | "userId">, now: string): Out {
  if (!(c.tk > 0)) return bad(s0, "Enter an amount above 0, for example 500.", "০-এর বেশি টাকা লিখুন, যেমন ৫০০।");
  if (c.tk > 1000000) return bad(s0, "That amount looks too large. Please check it.", "টাকার পরিমাণ খুব বেশি মনে হচ্ছে। আবার দেখুন।");
  if (!/^\d{4}-\d\d-\d\d$/.test(c.date) || c.date > addDays(now, 1).slice(0, 10)) return bad(s0, "Choose today or an earlier date.", "আজ বা আগের তারিখ দিন।");
  const s = copy(s0), id = nid(s, "C");
  s.costs.unshift({ ...c, note: redact(c.note.slice(0, 80)).text, tk: Math.round(c.tk), id, userId: s.userId });
  const n = s.costs.filter((x) => x.userId === s.userId && x.kind !== "sale").length;
  if (n >= 5) s.papers[s.userId] = [...new Set([...(s.papers[s.userId] ?? []), "costs"])];
  if (c.kind === "sale") s.papers[s.userId] = [...new Set([...(s.papers[s.userId] ?? []), "sale"])];
  log(s, now, c.kind === "sale" ? "Recorded a sale" : "Added a cost", id, KINDS[c.kind].en, "-", `Tk ${Math.round(c.tk)}`);
  return { s, ok: true, id, msg: t(`${tk(c.tk).en} added.`, `${tk(c.tk).bn} যোগ হয়েছে।`) };
}
export function removeCost(s0: State, id: string, now: string): Out {
  const s = copy(s0), c = s.costs.find((x) => x.id === id); if (!c) return bad(s0, "Already removed.", "আগেই মোছা হয়েছে।");
  s.costs = s.costs.filter((x) => x.id !== id); log(s, now, "Removed a cost", id, "Farmer removed it", `Tk ${c.tk}`, "-");
  return { s, ok: true, msg: t(`${tk(c.tk).en} removed.`, `${tk(c.tk).bn} মোছা হয়েছে।`) };
}
export function togglePaper(s0: State, p: string, now: string): Out {
  const s = copy(s0), l = s.papers[s.userId] ?? [], has = l.includes(p);
  s.papers[s.userId] = has ? l.filter((x) => x !== p) : [...l, p]; log(s, now, "Updated loan papers", p, "Farmer ticked the list", has ? "ready" : "missing", has ? "missing" : "ready");
  return { s, ok: true, msg: has ? t("Marked as missing.", "নেই হিসেবে লেখা হলো।") : t("Marked as ready.", "আছে হিসেবে লেখা হলো।") };
}
export function setPref(s0: State, key: PrefKey, on: boolean | null, now: string): Out {
  const s = copy(s0), p = s.prefs.find((x) => x.userId === s.userId && x.key === key);
  if (on === null) s.prefs = s.prefs.filter((x) => x !== p); else if (p) p.on = on; else s.prefs.push({ id: nid(s, "M"), userId: s.userId, key, on, source: "you", createdAt: now });
  log(s, now, on === null ? "Deleted a preference" : "Changed a preference", key, "Farmer's choice", p ? (p.on ? "on" : "off") : "-", on === null ? "-" : on ? "on" : "off");
  return { s, ok: true, msg: on === null ? t("Forgotten.", "মুছে ফেলা হয়েছে।") : t("Saved. It changes the order, never hides a choice.", "জমা হয়েছে। এতে ক্রম বদলায়, কোনো পথ লুকায় না।") };
}
export function setMemory(s0: State, on: boolean, now: string): Out { const s = copy(s0); log(s, now, "Turned memory " + (on ? "on" : "off"), "memory", "Farmer's choice", s.memoryOn ? "on" : "off", on ? "on" : "off"); s.memoryOn = on; return { s, ok: true, msg: on ? t("Memory is on.", "মনে রাখা চালু।") : t("Memory is off. Saved preferences are ignored.", "মনে রাখা বন্ধ। জমা পছন্দ আর ব্যবহার হবে না।") }; }
export function taskDone(s0: State, id: string, now: string): Out { const s = copy(s0), k = s.tasks.find((x) => x.id === id); if (!k) return bad(s0, "Not found.", "পাওয়া যায়নি।"); k.done = !k.done; log(s, now, k.done ? "Ticked a task" : "Unticked a task", id, k.t.en, k.done ? "open" : "done", k.done ? "done" : "open"); return { s, ok: true, msg: k.done ? t("Marked as done.", "সম্পন্ন হয়েছে।") : t("Open again.", "আবার খোলা।") }; }
export function writeDraft(s0: State, reqId: string, lang: "en" | "bn", now: string): Out {
  const r = s0.reqs.find((x) => x.id === reqId); if (!r) return bad(s0, "Choose a request first.", "আগে একটি অনুরোধ বাছুন।");
  const old = s0.drafts.find((d) => d.reqId === reqId && d.status === "draft"); if (old) return bad(s0, "You already have a draft for this. Edit it below.", "এর খসড়া আগেই আছে। নিচে বদলান।", old.id);
  const s = copy(s0), o = chosen(r), by = o?.buyerId ? BUYERS.find((x) => x.id === o.buyerId) : undefined, me = user(s, r.userId)!.name, c = r.crop ? crop(r.crop).name : t("crop", "ফসল"), kg = qtyOf(r), id = nid(s, "S");
  const to = by ? by.name : t("Extension officer", "কৃষি কর্মকর্তা");
  const body = by ? (lang === "bn" ? `আসসালামু আলাইকুম। আমি ${me.bn}। আমার কাছে ${bnDigits(String(kg))} কেজি ${c.bn} আছে। কেজি ৳${bnDigits(String(o!.price))} দরে দিতে চাই। কবে নিতে পারবেন, জানাবেন।` : `Hello, I am ${me.en}. I have ${kg} kg of ${c.en.toLowerCase()} and would like to sell at Tk ${o!.price} per kg. Please tell me when you can collect it.`)
    : (lang === "bn" ? `আসসালামু আলাইকুম। আমি ${me.bn}। অনুরোধ ${r.id}: "${r.text}"। ${o ? `আমি "${o.title.bn}" বেছেছি। ` : ""}সময় পেলে জমি দেখে যাবেন।` : `Hello, I am ${me.en}. About ${r.id}: "${r.text}". ${o ? `I chose "${o.title.en}". ` : ""}Please visit the field when you can.`);
  s.drafts.unshift({ id, userId: r.userId, reqId, to, body, status: "draft", createdAt: now }); log(s, now, "Wrote a message draft", id, `For ${to.en}`, "-", "draft");
  return { s, ok: true, id, msg: t("Draft ready. Read it, change it, then approve.", "খসড়া তৈরি। পড়ুন, বদলান, তারপর অনুমোদন দিন।") };
}
export function sendDraft(s0: State, id: string, body: string, send: boolean, now: string): Out {
  const s = copy(s0), d = s.drafts.find((x) => x.id === id);
  if (!d || d.status !== "draft") return bad(s0, "This message was already handled.", "এই বার্তার কাজ আগেই শেষ।");
  if (send && body.trim().length < 5) return bad(s0, "The message is empty. Write something first.", "বার্তা খালি। আগে কিছু লিখুন।");
  d.body = redact(body.trim().slice(0, 600)).text; d.status = send ? "sent" : "discarded";
  log(s, now, send ? "Approved and sent a message" : "Discarded a draft", id, `To ${d.to.en}`, "draft", d.status);
  if (send) { const by = BUYERS.find((b) => b.name.en === d.to.en); tell(s, now, by ? "buyer" : "officer", by?.userId ?? null, t(`Message from ${user(s, d.userId)!.name.en}: ${d.body.slice(0, 90)}`, `${user(s, d.userId)!.name.bn}-এর বার্তা: ${d.body.slice(0, 90)}`), by ? "/buyer" : "/admin"); }
  return { s, ok: true, msg: send ? t(`Delivered to ${d.to.en} inside this demo. No real SMS was sent.`, `এই ডেমোর ভেতরে ${d.to.bn}-এর কাছে গেছে। আসল এসএমএস যায়নি।`) : t("Draft discarded.", "খসড়া বাদ দেওয়া হয়েছে।") };
}
export function reportPrice(s0: State, c: CropId, marketId: string, price: number, now: string): Out {
  const m = MARKETS.find((x) => x.id === marketId)!, cur = priceHistory(c, m)[7];
  if (!(price > 0 && price < 2000)) return bad(s0, "Enter the price for one kg, for example 32.", "এক কেজির দাম লিখুন, যেমন ৩২।");
  const s = copy(s0), id = nid(s, "P"), odd = Math.abs(price - cur) / cur > 0.3;
  s.reports.unshift({ id, userId: s.userId, crop: c, marketId, price, at: now, odd }); log(s, now, "Shared a price", id, `${crop(c).name.en}, ${m.name.en}`, `Tk ${cur}`, `Tk ${price}${odd ? " (odd)" : ""}`);
  if (odd) tell(s, now, "officer", null, t(`Odd price: ${crop(c).name.en} at Tk ${price} in ${m.name.en}. Usual is Tk ${cur}.`, `অস্বাভাবিক দাম: ${m.name.bn}-এ ${crop(c).name.bn} ৳${bnDigits(String(price))}। সাধারণত ৳${bnDigits(String(cur))}।`), "/admin?tab=alerts");
  return { s, ok: true, msg: odd ? t(`Thank you. This is far from Tk ${cur}, so an officer will check it.`, `ধন্যবাদ। এটি ৳${bnDigits(String(cur))} থেকে অনেক দূরে, তাই কর্মকর্তা দেখবেন।`) : t("Thank you. Other farmers can see it now.", "ধন্যবাদ। অন্য কৃষকেরা এখন দেখতে পাবেন।") };
}
export function ownFarm(s0: State, c: CropId, land: number, district: string, now: string): Out {
  if (!(land > 0 && land <= 2500)) return bad(s0, "Enter land between 1 and 2500 decimal. One bigha is about 33.", "১ থেকে ২৫০০ শতকের মধ্যে লিখুন। এক বিঘা প্রায় ৩৩ শতক।");
  if (!DISTRICTS[district]) return bad(s0, "Choose your district.", "জেলা বাছুন।");
  const s = copy(s0), id = nid(s, "U");
  s.users.push({ id, name: t("You", "আপনি"), role: "farmer", district, about: t("Your own farm", "আপনার নিজের খামার"), createdAt: now });
  s.profiles.push({ id: nid(s, "F"), userId: id, crop: c, landDec: land, district, own: true, createdAt: now });
  s.papers[id] = []; s.userId = id; s.farmerId = id; s.role = "farmer"; log(s, now, "Started own farm", id, "Visitor answered 3 questions", "-", `${c}, ${land} decimal, ${district}`);
  return { s, ok: true, id, msg: t("Your own farm is ready. It starts empty.", "আপনার খামার তৈরি। এটি খালি থেকে শুরু।") };
}
export function eraseMe(s0: State, now: string): Out {
  const s = copy(s0), me = s.userId, mine = <X extends { userId: string }>(l: X[]) => l.filter((x) => x.userId !== me);
  const ids = s.reqs.filter((r) => r.userId === me).map((r) => r.id).concat(s.drafts.filter((d) => d.userId === me).map((d) => d.id), s.deals.filter((d) => d.farmerId === me).map((d) => d.id));
  s.reqs = mine(s.reqs); s.costs = mine(s.costs); s.tasks = mine(s.tasks); s.drafts = mine(s.drafts); s.prefs = mine(s.prefs); s.profiles = mine(s.profiles); s.reports = mine(s.reports);
  s.deals = s.deals.filter((d) => d.farmerId !== me); s.notes = s.notes.filter((n) => n.userId !== me && !ids.some((i) => n.t.en.includes(i)));
  s.audit = s.audit.filter((a) => a.actor !== me && !ids.includes(a.target)); delete s.papers[me]; s.users = s.users.filter((u) => u.id !== me);
  const id = nid(s, "U"); s.users.push({ id, name: t("You", "আপনি"), role: "farmer", district: "dhaka", about: t("New visitor", "নতুন অতিথি"), createdAt: now }); s.userId = id; s.farmerId = id; s.role = "farmer"; s.papers[id] = [];
  log(s, now, "Erased a farmer's data", "data", "Farmer asked for deletion", "records existed", "deleted", "system", "system");
  return { s, ok: true, msg: t("All of your records are deleted from this browser.", "আপনার সব তথ্য এই ব্রাউজার থেকে মোছা হয়েছে।") };
}
export function enter(s0: State, role: Role, now: string, uid?: string): Out {
  const s = copy(s0), id = uid ?? (role === "officer" ? "U-11" : role === "buyer" ? "U-21" : s.farmerId);
  const u = user(s, id) ?? s.users.find((x) => x.role === role)!;
  if (s.role === role && s.userId === u.id) return { s: s0, ok: true, msg: t("", "") };
  log(s, now, "Switched demo role", u.id, "Demo role button", s.role, role, u.id, role); s.role = role; s.userId = u.id; if (role === "farmer") s.farmerId = u.id;
  return { s, ok: true, msg: t(`You are now ${u.name.en}.`, `আপনি এখন ${u.name.bn}।`) };
}

/* ---- calculated views ---- */
export interface Alert { id: string; level: "high" | "mid"; t: T; why: T; href: string }
export function alerts(s: State, now: string): Alert[] {
  const out: Alert[] = [];
  for (const r of s.reqs) {
    const n = user(s, r.userId)?.name ?? t("Farmer", "কৃষক");
    if (r.status === "on_hold") out.push({ id: "hold-" + r.id, level: "high", t: t(`${r.id}: held for a safety check (${n.en})`, `${r.id}: নিরাপত্তা যাচাইয়ে থামানো (${n.bn})`), why: r.result.flags.find((f) => f.level === "block")?.t ?? (r.result.options.length ? t(`Sureness is only ${r.result.confidence}%.`, `নিশ্চয়তা মাত্র ${bnDigits(String(r.result.confidence))}%।`) : r.result.message), href: "/admin?r=" + r.id });
    else if (r.urgent && r.status === "waiting") out.push({ id: "fast-" + r.id, level: "high", t: t(`${r.id}: fast-spreading problem (${n.en})`, `${r.id}: দ্রুত ছড়ানো সমস্যা (${n.bn})`), why: r.result.diagnosis[0].about, href: "/admin?r=" + r.id });
  }
  for (const m of MARKETS) for (const c of CROPS) { const h = priceHistory(c.id, m), j = (h[7] - h[6]) / h[6]; if (Math.abs(j) > 0.2) out.push({ id: `jump-${m.id}-${c.id}`, level: "mid", t: t(`${c.name.en} price jumped in ${m.name.en}`, `${m.name.bn}-এ ${c.name.bn}-এর দাম লাফ দিয়েছে`), why: t(`From Tk ${h[6]} to Tk ${h[7]} in one week (${Math.round(j * 100)}%). Check before you travel.`, `এক সপ্তাহে ৳${bnDigits(String(h[6]))} থেকে ৳${bnDigits(String(h[7]))} (${bnDigits(String(Math.round(j * 100)))}%)। যাওয়ার আগে খোঁজ নিন।`), href: "/app?tab=prices" }); }
  for (const p of s.reports.filter((x) => x.odd)) out.push({ id: "odd-" + p.id, level: "mid", t: t(`Odd price shared: ${crop(p.crop).name.en} at Tk ${p.price}`, `অস্বাভাবিক দাম: ${crop(p.crop).name.bn} ৳${bnDigits(String(p.price))}`), why: t("More than 30% away from this week's market price.", "এ সপ্তাহের বাজারদর থেকে ৩০%-এর বেশি আলাদা।"), href: "/app?tab=prices" });
  for (const p of s.profiles) { const spent = s.costs.filter((c) => c.userId === p.userId && c.crop === p.crop && c.kind !== "sale").reduce((a, b) => a + b.tk, 0), plan = p.landDec * crop(p.crop).costPerDec; if (spent > plan) out.push({ id: "over-" + p.userId, level: "mid", t: t(`${user(s, p.userId)!.name.en} has spent more than usual on ${crop(p.crop).name.en.toLowerCase()}`, `${user(s, p.userId)!.name.bn} ${crop(p.crop).name.bn}-এ স্বাভাবিকের চেয়ে বেশি খরচ করেছেন`), why: t(`Spent ${tk(spent).en}. Usual for this land is ${tk(plan).en}.`, `খরচ ${tk(spent).bn}। এই জমিতে সাধারণত ${tk(plan).bn}।`), href: "/app?tab=costs" }); }
  for (const k of s.tasks) if (k.kind === "safety" && !k.done && k.date > now) out.push({ id: "safe-" + k.id, level: "mid", t: t(`${user(s, k.userId)?.name.en}: do not sell sprayed crop before ${k.date.slice(0, 10)}`, `${user(s, k.userId)?.name.bn}: ${bnDigits(k.date.slice(0, 10))}-এর আগে স্প্রে করা ফসল বেচবেন না`), why: t(`Waiting days from ${k.reqId} are not over.`, `${k.reqId}-এর অপেক্ষার দিন শেষ হয়নি।`), href: "/app?tab=calendar" });
  return out;
}
/* ---- problems on the map, and warnings to farmers nearby ---- */
export interface Outbreak { req: Req; problem: string; name: T; district: string; urgent: boolean; near: { userId: string; km: number }[]; warned: boolean }
const NEAR_KM = 150;
export function outbreaks(s: State): Outbreak[] {
  return s.reqs.filter((r) => r.need === "problem" && r.result.diagnosis[0] && ["waiting", "on_hold", "needs_info", "approved"].includes(r.status)).flatMap((r) => {
    const p = r.result.diagnosis[0], district = r.result.fields.district ?? profileOf(s, r.userId)?.district; if (!district || !DISTRICTS[district]) return [];
    const near = s.profiles.filter((f) => f.userId !== r.userId && f.crop === r.crop && DISTRICTS[f.district]).map((f) => ({ userId: f.userId, km: km(district, f.district) })).filter((x) => x.km <= NEAR_KM).sort((a, b) => a.km - b.km);
    return [{ req: r, problem: p.id, name: p.name, district, urgent: r.urgent, near, warned: s.audit.some((a) => a.action === "Warned nearby farmers" && a.target === r.id) }];
  }).sort((a, b) => Number(b.urgent) - Number(a.urgent) || b.near.length - a.near.length);
}
export function warnNear(s0: State, reqId: string, now: string): Out {
  if (s0.role !== "officer") return bad(s0, "Only an officer can send a warning.", "শুধু কর্মকর্তা সতর্কবার্তা পাঠাতে পারেন।");
  const o = outbreaks(s0).find((x) => x.req.id === reqId); if (!o || !o.near.length) return bad(s0, "There is no farmer nearby to warn.", "কাছে সতর্ক করার মতো কৃষক নেই।");
  if (o.warned) return bad(s0, "This warning was already sent.", "এই সতর্কবার্তা আগেই পাঠানো হয়েছে।");
  const s = copy(s0), c = crop(o.req.crop!).name, d = DISTRICTS[o.district].name;
  for (const f of o.near) tell(s, now, "farmer", f.userId, t(`Check your ${c.en.toLowerCase()}. A farmer in ${d.en} reported signs of ${o.name.en.toLowerCase()}.`, `আপনার ${c.bn} দেখে নিন। ${d.bn}-এর এক কৃষক ${o.name.bn}-এর লক্ষণ জানিয়েছেন।`), "/app?ask=" + encodeURIComponent(`I want to check my ${c.en.toLowerCase()} for ${o.name.en.toLowerCase()}`));
  log(s, now, "Warned nearby farmers", o.req.id, `${o.name.en} in ${d.en}`, "0 told", `${o.near.length} told`);
  return { s, ok: true, msg: t(`${o.near.length} ${o.near.length === 1 ? "farmer" : "farmers"} warned. The reporting farmer's name was not shared.`, `${bnDigits(String(o.near.length))} জন কৃষককে সতর্ক করা হয়েছে। যিনি জানিয়েছেন তাঁর নাম বলা হয়নি।`) };
}
export function postWant(s0: State, c: CropId, kg: number, price: number, now: string): Out {
  if (s0.role !== "buyer") return bad(s0, "Only a buyer can post this.", "শুধু ক্রেতা এটি জানাতে পারেন।");
  const b = BUYERS.find((x) => x.userId === s0.userId)!, C = crop(c), usual = MARKETS.reduce((a, m) => a + priceHistory(c, m)[7], 0) / MARKETS.length;
  if (!b.crops.includes(c)) return bad(s0, "This buyer does not buy that crop.", "এই ক্রেতা ওই ফসল কেনেন না।");
  if (!(kg >= 20 && kg <= 20000)) return bad(s0, "Enter an amount from 20 to 20,000 kg.", "২০ থেকে ২০,০০০ কেজির মধ্যে লিখুন।");
  if (!(price > 0 && price < 2000)) return bad(s0, "Enter the price for one kg, for example 32.", "এক কেজির দাম লিখুন, যেমন ৩২।");
  if (price < usual * 0.6) return bad(s0, `This is far below the usual Tk ${Math.round(usual)}. Farmers would lose money. Offer at least Tk ${Math.ceil(usual * 0.6)}.`, `সাধারণ দর ৳${bnDigits(String(Math.round(usual)))}, এটি অনেক কম। অন্তত ৳${bnDigits(String(Math.ceil(usual * 0.6)))} দিন।`);
  if (s0.wants?.some((w) => w.open && w.userId === s0.userId && w.crop === c)) return bad(s0, "You already asked for this crop. Close the old one first.", "এই ফসল আগেই চেয়েছেন। আগেরটি বন্ধ করুন।");
  const s = copy(s0), id = nid(s, "W"), to = s.profiles.filter((f) => f.crop === c);
  s.wants = [{ id, userId: s.userId, buyerId: b.id, crop: c, kg, price, at: now, open: true }, ...(s.wants ?? [])];
  for (const f of to) tell(s, now, "farmer", f.userId, t(`${b.name.en} wants ${kg} kg of ${C.name.en.toLowerCase()} at Tk ${price} per kg.`, `${b.name.bn} ${bnDigits(String(kg))} কেজি ${C.name.bn} চান, কেজি ৳${bnDigits(String(price))}।`), "/app?ask=" + encodeURIComponent(`I want to sell my ${C.name.en.toLowerCase()}`));
  log(s, now, "Asked for a crop", id, `${b.name.en}, ${kg} kg of ${C.name.en}`, "-", `Tk ${price} per kg`);
  return { s, ok: true, id, msg: to.length ? t(`Posted. ${to.length} ${to.length === 1 ? "farmer" : "farmers"} growing this crop ${to.length === 1 ? "was" : "were"} told.`, `জানানো হয়েছে। এই ফসলের ${bnDigits(String(to.length))} জন কৃষক খবর পেয়েছেন।`) : t("Posted. No farmer here grows this crop yet.", "জানানো হয়েছে। এই ফসলের কৃষক এখনও নেই।") };
}
export function closeWant(s0: State, id: string, now: string): Out {
  const s = copy(s0), w = s.wants?.find((x) => x.id === id && x.open && x.userId === s.userId); if (!w) return bad(s0, "This is already closed.", "এটি আগেই বন্ধ।");
  w.open = false; log(s, now, "Closed a crop request", id, "Buyer no longer needs it", "open", "closed");
  return { s, ok: true, msg: t("Closed. Farmers no longer see it.", "বন্ধ হয়েছে। কৃষকেরা আর দেখবেন না।") };
}
export function readiness(s: State, uid: string): { have: string[]; pct: number; best: string | null } {
  const have = s.papers[uid] ?? [], all = ["nid", "land", "costs", "sale", "phone", "group"], w: Record<string, number> = { nid: 25, land: 15, costs: 20, sale: 15, phone: 15, group: 10 };
  return { have, pct: all.filter((p) => have.includes(p)).reduce((a, p) => a + w[p], 0), best: LOANS.find((l) => l.papers.every((p) => have.includes(p)))?.id ?? null };
}
export const csv = (rows: (string | number)[][]) => "\uFEFF" + rows.map((r) => r.map((c) => { let v = String(c); if (/^[=+\-@]/.test(v) && Number.isNaN(Number(v))) v = "'" + v; return `"${v.replace(/"/g, '""')}"`; }).join(",")).join("\r\n");

/* ---- storage ---- */
export const KEY = "khethaat-v1";
export function parse(raw: string | null): { state: State | null; broken: boolean } {
  if (!raw) return { state: null, broken: false };
  try {
    const s = JSON.parse(raw) as State;
    const lists: (keyof State)[] = ["users", "profiles", "reqs", "deals", "costs", "tasks", "drafts", "prefs", "notes", "audit", "reports"];
    if (s.v !== 1 || !lists.every((k) => Array.isArray(s[k])) || !s.rules?.weights || (s.wants !== undefined && !Array.isArray(s.wants)) || !s.papers || !s.farmerId || !s.users.some((u) => u.id === s.userId) || !s.reqs.every((r) => r.id && r.status in NEXT && r.result?.options)) return { state: null, broken: true };
    return { state: s, broken: false };
  } catch { return { state: null, broken: true }; }
}
export { DEFAULT_RULES, num, TREATS, run };
export type { Deal };
