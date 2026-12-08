"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import type { Category, CategoryKey, Diet, Product } from "@/data/menu";
import { slugify } from "@/lib/menu-client";

export interface ProductDraft {
  name: string;
  slug: string;
  price: string;
  category: CategoryKey;
  diet: Diet;
  description: string;
  available: boolean;
  imageFile: File | null;
}

export default function ProductForm({
  product,
  categories,
  saving,
  error,
  onCancel,
  onSave,
}: {
  product: Product | null;
  categories: Category[];
  saving: boolean;
  error: string | null;
  onCancel: () => void;
  onSave: (draft: ProductDraft) => void | Promise<void>;
}) {
  const [name, setName] = useState(product?.name ?? "");
  const [price, setPrice] = useState(product ? String(product.price) : "");
  const [category, setCategory] = useState<CategoryKey>(
    product?.category ?? categories[0]?.key ?? "savories",
  );
  const [diet, setDiet] = useState<Diet>(product?.diet ?? "unknown");
  const [description, setDescription] = useState(product?.description ?? "");
  const [available, setAvailable] = useState(product?.available ?? true);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!imageFile) {
      setBlobUrl(null);
      return;
    }
    const url = URL.createObjectURL(imageFile);
    setBlobUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  const preview = blobUrl ?? product?.image ?? "";

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !saving) onCancel();
    }
    document.addEventListener("keydown", onKeyDown);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previous;
    };
  }, [onCancel, saving]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void onSave({
      name,
      slug: product?.slug ?? slugify(name),
      price,
      category,
      diet,
      description,
      available,
      imageFile,
    });
  }

  return (
    <div className="fixed inset-0 z-[80] grid place-items-center overflow-y-auto bg-black/40 px-4 py-6 backdrop-blur-sm sm:px-5">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-form-title"
        className="my-auto w-full max-w-2xl rounded-2xl border border-line bg-cream shadow-xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
          <div>
            <h2 id="product-form-title" className="font-serif text-xl text-ink">
              {product ? "Edit product" : "Add a product"}
            </h2>
            <p className="mt-0.5 text-[0.78rem] text-muted">
              Changes go live on the public menu as soon as you save.
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            aria-label="Close"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-sand hover:text-ink disabled:opacity-60"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="max-h-[calc(100dvh-12rem)] overflow-y-auto px-5 py-5 sm:px-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="product-name" className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em] text-muted">
                Name
              </label>
              <input
                id="product-name"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="h-10 w-full rounded-xl border border-line bg-white px-3.5 text-sm text-ink focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25"
                placeholder="Classic Fudge Brownie"
              />
              {!product && name.trim() && (
                <p className="mt-1 text-[0.68rem] text-muted/80">
                  URL slug: {slugify(name) || "item"}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="product-price" className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em] text-muted">
                Price (₹)
              </label>
              <input
                id="product-price"
                type="number"
                min="0"
                step="1"
                required
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                className="h-10 w-full rounded-xl border border-line bg-white px-3.5 text-sm text-ink focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25"
                placeholder="120"
              />
            </div>

            <div>
              <label htmlFor="product-category" className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em] text-muted">
                Category
              </label>
              <select
                id="product-category"
                value={category}
                onChange={(event) => setCategory(event.target.value as CategoryKey)}
                className="h-10 w-full rounded-xl border border-line bg-white px-3 text-sm text-ink focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25"
              >
                {categories.map((item) => (
                  <option key={item.key} value={item.key}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="product-diet" className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em] text-muted">
                Food type
              </label>
              <select
                id="product-diet"
                value={diet}
                onChange={(event) => setDiet(event.target.value as Diet)}
                className="h-10 w-full rounded-xl border border-line bg-white px-3 text-sm text-ink focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25"
              >
                <option value="unknown">Not specified</option>
                <option value="veg">Vegetarian</option>
                <option value="non-veg">Non-vegetarian</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                type="button"
                role="switch"
                aria-checked={available}
                onClick={() => setAvailable((value) => !value)}
                className={`flex h-10 w-full items-center justify-between gap-3 rounded-xl border px-3.5 text-sm transition-colors ${
                  available
                    ? "border-green-200 bg-green-50 text-green-900"
                    : "border-line bg-white text-muted"
                }`}
              >
                <span>{available ? "Visible on the menu" : "Hidden from guests"}</span>
                <span
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                    available ? "bg-green-700" : "bg-line"
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                      available ? "translate-x-[1.4rem]" : "translate-x-0.5"
                    }`}
                  />
                </span>
              </button>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="product-description" className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em] text-muted">
                Short description
              </label>
              <textarea
                id="product-description"
                rows={3}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm leading-relaxed text-ink focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25"
                placeholder="A short, warm description guests will read on the card."
              />
            </div>

            <div className="sm:col-span-2">
              <span className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em] text-muted">
                Photo
              </span>
              <div className="flex items-center gap-3 rounded-xl border border-line bg-white p-3">
                <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-sand">
                  {preview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={preview} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center text-[0.5rem] uppercase tracking-[0.1em] text-muted">
                      No image
                    </span>
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <input
                    ref={fileRef}
                    id="product-image"
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(event) => setImageFile(event.target.files?.[0] ?? null)}
                  />
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-cream px-3.5 py-2 text-[0.78rem] text-muted transition-colors hover:border-beige hover:text-ink"
                  >
                    <ImagePlus size={14} aria-hidden />
                    {preview ? "Replace photo" : "Upload photo"}
                  </button>
                  {imageFile && (
                    <button
                      type="button"
                      onClick={() => {
                        setImageFile(null);
                        if (fileRef.current) fileRef.current.value = "";
                      }}
                      className="ml-2 text-[0.74rem] text-muted underline-offset-2 hover:underline"
                    >
                      Undo
                    </button>
                  )}
                  <p className="mt-1.5 text-[0.68rem] leading-relaxed text-muted/80">
                    JPG, PNG or WebP up to 6 MB. Landscape photos look best.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {error && (
            <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[0.82rem] text-red-800">
              {error}
            </p>
          )}

          <div className="mt-6 flex flex-col-reverse gap-2 border-t border-line pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onCancel}
              disabled={saving}
              className="rounded-full border border-line px-4 py-2.5 text-sm text-muted transition-colors hover:border-beige hover:text-ink disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-cream transition-colors hover:bg-gold-deep disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving && <Loader2 size={15} className="animate-spin" aria-hidden />}
              {saving ? "Saving…" : product ? "Save changes" : "Add product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
