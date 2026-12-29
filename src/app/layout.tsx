import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "DENTAL CLINIC — Cabinet dentaire à Abomey-Calavi",
    template: "%s | DENTAL CLINIC",
  },
  description:
    "Cabinet dentaire moderne à Abomey-Calavi, Bénin. Soins bucco-dentaires, prévention, orthodontie, prothèses et accompagnement personnalisé. Demandez un rendez-vous en ligne ou sur WhatsApp.",
  keywords: [
    "cabinet dentaire Abomey-Calavi",
    "dentiste Bénin",
    "soins dentaires Cotonou",
    "consultation dentaire Abomey-Calavi",
    "détartrage",
    "orthodontie Bénin",
  ],
  openGraph: {
    type: "website",
    locale: "fr_BJ",
    siteName: "DENTAL CLINIC",
    title: "DENTAL CLINIC — Votre sourire, notre priorité",
    description:
      "Un accompagnement dentaire attentif dans un environnement moderne à Abomey-Calavi, pensé pour votre confort et votre sérénité.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className={`${cormorant.variable} ${manrope.variable}`}>
      <body className="min-h-screen bg-[#F8F7F3] text-[#2C3E3A] antialiased">
        {children}
      </body>
    </html>
  );
}
