import { MetadataRoute } from "next";

import { getAllDocs } from "@/lib/content";
import { lastCommitDate } from "@/lib/git-dates";
import { ROUTE_MAP } from "@/lib/localized-href";

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://www.sttok.com";

/* Español en la raíz. Las páginas con versión inglesa (ROUTE_MAP) declaran
   alternates hreflang recíprocos es/en + x-default; el resto (casos de éxito
   y landings SEO) solo existen en español. */

const MAIN_ROUTES = [
  "",
  "/producto",
  "/libro-de-socios",
  "/planes-de-incentivos",
  "/juntas-consejos",
  "/comunicaciones-y-firma",
  "/simulador",
  "/mercado-secundario",
  "/empresas",
  "/abogados",
  "/startups",
  "/inversores",
  "/portal-del-inversor",
  "/testimonios",
  "/precios",
  "/sobre-nosotros",
  "/sttok-vs-excel",
];

const CASE_STUDIES = [
  "Factorial",
  "PldSpace",
  "Taxdown",
  "Caballero",
  "MyInvestor",
  "Axa",
  "Osborne",
  "Fanalca",
  "Multiverse",
  "Sade",
].map((client) => `/testimonios/${client}`);

const LEGAL_ROUTES = ["/aviso-legal", "/privacidad", "/politica-seguridad"];

export default function sitemap(): MetadataRoute.Sitemap {
  const entry = (
    route: string,
    priority: number,
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"],
  ) => {
    const esUrl = `${BASE_URL}${route}`;
    const enPath = ROUTE_MAP[route === "" ? "/" : route];
    return {
      url: esUrl,
      lastModified: new Date(),
      changeFrequency,
      priority,
      ...(enPath
        ? {
            alternates: {
              languages: {
                es: esUrl,
                en: `${BASE_URL}${enPath}`,
                "x-default": esUrl,
              },
            },
          }
        : {}),
    };
  };

  return [
    ...MAIN_ROUTES.map((r) =>
      entry(r, r === "" ? 1 : 0.8, r === "" ? "weekly" : "monthly"),
    ),
    ...CASE_STUDIES.map((r) => entry(r, 0.6, "monthly")),
    // Secciones de contenido: se recorren los archivos de content/, asi que
    // una pagina nueva entra en el sitemap el dia que se escribe, sin tocar
    // esta lista. Solo existen en castellano: sin alternates.
    ...getAllDocs().map((doc) => ({
      url: `${BASE_URL}${doc.url}`,
      // Fecha del ultimo commit del archivo, no la del build. Si no es fiable
      // (clon superficial, archivo sin commitear) se omite: ver lib/git-dates.
      lastModified: lastCommitDate(doc.file) ?? undefined,
      changeFrequency: "monthly" as const,
      priority: doc.name === "index" ? 0.8 : 0.7,
      // Gemelas inglesas: /funcionalidades (/en/features) y
      // /glosario-societario (/en/resources).
      ...(ROUTE_MAP[doc.url]
        ? {
            alternates: {
              languages: {
                es: `${BASE_URL}${doc.url}`,
                en: `${BASE_URL}${ROUTE_MAP[doc.url]}`,
                "x-default": `${BASE_URL}${doc.url}`,
              },
            },
          }
        : {}),
    })),
    ...LEGAL_ROUTES.map((r) => entry(r, 0.2, "yearly")),
  ];
}
