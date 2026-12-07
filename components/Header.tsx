"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { site } from "@/data/site";

const links = [
  { href: "#menu", label: "Menu" },
  { href: "#outlets", label: "Outlets" },
  { href: "#contact", label: "Contact" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors duration-300 ${
        scrolled
          ? "border-line bg-cream/90 backdrop-blur-md"
          : "border-transparent bg-cream/70 backdrop-blur-sm"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:h-20 sm:px-8">
        <Link href="#top" className="flex items-center gap-3" aria-label="CREMABONN home">
          <span className="relative h-10 w-10 overflow-hidden rounded-full ring-1 ring-line sm:h-11 sm:w-11">
            <Image
              src="/brand/logo.png"
              alt=""
              fill
              sizes="44px"
              className="object-cover"
              priority
            />
          </span>
          <span className="leading-none">
            <span className="block font-serif text-lg tracking-[0.18em] text-ink sm:text-xl">
              CREMABONN
            </span>
            <span className="mt-1 block text-[0.6rem] uppercase tracking-[0.32em] text-gold-deep">
              Bakery &amp; Café
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full px-4 py-2 text-sm text-muted transition-colors hover:bg-sand hover:text-ink"
            >
              {link.label}
            </Link>
          ))}
          <a
            href={site.phoneHref}
            className="ml-2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-cream transition-colors hover:bg-gold-deep"
          >
            Order at counter
          </a>
        </nav>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line text-ink transition-colors hover:bg-sand md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-nav"
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {open && (
        <div
          id="mobile-nav"
          className="border-t border-line bg-cream px-5 pb-5 pt-2 md:hidden"
        >
          <nav className="flex flex-col" aria-label="Mobile">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="border-b border-line/70 py-3.5 text-[0.95rem] text-ink last:border-0"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <a
            href={site.phoneHref}
            className="mt-4 flex items-center justify-center rounded-full bg-ink px-5 py-3 text-sm font-medium text-cream"
          >
            Order at counter · {site.phone}
          </a>
        </div>
      )}
    </header>
  );
}
