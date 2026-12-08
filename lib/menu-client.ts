import type { SupabaseClient } from "@supabase/supabase-js";
import type { Category, CategoryKey, Diet, Product } from "@/data/menu";

/**
 * The database is the single source of truth for the live menu. Rows are
 * mapped onto the same `Product` / `Category` shapes the UI already uses, so
 * the public menu and the admin panel stay in sync without duplication.
 */
export interface DbCategory {
  key: string;
  label: string;
  blurb: string | null;
  sort_order: number;
}

export interface DbProduct {
  id: number;
  legacy_id: number | null;
  name: string;
  slug: string;
  price: number | string;
  category: string;
  description: string | null;
  image: string | null;
  diet: Diet;
  available: boolean;
  sort_order: number;
}

export function toProduct(row: DbProduct): Product {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    price: Number(row.price),
    category: row.category as CategoryKey,
    image: row.image ?? "",
    description: row.description ?? "",
    diet: row.diet,
    available: row.available,
  };
}

export function toCategory(row: DbCategory): Category {
  return {
    key: row.key as CategoryKey,
    label: row.label,
    blurb: row.blurb ?? "",
  };
}

/** Public menu: only available items are returned (enforced by RLS too). */
export async function fetchPublicMenu(supabase: SupabaseClient): Promise<{
  products: Product[];
  categories: Category[];
}> {
  const [categoryResult, productResult] = await Promise.all([
    supabase
      .from("categories")
      .select("key,label,blurb,sort_order")
      .order("sort_order", { ascending: true })
      .order("label", { ascending: true }),
    supabase
      .from("products")
      .select("id,legacy_id,name,slug,price,category,description,image,diet,available,sort_order")
      .eq("available", true)
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true }),
  ]);

  if (categoryResult.error) throw categoryResult.error;
  if (productResult.error) throw productResult.error;

  return {
    categories: (categoryResult.data as DbCategory[]).map(toCategory),
    products: (productResult.data as DbProduct[]).map(toProduct),
  };
}

/**
 * Admin catalogue: RLS only returns hidden rows when the signed-in user is in
 * the `admins` table, so this is safe to call from the browser.
 */
export async function fetchAdminProducts(
  supabase: SupabaseClient,
): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select("id,legacy_id,name,slug,price,category,description,image,diet,available,sort_order")
    .order("category", { ascending: true })
    .order("name", { ascending: true });

  if (error) throw error;
  return (data as DbProduct[]).map(toProduct);
}

export async function fetchAdminCategories(
  supabase: SupabaseClient,
): Promise<Category[]> {
  const { data, error } = await supabase
    .from("categories")
    .select("key,label,blurb,sort_order")
    .order("sort_order", { ascending: true });

  if (error) throw error;
  return (data as DbCategory[]).map(toCategory);
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export async function logAdminAction(
  supabase: SupabaseClient,
  action: string,
  productId: number | null,
  details: Record<string, unknown> = {},
): Promise<void> {
  // Best effort: an audit failure must never block the actual change.
  await supabase
    .from("audit_log")
    .insert({ action, product_id: productId, details })
    .then(() => undefined, () => undefined);
}
