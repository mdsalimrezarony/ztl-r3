import type { Metadata } from "next";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PromptHead } from "@/components/pages/prompthead";
export const metadata: Metadata = { title: "Build prompt" };
export default function Page() {
  const text = readFileSync(join(process.cwd(), "docs", "MASTER_PROMPT.md"), "utf8");
  return <div><PromptHead /><pre className="mt-6 overflow-hidden whitespace-pre-wrap break-words border-l-6 border-mustard bg-white p-4 font-sans text-[16px] leading-relaxed sm:p-6">{text}</pre></div>;
}
