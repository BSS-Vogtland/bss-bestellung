import Image from "next/image";
import Link from "next/link";
import {
  SITE_CONFIG,
  getPhoneHref,
  getPrimaryMailtoHref,
  getWhatsappHref,
} from "@/lib/site-config";

const NAV_ITEMS = [
  { href: "/", label: "Start" },
  { href: "/klassiker", label: "Die Klassiker" },
  { href: "/technik-auf-lager", label: "Technik auf Lager" },
  { href: "/individuelle-bestellung", label: "Individuelle Bestellung" },
  { href: "/kassensysteme", label: "Kassensysteme" },
  { href: "/techniker-service", label: "Techniker Service" },
  { href: "/kundenbereich", label: "Kundenbereich" },
];

export default function SiteFooter() {
  return (
    <footer className="border-t border-[#11284D] bg-[#071832] text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.3fr_1fr_1fr_0.8fr] lg:px-8">
        <div>
          <Image
            src="/logo-bss-bestellung.png"
            alt={SITE_CONFIG.brand.name}
            width={260}
            height={78}
            className="h-auto w-[220px] rounded-md bg-white p-2"
          />
          <p className="mt-5 max-w-md text-sm leading-7 text-[#DCE5F1]">
            {SITE_CONFIG.brand.name} steht fÃ¼r BÃ¼robedarf, Technik und
            individuelle LÃ¶sungen fÃ¼r Unternehmen, Schulen und Bestandskunden.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-[#9DB1C9]">
            Navigation
          </h3>
          <ul className="mt-4 space-y-3">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-sm text-[#E9EFF7] transition hover:text-[#FF6A5E]"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-[#9DB1C9]">
            Kontakt
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-[#E9EFF7]">
            <li>
              <a
                href={getPhoneHref()}
                className="transition hover:text-[#FF6A5E]"
              >
                {SITE_CONFIG.contact.phoneDisplay}
              </a>
            </li>
            <li>
              <a
                href={getPrimaryMailtoHref()}
                className="transition hover:text-[#FF6A5E]"
              >
                {SITE_CONFIG.contact.email}
              </a>
            </li>
            <li>
              <a
                href={getWhatsappHref()}
                target="_blank"
                rel="noreferrer"
                className="transition hover:text-[#FF6A5E]"
              >
                WhatsApp
              </a>
            </li>
            <li>{SITE_CONFIG.brand.cityRegion}</li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-[#9DB1C9]">
            Rechtliches
          </h3>
          <ul className="mt-4 space-y-3">
            <li>
              <Link
                href="/impressum"
                className="text-sm text-[#E9EFF7] transition hover:text-[#FF6A5E]"
              >
                Impressum
              </Link>
            </li>
            <li>
              <Link
                href="/datenschutz"
                className="text-sm text-[#E9EFF7] transition hover:text-[#FF6A5E]"
              >
                Datenschutz
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#11284D]">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-5 text-xs text-[#AFC1D6] sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <p>Â© 2026 {SITE_CONFIG.brand.name}</p>
          <p>{SITE_CONFIG.brand.tagline}</p>
        </div>
      </div>
    </footer>
  );
}

