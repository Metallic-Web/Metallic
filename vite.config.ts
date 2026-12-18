import adapter from "@sveltejs/adapter-static";
import { sveltekit } from "@sveltejs/kit/vite";
import tailwindcss from "@tailwindcss/vite";
import { ChemicalVitePlugin } from "chemicaljs";
import { defineConfig } from "vite";

export default defineConfig({
  envPrefix: ["VITE_", "PUBLIC_"],
  optimizeDeps: {
    include: ["chemicaljs > mathjs", "chemicaljs > jszip"],
  },
  plugins: [
    ChemicalVitePlugin(),
    tailwindcss(),
    sveltekit({
      compilerOptions: {
        runes: ({ filename }) =>
          filename.split(/[/\\]/).includes("node_modules") ? undefined : true,
      },
      adapter: adapter({
        fallback: "404.html",
      }),
      prerender: {
        handleUnseenRoutes: "ignore",
      },
      paths: {
        relative: false,
      },
    }),
  ],
});
