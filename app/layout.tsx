import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./overrides.css";

export const metadata: Metadata = {
  title: "FORMARIC — Train with intention",
  description: "A personal strength and conditioning companion built around your equipment, schedule, and goals.",
  icons: {
    icon: { url: "/assets/red_dumbbell.png", type: "image/png" },
    apple: { url: "/assets/red_dumbbell.png", type: "image/png" },
  },
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "FORMARIC" },
};

export const viewport: Viewport = {
  themeColor: "#111311",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}