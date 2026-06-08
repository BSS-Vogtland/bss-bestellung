"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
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

function isItemActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname.startsWith(href);
}

export default function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);

    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={`sticky top-0 z-50 border-b border-[#D6DEE6] bg-white/95 backdrop-blur transition-all duration-200 ${
          scrolled ? "shadow-[0_10px_30px_rgba(7,24,50,0.06)]" : ""
        }`}
      >
        <div className="border-b border-[#EEF2F6] bg-[#F8FBFD]">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 text-xs text-[#5B6672] sm:px-6 lg:px-8">
            <div className="hidden items-center gap-4 md:flex">
              <a
                href={getPhoneHref()}
                className="transition hover:text-[#AF1B14]"
              >
                {SITE_CONFIG.contact.phoneDisplay}
              </a>
              <a
                href={getPrimaryMailtoHref()}
                className="transition hover:text-[#AF1B14]"
              >
                {SITE_CONFIG.contact.email}
              </a>
            </div>

            <div className="ml-auto flex items-center gap-2">
              <a
                href={getWhatsappHref()}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center rounded-full border border-[#D6DEE6] bg-white px-3 py-1.5 font-medium text-[#071832] transition hover:border-[#AF1B14] hover:text-[#AF1B14]"
              >
                WhatsApp
              </a>
              <Link
                href="/kundenbereich"
                className="inline-flex items-center rounded-full bg-[#071832] px-3 py-1.5 font-semibold text-white transition hover:bg-[#AF1B14]"
              >
                Kundenbereich
              </Link>
            </div>
          </div>
        </div>

        <div
          className={`mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 transition-all duration-200 sm:px-6 lg:px-8 ${
            scrolled ? "py-3" : "py-4"
          }`}
        >
          <Link href="/" className="flex shrink-0 items-center">
            <Image
              src="/logo-bss-bestellung.png"
              alt={SITE_CONFIG.brand.name}
              width={260}
              height={78}
              priority
              className={`h-auto transition-all duration-200 ${
                scrolled ? "w-[180px] sm:w-[210px]" : "w-[200px] sm:w-[250px]"
              }`}
            />
          </Link>

          <nav className="hidden items-center gap-7 lg:flex">
            {NAV_ITEMS.map((item) => {
              const active = isItemActive(pathname, item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative text-sm font-medium transition ${
                    active
                      ? "text-[#071832]"
                      : "text-[#374B64] hover:text-[#AF1B14]"
                  }`}
                >
                  {item.label}
                  <span
                    className={`absolute -bottom-2 left-0 h-[2px] rounded-full bg-[#AF1B14] transition-all ${
                      active ? "w-full opacity-100" : "w-0 opacity-0"
                    }`}
                  />
                </Link>
              );
            })}
          </nav>

          <button
            type="button"
            aria-label="MenÃ¼ Ã¶ffnen"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[#D6DEE6] bg-white text-[#071832] transition hover:border-[#AF1B14] hover:text-[#AF1B14] lg:hidden"
          >
            <span className="relative block h-4 w-5">
              <span
                className={`absolute left-0 top-0 h-0.5 w-5 rounded-full bg-current transition ${
                  mobileOpen ? "translate-y-[7px] rotate-45" : ""
                }`}
              />
              <span
                className={`absolute left-0 top-[7px] h-0.5 w-5 rounded-full bg-current transition ${
                  mobileOpen ? "opacity-0" : "opacity-100"
                }`}
              />
              <span
                className={`absolute left-0 top-[14px] h-0.5 w-5 rounded-full bg-current transition ${
                  mobileOpen ? "-translate-y-[7px] -rotate-45" : ""
                }`}
              />
            </span>
          </button>
        </div>
      </header>

      {mobileOpen ? (
        <div className="fixed inset-0 z-40 bg-[#071832]/30 lg:hidden">
          <div className="absolute right-0 top-0 h-full w-full max-w-sm overflow-y-auto border-l border-[#D6DEE6] bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#EEF2F6] px-5 py-4">
              <span className="text-sm font-semibold text-[#071832]">MenÃ¼</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-[#D6DEE6] text-[#071832] transition hover:border-[#AF1B14] hover:text-[#AF1B14]"
              >
                âœ•
              </button>
            </div>

            <div className="px-5 py-5">
              <div className="flex flex-col gap-2">
                {NAV_ITEMS.map((item) => {
                  const active = isItemActive(pathname, item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`rounded-2xl px-4 py-3 text-sm font-medium transition ${
                        active
                          ? "bg-[#F3F6F9] text-[#071832]"
                          : "text-[#374B64] hover:bg-[#F8FBFD] hover:text-[#AF1B14]"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>

              <div className="mt-6 rounded-3xl border border-[#D6DEE6] bg-[#F8FBFD] p-4">
                <p className="text-sm font-semibold text-[#071832]">
                  Direktkontakt
                </p>

                <div className="mt-4 flex flex-col gap-3 text-sm text-[#374B64]">
                  <a
                    href={getPhoneHref()}
                    className="transition hover:text-[#AF1B14]"
                  >
                    {SITE_CONFIG.contact.phoneDisplay}
                  </a>
                  <a
                    href={getPrimaryMailtoHref()}
                    className="transition hover:text-[#AF1B14]"
                  >
                    {SITE_CONFIG.contact.email}
                  </a>
                  <a
                    href={getWhatsappHref()}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center rounded-2xl border border-[#D6DEE6] bg-white px-4 py-3 font-semibold text-[#071832] transition hover:border-[#AF1B14] hover:text-[#AF1B14]"
                  >
                    WhatsApp Ã¶ffnen
                  </a>
                  <Link
                    href="/kundenbereich"
                    className="inline-flex items-center justify-center rounded-2xl bg-[#071832] px-4 py-3 font-semibold text-white transition hover:bg-[#AF1B14]"
                  >
                    Zum Kundenbereich
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

