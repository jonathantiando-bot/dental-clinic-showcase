import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ServiceItem } from "@/lib/types";

export function ServiceCard({ service }: { service: ServiceItem }) {
  return (
    <article className="group card-luxury flex h-full flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-[#D8C9AE] hover:shadow-[0_18px_40px_-20px_rgba(33,58,54,0.22)]">
      <Link href={`/soins/${service.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-[#F1EFE8]">
        <img
          src={service.image_url}
          alt={service.title}
          loading="lazy"
          className="clinic-photo h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <span className="absolute left-3.5 top-3.5 rounded-full border border-white/60 bg-[#F8F7F3]/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#213A36] backdrop-blur-sm">
          {service.category}
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-2xl font-semibold leading-snug text-[#213A36]">
          <Link href={`/soins/${service.slug}`} className="hover:text-[#567C72]">
            {service.title}
          </Link>
        </h3>
        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#5D6E69]">
          {service.short_description}
        </p>
        <div className="mt-5 flex items-center justify-between border-t border-[#EFECE4] pt-4">
          <span className="text-xs font-medium text-[#7A8782]">
            {service.indicative_duration || "Sur consultation"}
          </span>
          <Link
            href={`/soins/${service.slug}`}
            className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.08em] text-[#567C72] transition-colors group-hover:text-[#213A36]"
          >
            En savoir plus
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
