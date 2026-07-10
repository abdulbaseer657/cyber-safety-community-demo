import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Community Cyber Safety Lab | Scam Demonstrations",
  description: "Interactive, sourced cybersecurity scam demonstrations for community education.",
  icons: { icon: "/cyber-shield.svg" }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
