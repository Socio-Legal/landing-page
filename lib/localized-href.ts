import type { Locale } from "@/lib/locales";

/**
 * Mapa de rutas español (raíz) ↔ inglés (/en). El español usa las URLs
 * "bonitas" en castellano; el inglés, el slug inglés bajo /en. Solo incluye
 * las páginas con versión en ambos idiomas (las 10 landings SEO quedan fuera).
 */
export const ROUTE_MAP: Record<string, string> = {
  "/": "/en",
  "/producto": "/en/product",
  "/libro-de-socios": "/en/partners-book",
  "/planes-de-incentivos": "/en/incentive-plans",
  "/juntas-consejos": "/en/shareholder-meetings",
  "/comunicaciones-y-firma": "/en/communications-and-signatures",
  "/simulador": "/en/operation-drafts",
  "/mercado-secundario": "/en/secondary-market",
  "/empresas": "/en/solutions/companies",
  "/abogados": "/en/solutions/lawyers",
  "/startups": "/en/solutions/startups",
  "/inversores": "/en/solutions/investors",
  "/portal-del-inversor": "/en/solutions/investors-dashboard",
  "/testimonios": "/en/testimonials",
  "/precios": "/en/pricing",
  // Las definiciones breves: en castellano, dentro de la portada del glosario.
  "/glosario-societario": "/en/resources",
  "/sobre-nosotros": "/en/about",
  "/sttok-vs-excel": "/en/sttok-vs-excel",
  "/aviso-legal": "/en/disclaimer",
  "/privacidad": "/en/privacy",
  "/politica-seguridad": "/en/security",
  // Solo el catálogo: las fichas de /funcionalidades/* siguen solo en castellano.
  "/funcionalidades": "/en/features",
  // Casos de cliente: misma plantilla, texto en testimonials-<cliente>-page.json.
  "/testimonios/Factorial": "/en/testimonials/Factorial",
  "/testimonios/PldSpace": "/en/testimonials/PldSpace",
  "/testimonios/Caballero": "/en/testimonials/Caballero",
  "/testimonios/Taxdown": "/en/testimonials/Taxdown",
  "/testimonios/MyInvestor": "/en/testimonials/MyInvestor",
  "/testimonios/Axa": "/en/testimonials/Axa",
  "/testimonios/Osborne": "/en/testimonials/Osborne",
  "/testimonios/Fanalca": "/en/testimonials/Fanalca",
  "/testimonios/Multiverse": "/en/testimonials/Multiverse",
  "/testimonios/Sade": "/en/testimonials/Sade",
  // Sección de soluciones: content/soluciones ↔ content/en/soluciones.
  "/soluciones": "/en/solutions",
  "/soluciones/empresa-familiar": "/en/solutions/family-business",
  "/soluciones/grupos-de-sociedades": "/en/solutions/corporate-groups",
  "/soluciones/accionariado-amplio": "/en/solutions/large-shareholder-bases",
  "/soluciones/secretaria-del-consejo": "/en/solutions/board-secretariat",
  "/soluciones/direccion-juridica-in-house": "/en/solutions/in-house-legal",
  "/soluciones/migrar": "/en/solutions/migrate",
};

const EN_TO_ES = Object.fromEntries(
  Object.entries(ROUTE_MAP).map(([es, en]) => [en, es]),
);

/**
 * Devuelve la ruta española dada (`hrefEs`) prefijada al idioma activo.
 * En inglés usa el slug inglés del mapa; si no está mapeada, se sirve tal cual.
 */
export function localizedHref(hrefEs: string, locale: Locale): string {
  if (locale !== "en") return hrefEs;
  return ROUTE_MAP[hrefEs] ?? hrefEs;
}

/** URL espejo en el otro idioma, para el selector de idioma. */
export function mirrorHref(pathname: string, target: Locale): string {
  if (target === "en") return ROUTE_MAP[pathname] ?? "/en";
  return EN_TO_ES[pathname] ?? "/";
}
