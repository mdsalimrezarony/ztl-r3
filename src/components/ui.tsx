"use client";
import Link from "next/link";
import { useId } from "react";
import { useApp } from "@/lib/store";
import { STATUS } from "@/lib/core";
import type { Status, T } from "@/lib/types";

const base = "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2 font-semibold leading-tight no-underline disabled:opacity-50 disabled:cursor-not-allowed";
export const tone = {
  main: "bg-brinjal text-white hover:bg-brinjal2", go: "bg-paddy text-white hover:brightness-110", plain: "border border-brinjal/40 bg-white text-brinjal hover:border-brinjal",
  danger: "border border-chilli bg-white text-chilli hover:bg-chilli2", quiet: "text-brinjal underline hover:no-underline px-2", sun: "bg-mustard text-brinjal hover:brightness-105",
};
export function Btn({ t = "main", className = "", ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { t?: keyof typeof tone }) { return <button type="button" {...p} className={`${base} ${tone[t]} ${className}`} />; }
export function LinkBtn({ t = "main", className = "", href, children }: { t?: keyof typeof tone; className?: string; href: string; children: React.ReactNode }) { return <Link href={href} className={`${base} ${tone[t]} ${className}`}>{children}</Link>; }

export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: (p: { id: string; "aria-describedby"?: string; "aria-invalid"?: boolean; className: string }) => React.ReactNode }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-semibold">{label}</label>
      {children({ id, "aria-describedby": error || hint ? id + "d" : undefined, "aria-invalid": error ? true : undefined, className: `w-full min-h-11 rounded-lg border bg-white px-3 py-2 ${error ? "border-chilli" : "border-soft/50"}` })}
      {(error || hint) && <p id={id + "d"} className={`mt-1 text-[15px] ${error ? "font-semibold text-chilli" : "text-soft"}`} role={error ? "alert" : undefined}>{error || hint}</p>}
    </div>
  );
}
const ST: Record<Status, string> = { waiting: "bg-mustard2 text-brinjal", on_hold: "bg-chilli2 text-chilli", needs_info: "bg-[#dfeaf6] text-[#174a7c]", approved: "bg-paddy2 text-paddy", rejected: "bg-chilli2 text-chilli", withdrawn: "bg-[#e6e6e8] text-soft", done: "bg-paddy text-white" };
export function Tag({ status }: { status: Status }) { const { X } = useApp(); return <span className={`inline-block whitespace-nowrap rounded px-2 py-0.5 text-[14px] font-semibold ${ST[status]}`}>{X(STATUS[status])}</span>; }

export function Tabs({ items, value, base: b }: { items: { id: string; t: T; count?: number }[]; value: string; base: string }) {
  const { X, n, L } = useApp();
  return (
    <nav aria-label={L("Sections", "অংশ")} className="noscroll noprint -mx-4 mt-4 flex overflow-x-auto border-b border-line px-4 sm:mx-0 sm:px-0">
      {items.map((i) => (
        <Link key={i.id} href={`${b}?tab=${i.id}`} scroll={false} aria-current={value === i.id ? "page" : undefined} className={`flex min-h-12 shrink-0 items-center gap-1.5 whitespace-nowrap border-b-4 px-3 no-underline ${value === i.id ? "border-brinjal font-bold text-brinjal" : "border-transparent text-soft hover:text-brinjal"}`}>
          {X(i.t)}{!!i.count && <span className="rounded-full bg-chilli px-1.5 text-[13px] font-bold leading-5 text-white">{n(i.count)}</span>}
        </Link>
      ))}
    </nav>
  );
}
export function Demo() { const { L } = useApp(); return <span className="whitespace-nowrap rounded border border-brinjal/40 px-1.5 text-[13px] font-semibold text-brinjal">{L("Simulated AI (demo)", "অনুকরণ করা এআই (ডেমো)")}</span>; }
export function Empty({ t, children }: { t: string; children?: React.ReactNode }) { return <div className="border-y border-line py-8"><p className="text-lg text-soft">{t}</p>{children && <div className="mt-3">{children}</div>}</div>; }
export function Bars({ rows, unit }: { rows: { label: string; v: number; tone?: string }[]; unit?: (v: number) => string }) {
  const max = Math.max(1, ...rows.map((r) => Math.abs(r.v))); const { n } = useApp();
  return (
    <ul className="space-y-2">
      {rows.map((r) => (
        <li key={r.label} className="grid grid-cols-[minmax(7rem,38%)_1fr_auto] items-center gap-2 text-[15px]">
          <span>{r.label}</span><span className="h-4 rounded-sm bg-line/50"><span className={`block h-4 rounded-sm ${r.tone ?? "bg-brinjal2"}`} style={{ width: `${Math.max(1.5, (Math.abs(r.v) / max) * 100)}%` }} /></span>
          <strong className="tnum">{unit ? unit(r.v) : n(r.v)}</strong>
        </li>
      ))}
    </ul>
  );
}
export function Toasts() {
  const { toasts, close, X, L } = useApp();
  return (
    <div aria-live="polite" className="noprint pointer-events-none fixed inset-x-0 bottom-3 z-50 flex flex-col items-center gap-2 px-3">
      {toasts.map((x) => (
        <div key={x.id} className={`stepin pointer-events-auto flex w-full max-w-xl items-center gap-3 rounded-lg border-l-8 bg-ink py-2 pl-4 pr-2 text-white shadow-xl ${x.ok ? "border-mustard" : "border-[#ff8a80]"}`}>
          <span className="flex-1">{X(x.msg)}</span>
          {x.undo && <button className="min-h-11 rounded px-3 font-bold text-mustard hover:underline" onClick={() => { x.undo!(); close(x.id); }}>{L("Undo", "ফেরান")}</button>}
          <button className="min-h-11 min-w-11 rounded hover:bg-white/10" aria-label={L("Close message", "বার্তা বন্ধ করুন")} onClick={() => close(x.id)}>✕</button>
        </div>
      ))}
    </div>
  );
}
