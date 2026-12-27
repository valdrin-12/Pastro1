import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from './providers';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Pastro.com - Platforma e Shërbimeve të Pastrimit në Kosovë",
  description: "Gjeni dhe lidhuni me kompani profesionale pastrimi nëpër qytetet e Kosovës. Pastrimi i shtëpisë, zyrës dhe më shumë.",
  keywords: ["pastrim", "pastrimi", "pastrim shtëpie", "pastrim zyre", "Kosovë", "Prishtinë", "kompani pastrimi"],
  authors: [{ name: "Pastro.com" }],
  openGraph: {
    title: "Pastro.com - Platforma e Shërbimeve të Pastrimit në Kosovë",
    description: "Gjeni dhe lidhuni me kompani profesionale pastrimi nëpër qytetet e Kosovës.",
    type: "website",
    locale: "sq_XK",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="sq">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
