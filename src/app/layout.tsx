import type { Metadata } from "next";
import "./globals.css";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import Preloader from "@/components/Preloader";
import CustomCursor from "@/components/CustomCursor";
import Grain from "@/components/Grain";
import BackToTop from "@/components/BackToTop";

export const metadata: Metadata = {
  title: "Auraleaf Artistry — Celestial Atelier of Handmade Paintings",
  description:
    "Original handmade paintings, crafted slowly in a Bengaluru atelier. Enter a celestial gallery of colour and light.",
  keywords: [
    "Auraleaf",
    "handmade paintings",
    "Bengaluru art",
    "Zemyst",
    "original art",
    "canvas paintings",
    "Indian contemporary art",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <Preloader />
        <CustomCursor />
        <Grain />
        <Navigation />
        {children}
        <Footer />
        <BackToTop />
      </body>
    </html>
  );
}
