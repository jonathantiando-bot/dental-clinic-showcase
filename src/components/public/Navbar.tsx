"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Calendar, Menu, X } from "lucide-react";
import { BrandMark } from "@/components/public/BrandMark";

interface NavbarProps {
  clinicName: string;
  city: string;
  logoUrl: string | null;
}

const NAV_LINKS = [
  { href: "/", label: "Accueil" },
  { href: "/cabinet", label: "Le cabinet" },
  { href: "/soins", label: "Nos soins" },
  { href: "/equipe", label: "Notre équipe" },
  { href: "/galerie", label: "Galerie" },
  { href: "/contact", label: "Contact" },
];

export function Navbar({ clinicName, city, logoUrl }: NavbarProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? "border-b border-[#E4DFD3] bg-[#F8F7F3]/95 shadow-[0_6px_24px_-16px_rgba(33,58,54,0.18)] backdrop-blur-md"
          : "border-b border-[#E4DFD3]/70 bg-[#F8F7F3]/90 backdrop-blur-sm"
      }`}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="group flex shrink-0 items-center gap-3">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={clinicName}
              className="h-10 w-10 rounded-xl border border-[#D8C9AE] object-cover"
            />
          ) : (
            <BrandMark className="h-10 w-10 transition-transform duration-300 group-hover:scale-[1.03]" />
          )}
          <div className="flex flex-col leading-tight">
            <span className="font-display text-xl font-semibold tracking-[0.06em] text-[#213A36] sm:text-2xl">
              {clinicName}
            </span>
            <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#6B7B76]">
              {city} · Cabinet dentaire
            </span>
          </div>
        </Link>

        {/* Navigation desktop */}
        <nav aria-label="Navigation principale" className="hidden items-center gap-7 xl:gap-8 lg:flex">
          {NAV_LINKS.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative py-1 text-[13.5px] font-medium tracking-[0.01em] transition-colors ${
                  active ? "text-[#213A36]" : "text-[#5D6E69] hover:text-[#213A36]"
                }`}
              >
                {link.label}
                {active && (
                  <span className="absolute inset-x-0 -bottom-0.5 h-[1.5px] rounded-full bg-[#B69A76]" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            href="/rendez-vous"
            className="inline-flex items-center gap-2 rounded-full bg-[#213A36] px-5 py-2.5 text-[13px] font-semibold tracking-[0.02em] text-[#F8F7F3] shadow-sm transition-all duration-200 hover:bg-[#567C72] hover:shadow-md"
          >
            <Calendar className="h-4 w-4 text-[#D8C9AE]" />
            Prendre rendez-vous
          </Link>
        </div>

        {/* Boutons mobiles */}
        <div className="flex items-center gap-2 lg:hidden">
          <Link
            href="/rendez-vous"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#213A36] px-3.5 py-2 text-xs font-semibold text-[#F8F7F3]"
          >
            <Calendar className="h-3.5 w-3.5 text-[#D8C9AE]" />
            RDV
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={menuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D8C9AE] bg-white text-[#213A36] transition-colors hover:bg-[#F1EFE8]"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Menu mobile */}
      {menuOpen && (
        <div className="border-t border-[#E4DFD3] bg-[#F8F7F3] px-4 pb-6 pt-3 shadow-lg lg:hidden">
          <nav aria-label="Menu mobile" className="flex flex-col space-y-1">
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                    active
                      ? "bg-[#E6EFEC] text-[#213A36]"
                      : "text-[#4D5E59] hover:bg-[#F1EFE8] hover:text-[#213A36]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <Link
              href="/rendez-vous"
              className="mt-3 inline-flex items-center justify-center gap-2 rounded-full bg-[#213A36] px-5 py-3.5 text-sm font-semibold text-[#F8F7F3]"
            >
              <Calendar className="h-4 w-4 text-[#D8C9AE]" />
              Prendre rendez-vous
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
