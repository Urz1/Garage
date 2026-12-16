import Link from "next/link";
import { BRAND } from "@/content/brand";

export function SiteFooter() {
  return (
    <div className="max-w-6xl mx-auto px-5 md:px-14 py-12 space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-[#FF5A1F]" />
            <span className="font-display text-lg font-bold uppercase tracking-wider text-[#F4F1EA]">
              {BRAND.name}
            </span>
          </div>
          <p className="text-sm text-[#C9D1D9]">{BRAND.address}</p>
          <p className="font-mono-tech text-sm text-[#6FD3C1]">{BRAND.phone}</p>
          <p className="text-xs text-[#C9D1D9]/70">{BRAND.email}</p>
        </div>

        <div className="space-y-1.5 text-sm">
          <div className="font-mono-tech text-xs uppercase tracking-widest text-[#6FD3C1] mb-2">
            Shop Hours
          </div>
          <div className="flex justify-between text-[#C9D1D9] max-w-xs">
            <span>{BRAND.hours.weekday.label}</span>
            <span className="font-mono-tech">{BRAND.hours.weekday.display}</span>
          </div>
          <div className="flex justify-between text-[#C9D1D9] max-w-xs">
            <span>{BRAND.hours.saturday.label}</span>
            <span className="font-mono-tech">{BRAND.hours.saturday.display}</span>
          </div>
          <div className="flex justify-between text-[#C9D1D9]/60 max-w-xs">
            <span>{BRAND.hours.sunday.label}</span>
            <span className="font-mono-tech">{BRAND.hours.sunday.display}</span>
          </div>
        </div>

        {/* Stylised SVG Halifax harbour line drawing */}
        <div className="flex flex-col items-start md:items-end justify-between gap-4">
          <svg
            viewBox="0 0 280 72"
            className="w-full max-w-[260px] text-[#6FD3C1]/55"
            fill="none"
            aria-hidden="true"
          >
            {/* Suspension bridge + harbour cranes + lighthouse silhouette */}
            <path
              d="M8 58 H272 M28 58 V30 L42 18 L56 30 V58 M42 18 Q95 44 148 18 M148 18 V58 M148 18 Q190 42 230 58 M248 58 V24 L256 16 L264 24 V58"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M12 65 Q48 61 84 65 T156 65 T228 65 T272 65"
              stroke="#FF5A1F"
              strokeOpacity="0.45"
              strokeWidth="1.2"
            />
          </svg>
          <Link
            href="/shop"
            className="font-mono-tech text-xs uppercase tracking-wider text-[#C9D1D9]/70 hover:text-[#6FD3C1] transition-colors"
          >
            Shop Owner View (/shop) →
          </Link>
        </div>
      </div>

      <div className="border-t border-[#2A313B] pt-5 flex flex-col sm:flex-row justify-between gap-2 text-xs text-[#C9D1D9]/60">
        <span>
          © 2026 {BRAND.name} · {BRAND.city} (Demo)
        </span>
        <span>{BRAND.footerCredits.join(" ")}</span>
      </div>
    </div>
  );
}
