import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AdvisorIQ",
  description: "AI-powered financial advisor meeting intelligence platform"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
