"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Building2,
  CalendarClock,
  ExternalLink,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Settings,
  Star,
  Stethoscope,
  Users,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/public/BrandMark";
import type { AdminUser } from "@/lib/types";

interface AdminShellProps {
  admin: AdminUser;
  clinicName: string;
  children: React.ReactNode;
}

const MENU_ITEMS = [
  { href: "/admin", label: "Tableau de bord", icon: LayoutDashboard, exact: true },
  { href: "/admin/rendez-vous", label: "Rendez-vous", icon: CalendarClock },
  { href: "/admin/prestations", label: "Prestations", icon: Stethoscope },
  { href: "/admin/equipe", label: "Équipe", icon: Users },
  { href: "/admin/galerie", label: "Galerie", icon: ImageIcon },
  { href: "/admin/avis", label: "Avis", icon: Star },
  { href: "/admin/messages", label: "Messages", icon: Mail },
  { href: "/admin/cabinet", label: "Informations du cabinet", icon: Building2 },
  { href: "/admin/parametres", label: "Paramètres", icon: Settings },
];

export function AdminShell({ admin, clinicName, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#213A36] text-[#E6E4DC]">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
        <Link href="/admin" className="flex items-center gap-3">
          <BrandMark className="h-9 w-9" light />
          <div className="leading-tight">
            <p className="font-display text-xl font-semibold text-white">{clinicName}</p>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D8C9AE]">
              Administration
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1 text-white/70 hover:bg-white/10 lg:hidden"
          aria-label="Fermer le menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {MENU_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href, item.exact);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-[#567C72] text-white"
                  : "text-[#C9D6D1] hover:bg-white/8 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4 space-y-2">
        <div className="rounded-xl bg-white/6 px-3 py-2.5 text-xs">
          <p className="font-semibold text-white truncate">{admin.name}</p>
          <p className="text-[#AFC0BA] truncate">{admin.email}</p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/"
            target="_blank"
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/20 px-2.5 py-2 text-xs font-medium text-[#E6E4DC] hover:bg-white/10"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Voir le site
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/20 px-3 py-2 text-xs font-medium text-[#F2CFC9] hover:bg-[#8C362C]/30"
          >
            <LogOut className="h-3.5 w-3.5" />
            Quitter
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F4F3EE]">
      {/* Barre latérale desktop */}
      <aside className="hidden w-64 shrink-0 lg:block lg:sticky lg:top-0 lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Drawer mobile */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-72 max-w-[82vw]">{sidebarContent}</div>
          <button
            type="button"
            aria-label="Fermer"
            className="flex-1 bg-black/45"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      )}

      {/* Zone de travail */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E4DFD3] bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCD6C7] text-[#213A36] lg:hidden"
              aria-label="Ouvrir le menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-medium text-[#5D6E69]">
              Espace d&apos;administration · <strong className="text-[#213A36]">{clinicName}</strong>
            </span>
          </div>
          <span className="hidden text-xs text-[#6B7B76] sm:inline">
            Aucune donnée médicale sensible n&apos;est stockée ici
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
