import type { Image } from "@sanity/types";

type Locale = "es" | "en";

export interface TeamDocument {
  _id: string;
  name?: string;
  position?: { _key: string; value?: string }[];
  description?: { _key: string; value?: string }[];
  image?: Image;
  languages?: string[];
  displayOrder?: number;
}

export interface TeamMember {
  name: string;
  position: string;
  description: string;
  image: Image;
  languages: string[];
}

function translation(field: TeamDocument["position"], locale: Locale) {
  const value = Array.isArray(field) ? field.find((entry) => entry?._key === locale)?.value : undefined;
  return typeof value === "string" ? value.trim() : undefined;
}

export function buildTeamCatalog(documents: TeamDocument[], warn: (message: string) => void) {
  const catalog: Record<Locale, TeamMember[]> = { es: [], en: [] };

  // The query supplies the same deterministic order for both locales.
  for (const member of documents) {
    const name = typeof member.name === "string" ? member.name.trim() : undefined;
    const position = { es: translation(member.position, "es"), en: translation(member.position, "en") };
    const description = { es: translation(member.description, "es"), en: translation(member.description, "en") };
    if (!name || !position.es || !position.en || !description.es || !description.en || !member.image?.asset?._ref) {
      warn(`Skipping incomplete Sanity team member: ${member._id}`);
      continue;
    }

    const languages = Array.isArray(member.languages)
      ? [...new Set(member.languages.filter((code) => typeof code === "string" && /^[A-Z]{2,3}$/.test(code)))]
      : [];
    const common = { name, image: member.image, languages };
    catalog.es.push({ ...common, position: position.es, description: description.es });
    catalog.en.push({ ...common, position: position.en, description: description.en });
  }

  return catalog;
}

export const teamQuery = `*[_type == "teamMember"] | order(coalesce(displayOrder, 2147483647) asc, name asc, _id asc) {
  _id, name, position, description, languages, displayOrder,
  "image": select(defined(image.asset->_id) => image)
}`;
