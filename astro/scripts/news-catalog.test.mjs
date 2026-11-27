import assert from "node:assert/strict";
import { test } from "node:test";
import { buildNewsCatalog, newsDescription, selectLatestNews } from "../src/modules/news/catalog.ts";

const localized = (es, en) => [{ _key: "es", value: es }, { _key: "en", value: en }];
const body = (text) => [{ _type: "block", children: [{ _type: "span", text }] }];
const article = (id, es, en, enBody = body("English body")) => ({
  _id: id,
  _createdAt: "2026-01-01T00:00:00Z",
  title: localized("Título", "Title"),
  slug: localized({ current: es }, en && { current: en }),
  body: localized(body("Texto"), enBody),
  summary: localized("Resumen"),
  ctaButton: { text: localized("Ir"), url: "https://example.com" },
});

test("pairs different slugs by document without falling back to Spanish fields", () => {
  const catalog = buildNewsCatalog([article("a", "artículo", "article")], assert.fail);
  const [english] = catalog.en;
  const [spanish] = catalog.es;
  assert.deepEqual(english.page.translations, { es: "/es/news/art%C3%ADculo/", en: "/en/news/article/" });
  assert.deepEqual(spanish.page.translations, english.page.translations);
  assert.equal(english.summary, undefined);
  assert.equal(english.ctaButton, undefined);
  assert.equal(newsDescription(english), "English body");
  assert.equal(newsDescription(spanish), "Resumen");
});

test("uses normalized localized text for article descriptions and shortens long excerpts", () => {
  const paragraph = body("La escuela  en Cuesta\ndel Viento.");
  paragraph[0].children.push({ _type: "span", text: "   Aprendé kite. " });
  assert.equal(newsDescription({ summary: "   ", body: paragraph }), "La escuela en Cuesta del Viento. Aprendé kite.");

  const excerpt = newsDescription({ body: body("Kitesurf in Cuesta del Viento ".repeat(10)) });
  assert.equal(excerpt, `${"Kitesurf in Cuesta del Viento ".repeat(5)}Kitesurf…`);
});

test("lists and pairs articles with missing or blank bodies", () => {
  const noBody = { ...article("missing", "ausente", "missing"), body: undefined };
  const blank = { ...article("blank", "vacio", "empty"), body: localized(body("Texto"), body("  ")) };
  const catalog = buildNewsCatalog([noBody, blank], assert.fail);

  assert.deepEqual(selectLatestNews(catalog.en).map((post) => post._id), ["missing", "blank"]);
  assert.deepEqual(catalog.es[0].page.translations, { es: "/es/news/ausente/", en: "/en/news/missing/" });
  assert.deepEqual(catalog.en[1].page.translations, { es: "/es/news/vacio/", en: "/en/news/empty/" });
  assert.equal(catalog.es[0].body, undefined);
  assert.equal(catalog.en[0].body, undefined);
  assert.equal(catalog.en[1].body, undefined);
  assert.deepEqual(catalog.es[1].body, body("Texto"));
  assert.equal(newsDescription(catalog.es[0]), "Resumen");
  assert.equal(newsDescription(catalog.en[0]), "");
});

test("skips locales without a title or valid slug before limiting listings and never pairs them", () => {
  const warnings = [];
  const badSlug = article("bad-path", "valido", "not/a/segment");
  const noTitle = { ...article("untitled", "titulo", "untitled"), title: localized("Título", "   ") };
  const full = [1, 2, 3, 4].map((n) => article(`news${n}`, `noticia-${n}`, `news-${n}`));
  const catalog = buildNewsCatalog([badSlug, noTitle, ...full], (line) => warnings.push(line));
  assert.equal(warnings.length, 2);
  assert.deepEqual(catalog.en.map((post) => post._id), ["news1", "news2", "news3", "news4"]);
  for (const post of catalog.es.slice(0, 2)) assert.equal(post.page.translations.en, undefined);
  assert.deepEqual(selectLatestNews(catalog.en).map((post) => post._id), ["news1", "news2", "news3"]);
  assert.deepEqual(selectLatestNews(catalog.en, "news1").map((post) => post._id), ["news2", "news3", "news4"]);
});

test("rejects duplicate eligible paths, but allows the same slug in distinct locales", () => {
  assert.throws(() => buildNewsCatalog([article("a", "a", "same"), article("b", "b", "same")], assert.fail), /Duplicate article path \/en\/news\/same\//);
  const catalog = buildNewsCatalog([article("a", "same", "different"), article("b", "another", "same")], assert.fail);
  assert.equal(catalog.en[1].page.translations.es, "/es/news/another/");
});
