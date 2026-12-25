"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useApp } from "@/lib/store";
import { MAIN, MORE } from "@/lib/routes";
import { Bell } from "@/components/bell";
import { Toasts } from "@/components/ui";

export function Logo() {
  return (
    <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true">
      <rect width="40" height="40" rx="9" fill="#f4bd17" />
      <g stroke="#3d1a3a" strokeWidth="2.4" fill="none" strokeLinecap="round">
        <path d="M20 7v26M13 33h14M8 13l24-3" />
        <path d="M8 13l-4 10h8zM32 10l-4 10h8z" fill="#fff" strokeWidth="1.8" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const { L, lang, setLang, broken, reset } = useApp();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const c = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("keydown", k);
    document.addEventListener("mousedown", c);
    return () => { document.removeEventListener("keydown", k); document.removeEventListener("mousedown", c); };
  }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const deck = path === "/presentation" || path === "/pitchdeck";
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-white focus:p-3">{L("Skip to content", "মূল অংশে যান")}</a>
      <header className="noprint sticky top-0 z-40 bg-brinjal text-white">
        <div className="mx-auto flex h-15 max-w-6xl items-center gap-2 px-3 sm:px-5" ref={box}>
          <Link href="/" className="flex min-h-11 items-center gap-2 no-underline" aria-label="KhetHaat">
            <Logo /><span className="head text-xl">{L("KhetHaat", "খেতহাট")}</span>
          </Link>
          <nav aria-label={L("Main", "প্রধান")} className="ml-4 hidden items-center gap-1 lg:flex">
            {MAIN.map((r) => (
              <Link key={r.href} href={r.href} aria-current={path === r.href ? "page" : undefined}
                className={`flex min-h-11 items-center whitespace-nowrap border-b-3 px-3 text-[16px] ${path === r.href ? "border-mustard font-semibold" : "border-transparent hover:border-white/40"}`}>{L(r.en, r.bn)}</Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1">
            <Bell />
            <button onClick={() => setLang(lang === "en" ? "bn" : "en")} className="min-h-11 min-w-11 whitespace-nowrap rounded-md border border-white/40 px-3 text-[16px] font-semibold hover:bg-white/10" lang={lang === "en" ? "bn" : "en"}>
              {lang === "en" ? "বাংলা" : "English"}
            </button>
            <button aria-expanded={open} aria-controls="more" onClick={() => setOpen(!open)} className="min-h-11 whitespace-nowrap rounded-md px-3 text-[16px] font-semibold hover:bg-white/10">
              <span className="lg:hidden">{L("Menu", "মেনু")}</span><span className="hidden lg:inline">{L("More", "আরও")} ▾</span>
            </button>
          </div>
          {open && (
            <div id="more" className="absolute left-0 right-0 top-full max-h-[80dvh] overflow-auto border-t border-white/20 bg-brinjal shadow-xl">
              <div className="mx-auto grid max-w-6xl gap-x-8 gap-y-4 p-4 sm:grid-cols-3 sm:p-6">
                <div className="lg:hidden sm:col-span-3">
                  {MAIN.map((r) => <Link key={r.href} href={r.href} onClick={() => setOpen(false)} aria-current={path === r.href ? "page" : undefined} className={`flex min-h-12 items-center border-b border-white/15 text-lg font-semibold ${path === r.href ? "text-mustard" : ""}`}>{L(r.en, r.bn)}</Link>)}
                </div>
                {MORE.map((g) => (
                  <div key={g.en}>
                    <p className="font-semibold text-mustard">{L(g.en, g.bn)}</p>
                    {g.items.map((r) => (
                      <Link key={r.href} href={r.href} onClick={() => setOpen(false)} aria-current={path === r.href ? "page" : undefined} className="block min-h-11 rounded py-1.5 hover:bg-white/10">
                        <span className="font-semibold">{L(r.en, r.bn)}</span><span className="block text-sm text-white/75">{L(r.den, r.dbn)}</span>
                      </Link>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </header>
      {broken && <p role="alert" className="bg-chilli2 px-4 py-2 text-center text-chilli">{L("Your saved data could not be read, so we loaded the demo data again.", "জমা তথ্য পড়া যায়নি, তাই ডেমো তথ্য আবার আনা হয়েছে।")}</p>}
      <main id="main" className={deck ? "flex flex-1 flex-col" : "mx-auto w-full max-w-6xl flex-1 px-4 pb-16 pt-6 sm:px-5 sm:pt-9"}>{children}</main>
      <footer className="noprint border-t border-line bg-white">
        <div className="mx-auto grid max-w-6xl gap-6 px-5 py-8 sm:grid-cols-4">
          <div className="text-[15px] text-soft">{L("KhetHaat is a demo. People, prices and buyers are fictional, and the AI is simulated in your browser.", "খেতহাট একটি ডেমো। মানুষ, দাম ও ক্রেতা কাল্পনিক, আর এআই আপনার ব্রাউজারে অনুকরণ করা।")}<button onClick={reset} className="mt-2 block min-h-11 font-semibold text-brinjal underline">{L("Reset demo data", "ডেমো তথ্য আবার শুরু")}</button></div>
          {MORE.map((g) => (
            <div key={g.en}><p className="font-semibold">{L(g.en, g.bn)}</p>
              {g.items.map((r) => <Link key={r.href} href={r.href} className="flex min-h-9 items-center text-[15px] text-soft hover:underline">{L(r.en, r.bn)}</Link>)}
            </div>
          ))}
        </div>
      </footer>
      <Toasts />
    </>
  );
}
