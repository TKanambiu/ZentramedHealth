// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { publicPaths, SITE_ORIGIN } from "./src/lib/product-seo";

export default defineConfig({
  tanstackStart: {
    spa: { enabled: true, maskPath: "/admin" },
    prerender: { enabled: true, autoSubfolderIndex: false, autoStaticPathsDiscovery: false, crawlLinks: false, concurrency: 8, failOnError: true },
    pages: publicPaths.map(path => ({ path })),
    sitemap: { enabled: true, host: SITE_ORIGIN },
  },
});
