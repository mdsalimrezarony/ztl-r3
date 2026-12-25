import type { Metadata } from "next";
import { Pitch } from "@/components/pages/decks";
export const metadata: Metadata = { title: "Pitch deck" };
export default function Page() { return <Pitch />; }
