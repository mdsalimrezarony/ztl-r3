"use client";
import { useApp } from "@/lib/store";
export function PromptHead() { const { L } = useApp(); return <><h1>{L("Build prompt", "নির্মাণ নির্দেশ")}</h1><p className="mt-3 max-w-2xl text-lg">{L("KhetHaat was built from this one message. It is shown word for word from the saved file.", "এই একটি বার্তা থেকে খেতহাট তৈরি। জমা রাখা ফাইল থেকে হুবহু দেখানো হচ্ছে।")}</p></>; }
