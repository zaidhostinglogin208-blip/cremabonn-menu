"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Coffee, Search, SearchX, X } from "lucide-react";
import ProductCard from "./ProductCard";
import type { Category, CategoryKey, Product } from "@/data/menu";

interface MenuBrowserProps {
  products: Product[];
  categories: Category[];
}

const beverageTags = [
  "Coffee",
  "Tea",
  "Mocktails",
  "Fizz",
  "Cold Coffee Blends",
  "Milkshakes",
  "Crushers",
];

export default function MenuBrowser({ products, categories }: MenuBrowserProps) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<CategoryKey | null>(null);
  const [pending, setPending] = useState<CategoryKey | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const q = query.trim().toLowerCase();
  const searching = q.length > 0;

  const grouped = useMemo(
    () =>
      categories
        .map((category) => ({
          category,
          items: products.filter((product) => product.category === category.key),
        }))
        .filter((group) => group.items.length > 0),
    [categories, products],
  );

  const results = useMemo(() => {
    if (!searching) return [];
    return products.filter((product) => {
      const categoryLabel =
        categories.find((category) => category.key === product.category)?.label ?? "";
      return (
        product.name.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q) ||
        categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [products, categories, q, searching]);

  // Highlight the category currently in view.
  useEffect(() => {
    if (searching) return;
    const root = rootRef.current;
    if (!root) return;
    const sections = Array.from(
      root.querySelectorAll<HTMLElement>("[data-category]"),
    );

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) {
          setActive(visible.target.getAttribute("data-category") as CategoryKey);
        }
      },
      { rootMargin: "-40% 0px -45% 0px", threshold: [0, 0.15, 0.4, 0.75, 1] },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [searching]);

  // After leaving search, scroll to the category the visitor tapped.
  useEffect(() => {
    if (!pending || searching) return;
    const target = document.getElementById(`cat-${pending}`);
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
    setPending(null);
  }, [pending, searching]);

  function jumpTo(key: CategoryKey) {
    setQuery("");
    setActive(key);
    if (searching) {
      setPending(key);
      return;
    }
    document
      .getElementById(`cat-${key}`)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <section id="menu" className="mt-16 scroll-mt-24 sm:mt-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="text-[0.68rem] uppercase tracking-[0.34em] text-gold-deep">
            The Menu
          </p>
          <h2 className="mt-3 font-serif text-3xl leading-tight text-ink sm:text-4xl">
            Everything we bake, in one place
          </h2>
          <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">
            Prices are in Indian Rupees. Availability can vary by outlet and time
            of day â€” please confirm with our team at the counter.
          </p>
        </div>
      </div>

      <div className="sticky top-16 z-30 mt-8 border-y border-line bg-cream/95 backdrop-blur sm:top-20">
        <div className="mx-auto max-w-6xl px-5 py-3 sm:px-8">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative w-full lg:max-w-xs">
              <Search
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
                aria-hidden
              />
              <label htmlFor="menu-search" className="sr-only">
                Search the menu
              </label>
              <input
                id="menu-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search cakes, cookies, breadsâ€¦"
                className="h-11 w-full rounded-full border border-line bg-white/80 pl-10 pr-10 text-sm text-ink placeholder:text-muted/70 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-muted transition-colors hover:bg-sand hover:text-ink"
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <nav
              aria-label="Menu categories"
              className="rail-scroll -mx-1 flex flex-1 gap-2 overflow-x-auto px-1 pb-1"
            >
              {categories.map((category) => {
                const isActive = !searching && active === category.key;
                return (
                  <button
                    key={category.key}
                    type="button"
                    onClick={() => jumpTo(category.key)}
                    aria-current={isActive ? "true" : undefined}
                    className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-2 text-[0.78rem] transition-colors ${
                      isActive
                        ? "border-ink bg-ink text-cream"
                        : "border-line bg-white/70 text-muted hover:border-beige hover:text-ink"
                    }`}
                  >
                    {category.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      </div>

      <div ref={rootRef} className="mx-auto max-w-6xl px-5 pt-10 sm:px-8">
        {searching ? (
          <div aria-live="polite">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-serif text-2xl text-ink">
                Results for &ldquo;{query.trim()}&rdquo;
              </h3>
              <p className="text-sm text-muted">
                {results.length} {results.length === 1 ? "item" : "items"}
              </p>
            </div>

            {results.length > 0 ? (
              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
                {results.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="mt-10 flex flex-col items-center rounded-2xl border border-dashed border-line bg-white/60 px-6 py-14 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-sand text-gold-deep">
                  <SearchX size={22} />
                </span>
                <h4 className="mt-4 font-serif text-xl text-ink">
                  Nothing matched that search
                </h4>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
                  Try a different name, or browse a category below. Our beverage
                  menu (coffee, tea, shakes and coolers) is served at the counter.
                </p>
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="mt-5 rounded-full bg-ink px-5 py-2.5 text-sm text-cream transition-colors hover:bg-gold-deep"
                >
                  Show the full menu
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-14">
            {grouped.map(({ category, items }) => (
              <section
                key={category.key}
                id={`cat-${category.key}`}
                data-category={category.key}
                className="scroll-mt-48"
                aria-labelledby={`cat-${category.key}-title`}
              >
                <div className="flex flex-col gap-1 border-b border-line pb-4 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h3
                      id={`cat-${category.key}-title`}
                      className="font-serif text-2xl text-ink sm:text-[1.7rem]"
                    >
                      {category.label}
                    </h3>
                    <p className="mt-1 text-sm text-muted">{category.blurb}</p>
                  </div>
                  <p className="text-[0.7rem] uppercase tracking-[0.18em] text-muted/80">
                    {items.length} {items.length === 1 ? "item" : "items"}
                  </p>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
                  {items.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              </section>
            ))}

            <section
              id="cat-beverages"
              data-category="beverages"
              className="scroll-mt-48"
              aria-labelledby="cat-beverages-title"
            >
              <div className="overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-white/90 to-sand/60 p-6 shadow-soft sm:p-10">
                <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                  <div className="max-w-xl">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-gold-deep shadow-sm">
                      <Coffee size={20} />
                    </span>
                    <h3
                      id="cat-beverages-title"
                      className="mt-4 font-serif text-2xl text-ink sm:text-[1.7rem]"
                    >
                      Beverages
                    </h3>
                    <p className="mt-2 text-[0.92rem] leading-relaxed text-muted">
                      Our coffee, tea, coolers and shakes are prepared fresh at the
                      counter. Please ask our team for today&rsquo;s selection and
                      pricing â€” this page lists only the bakery counter menu.
                    </p>
                  </div>
                  <ul className="flex flex-wrap gap-2 sm:max-w-xs sm:justify-end">
                    {beverageTags.map((tag) => (
                      <li
                        key={tag}
                        className="rounded-full border border-line bg-white/70 px-3 py-1.5 text-[0.74rem] text-muted"
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          </div>
        )}
      </div>
    </section>
  );
}
