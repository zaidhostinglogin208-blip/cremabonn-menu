import { Heart, Info } from "lucide-react";
import { site } from "@/data/site";

export default function MenuNotice() {
  return (
    <section aria-labelledby="notice-title" className="relative -mt-10 px-5 sm:-mt-14 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="relative overflow-hidden rounded-2xl border border-line bg-white/85 p-6 shadow-soft backdrop-blur sm:p-8">
          <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-sand/70 blur-2xl" />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-7">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sand text-gold-deep">
              <Heart size={20} />
            </span>
            <div className="flex-1">
              <h2
                id="notice-title"
                className="font-serif text-xl text-ink sm:text-2xl"
              >
                Found something you love?
              </h2>
              <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">
                {site.orderNote}
              </p>
              <p className="mt-2 flex items-start gap-2 text-[0.8rem] leading-relaxed text-muted/90">
                <Info size={14} className="mt-0.5 shrink-0 text-gold-deep" />
                This is a digital menu only. Online ordering, carts and payments
                are not available.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
