import type { Locale } from "../../i18n/routes.mjs";

export function formatDate(date: string, locale: Locale) {
  return new Date(date).toLocaleDateString(locale === "es" ? "es-AR" : "en", {
    timeZone: "UTC",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}
