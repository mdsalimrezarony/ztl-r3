"use client";
import { createContext, useContext, useState } from "react";
type Ctx = { lang: "en" | "bn"; setLang: (l: "en" | "bn") => void; L: (en: string, bn: string) => string };
const C = createContext<Ctx>({ lang: "en", setLang: () => {}, L: (e) => e });
export function AppProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<"en" | "bn">("en");
  return <C.Provider value={{ lang, setLang, L: (e, b) => (lang === "bn" ? b : e) }}>{children}</C.Provider>;
}
export const useApp = () => useContext(C);
