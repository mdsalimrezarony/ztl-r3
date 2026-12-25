"use client";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { useApp, useRole } from "@/lib/store";
import { Tabs } from "@/components/ui";
import { Ask } from "./ask";
import { Calendar, Costs, LoanTab, Memory, Messages, Prices, Requests } from "./tabs";

function Inner({ tab, ask }: { tab: string; ask?: string | null }) {
  const { s } = useApp();
  const T = [
    { id: "ask", t: { en: "Ask", bn: "জিজ্ঞাসা" } }, { id: "requests", t: { en: "My requests", bn: "আমার অনুরোধ" }, count: s.reqs.filter((r) => r.userId === s.userId && r.status === "needs_info").length }, { id: "calendar", t: { en: "Calendar", bn: "ক্যালেন্ডার" } }, { id: "costs", t: { en: "Costs", bn: "খরচ" } },
    { id: "prices", t: { en: "Prices and buyers", bn: "দাম ও ক্রেতা" } }, { id: "loan", t: { en: "Loan", bn: "ঋণ" } }, { id: "messages", t: { en: "Messages", bn: "বার্তা" }, count: s.drafts.filter((d) => d.userId === s.userId && d.status === "draft").length }, { id: "memory", t: { en: "Memory", bn: "পছন্দ" } },
  ];
  const cur = T.some((x) => x.id === tab) ? tab : "ask";
  return <><Tabs items={T} value={cur} base="/app" />{cur === "ask" && <Ask start={ask} key={ask ?? "a"} />}<div key={s.userId}>{cur === "requests" && <Requests />}{cur === "calendar" && <Calendar />}{cur === "costs" && <Costs />}{cur === "prices" && <Prices />}{cur === "loan" && <LoanTab />}{cur === "messages" && <Messages />}{cur === "memory" && <Memory />}</div></>;
}
/** Reads the address without replacing the page, so words typed while it loads are kept. */
function Address({ onChange }: { onChange: (tab: string, ask: string | null) => void }) {
  const q = useSearchParams(), ask = q.get("ask"), tab = ask ? "ask" : q.get("tab") ?? "ask";
  useEffect(() => onChange(tab, ask), [tab, ask, onChange]);
  return null;
}
export function FarmApp() {
  const { L } = useApp(); useRole("farmer");
  const [at, setAt] = useState<{ tab: string; ask: string | null }>({ tab: "ask", ask: null });
  const go = useCallback((tab: string, ask: string | null) => setAt((o) => (o.tab === tab && o.ask === ask ? o : { tab, ask })), []);
  return <><h1 className="text-3xl">{L("My farm", "আমার খামার")}</h1><Suspense fallback={null}><Address onChange={go} /></Suspense><Inner tab={at.tab} ask={at.ask} /></>;
}
