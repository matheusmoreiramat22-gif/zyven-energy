import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ZYVEN — Energy in Motion",
  description: "Concept energy drink experience by Auri Labs.",
  icons: { icon: "/brand/mark-red.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
