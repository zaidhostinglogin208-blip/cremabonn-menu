import { MapPin, Phone } from "lucide-react";
import { site } from "@/data/site";

export default function Outlets() {
  return (
    <section id="outlets" className="mt-20 scroll-mt-24 bg-sand/60 py-16 sm:mt-24 sm:py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="text-[0.68rem] uppercase tracking-[0.34em] text-gold-deep">
            Visit us
          </p>
          <h2 className="mt-3 font-serif text-3xl leading-tight text-ink sm:text-4xl">
            Six outlets across Kolkata
          </h2>
          <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">
            Walk in to any CREMABONN bakery or café, browse in person and place
            your order at the counter. {site.hoursNote}
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {site.outlets.map((outlet) => (
            <div
              key={outlet.name}
              className="flex flex-col rounded-2xl border border-line bg-white/75 p-5 transition-colors hover:border-beige"
            >
              <h3 className="font-serif text-lg text-ink">{outlet.name}</h3>
              <p className="mt-2 flex flex-1 items-start gap-2 text-[0.84rem] leading-relaxed text-muted">
                <MapPin size={15} className="mt-0.5 shrink-0 text-gold-deep" />
                <span>{outlet.address}</span>
              </p>
              <a
                href={outlet.phoneHref}
                className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-ink transition-colors hover:text-gold-deep"
              >
                <Phone size={15} className="text-gold-deep" />
                {outlet.phone}
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
