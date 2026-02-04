// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  css: ["~/assets/tailwind.css"],
  modules: ["@nuxtjs/i18n"],
  i18n: {
    locales: [{ code: "fr", name: "Français", file: "fr.json" }],
    defaultLocale: "fr",
    langDir: "locales/",
    strategy: "no_prefix",
    bundle: {
      optimizeTranslationDirective: false,
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
