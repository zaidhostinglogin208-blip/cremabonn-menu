import Link from "next/link";
import { Facebook, Instagram, Mail, MessageCircle, Phone } from "lucide-react";
import { site } from "@/data/site";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer id="contact" className="scroll-mt-24 bg-[#221a15] text-cream">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr_1fr]">
          <div>
            <p className="font-serif text-2xl tracking-[0.16em]">CREMABONN</p>
            <p className="mt-1 text-[0.6rem] uppercase tracking-[0.32em] text-cream/50">
              Bakery &amp; Café
            </p>
            <p className="mt-5 max-w-sm text-[0.9rem] leading-relaxed text-cream/70">
              {site.tagline} Cakes, pastries and savouries handcrafted daily —
              order at any of our Kolkata counters.
            </p>
            <p className="mt-5 max-w-sm rounded-xl border border-cream/15 bg-cream/5 px-4 py-3 text-[0.8rem] leading-relaxed text-cream/70">
              {site.orderNote}
            </p>
            <div className="mt-5 flex items-center gap-3">
              <a
                href={site.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="CREMABONN on Instagram"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-cream/20 text-cream/80 transition-colors hover:border-cream hover:text-cream"
              >
                <Instagram size={17} />
              </a>
              <a
                href={site.socials.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="CREMABONN on Facebook"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-cream/20 text-cream/80 transition-colors hover:border-cream hover:text-cream"
              >
                <Facebook size={17} />
              </a>
              <a
                href={site.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with CREMABONN on WhatsApp"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-cream/20 text-cream/80 transition-colors hover:border-cream hover:text-cream"
              >
                <MessageCircle size={17} />
              </a>
            </div>
          </div>

          <div>
            <h2 className="text-[0.68rem] uppercase tracking-[0.28em] text-cream/50">
              Contact
            </h2>
            <ul className="mt-4 space-y-3 text-[0.9rem]">
              <li>
                <a
                  href={site.phoneHref}
                  className="flex items-center gap-2.5 text-cream/80 transition-colors hover:text-cream"
                >
                  <Phone size={15} className="text-[#c9a86f]" />
                  {site.phone}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${site.email}`}
                  className="flex items-center gap-2.5 text-cream/80 transition-colors hover:text-cream"
                >
                  <Mail size={15} className="text-[#c9a86f]" />
                  {site.email}
                </a>
              </li>
              <li className="text-cream/60">
                Orders are placed in person at the counter.
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-[0.68rem] uppercase tracking-[0.28em] text-cream/50">
              Explore
            </h2>
            <ul className="mt-4 space-y-2.5 text-[0.9rem]">
              {[
                { href: "#menu", label: "Full menu" },
                { href: "#outlets", label: "Our outlets" },
                { href: site.socials.instagram, label: "Instagram", external: true },
                { href: site.whatsapp, label: "WhatsApp us", external: true },
                { href: "/admin/", label: "Staff login" },
              ].map((item) =>
                item.external ? (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-cream/75 transition-colors hover:text-cream"
                    >
                      {item.label}
                    </a>
                  </li>
                ) : (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="text-cream/75 transition-colors hover:text-cream"
                    >
                      {item.label}
                    </Link>
                  </li>
                ),
              )}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-cream/10 pt-6 text-[0.75rem] text-cream/45 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} CREMABONN. All rights reserved.
          </p>
          <p>
            Menu prices are indicative and may change — please confirm at the
            counter.
          </p>
        </div>
      </div>
    </footer>
  );
}
