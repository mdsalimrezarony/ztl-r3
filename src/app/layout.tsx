import type { Metadata, Viewport } from "next";
import { Baloo_Da_2, Hind_Siliguri } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/lib/store";
import { Shell } from "@/components/shell";

const hind = Hind_Siliguri({ variable: "--font-hind", subsets: ["latin", "bengali"], weight: ["400", "500", "600", "700"], display: "swap" });
const baloo = Baloo_Da_2({ variable: "--font-baloo", subsets: ["latin", "bengali"], weight: ["600", "700", "800"], display: "swap" });

export const metadata: Metadata = {
  title: { default: "KhetHaat | From crop problem to taka in hand", template: "%s | KhetHaat" },
  description: "Tell KhetHaat what is happening in your field. It shows which choice leaves the most taka in your hand, and an extension officer checks it first.",
};
export const viewport: Viewport = { themeColor: "#3d1a3a", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${hind.variable} ${baloo.variable} antialiased`}>
      <body className="min-h-dvh flex flex-col">
        {/* Keeps words typed before the page has finished loading, for slow phones. */}
        <script dangerouslySetInnerHTML={{ __html: "window.__early={};document.addEventListener('input',function(e){if(e.target.id)window.__early[e.target.id]=e.target.value},true);document.addEventListener('submit',function(e){if(!window.__ready){e.preventDefault();window.__press=true}},true)" }} />
        <AppProvider>
          <Shell>{children}</Shell>
        </AppProvider>
      </body>
    </html>
  );
}
