import { readFileSync } from "node:fs";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// Builds sw.js from scripts/sw.template.js and adds the list of built files to precache.
function pwaServiceWorker() {
  return {
    name: "nfl-roster-pwa-service-worker",
    apply: "build",
    generateBundle(_, bundle) {
      const assets = Object.keys(bundle).filter((file) =>
        /\.(?:js|css|woff2?|ttf|otf|svg|png|jpe?g|webp|gif)$/i.test(file),
      );
      const precache = [
        "./",
        "./index.html",
        "./offline.html",
        "./manifest.webmanifest",
        "./icons/icon-192.png",
        "./icons/icon-512.png",
        "./nfl.jpg",
        "./chiefs-bg.jpg",
        ...assets.map((file) => `./${file}`),
      ];
      const source = readFileSync(
        new URL("./scripts/sw.template.js", import.meta.url),
        "utf8",
      )
        .replace("'__VERSION__'", () => "'nfl-roster-v3'")
        .replace("__PRECACHE_URLS__", () =>
          JSON.stringify([...new Set(precache)]),
        );
      if (/__VERSION__|__PRECACHE_URLS__/.test(source))
        throw new Error("sw.js placeholders were not replaced");
      this.emitFile({ type: "asset", fileName: "sw.js", source });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  // GitHub Pages serves the app from /<repo-name>/. Change it with VITE_BASE if the repo is called something else.
  const base = env.VITE_BASE || "/nfl-roster-final/";
  return {
    plugins: [react(), pwaServiceWorker()],
    base,
    build: { manifest: true },
  };
});
