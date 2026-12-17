import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NEUTRON — AI agents that automate your workflows",
  description:
    "Meet a smarter way to work. NEUTRON brings intelligent AI agents into the workflows that move your business forward.",
  applicationName: "NEUTRON",
  keywords: ["AI assistant", "Telugu AI", "voice assistant", "Indian languages", "artificial intelligence"],
  openGraph: {
    title: "NEUTRON — AI agents that automate your workflows",
    description: "Automate repetitive operations. Connect your tools. Keep everything moving.",
    type: "website",
  },
};

export const dynamic = "force-dynamic";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#050a12",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head><link rel="manifest" href="/manifest.webmanifest" /><meta name="mobile-web-app-capable" content="yes" /><meta name="apple-mobile-web-app-capable" content="yes" /><meta name="apple-mobile-web-app-title" content="NEUTRON" /><link rel="apple-touch-icon" href="/icon.svg" /></head>
      <body>{children}</body>
    </html>
  );
}
