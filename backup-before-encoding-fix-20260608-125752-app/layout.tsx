import type { Metadata } from "next";
import "./globals.css";
import LayoutShell from "./components/layout-shell";

export const metadata: Metadata = {
  title: {
    default: "BSS-Bestellung.de",
    template: "%s | BSS-Bestellung.de",
  },
  description:
    "BSS-Bestellung.de â€“ moderne Bestellwege, Technik auf Lager, Klassiker, Techniker-Service und Kassensysteme.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de">
      <body>
        <LayoutShell>{children}</LayoutShell>
      </body>
    </html>
  );
}

