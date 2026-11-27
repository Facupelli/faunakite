export const locales = /** @type {const} */ (["es", "en"]);
export const site = "https://faunakite.com";

export const marketingPages = /** @type {const} */ ([
  "home", "about-us", "benefits", "cuesta-del-viento", "news",
  "services/clases", "services/rental", "services/kitecamps", "services/kitetrips",
]);

/** @typedef {typeof locales[number]} Locale */
/** @typedef {typeof marketingPages[number]} MarketingPage */
/** @typedef {{ locale: Locale, path: string, translations: Partial<Record<Locale, string>>, fallback?: string }} PageIdentity */

/** @param {string | undefined} locale @returns {locale is Locale} */
export function isLocale(locale) {
  return locale === "es" || locale === "en";
}

/** @param {Locale} locale @param {MarketingPage} page */
export function marketingPath(locale, page) {
  if (page === "home") return locale === "es" ? "/" : "/en/";
  return `/${locale}/${page}/`;
}

/** @param {Locale} locale @param {MarketingPage} page @returns {PageIdentity} */
export function marketingIdentity(locale, page) {
  return {
    locale,
    path: marketingPath(locale, page),
    translations: { es: marketingPath("es", page), en: marketingPath("en", page) },
    fallback: page === "home" ? "/" : undefined,
  };
}

const marketingPaths = new Set(locales.flatMap((locale) =>
  marketingPages.map((page) => marketingPath(locale, page)),
));

// Slugs are single URL segments; allow Unicode letters and numbers as well.
/** @param {string} slug */
export function isArticleSlug(slug) {
  return /^[\p{L}\p{M}\p{N}_-]+$/u.test(slug);
}

/** @param {Locale} locale @param {string} slug */
export function articlePath(locale, slug) {
  return `${marketingPath(locale, "news")}${encodeURIComponent(slug)}/`;
}

/** Only eligible news records generate pages in this route family. @param {string} pathname */
export function isIndexablePath(pathname) {
  if (marketingPaths.has(pathname)) return true;
  const article = /^\/(?:es|en)\/news\/([^/]+)\/$/.exec(pathname);
  if (!article) return false;
  try {
    return isArticleSlug(decodeURIComponent(article[1]));
  } catch {
    return false;
  }
}
