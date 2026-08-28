import type { Metadata } from "next";
import { SHOP } from "@data/shop";
import { DemoBanner } from "@/components/DemoBanner";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Toast } from "@/components/Toast";
import { VehicleMenu } from "@/components/VehicleMenu";
import { WorkOrderDrawer } from "@/components/WorkOrderDrawer";
import { WorkOrderProvider } from "@/components/WorkOrderProvider";
import "./globals.css";

export const metadata: Metadata = {
  // Set NEXT_PUBLIC_SITE_URL on Vercel so OpenGraph images resolve absolutely.
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: `${SHOP.name} — Lexus F specialist · book online`,
    template: `%s · ${SHOP.name}`,
  },
  description:
    "Lexus F specialist in North Plainfield, NJ. Performance, maintenance and detailing — in shop or mobile, all makes welcome. Book a service package and have your parts waiting.",
  openGraph: {
    title: `${SHOP.name} — Lexus F specialist`,
    description:
      "Book a service package online and have your upgrade parts waiting at the shop when you arrive.",
    images: ["/next-level-auto-logo.png"],
    type: "website",
  },
  icons: { icon: "/next-level-auto-logo.png" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;800&family=Barlow:wght@400;500;600&family=JetBrains+Mono:wght@500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <WorkOrderProvider>
          <DemoBanner />
          <Header />
          <VehicleMenu />
          <main>{children}</main>
          <Footer />
          <WorkOrderDrawer />
          <Toast />
        </WorkOrderProvider>
      </body>
    </html>
  );
}
