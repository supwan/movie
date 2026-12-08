import type { Metadata } from "next";
import "@fontsource-variable/inter/wght.css";
import { Toaster } from "@/components/ui/sonner";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Reelog — a film diary", template: "%s · Reelog" },
  description: "Keep a diary of the films you watch. Rate, like and review them.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="dark h-full antialiased">
      <body className="relative flex min-h-full flex-col">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
        <div aria-hidden className="grain" />
        <Toaster theme="dark" position="bottom-center" />
      </body>
    </html>
  );
}
