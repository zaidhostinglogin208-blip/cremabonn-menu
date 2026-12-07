// Downloads CREMABONN's product photography and brand imagery into /public,
// resizing and converting to WebP so the site is fast and does not depend on
// the upstream server at runtime.
//
// Usage: node scripts/fetch-images.mjs
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const dataPath = path.join(root, "data", "products.json");
const productsDir = path.join(root, "public", "products");
const brandDir = path.join(root, "public", "brand");

await fs.mkdir(productsDir, { recursive: true });
await fs.mkdir(brandDir, { recursive: true });

const rawJson = await fs.readFile(dataPath, "utf8");
const products = JSON.parse(rawJson.replace(/^\uFEFF/, ""));

const HEADERS = { "User-Agent": "Mozilla/5.0 (compatible; CREMABONN-menu/1.0)" };

async function fetchBuffer(url) {
  const res = await fetch(url, { headers: HEADERS });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

async function toWebp(url, dest, width) {
  const buffer = await fetchBuffer(url);
  await sharp(buffer)
    .rotate()
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 80 })
    .toFile(dest);
}

async function toJpeg(url, dest, width) {
  const buffer = await fetchBuffer(url);
  await sharp(buffer)
    .rotate()
    .resize({ width, withoutEnlargement: true })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(dest);
}

async function toPng(url, dest, width) {
  const buffer = await fetchBuffer(url);
  await sharp(buffer)
    .rotate()
    .resize({ width, withoutEnlargement: true })
    .png({ compressionLevel: 9 })
    .toFile(dest);
}

// Small promise pool so we do not hammer the upstream host.
async function pool(items, limit, worker) {
  const queue = [...items];
  const runners = Array.from({ length: Math.min(limit, queue.length) }, async () => {
    while (queue.length) {
      const item = queue.shift();
      await worker(item);
    }
  });
  await Promise.all(runners);
}

let ok = 0;
const failed = [];

await pool(products, 6, async (product) => {
  if (!product.image) return;
  const dest = path.join(productsDir, `${product.slug}.webp`);
  try {
    await toWebp(product.image, dest, 800);
    product.image = `/products/${product.slug}.webp`;
    ok += 1;
    process.stdout.write(`✓ ${product.slug}\n`);
  } catch (error) {
    failed.push({ slug: product.slug, error: String(error.message ?? error) });
    product.image = "";
    process.stdout.write(`✗ ${product.slug} — ${error.message}\n`);
  }
});

// Brand assets
const brand = [
  {
    url: "https://cremabonn.in/wp-content/uploads/2025/10/dbg1.jpg",
    dest: path.join(brandDir, "hero.jpg"),
    run: (u, d) => toJpeg(u, d, 1800),
  },
  {
    url: "https://cremabonn.in/wp-content/uploads/2026/03/cremabonnlogo.png",
    dest: path.join(brandDir, "logo.png"),
    run: (u, d) => toPng(u, d, 256),
  },
];

for (const asset of brand) {
  try {
    await asset.run(asset.url, asset.dest);
    process.stdout.write(`✓ brand ${path.basename(asset.dest)}\n`);
  } catch (error) {
    process.stdout.write(`✗ brand ${path.basename(asset.dest)} — ${error.message}\n`);
  }
}

await fs.writeFile(dataPath, `${JSON.stringify(products, null, 2)}\n`, "utf8");

console.log(`\nDone: ${ok} product images, ${failed.length} failed.`);
if (failed.length) {
  console.log(JSON.stringify(failed, null, 2));
}
