"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { User } from "@supabase/supabase-js";
import {
  ArrowUpRight,
  BadgeCheck,
  Check,
  Eye,
  EyeOff,
  Loader2,
  LogOut,
  PackageSearch,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { formatPrice, type Category, type CategoryKey, type Product } from "@/data/menu";
import {
  fetchAdminCategories,
  fetchAdminProducts,
  logAdminAction,
} from "@/lib/menu-client";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import ProductForm, { type ProductDraft } from "./ProductForm";

type Toast = { kind: "success" | "error"; message: string };

function BrandMark() {
  return (
    <span className="flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink font-serif text-lg text-cream">
        C
      </span>
      <span className="leading-tight">
        <span className="block font-serif text-[1.05rem] tracking-wide text-ink">
          CREMABONN
        </span>
        <span className="block text-[0.6rem] uppercase tracking-[0.24em] text-muted">
          Menu admin
        </span>
      </span>
    </span>
  );
}

function ToastBar({ toast, onClose }: { toast: Toast; onClose: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  return (
    <div
      role="status"
      className={`fixed bottom-5 left-1/2 z-[90] flex w-[calc(100%-2.5rem)] max-w-sm -translate-x-1/2 items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg sm:left-auto sm:right-5 sm:translate-x-0 ${
        toast.kind === "success"
          ? "border-green-200 bg-white text-green-900"
          : "border-red-200 bg-white text-red-900"
      }`}
    >
      <span className="mt-0.5 shrink-0">
        {toast.kind === "success" ? <Check size={16} /> : <X size={16} />}
      </span>
      <p className="flex-1 leading-snug">{toast.message}</p>
      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss message"
        className="rounded-full p-1 text-muted transition-colors hover:bg-sand"
      >
        <X size={14} />
      </button>
    </div>
  );
}

function LoginScreen({
  onSignedIn,
}: {
  onSignedIn: (user: User) => void;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase is not configured for this build.");
      return;
    }

    setBusy(true);
    setError(null);
    const { data, error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setBusy(false);

    if (signInError) {
      setError(
        signInError.message === "Invalid login credentials"
          ? "That email and password did not match. Please try again."
          : signInError.message,
      );
      return;
    }
    if (data.user) onSignedIn(data.user);
  }

  return (
    <div className="grid min-h-dvh place-items-center bg-cream px-5 py-10">
      <div className="w-full max-w-4xl overflow-hidden rounded-3xl border border-line bg-white/70 shadow-card md:grid md:grid-cols-2">
        <div className="relative hidden flex-col justify-between bg-gradient-to-br from-sand via-cream to-white p-9 md:flex">
          <BrandMark />
          <div>
            <p className="text-[0.68rem] uppercase tracking-[0.32em] text-gold-deep">
              Staff access
            </p>
            <h1 className="mt-3 font-serif text-3xl leading-tight text-ink">
              Keep the live menu honest.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Turn items on or off as they run out at the counter. What you save
              here is exactly what guests see on the public menu.
            </p>
            <ul className="mt-6 space-y-2.5 text-[0.82rem] text-muted">
              <li className="flex items-center gap-2">
                <ShieldCheck size={15} className="text-gold-deep" aria-hidden />
                Protected by row-level security
              </li>
              <li className="flex items-center gap-2">
                <BadgeCheck size={15} className="text-gold-deep" aria-hidden />
                Every change is recorded
              </li>
              <li className="flex items-center gap-2">
                <Eye size={15} className="text-gold-deep" aria-hidden />
                Only available items reach guests
              </li>
            </ul>
          </div>
          <p className="text-[0.68rem] uppercase tracking-[0.2em] text-muted/70">
            CREMABONN · Kolkata
          </p>
        </div>

        <div className="p-6 sm:p-9">
          <div className="md:hidden">
            <BrandMark />
          </div>
          <div className="mt-8 md:mt-0">
            <h2 className="font-serif text-2xl text-ink">Sign in</h2>
            <p className="mt-1.5 text-sm text-muted">
              Use the staff account created for this outlet.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-email" className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em] text-muted">
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm text-ink focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25"
                placeholder="you@cremabonn.in"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em] text-muted">
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="h-11 w-full rounded-xl border border-line bg-white px-3.5 pr-11 text-sm text-ink focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-muted transition-colors hover:bg-sand hover:text-ink"
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {error && (
              <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[0.82rem] text-red-800">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-ink px-4 text-sm font-medium text-cream transition-colors hover:bg-gold-deep disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? <Loader2 size={16} className="animate-spin" aria-hidden /> : null}
              {busy ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <p className="mt-6 text-center text-[0.72rem] leading-relaxed text-muted/80">
            Guests do not need an account — the public menu is open to everyone.
          </p>
        </div>
      </div>
    </div>
  );
}

function NotAuthorised({ email, onSignOut }: { email: string; onSignOut: () => void }) {
  return (
    <div className="grid min-h-dvh place-items-center bg-cream px-5 py-10">
      <div className="w-full max-w-md rounded-2xl border border-line bg-white/80 p-7 text-center shadow-card">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-sand text-gold-deep">
          <ShieldCheck size={20} />
        </span>
        <h1 className="mt-4 font-serif text-2xl text-ink">Not an admin account</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          <span className="font-medium text-ink">{email}</span> is signed in but is
          not on the admin list, so it cannot change the menu.
        </p>
        <button
          type="button"
          onClick={onSignOut}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm text-cream transition-colors hover:bg-gold-deep"
        >
          <LogOut size={15} aria-hidden />
          Sign out
        </button>
      </div>
    </div>
  );
}

function StatCard({ label, value, hint }: { label: string; value: number; hint: string }) {
  return (
    <div className="rounded-2xl border border-line bg-white/70 px-4 py-3.5">
      <p className="text-[0.62rem] uppercase tracking-[0.18em] text-muted">{label}</p>
      <p className="mt-1 font-serif text-2xl text-ink">{value}</p>
      <p className="text-[0.68rem] text-muted/80">{hint}</p>
    </div>
  );
}

function AvailabilitySwitch({
  available,
  busy,
  onToggle,
  name,
}: {
  available: boolean;
  busy: boolean;
  onToggle: () => void;
  name: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={available}
      aria-label={`${name} is ${available ? "visible" : "hidden"} on the public menu`}
      disabled={busy}
      onClick={onToggle}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors disabled:opacity-60 ${
        available ? "bg-green-700" : "bg-line"
      }`}
    >
      <span
        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
          available ? "translate-x-[1.4rem]" : "translate-x-0.5"
        }`}
      />
    </button>
  );
}

export default function AdminApp() {
  const supabase = getSupabaseBrowserClient();
  const configured = Boolean(supabase);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);

  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<CategoryKey | "all">("all");
  const [availabilityFilter, setAvailabilityFilter] = useState<"all" | "on" | "off">("all");

  const [editing, setEditing] = useState<Product | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) {
      setAuthReady(true);
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setAuthReady(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, [supabase]);

  useEffect(() => {
    if (!supabase || !user) {
      setIsAdmin(null);
      return;
    }
    let active = true;
    (async () => {
      const { data, error } = await supabase
        .from("admins")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();
      if (!active) return;
      if (error) {
        setIsAdmin(false);
        setDataError(error.message);
        return;
      }
      setIsAdmin(Boolean(data));
    })();
    return () => {
      active = false;
    };
  }, [supabase, user]);

  const load = useCallback(async () => {
    if (!supabase) return;
    setDataLoading(true);
    setDataError(null);
    try {
      const [nextProducts, nextCategories] = await Promise.all([
        fetchAdminProducts(supabase),
        fetchAdminCategories(supabase),
      ]);
      setProducts(nextProducts);
      setCategories(nextCategories);
    } catch (error) {
      setDataError(error instanceof Error ? error.message : "Could not load the menu.");
    } finally {
      setDataLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    if (isAdmin) void load();
  }, [isAdmin, load]);

  async function handleSignOut() {
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
    setIsAdmin(null);
    setProducts([]);
  }

  async function toggleAvailable(product: Product) {
    if (!supabase) return;
    setBusyId(product.id);
    const next = !product.available;
    const { error } = await supabase
      .from("products")
      .update({ available: next })
      .eq("id", product.id);
    setBusyId(null);

    if (error) {
      setToast({ kind: "error", message: `Could not update ${product.name}: ${error.message}` });
      return;
    }
    setProducts((current) =>
      current.map((item) => (item.id === product.id ? { ...item, available: next } : item)),
    );
    setToast({
      kind: "success",
      message: next
        ? `${product.name} is now visible on the public menu.`
        : `${product.name} is now hidden from the public menu.`,
    });
    void logAdminAction(supabase, next ? "product.available_on" : "product.available_off", product.id, {
      name: product.name,
    });
  }

  async function uploadImage(file: File, slug: string): Promise<string> {
    if (!supabase) throw new Error("Supabase is not configured.");
    if (file.size > 6 * 1024 * 1024) {
      throw new Error("Please choose an image smaller than 6 MB.");
    }
    const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${slug}-${Date.now().toString(36)}.${extension}`;
    const { error } = await supabase.storage
      .from("product-images")
      .upload(path, file, { cacheControl: "31536000", upsert: false, contentType: file.type });
    if (error) throw error;
    const { data } = supabase.storage.from("product-images").getPublicUrl(path);
    return data.publicUrl;
  }

  async function handleSave(draft: ProductDraft) {
    if (!supabase) return;
    setFormError(null);

    const name = draft.name.trim();
    const price = Number(draft.price);
    if (!name) {
      setFormError("Please add a product name.");
      return;
    }
    if (!Number.isFinite(price) || price < 0) {
      setFormError("Please enter a valid price (0 or more).");
      return;
    }

    setSaving(true);
    try {
      let image = editing?.image ?? "";
      const slug = editing?.slug ?? `${draft.slug || "item"}`;

      if (draft.imageFile) {
        image = await uploadImage(draft.imageFile, slug);
      }

      if (editing) {
        const { data, error } = await supabase
          .from("products")
          .update({
            name,
            price,
            category: draft.category,
            description: draft.description.trim(),
            diet: draft.diet,
            available: draft.available,
            ...(draft.imageFile ? { image } : {}),
          })
          .eq("id", editing.id)
          .select(
            "id,legacy_id,name,slug,price,category,description,image,diet,available,sort_order",
          )
          .single();
        if (error) throw error;
        const updated = data as unknown as Product;
        setProducts((current) =>
          current.map((item) => (item.id === editing.id ? { ...item, ...updated, price: Number(updated.price) } : item)),
        );
        setToast({ kind: "success", message: `${name} updated.` });
        void logAdminAction(supabase, "product.update", editing.id, { name, price });
      } else {
        const uniqueSlug = `${slug || "item"}-${Date.now().toString(36)}`;
        const { data, error } = await supabase
          .from("products")
          .insert({
            name,
            slug: uniqueSlug,
            price,
            category: draft.category,
            description: draft.description.trim(),
            diet: draft.diet,
            available: draft.available,
            image,
          })
          .select(
            "id,legacy_id,name,slug,price,category,description,image,diet,available,sort_order",
          )
          .single();
        if (error) throw error;
        const created = data as unknown as Product;
        setProducts((current) => [...current, { ...created, price: Number(created.price) }]);
        setToast({ kind: "success", message: `${name} added to the menu.` });
        void logAdminAction(supabase, "product.create", created.id, { name, price });
      }

      setEditing(null);
      setCreating(false);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Could not save the product.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(product: Product) {
    if (!supabase) return;
    setSaving(true);
    const { error } = await supabase.from("products").delete().eq("id", product.id);
    setSaving(false);
    setDeleting(null);
    if (error) {
      setToast({ kind: "error", message: `Could not delete ${product.name}: ${error.message}` });
      return;
    }
    setProducts((current) => current.filter((item) => item.id !== product.id));
    setToast({ kind: "success", message: `${product.name} deleted.` });
    void logAdminAction(supabase, "product.delete", product.id, { name: product.name });
  }

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return products.filter((product) => {
      if (categoryFilter !== "all" && product.category !== categoryFilter) return false;
      if (availabilityFilter === "on" && !product.available) return false;
      if (availabilityFilter === "off" && product.available) return false;
      if (!needle) return true;
      return (
        product.name.toLowerCase().includes(needle) ||
        product.description.toLowerCase().includes(needle) ||
        product.slug.toLowerCase().includes(needle)
      );
    });
  }, [products, query, categoryFilter, availabilityFilter]);

  const availableCount = products.filter((product) => product.available).length;
  const hiddenCount = products.length - availableCount;

  if (!configured) {
    return (
      <div className="grid min-h-dvh place-items-center bg-cream px-5 py-10">
        <div className="w-full max-w-lg rounded-2xl border border-line bg-white/80 p-7 shadow-card">
          <BrandMark />
          <h1 className="mt-6 font-serif text-2xl text-ink">Supabase not configured</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Add <code className="rounded bg-sand px-1.5 py-0.5 text-[0.8em]">NEXT_PUBLIC_SUPABASE_URL</code>{" "}
            and{" "}
            <code className="rounded bg-sand px-1.5 py-0.5 text-[0.8em]">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>{" "}
            to the build environment, then rebuild. The public menu keeps working
            from the bundled catalogue until then.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm text-cream transition-colors hover:bg-gold-deep"
          >
            Back to the menu
            <ArrowUpRight size={15} aria-hidden />
          </Link>
        </div>
      </div>
    );
  }

  if (!authReady) {
    return (
      <div className="grid min-h-dvh place-items-center bg-cream">
        <Loader2 size={22} className="animate-spin text-gold-deep" aria-label="Loading" />
      </div>
    );
  }

  if (!user) {
    return <LoginScreen onSignedIn={setUser} />;
  }

  if (isAdmin === null) {
    return (
      <div className="grid min-h-dvh place-items-center bg-cream">
        <Loader2 size={22} className="animate-spin text-gold-deep" aria-label="Checking access" />
      </div>
    );
  }

  if (!isAdmin) {
    return <NotAuthorised email={user.email ?? "This account"} onSignOut={handleSignOut} />;
  }

  return (
    <div className="min-h-dvh bg-cream">
      <header className="sticky top-0 z-40 border-b border-line bg-cream/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
          <BrandMark />
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="hidden items-center gap-1.5 rounded-full border border-line bg-white/70 px-3.5 py-2 text-[0.78rem] text-muted transition-colors hover:border-beige hover:text-ink sm:inline-flex"
            >
              Public menu
              <ArrowUpRight size={13} aria-hidden />
            </Link>
            <span className="hidden text-[0.72rem] text-muted md:inline">{user.email}</span>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white/70 px-3.5 py-2 text-[0.78rem] text-muted transition-colors hover:border-beige hover:text-ink"
            >
              <LogOut size={13} aria-hidden />
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[0.66rem] uppercase tracking-[0.3em] text-gold-deep">
              Live menu control
            </p>
            <h1 className="mt-2 font-serif text-3xl text-ink sm:text-[2.2rem]">
              What guests see, right now
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
              Switch an item off when it runs out — it disappears from the public
              menu within seconds. Edits and prices save instantly.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setCreating(true);
              setEditing(null);
              setFormError(null);
            }}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-ink px-5 text-sm font-medium text-cream transition-colors hover:bg-gold-deep"
          >
            <Plus size={16} aria-hidden />
            Add product
          </button>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-3">
          <StatCard label="Total" value={products.length} hint="on the menu" />
          <StatCard label="Live" value={availableCount} hint="visible to guests" />
          <StatCard label="Hidden" value={hiddenCount} hint="switched off" />
        </div>

        <div className="mt-7 rounded-2xl border border-line bg-white/70">
          <div className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row lg:items-center">
            <div className="relative w-full lg:max-w-sm">
              <Search
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
                aria-hidden
              />
              <label htmlFor="admin-search" className="sr-only">
                Search products
              </label>
              <input
                id="admin-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by name, slug or description…"
                className="h-10 w-full rounded-full border border-line bg-white pl-9 pr-9 text-sm text-ink placeholder:text-muted/70 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:bg-sand hover:text-ink"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <div className="flex flex-1 flex-wrap items-center gap-2">
              <label htmlFor="admin-category" className="sr-only">
                Filter by category
              </label>
              <select
                id="admin-category"
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value as CategoryKey | "all")}
                className="h-10 rounded-full border border-line bg-white px-3 pr-8 text-[0.8rem] text-ink focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25"
              >
                <option value="all">All categories</option>
                {categories.map((category) => (
                  <option key={category.key} value={category.key}>
                    {category.label}
                  </option>
                ))}
              </select>

              <div className="flex rounded-full border border-line bg-white p-1 text-[0.78rem]">
                {(
                  [
                    ["all", "All"],
                    ["on", "Live"],
                    ["off", "Hidden"],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setAvailabilityFilter(value)}
                    aria-pressed={availabilityFilter === value}
                    className={`rounded-full px-3 py-1.5 transition-colors ${
                      availabilityFilter === value
                        ? "bg-ink text-cream"
                        : "text-muted hover:text-ink"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => void load()}
                disabled={dataLoading}
                className="ml-auto inline-flex h-10 items-center gap-1.5 rounded-full border border-line bg-white px-3.5 text-[0.78rem] text-muted transition-colors hover:border-beige hover:text-ink disabled:opacity-60"
              >
                <RefreshCw size={13} className={dataLoading ? "animate-spin" : ""} aria-hidden />
                Refresh
              </button>
            </div>
          </div>

          {dataError && (
            <p role="alert" className="m-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[0.82rem] text-red-800">
              {dataError}
            </p>
          )}

          {dataLoading ? (
            <div className="flex items-center justify-center gap-2 py-16 text-sm text-muted">
              <Loader2 size={16} className="animate-spin" aria-hidden />
              Loading the catalogue…
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center px-6 py-16 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-sand text-gold-deep">
                <PackageSearch size={20} />
              </span>
              <h2 className="mt-4 font-serif text-xl text-ink">No products match</h2>
              <p className="mt-1.5 max-w-sm text-sm text-muted">
                Try a different search or filter, or add a new product.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-line/80">
              {filtered.map((product) => (
                <li
                  key={product.id}
                  className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:gap-4"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-sand">
                      {product.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={product.image}
                          alt=""
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-[0.5rem] uppercase tracking-[0.1em] text-muted">
                          No image
                        </span>
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink">{product.name}</p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[0.72rem] text-muted">
                        <span>{formatPrice(product.price)}</span>
                        <span aria-hidden>·</span>
                        <span>{categories.find((category) => category.key === product.category)?.label ?? product.category}</span>
                        {product.diet !== "unknown" && (
                          <>
                            <span aria-hidden>·</span>
                            <span>{product.diet === "veg" ? "Veg" : "Non-veg"}</span>
                          </>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 sm:justify-end">
                    <span className="flex items-center gap-2 text-[0.72rem] text-muted">
                      <AvailabilitySwitch
                        available={product.available}
                        busy={busyId === product.id}
                        onToggle={() => void toggleAvailable(product)}
                        name={product.name}
                      />
                      <span className={`w-12 ${product.available ? "text-green-800" : "text-muted"}`}>
                        {product.available ? "Live" : "Hidden"}
                      </span>
                    </span>

                    <button
                      type="button"
                      onClick={() => {
                        setEditing(product);
                        setCreating(false);
                        setFormError(null);
                      }}
                      aria-label={`Edit ${product.name}`}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-muted transition-colors hover:border-beige hover:text-ink"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleting(product)}
                      aria-label={`Delete ${product.name}`}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-muted transition-colors hover:border-red-200 hover:text-red-700"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <p className="mt-6 text-center text-[0.7rem] leading-relaxed text-muted/80">
          Signed in as {user.email}. Changes are protected by row-level security and
          recorded in the audit log.
        </p>
      </main>

      {(creating || editing) && (
        <ProductForm
          product={editing}
          categories={categories}
          saving={saving}
          error={formError}
          onCancel={() => {
            if (saving) return;
            setCreating(false);
            setEditing(null);
            setFormError(null);
          }}
          onSave={handleSave}
        />
      )}

      {deleting && (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-black/40 px-5 backdrop-blur-sm">
          <div role="dialog" aria-modal="true" aria-labelledby="delete-title" className="w-full max-w-sm rounded-2xl border border-line bg-white p-6 shadow-xl">
            <h2 id="delete-title" className="font-serif text-xl text-ink">
              Delete {deleting.name}?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              This removes the product permanently. To hide it temporarily, switch it
              off instead.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleting(null)}
                disabled={saving}
                className="rounded-full border border-line px-4 py-2 text-sm text-muted transition-colors hover:border-beige hover:text-ink disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleDelete(deleting)}
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-full bg-red-700 px-4 py-2 text-sm text-white transition-colors hover:bg-red-800 disabled:opacity-60"
              >
                {saving ? <Loader2 size={14} className="animate-spin" aria-hidden /> : <Trash2 size={14} aria-hidden />}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <ToastBar toast={toast} onClose={() => setToast(null)} />}
    </div>
  );
}
