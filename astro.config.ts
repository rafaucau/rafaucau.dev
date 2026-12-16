import { defineConfig, fontProviders } from "astro/config";

export default defineConfig({
  site: "https://rafaucau.dev/",
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: "Space Grotesk",
      cssVariable: "--font-space-grotesk",
      subsets: ["latin", "latin-ext"],
      weights: ["300 700"],
      styles: ["normal"],
    },
  ],
});
