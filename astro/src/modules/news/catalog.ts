import type { PortableTextBlock } from "@portabletext/types";
import type { Image } from "@sanity/types";
import { articlePath, isArticleSlug, locales, type Locale, type PageIdentity } from "../../i18n/routes.mjs";

interface Localized<T> {
  _key: string;
  value?: T;
}

export interface NewsDocument {
  _id: string;
  _createdAt: string;
  title?: Localized<string>[];
  slug?: Localized<{ current?: string }>[];
  summary?: Localized<string>[];
  body?: Localized<PortableTextBlock[]>[];
  images?: (Image & { alt?: string })[];
  epigraph?: Localized<string>[];
  ctaButton?: { text?: Localized<string>[]; url?: string };
}

export interface News {
  _id: string;
  _createdAt: string;
  title: string;
  slug: string;
  summary?: string;
  body?: PortableTextBlock[];
  images?: NewsDocument["images"];
  epigraph?: string;
  ctaButton?: { text: string; url: string };
  page: PageIdentity;
}

function localized<T>(field: Localized<T>[] | undefined, locale: Locale) {
  return field?.find((entry) => entry._key === locale)?.value;
}

function hasText(body: PortableTextBlock[] | undefined): body is PortableTextBlock[] {
  return Array.isArray(body) && body.some((block) =>
    block?._type === "block" && block.children?.some((child) =>
      child?._type === "span" && typeof child.text === "string" && child.text.trim() !== "",
    ),
  );
}

export function buildNewsCatalog(documents: NewsDocument[], warn: (message: string) => void) {
  const catalog: Record<Locale, News[]> = { es: [], en: [] };
  const usedPaths = new Map<string, string>();

  for (const doc of documents) {
    const translations: PageIdentity["translations"] = {};
    for (const locale of locales) {
      const title = localized(doc.title, locale)?.trim();
      const slug = localized(doc.slug, locale)?.current;
      const body = localized(doc.body, locale);
      const hasBody = hasText(body);
      if (!title || !slug || !isArticleSlug(slug)) {
        if (title || slug || hasBody) {
          const missing = [!title && "title", (!slug || !isArticleSlug(slug)) && "valid slug"].filter(Boolean);
          warn(`[news] Skipping ${doc._id} (${locale}): needs ${missing.join(", ")}`);
        }
        continue;
      }

      const path = articlePath(locale, slug);
      const existing = usedPaths.get(path);
      if (existing) throw new Error(`[news] Duplicate article path ${path}: ${existing} and ${doc._id}`);
      usedPaths.set(path, doc._id);
      translations[locale] = path;
      const ctaText = localized(doc.ctaButton?.text, locale)?.trim();
      const ctaUrl = doc.ctaButton?.url;

      catalog[locale].push({
        _id: doc._id,
        _createdAt: doc._createdAt,
        title,
        slug,
        body: hasBody ? body : undefined,
        summary: localized(doc.summary, locale)?.trim() || undefined,
        epigraph: localized(doc.epigraph, locale)?.trim() || undefined,
        images: doc.images?.length ? doc.images : undefined,
        ctaButton: ctaUrl && ctaText ? { url: ctaUrl, text: ctaText } : undefined,
        page: { path, locale, translations },
      });
    }
  }
  return catalog;
}

export function newsDescription({ summary, body }: Pick<News, "summary" | "body">) {
  const normalize = (text: string) => text.replace(/\s+/g, " ").trim();
  const text = normalize(summary ?? "") || normalize((body ?? [])
    .filter((block) => block?._type === "block")
    .map((block) => block.children?.map((span) => span?._type === "span" ? span.text : "").join(""))
    .join(" "));

  const chars = Array.from(text);
  if (chars.length <= 160) return text;
  const prefix = chars.slice(0, 159).join("");
  const end = (chars[159] === " " ? prefix : prefix.replace(/\s+\S*$/, "")).trimEnd();
  return /[.!?…]$/.test(end) ? end : `${end}…`;
}

export function selectLatestNews(posts: News[], excludeId?: string) {
  return posts.filter((post) => post._id !== excludeId).slice(0, 3);
}
