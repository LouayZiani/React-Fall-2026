import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const versionServiceWorker = {
  name: "funland-service-worker-version",
  apply: "build",
  async writeBundle({ dir }) {
    const files = [
      "index.html",
      "roster.json",
      "manifest.webmanifest",
      "nose-192.png",
      "nose-512.png",
      "sw.js",
    ];
    const [html, roster, manifest, small, large, worker] = await Promise.all(
      files.map((file) => readFile(join(dir, file))),
    );
    const version = createHash("sha256")
      .update(html)
      .update(roster)
      .update(manifest)
      .update(small)
      .update(large)
      .update(worker)
      .digest("hex")
      .slice(0, 12);
    await writeFile(
      join(dir, "sw.js"),
      worker.toString().replace("__FUNLAND_VERSION__", version),
    );
  },
};

export default defineConfig({
  base: "/funland/",
  plugins: [react(), versionServiceWorker],
});
