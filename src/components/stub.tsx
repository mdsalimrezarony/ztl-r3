"use client";
import { useApp } from "@/lib/store";
export function Stub({ en, bn, pen, pbn }: { en: string; bn: string; pen: string; pbn: string }) {
  const { L } = useApp();
  return <div className="max-w-2xl"><h1>{L(en, bn)}</h1><p className="mt-4 text-lg">{L(pen, pbn)}</p></div>;
}
