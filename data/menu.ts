import productsRaw from "./products.json";

export type Diet = "veg" | "non-veg" | "unknown";

export type CategoryKey =
  | "savouries"
  | "pastries"
  | "brownies"
  | "cakes"
  | "breads"
  | "cookies"
  | "desserts"
  | "addons"
  | "beverages";

export interface Product {
  id: number;
  name: string;
  slug: string;
  price: number;
  category: CategoryKey;
  image: string;
  description: string;
  diet: Diet;
  available: boolean;
}

export interface Category {
  key: CategoryKey;
  label: string;
  blurb: string;
}

interface RawProduct {
  id: number;
  name: string;
  slug: string;
  price: number;
  category: string;
  image: string;
  description: string;
  diet: Diet;
  available: boolean;
}

/**
 * Maps the real CREMABONN catalogue (synced from cremabonn.in) onto the
 * menu's presentation categories. Nothing here invents products or prices:
 * every item below exists in data/products.json with its published price.
 */
function assignCategory(name: string, wooCategory: string): CategoryKey {
  if (/brownie/i.test(name)) return "brownies";

  switch (wooCategory) {
    case "cookies":
      return "cookies";
    case "breads_loafs":
      return "breads";
    case "savouries":
      return "savouries";
    case "chitale-bandhu":
      return "addons";
    case "birthday_celebration_cakes":
    case "customized":
      return "cakes";
    case "sweet-treats":
      if (/pastry|swiss roll|slice|forest|butterscotch|delight/i.test(name)) {
        return "pastries";
      }
      if (/tart|lava|mud pie|overload/i.test(name)) return "cakes";
      return "desserts";
    default:
      return "desserts";
  }
}

const raw = productsRaw as RawProduct[];

export const products: Product[] = raw
  .map((product) => ({
    id: product.id,
    name: product.name,
    slug: product.slug,
    price: product.price,
    category: assignCategory(product.name, product.category),
    image: product.image,
    description: product.description,
    diet: product.diet,
    available: product.available,
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

export const categories: Category[] = [
  {
    key: "savouries",
    label: "Veg & Non-Veg Savouries",
    blurb: "Flaky puffs, patties and stuffed bakes, fresh from the oven.",
  },
  {
    key: "pastries",
    label: "Pastries",
    blurb: "Light sponge, silky cream and a little everyday joy.",
  },
  {
    key: "brownies",
    label: "Brownies",
    blurb: "Dense, fudgy and unapologetically chocolate.",
  },
  {
    key: "cakes",
    label: "Cakes & Tarts",
    blurb: "Celebration cakes and tarts, made for the moment.",
  },
  {
    key: "breads",
    label: "Breads & Loaves",
    blurb: "Slow-baked loaves to take home for the table.",
  },
  {
    key: "cookies",
    label: "Cookies",
    blurb: "Crisp, buttery and baked in small batches.",
  },
  {
    key: "desserts",
    label: "Desserts",
    blurb: "Cheesecakes, mousse and little layered indulgences.",
  },
  {
    key: "addons",
    label: "Add-ons",
    blurb: "A few extra favourites to take home.",
  },
  {
    key: "beverages",
    label: "Beverages",
    blurb: "Coffee, tea, coolers and shakes, served at the counter.",
  },
];

export function productsFor(category: CategoryKey): Product[] {
  return products.filter((product) => product.category === category);
}

export function formatPrice(value: number): string {
  return `₹${value.toLocaleString("en-IN")}`;
}
