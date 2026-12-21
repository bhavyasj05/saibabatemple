import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Shiva Sai Baba Temple | Faith, Patience & Service",
  description: "Discover temple traditions, darshan timings, sevas, events and ways to support the Shiva Sai Baba Temple."
};

export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) {
  return <html lang="en"><body>{children}</body></html>;
}
