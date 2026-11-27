import type { ImageMetadata } from "astro";
import { locales, marketingIdentity, site, type Locale, type MarketingPage, type PageIdentity } from "./i18n/routes.mjs";
import aboutImage from "./assets/headers/header-2.webp";
import benefitsImage from "./assets/headers/header-1.webp";
import spotImage from "./assets/headers/header-3.webp";
import newsImage from "./assets/hero/hero-desktop.webp";
import classesImage from "./assets/services/courses.webp";
import rentalImage from "./assets/what-we-offer/rental/rental-2.webp";
import campsImage from "./assets/what-we-offer/kitecamps/kitecamp-2.webp";
import tripsImage from "./assets/what-we-offer/kitetrips/lo-stagnone-1.webp";

export const brand = "Fauna Kite";
export const defaultSocialImage = "/og/og-image.jpg";

type LocalizedCopy = { name: string; description: string };
export type SeoMetadata = LocalizedCopy & {
  kind: MarketingPage | "article";
  page: PageIdentity;
  image?: ImageMetadata | string;
};

const marketing = {
  home: {
    es: {
      name: "Escuela de kitesurf en Cuesta del Viento",
      description: "Aprendé kitesurf y wingfoil con Fauna Kite en Cuesta del Viento, Rodeo, San Juan. Nuestra temporada va de octubre a mayo.",
    },
    en: {
      name: "Kitesurf School in Cuesta del Viento, Argentina",
      description: "Learn kitesurfing and wingfoiling with Fauna Kite in Cuesta del Viento, Rodeo, San Juan, Argentina. Our season runs from October to May.",
    },
  },
  "services/clases": {
    image: classesImage,
    es: {
      name: "Clases y cursos de kitesurf en Cuesta del Viento",
      description: "Encontrá cursos iniciales e intensivos de kitesurf, clases individuales y avanzadas, y clases de wingfoil en Cuesta del Viento, San Juan.",
    },
    en: {
      name: "Kitesurf Lessons & Courses in Cuesta del Viento",
      description: "Explore beginner and intensive kitesurf courses, private and advanced lessons, and wingfoil instruction in Cuesta del Viento, San Juan.",
    },
  },
  "cuesta-del-viento": {
    image: spotImage,
    es: {
      name: "Cuesta del Viento: kitesurf y guía de viaje",
      description: "Conocé Cuesta del Viento, el destino de kitesurf en Rodeo, San Juan. Descubrí cómo llegar, qué llevar y qué hacer además de navegar.",
    },
    en: {
      name: "Cuesta del Viento: Kitesurfing & Travel Guide",
      description: "Plan a kitesurf trip to Cuesta del Viento in Rodeo, San Juan, Argentina. Find directions, packing tips and things to do off the water.",
    },
  },
  "services/rental": {
    image: rentalImage,
    es: {
      name: "Alquiler de equipos de kitesurf en Cuesta del Viento",
      description: "Alquilá equipo completo de kitesurf o solo kite y barra en Cuesta del Viento. Consultá opciones por día, packs de varios días y requisitos de nivel.",
    },
    en: {
      name: "Kitesurf Equipment Rental in Cuesta del Viento",
      description: "Rent a full kitesurf setup or just a kite and bar in Cuesta del Viento. Explore daily and multi-day rentals and check the rider requirements.",
    },
  },
  "services/kitecamps": {
    image: campsImage,
    es: {
      name: "Kite camps en Cuesta del Viento",
      description: "Compartí varios días de kitesurf en Cuesta del Viento con clases o alquiler según tu nivel, análisis de video y actividades grupales.",
    },
    en: {
      name: "Kitesurf Camps in Cuesta del Viento",
      description: "Spend several days kitesurfing with Fauna Kite in Cuesta del Viento. Camps include lessons or gear rental based on your level, video analysis and group activities.",
    },
  },
  "services/kitetrips": {
    image: tripsImage,
    es: {
      name: "Viajes internacionales de kitesurf",
      description: "Descubrí los viajes de kitesurf de Fauna Kite y cómo es la experiencia en Lo Stagnone, Sicilia: sesiones de kite, excursiones y playas.",
    },
    en: {
      name: "International Kitesurf Trips",
      description: "Discover Fauna Kite’s international kitesurf trips and what to expect in Lo Stagnone, Sicily, from kite sessions to excursions and beaches.",
    },
  },
  "about-us": {
    image: aboutImage,
    es: {
      name: "Escuela de kitesurf y equipo de instructores",
      description: "Conocé a los instructores de kitesurf y wingfoil de Fauna Kite y la historia de la escuela en Cuesta del Viento, Rodeo, San Juan.",
    },
    en: {
      name: "Our Kitesurf School & Instructors",
      description: "Meet Fauna Kite’s kitesurf and wingfoil instructors and learn how the school grew in Cuesta del Viento, Rodeo, San Juan, Argentina.",
    },
  },
  benefits: {
    image: benefitsImage,
    es: {
      name: "Alojamiento y beneficios en Cuesta del Viento",
      description: "Conocé los alojamientos, restaurantes y otros aliados de Fauna Kite en Cuesta del Viento y los beneficios para alumnos de la escuela.",
    },
    en: {
      name: "Accommodation & Local Partners in Cuesta del Viento",
      description: "Find accommodation, restaurants and other Fauna Kite partners near Cuesta del Viento, plus benefits for students at the school.",
    },
  },
  news: {
    image: newsImage,
    es: {
      name: "Noticias y eventos de kitesurf",
      description: "Leé las últimas novedades de Fauna Kite: noticias de la escuela, eventos y actividad de la comunidad de kitesurf en Cuesta del Viento.",
    },
    en: {
      name: "Kitesurf School News & Events",
      description: "Catch up on Fauna Kite school updates, events and stories from the kitesurf community in Cuesta del Viento, San Juan.",
    },
  },
} satisfies Record<MarketingPage, Record<Locale, LocalizedCopy> & { image?: ImageMetadata }>;

