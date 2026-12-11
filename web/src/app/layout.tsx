import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Cairo } from "next/font/google";
import { AuthProvider } from "@/lib/auth";
import "./globals.css";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-cairo",
});

export const metadata: Metadata = {
  title: { default: "رحلتي | لوحة الإدارة والاستقبال", template: "%s | رحلتي" },
  description: "لوحة إدارة الرحلات والحجوزات لشركة رحلتي للنقل بين المحافظات",
  // Link previews (LinkedIn, Slack, X); the image is opengraph-image.jpg next to this file
  metadataBase: new URL("https://rihlati-dashboard-hasan.vercel.app"),
  openGraph: {
    type: "website",
    title: "Rihlati: reception and admin dashboard (live demo)",
    description: "Bus booking dashboard for the reception desk and admins, with one-click demo logins. No seat is ever sold twice.",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={cairo.variable}>
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
