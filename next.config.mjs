/** @type {import('next').NextConfig} */
const isStaticExport = process.env.STATIC_EXPORT === "1";

// Product photos uploaded from the admin panel live in Supabase Storage.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
let supabaseHost = null;
try {
  supabaseHost = supabaseUrl ? new URL(supabaseUrl).hostname : null;
} catch {
  supabaseHost = null;
}

const nextConfig = {
  reactStrictMode: true,
  images: isStaticExport
    ? { unoptimized: true }
    : {
        formats: ["image/avif", "image/webp"],
        remotePatterns: supabaseHost
          ? [
              {
                protocol: "https",
                hostname: supabaseHost,
                pathname: "/storage/v1/object/public/**",
              },
            ]
          : [],
      },
  ...(isStaticExport ? { output: "export", trailingSlash: true } : {}),
};

export default nextConfig;
