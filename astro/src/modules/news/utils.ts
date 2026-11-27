import { sanityClient } from "sanity:client";
import type { Locale } from "../../i18n/routes.mjs";
import { buildNewsCatalog, selectLatestNews, type NewsDocument } from "./catalog";

export type { News } from "./catalog";

type Catalog = ReturnType<typeof buildNewsCatalog>;
let buildCatalog: Promise<Catalog> | undefined;

function fetchNewsCatalog() {
  return sanityClient.withConfig({ perspective: "published" }).fetch<NewsDocument[]>(
    `*[_type == "news"] | order(_createdAt desc, _id asc) {
      _id, _createdAt, title, slug, summary, body, images, epigraph, ctaButton
    }`,
  ).then((documents) => buildNewsCatalog(documents, console.warn));
}

export async function getNews(locale: Locale) {
  // Prerendering imports a shared SSR module for paths and page rendering.
  // Cache the promise, not just the result, so concurrent pages use one snapshot.
  const catalog = await (import.meta.env.DEV ? fetchNewsCatalog() : (buildCatalog ??= fetchNewsCatalog()));
  return catalog[locale];
}

export async function getLatestNews(locale: Locale, excludeId?: string) {
  return selectLatestNews(await getNews(locale), excludeId);
}
