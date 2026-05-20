"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

type LayoutShellProps = {
  children: ReactNode;
};

const LOGO_SRC = "/bss-logo-transparent.png";

const publicNavigation = [
  { label: "Start", href: "/" },
  { label: "Klassiker", href: "/klassiker" },
  { label: "Technik auf Lager", href: "/technik-auf-lager" },
  { label: "Techniker-Service", href: "/techniker-service" },
  { label: "Kassensysteme", href: "/kassensysteme" },
  { label: "KI für Unternehmen", href: "/ki-fuer-unternehmen" },
  { label: "Kundenbereich", href: "/kundenbereich" },
];

function isAdminPath(pathname: string | null) {
  return pathname === "/admin" || pathname?.startsWith("/admin/");
}

function LogoImage({
  className,
  fallbackColor = "#071832",
}: {
  className: string;
  fallbackColor?: string;
}) {
  return (
    <img
      src={LOGO_SRC}
      alt="BSS-Bestellung.de Logo"
      className={className}
      onError={(event) => {
        event.currentTarget.style.display = "none";
        const parent = event.currentTarget.parentElement;

        if (parent) {
          parent.innerHTML = `<span style="font-weight:900;color:${fallbackColor};font-size:22px;">BSS</span>`;
        }
      }}
    />
  );
}

function HeaderLogo() {
  return (
    <div className="flex h-20 w-[190px] items-center overflow-visible">
      <LogoImage className="h-20 w-full object-contain object-left" />
    </div>
  );
}

function AdminLogo() {
  return (
    <div className="flex h-16 w-[150px] items-center overflow-visible">
      <LogoImage
        className="h-16 w-full object-contain object-left"
        fallbackColor="#ffffff"
      />
    </div>
  );
}

