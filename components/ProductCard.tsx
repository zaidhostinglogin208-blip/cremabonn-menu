import Image from "next/image";
import { formatPrice, type Product } from "@/data/menu";

function DietMark({ diet }: { diet: Product["diet"] }) {
  if (diet === "unknown") return null;
  const isVeg = diet === "veg";
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-1 text-[0.6rem] font-medium uppercase tracking-[0.08em] shadow-sm ring-1 ring-black/5"
      title={isVeg ? "Vegetarian" : "Non-vegetarian"}
    >
      <span
        className={`flex h-3 w-3 items-center justify-center border ${
          isVeg ? "border-green-600" : "border-red-700"
        }`}
        aria-hidden
      >
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            isVeg ? "bg-green-600" : "bg-red-700"
          }`}
        />
      </span>
      <span className={isVeg ? "text-green-700" : "text-red-700"}>
        {isVeg ? "Veg" : "Non-veg"}
      </span>
    </span>
  );
}

export default function ProductCard({ product }: { product: Product }) {
  return (
    <article className="group flex gap-4 rounded-2xl border border-line/80 bg-white/70 p-3 transition-all duration-300 hover:-translate-y-0.5 hover:border-beige hover:shadow-card sm:flex-col sm:gap-0 sm:p-0">
      <div className="relative aspect-square w-24 shrink-0 overflow-hidden rounded-xl bg-sand sm:aspect-[4/3] sm:w-full sm:rounded-b-none sm:rounded-t-2xl">
        {product.image ? (
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 30vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.05]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-sand text-[0.65rem] uppercase tracking-[0.16em] text-muted">
            CREMABONN
          </div>
        )}
        <div className="absolute left-2 top-2">
          <DietMark diet={product.diet} />
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col py-1 pr-1 sm:p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-serif text-[1.02rem] leading-snug text-ink sm:text-[1.08rem]">
            {product.name}
          </h3>
          <span className="shrink-0 whitespace-nowrap rounded-full bg-sand px-2.5 py-1 text-[0.78rem] font-semibold text-gold-deep">
            {formatPrice(product.price)}
          </span>
        </div>

        {product.description && (
          <p className="mt-1.5 line-clamp-2 text-[0.82rem] leading-relaxed text-muted sm:mt-2">
            {product.description}
          </p>
        )}

        {!product.available && (
          <p className="mt-2 text-[0.68rem] uppercase tracking-[0.14em] text-red-700">
            Currently unavailable
          </p>
        )}
      </div>
    </article>
  );
}
