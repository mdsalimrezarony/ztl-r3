"use client";
import { useApp } from "@/lib/store";

/** The haat scale (daripalla): the heavier sack is the choice that leaves more taka. */
export function HaatScale({ left, right, caption }: { left: { label: string; v: number }; right: { label: string; v: number }; caption: string }) {
  const { tk, L } = useApp();
  const a = Math.abs(left.v), b = Math.abs(right.v), tilt = Math.max(-9, Math.min(9, ((b - a) / Math.max(a, b, 1)) * 24));
  const drop = Math.sin((tilt * Math.PI) / 180) * 128;
  const size = (v: number) => 0.74 + 0.36 * (v / Math.max(a, b, 1));
  const Pan = ({ x, dy, v, dark }: { x: number; dy: number; v: number; dark?: boolean }) => {
    const k = size(v);
    return (
      <g className="beam" style={{ transform: `translate(${x}px, ${70 + dy}px)` }}>
        <path d="M0 0L-52 92M0 0L52 92" stroke="#3d1a3a" strokeWidth="2.5" />
        <g transform={`translate(0 92) scale(${k})`}>
          <path d="M-46 0C-58 -22 -50 -52 -20 -60C-24 -70 -14 -74 0 -72C14 -74 24 -70 20 -60C50 -52 58 -22 46 0Z" fill={dark ? "#1b6b3a" : "#8c7a63"} stroke="#3d1a3a" strokeWidth="2.5" />
          <path d="M-20 -60H20" stroke="#3d1a3a" strokeWidth="4" strokeLinecap="round" />
          <text y="-22" textAnchor="middle" fontSize={v >= 1e5 ? 17 : 20} fontWeight="700" fill="#fff" stroke={dark ? "#1b6b3a" : "#6b5b47"} strokeWidth="4" paintOrder="stroke" style={{ fontFamily: "var(--font-head)" }}>{tk(v)}</text>
        </g>
        <path d="M-62 92H62C54 112 -54 112 -62 92Z" fill="#3d1a3a" />
      </g>
    );
  };
  return (
    <figure className="jute rounded-xl px-3 pb-4 pt-3 text-brinjal">
      <svg viewBox="0 0 420 232" className="mx-auto block w-full max-w-md" role="img" aria-label={`${caption}. ${left.label}: ${tk(a)}. ${right.label}: ${tk(b)}.`}>
        <path d="M210 14V216M160 218H260" stroke="#3d1a3a" strokeWidth="7" strokeLinecap="round" />
        <g className="beam" style={{ transform: `rotate(${tilt}deg)`, transformOrigin: "210px 40px" }}>
          <path d="M82 40H338" stroke="#3d1a3a" strokeWidth="7" strokeLinecap="round" /><circle cx="210" cy="40" r="9" fill="#fff" stroke="#3d1a3a" strokeWidth="4" />
        </g>
        <Pan x={82} dy={-30 - drop} v={a} /><Pan x={338} dy={-30 + drop} v={b} dark />
      </svg>
      <figcaption className="grid grid-cols-2 gap-2 text-center text-[16px] font-semibold leading-snug"><span>{left.label}</span><span>{right.label}</span></figcaption>
      <p className="mt-2 text-center text-[15px]">{caption}<span className="sr-only">{L("Demo numbers", "ডেমো সংখ্যা")}</span></p>
    </figure>
  );
}
