// Applies supabase/setup.sql through the Supabase Management API.
// Usage: SUPABASE_ACCESS_TOKEN=sbp_... node scripts/apply-sql.mjs [file]
import fs from "node:fs/promises";
import path from "node:path";

const token = process.env.SUPABASE_ACCESS_TOKEN;
const ref = process.env.SUPABASE_PROJECT_REF || "hubnfbosirhhgdxnybcy";
const file = process.argv[2] || "supabase/setup.sql";

if (!token) {
  console.error("Missing SUPABASE_ACCESS_TOKEN");
  process.exit(1);
}

const sql = await fs.readFile(path.resolve(file), "utf8");
const res = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ query: sql }),
});

const text = await res.text();
console.log(`HTTP ${res.status}`);
console.log(text.slice(0, 4000));
if (!res.ok) process.exit(1);
