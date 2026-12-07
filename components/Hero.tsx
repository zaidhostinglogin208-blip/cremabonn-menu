import Image from "next/image";
import Link from "next/link";
import { ArrowDown, MapPin } from "lucide-react";
import { site } from "@/data/site";

const highlights = [
  { label: "Freshly baked", detail: "every single day" },
  { label: "6 outlets", detail: "across Kolkata" },
  { label: "Counter service", detail: "no online checkout" },
];

export default function Hero() {
  return (
    <section id="top" className="relative overflow-hidden">
      <div className="absolute inset-0">
        <Image
          src="/brand/hero.jpg"
          alt="Freshly baked goods at CREMABONN"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#221a15]/85 via-[#221a15]/60 to-[#221a15]/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-cream via-transparent to-transparent" />
      </div>

      <div className="relative mx-auto flex min-h-[82svh] max-w-6xl flex-col justify-center px-5 pb-24 pt-20 sm:min-h-[86svh] sm:px-8 sm:pb-28">
        <div className="max-w-2xl">
          <p className="animate-fade-up text-[0.7rem] uppercase tracking-[0.38em] text-[#e7d6b8]">
            Bakery &amp; Café · Kolkata
          </p>
          <h1 className="mt-5 animate-fade-up font-serif text-4xl leading-[1.08] text-cream sm:text-6xl">
            Baked with care,
            <span className="block italic text-[#f0dcb9]">served with love.</span>
          </h1>
          <p className="mt-6 max-w-xl animate-fade-up text-[0.98rem] leading-relaxed text-cream/80 sm:text-lg">
            Cakes, pastries, savouries and slow-baked breads — handcrafted every
            morning at {site.name}. Explore the menu below, then order at your
            nearest counter.
          </p>

          <div className="mt-9 flex animate-fade-up flex-wrap items-center gap-3">
            <Link
              href="#menu"
              className="group inline-flex items-center gap-2 rounded-full bg-cream px-6 py-3 text-sm font-medium text-ink transition-colors hover:bg-[#f0dcb9]"
            >
              Explore the menu
              <ArrowDown
                size={16}
                className="transition-transform group-hover:translate-y-0.5"
              />
            </Link>
            <Link
              href="#outlets"
              className="inline-flex items-center gap-2 rounded-full border border-cream/35 px-6 py-3 text-sm font-medium text-cream transition-colors hover:border-cream hover:bg-cream/10"
            >
              <MapPin size={16} />
              Find an outlet
            </Link>
          </div>
        </div>

        <dl className="mt-14 grid max-w-xl animate-fade-up grid-cols-3 gap-4 border-t border-cream/20 pt-6 sm:mt-16">
          {highlights.map((item) => (
            <div key={item.label}>
              <dt className="font-serif text-base text-cream sm:text-lg">
                {item.label}
              </dt>
              <dd className="mt-1 text-[0.72rem] uppercase tracking-[0.14em] text-cream/60">
                {item.detail}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