function EmbossedFooterLogo() {
  const maskStyle = {
    WebkitMaskImage: `url(${LOGO_SRC})`,
    maskImage: `url(${LOGO_SRC})`,
    WebkitMaskRepeat: "no-repeat",
    maskRepeat: "no-repeat",
    WebkitMaskPosition: "left center",
    maskPosition: "left center",
    WebkitMaskSize: "contain",
    maskSize: "contain",
  };

  return (
    <div className="relative h-[120px] w-[390px] max-w-full overflow-visible">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-black"
        style={{
          ...maskStyle,
          transform: "translate(4px, 4px)",
          opacity: 0.62,
          filter: "blur(1px)",
        }}
      />

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[#020814]"
        style={{
          ...maskStyle,
          transform: "translate(2px, 2px)",
          opacity: 0.92,
        }}
      />

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[#D9E6F5]"
        style={{
          ...maskStyle,
          transform: "translate(-2.6px, -2.6px)",
          opacity: 0.68,
          filter: "blur(0.25px)",
        }}
      />

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-white"
        style={{
          ...maskStyle,
          transform: "translate(-1px, -1px)",
          opacity: 0.22,
          filter: "blur(0.15px)",
        }}
      />

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[#102541]"
        style={{
          ...maskStyle,
          transform: "translate(0, 0)",
          opacity: 0.78,
        }}
      />

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[#6F849D]"
        style={{
          ...maskStyle,
          transform: "translate(-0.3px, -0.3px)",
          opacity: 0.16,
          filter: "blur(0.6px)",
        }}
      />
    </div>
  );
}

function FooterBrand() {
  return (
    <div>
      <EmbossedFooterLogo />

      <p className="mt-5 max-w-2xl text-sm leading-7 text-blue-100">
        Moderne Bestellwege, Technik auf Lager, Klassiker für Büro und Schule sowie
        Service rund um Bürotechnik, Kassensysteme, KI-Lösungen und individuelle
        Anfragen.
      </p>
    </div>
  );
}

function PublicHeader() {
  const pathname = usePathname();

  function isPublicNavActive(href: string) {
    if (href === "/") {
      return pathname === "/";
    }

    return pathname === href || pathname?.startsWith(`${href}/`);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/92 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 md:px-8">
        <Link href="/" className="group flex items-center gap-3">
          <HeaderLogo />

          <div className="hidden leading-tight sm:block">
            <p className="text-sm font-black tracking-tight text-[#071832]">
              BSS-Bestellung.de
            </p>
            <p className="text-xs font-semibold text-slate-500">
              Bürotechnik · Service · Bestellung
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 xl:flex">
          {publicNavigation.map((item) => {
            const isActive = isPublicNavActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={
                  isActive
                    ? "rounded-full bg-[#071832] px-3.5 py-2 text-xs font-black text-white shadow-sm transition hover:bg-[#10274D]"
                    : "rounded-full px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-[#F3F6F9] hover:text-[#071832]"
                }
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/individuelle-bestellung"
            className={
              isPublicNavActive("/individuelle-bestellung")
                ? "rounded-full bg-[#071832] px-5 py-3 text-sm font-black text-white shadow-sm transition hover:bg-[#10274D]"
                : "rounded-full bg-[#AF1B14] px-5 py-3 text-sm font-black text-white shadow-sm transition hover:bg-[#90140F]"
            }
          >
            Individuell bestellen
          </Link>
        </div>
      </div>

      <div className="border-t border-slate-100 bg-white px-4 py-3 xl:hidden">
        <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto">
          {publicNavigation.map((item) => {
            const isActive = isPublicNavActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={
                  isActive
                    ? "shrink-0 rounded-full bg-[#071832] px-4 py-2 text-xs font-black text-white"
                    : "shrink-0 rounded-full bg-[#F3F6F9] px-4 py-2 text-xs font-bold text-slate-700"
                }
              >
                {item.label}
              </Link>
            );
          })}

          <Link
            href="/individuelle-bestellung"
            className={
              isPublicNavActive("/individuelle-bestellung")
                ? "shrink-0 rounded-full bg-[#071832] px-4 py-2 text-xs font-black text-white"
                : "shrink-0 rounded-full bg-[#AF1B14] px-4 py-2 text-xs font-black text-white"
            }
          >
            Individuell bestellen
          </Link>
        </div>
      </div>
    </header>
  );
}

function PublicFooter() {
  return (
    <footer className="border-t border-slate-200 bg-[#071832] text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-[1.3fr_0.7fr_0.7fr] md:px-8">
        <div>
          <FooterBrand />
        </div>

        <div>
          <p className="mb-4 text-xs font-black uppercase tracking-[0.2em] text-blue-200">
            Bereiche
          </p>

          <div className="grid gap-2 text-sm text-blue-100">
            <Link href="/klassiker" className="hover:text-white">
              Klassiker
            </Link>
            <Link href="/technik-auf-lager" className="hover:text-white">
              Technik auf Lager
            </Link>
            <Link href="/techniker-service" className="hover:text-white">
              Techniker-Service
            </Link>
            <Link href="/kassensysteme" className="hover:text-white">
              Kassensysteme
            </Link>
            <Link href="/ki-fuer-unternehmen" className="hover:text-white">
              KI für Unternehmen
            </Link>
            <Link href="/individuelle-bestellung" className="hover:text-white">
              Individuelle Bestellung
            </Link>
          </div>
        </div>

        <div>
          <p className="mb-4 text-xs font-black uppercase tracking-[0.2em] text-blue-200">
            Rechtliches
          </p>

          <div className="grid gap-2 text-sm text-blue-100">
            <Link href="/impressum" className="hover:text-white">
              Impressum
            </Link>
            <Link href="/datenschutz" className="hover:text-white">
              Datenschutz
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 px-4 py-5 md:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 text-xs text-blue-200 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} BSS-Bestellung.de</p>
          <p>Bürotechnik · Bestellung · Service · KI · Kundenbereich</p>
        </div>
      </div>
    </footer>
  );
}

function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  const adminLinks = [
    {
      label: "Admin Start",
      href: "/admin",
      active: pathname === "/admin",
    },
    {
      label: "Inhalte",
      href: "/admin/website-content",
      active: pathname?.startsWith("/admin/website-content"),
    },
    {
      label: "Anfragen",
      href: "/admin/anfragen",
      active: pathname?.startsWith("/admin/anfragen"),
    },
    {
      label: "Partner",
      href: "/admin/partner",
      active: pathname?.startsWith("/admin/partner"),
    },
    {
      label: "Klassiker",
      href: "/admin/klassiker",
      active:
        pathname?.startsWith("/admin/klassiker") &&
        !pathname?.startsWith("/admin/klassiker-bestellungen"),
    },
    {
      label: "Klassiker-Bestellungen",
      href: "/admin/klassiker-bestellungen",
      active: pathname?.startsWith("/admin/klassiker-bestellungen"),
    },
  ];

  return (
    <div className="min-h-screen bg-[#F3F6F9]">
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-[#071832]/95 text-white backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-8">
          <Link href="/admin" className="flex items-center gap-3">
            <AdminLogo />

            <div>
              <p className="text-xs font-black uppercase tracking-[0.22em] text-red-200">
                BSS Admin
              </p>
              <p className="text-sm font-black">Website-Verwaltung</p>
            </div>
          </Link>

          <nav className="flex flex-wrap items-center gap-2">
            {adminLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={
                  item.active
                    ? "rounded-full bg-white px-4 py-2 text-xs font-black text-[#071832] shadow-sm transition hover:bg-blue-50"
                    : "rounded-full border border-white/25 px-4 py-2 text-xs font-black text-white transition hover:bg-white/10"
                }
              >
                {item.label}
              </Link>
            ))}

            <Link
              href="/"
              target="_blank"
              className="rounded-full border border-white/25 px-4 py-2 text-xs font-black text-white transition hover:bg-white/10"
            >
              Website öffnen
            </Link>
          </nav>
        </div>
      </header>

      {children}
    </div>
  );
}

export default function LayoutShell({ children }: LayoutShellProps) {
  const pathname = usePathname();

  if (isAdminPath(pathname)) {
    return <AdminShell>{children}</AdminShell>;
  }

  return (
    <div className="min-h-screen bg-white text-[#071832]">
      <PublicHeader />
      {children}
      <PublicFooter />
    </div>
  );
}