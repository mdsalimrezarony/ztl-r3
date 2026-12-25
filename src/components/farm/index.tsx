"use client";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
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
function Live() { const q = useSearchParams(); return <Inner tab={q.get("ask") ? "ask" : q.get("tab") ?? "ask"} ask={q.get("ask")} />; }
export function FarmApp() {
  const { L } = useApp(); useRole("farmer");
  return <><h1 className="text-3xl">{L("My farm", "আমার খামার")}</h1><Suspense fallback={<Inner tab="ask" />}><Live /></Suspense></>;
}
