import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const githubAssetPaths = () => ({
  name: "github-pages-asset-paths",
  enforce: "pre" as const,
  transform(code: string, id: string) {
    if (!id.endsWith("app/page.tsx")) return null;
    return code.replace(
      /"\/(album-[^\"]+|ending-[^\"]+|family-memory|nacu-character)\.png"/g,
      '"/-Nacu-/$1.png"',
    );
  },
});

export default defineConfig({
  root: "github-pages",
  base: "/-Nacu-/",
  publicDir: "../public",
  plugins: [githubAssetPaths(), react()],
  build: {
    outDir: "../github-dist",
    emptyOutDir: true,
  },
});
