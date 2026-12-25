import type { Metadata } from "next";
import { Presentation } from "@/components/pages/decks";
export const metadata: Metadata = { title: "Presentation" };
export default function Page() { return <Presentation />; }
