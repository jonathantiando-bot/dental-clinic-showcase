"use client";

import { useMemo, useState } from "react";
import type { ServiceItem } from "@/lib/types";
import { ServiceCard } from "@/components/public/ServiceCard";

export function ServicesCatalog({ services }: { services: ServiceItem[] }) {
  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const s of services) set.add(s.category);
    return ["Toutes", ...Array.from(set)];
  }, [services]);

  const [selected, setSelected] = useState("Toutes");

  const filtered =
    selected === "Toutes"
      ? services
      : services.filter((s) => s.category === selected);

  return (
    <div>
      <div className="mb-10 flex flex-wrap gap-2">
        {categories.map((cat) => {
          const active = selected === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelected(cat)}
              className={`rounded-full px-4 py-2 text-xs font-semibold tracking-[0.03em] transition-all ${
                active
                  ? "bg-[#213A36] text-[#F8F7F3]"
                  : "border border-[#D8C9AE] bg-white text-[#4A5B57] hover:bg-[#F1EFE8] hover:text-[#213A36]"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((service) => (
          <ServiceCard key={service.id} service={service} />
        ))}
      </div>
    </div>
  );
}