export function marketingSeo(kind: MarketingPage, locale: Locale): SeoMetadata {
  const entry = marketing[kind];
  return {
    kind,
    page: marketingIdentity(locale, kind),
    ...entry[locale],
    image: "image" in entry ? entry.image : undefined,
  };
}

export function seoTitle(seo: SeoMetadata) {
  return `${seo.name} | ${brand}`;
}

export function structuredData(seo: SeoMetadata, canonical: string, image: string) {
  const root = new URL("/", site).href;
  const business = { "@id": `${root}#business` };
  const website = { "@id": `${root}#website` };
  const destination = { "@id": `${root}#cuesta-del-viento` };
  const webPage = {
    "@type": seo.kind === "about-us" ? "AboutPage" : "WebPage",
    "@id": `${canonical}#webpage`,
    url: canonical,
    name: seoTitle(seo),
    description: seo.description,
    inLanguage: seo.page.locale,
    isPartOf: website,
  };
  const entity = { name: seo.name, description: seo.description, url: canonical, image };
  const reference = (node: { "@id": string }) => ({ "@id": node["@id"] });
  const graph: Record<string, unknown>[] = [];

  if (seo.kind === "home") {
    graph.push(
      {
        ...business,
        "@type": "SportsActivityLocation",
        name: brand,
        url: root,
        logo: new URL("/logos/logo-blanco-horizontal.png", root).href,
        image,
        telephone: "+54 9 264 6600588",
        address: {
          "@type": "PostalAddress",
          streetAddress: "Cerro Negro S/N",
          addressLocality: "Rodeo",
          addressRegion: "San Juan",
          postalCode: "J5465",
          addressCountry: "AR",
        },
        containedInPlace: { "@type": "Place", name: "Terrazas del Cerro Negro", containedInPlace: destination },
        sameAs: ["https://www.instagram.com/fauna.kite/"],
      },
      {
        ...website,
        "@type": "WebSite",
        name: brand,
        url: root,
        inLanguage: locales,
        publisher: business,
      },
      { ...webPage, mainEntity: business },
    );
  } else if (seo.kind === "about-us") {
    graph.push({ ...webPage, mainEntity: business });
  } else if (seo.kind === "cuesta-del-viento") {
    graph.push(
      { ...webPage, mainEntity: destination },
      { ...destination, "@type": "Place", name: "Cuesta del Viento", image },
    );
  } else if (seo.kind.startsWith("services/")) {
    const service = {
      ...entity,
      "@type": "Service",
      "@id": `${canonical}#service`,
      provider: business,
      ...(seo.kind !== "services/kitetrips" && { areaServed: destination }),
    };
    graph.push({ ...webPage, mainEntity: reference(service) }, service);
  } else if (seo.kind === "article") {
    const article = {
      "@type": "Article",
      "@id": `${canonical}#article`,
      url: canonical,
      headline: seo.name,
      description: seo.description,
      inLanguage: seo.page.locale,
      mainEntityOfPage: reference(webPage),
      publisher: business,
      ...(seo.image && { image }),
    };
    graph.push({ ...webPage, mainEntity: reference(article) }, article);
  } else {
    graph.push(webPage);
  }
  return { "@context": "https://schema.org", "@graph": graph };
}
