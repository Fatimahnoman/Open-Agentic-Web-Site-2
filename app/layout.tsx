import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SFlyra Agent Universe · Site 2 Client Concierge",
  description:
    "Live cross-site agent concierge connecting Site 2 to the SFlyra Labs Provider Hub (Site 1) with human-confirmed quote execution.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="h-screen overflow-hidden antialiased text-slate-800">{children}</body>
    </html>
  );
}
