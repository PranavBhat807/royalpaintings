import type { Metadata } from "next";
import "./globals.css";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import Preloader from "@/components/Preloader";
import CustomCursor from "@/components/CustomCursor";
import Grain from "@/components/Grain";
import BackToTop from "@/components/BackToTop";
import CartDrawer from "@/components/CartDrawer";
import { CartProvider } from "@/context/CartContext";
import { AuthProvider } from "@/context/AuthContext";
import { getCurrentUser } from "@/lib/auth";
import { getCurrencyContextForUser } from "@/lib/exchangeRate";

export const metadata: Metadata = {
  title: "Artz — Celestial Atelier of Handmade Paintings",
  description:
    "Original handmade paintings, crafted slowly in a Bengaluru atelier. Enter a celestial gallery of colour and light.",
  icons: {
    icon: "/Logo.jpeg",
  },
  keywords: [
    "Artz",
    "handmade paintings",
    "Bengaluru art",
    "Zemyst",
    "original art",
    "canvas paintings",
    "Indian contemporary art",
  ],
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const initialUser = await getCurrentUser();
  const initialCurrency = await getCurrencyContextForUser(initialUser);

  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <AuthProvider
          initialUser={initialUser}
          initialCurrency={initialCurrency}
        >
          <CartProvider>
            <Preloader />
            <CustomCursor />
            <Grain />
            <Navigation />
            {children}
            <CartDrawer />
            <Footer />
            <BackToTop />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
