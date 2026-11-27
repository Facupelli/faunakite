import assert from "node:assert/strict";
import { test } from "node:test";
import { buildTeamCatalog } from "../src/modules/team/catalog.ts";

const image = { _type: "image", asset: { _ref: "image-test-810x1080-webp", _type: "reference" } };
const localize = (es, en) => [{ _key: "es", value: es }, { _key: "en", value: en }];
const member = {
  _id: "team-member-example",
  name: "Example",
  image,
  position: localize("Instructora", "Instructor"),
  description: localize("Biografía de ejemplo", "Example bio"),
  languages: ["ES", "EN"],
};

function unexpectedWarning(message) {
  assert.fail(message);
}

test("preserves roster order, localizes each profile, and supports optional language badges", () => {
  const second = { ...member, _id: "team-member-second", name: "Second", languages: undefined };
  const catalog = buildTeamCatalog([member, second], unexpectedWarning);
  const expected = {
    es: { name: "Example", image, position: "Instructora", description: "Biografía de ejemplo", languages: ["ES", "EN"] },
    en: { name: "Example", image, position: "Instructor", description: "Example bio", languages: ["ES", "EN"] },
  };
  for (const locale of ["es", "en"]) {
    assert.deepEqual(catalog[locale], [expected[locale], { ...expected[locale], name: "Second", languages: [] }]);
  }
});

test("skips missing translations and missing portraits in both locales without fallback", () => {
  const warnings = [];
  const catalog = buildTeamCatalog([
    { ...member, _id: "missing-english-position", position: localize("Instructora", "  ") },
    { ...member, _id: "missing-description", description: null },
    { ...member, _id: "missing-image", image: null },
    member,
  ], (message) => warnings.push(message));
  assert.deepEqual(catalog.es.map(({ position }) => position), ["Instructora"]);
  assert.deepEqual(catalog.en.map(({ position }) => position), ["Instructor"]);
  assert.deepEqual(warnings, ["missing-english-position", "missing-description", "missing-image"]
    .map((id) => `Skipping incomplete Sanity team member: ${id}`));
});

test("handles an empty published roster", () => {
  assert.deepEqual(buildTeamCatalog([], unexpectedWarning), { es: [], en: [] });
});
