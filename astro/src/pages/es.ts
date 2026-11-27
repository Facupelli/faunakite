import type { APIRoute } from "astro";
import { marketingPath } from "../i18n/routes.mjs";

export const prerender = false;

// Only the Spanish homepage is unprefixed. Leave /es/... routes alone.
export const GET: APIRoute = ({ redirect, url }) =>
  redirect(`${marketingPath("es", "home")}${url.search}`, 308);

export const HEAD = GET;
