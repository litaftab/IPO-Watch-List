import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "IPO Watchlist",
  description: "Personal IPO screening dashboard — 7-category health score built from RHP filings and exchange data.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-ink text-text">{children}</body>
    </html>
  );
}
