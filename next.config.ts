import type { NextConfig } from "next";

// only the project’s own database may be contacted, once its address is known
const data = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/+$/, "") || "https://*.supabase.co", dev = process.env.NODE_ENV === "development";
const headers = [
  { key: "Content-Security-Policy", value: `default-src 'self'; script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: ${data}; media-src 'self' data: blob: ${data}; connect-src 'self' ${data}${dev ? " ws:" : ""}; font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'` },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];
const forever = [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }];

// STATIC=1 makes a plain folder of files, used only for previews.
const config: NextConfig = process.env.STATIC
  ? { output: "export" }
  : { poweredByHeader: false, devIndicators: false, async headers() { return [{ source: "/(.*)", headers }, ...(dev ? [] : [{ source: "/(trunk|things|duo|lamp|work|sound|fonts)/(.*)", headers: forever }])]; } };
export default config;
