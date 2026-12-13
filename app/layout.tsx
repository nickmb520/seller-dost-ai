import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Seller Dost AI | Seller Command Center",
  description: "Multi-marketplace seller operations workspace"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
