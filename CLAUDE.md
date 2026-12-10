# CLAUDE.md

Notas de arquitectura y convenciones de este repositorio. Solo contenido
técnico: **el repositorio es público**.

## Stack

Next.js 15.5.20 (App Router) + React 19, TypeScript, Tailwind. Desplegado en
Vercel. Gestor de paquetes **pnpm 9** (`pnpm-lock.yaml` es `lockfileVersion: 9.0`;
una versión anterior de pnpm aborta con `ERR_PNPM_LOCKFILE_BREAKING_CHANGE`).

```
pnpm install --frozen-lockfile
pnpm build      # completa la historia de git, valida enlaces de content/ y next build
pnpm start
```

## Idiomas y URLs

El castellano es el idioma por defecto y **vive en la raíz, sin prefijo**. Los
demás idiomas viven bajo un prefijo de URL (`/en`).

- `lib/locales.ts` declara `LOCALE_PREFIX` y `localeFromPathname()`. **Es el
  único sitio donde se decide a qué idioma pertenece una ruta.** No compares
  contra `"/en"` a mano en ningún otro archivo.
- `middleware.ts` resuelve el idioma y lo expone en las cabeceras `x-locale` y
  `x-pathname`. El layout raíz las lee para emitir `<html lang>` y las migas.
- `app/[locale]/**` sirve **todos** los idiomas con prefijo desde un solo árbol:
  `layout.tsx`, `page.tsx` (portada del idioma) y `[...slug]/page.tsx`. No se
  crea una carpeta por página y por idioma.
- `lib/page-registry.ts` asocia cada ruta castellana con su componente y la
  metadata de cada idioma. Añadir un idioma a una página es añadir una clave.
- `lib/localized-href.ts` (`ROUTE_MAP`) es el mapa de rutas bilingües. Estar en
  él es lo que hace que una página emita hreflang: `lib/seo.ts` lo deriva de
  ahí, no se declara página a página.

## Rutas castellanas y carpetas internas

Las carpetas de `app/` tienen nombre en inglés (`partners-book`, `pricing`) pero
la URL pública es el slug castellano (`/libro-de-socios`, `/precios`).

`next.config.mjs` define **un solo mapa**, `ES_TO_FOLDER`, del que salen dos
cosas que no pueden desincronizarse:

- el **rewrite** que sirve la página (`/libro-de-socios` → `/partners-book`)
- el **301** que evita el duplicado (`/partners-book` → `/libro-de-socios`)

Sin ese 301 la carpeta interna sería también una URL pública con el mismo
contenido. Al añadir una página, añade su par al mapa y no toques nada más.

Las redirecciones usan `statusCode: 301` explícito. `permanent: true` emite
**308**, no 301.

## Contenido en MDX

Las secciones `/soluciones`, `/comparativas`, `/guias`, `/funcionalidades` y
`/glosario-societario` son
carpetas castellanas reales, sin rewrite detrás y fuera de i18next. Tienen
gemela inglesa:

- `/funcionalidades` ↔ `/en/features` (solo la portada), servida por
  `components/product/features-page-en.tsx` con el mismo catálogo.
- `/soluciones` y sus páginas ↔ `/en/solutions/*`: MDX ingleses en
  `content/en/soluciones/<slug-inglés>.mdx`, servidos por `app/[locale]` cuando
  la ruta no está en `PAGE_REGISTRY`. `lib/content.ts` (`EN_SECTIONS`) falla el
  build si un documento inglés no es destino de una entrada de `ROUTE_MAP`.

Guías, comparativas y fichas de funcionalidad son solo castellanas. En los MDX
ingleses, un enlace a ellas lleva «(in Spanish)».

Los casos de cliente (`/testimonios/<cliente>` ↔ `/en/testimonials/<cliente>`)
no son MDX: una plantilla (`components/testimonials/testimonial-case.tsx`) con
el texto en `testimonials-<cliente>-page.json` de cada idioma.

- El contenido vive en `content/<sección>/*.mdx`. **La URL la manda la ruta del
  archivo**, no el frontmatter: `content/soluciones/index.mdx` → `/soluciones`,
  `content/soluciones/x.mdx` → `/soluciones/x`.
- `lib/content.ts` valida que el `slug` y el `canonical` del frontmatter
  coincidan con la ruta del archivo, y **falla el build** si no.
- `dynamicParams = false`: un slug inexistente devuelve 404, no una plantilla
  vacía con 200.
- Las tablas necesitan `remark-gfm`; ya está conectado en
  `components/shared/doc-page.tsx`.
- El sitemap, las migas y los enlaces entre páginas de la misma sección se
  generan solos. Una página nueva es **un solo archivo**.
- El `lastmod` de estas páginas en el sitemap es la **fecha del último commit
  del archivo** (`lib/git-dates.ts`). El resto del sitemap usa la fecha del
  build.

## i18n

Instancias de i18next **fijas por idioma**, creadas en `lib/i18n.ts` con
`lng` inmutable. No hay detector de idioma ni singleton mutable: en SSR, mutar
el idioma global haría que peticiones concurrentes se pisaran.

Las traducciones se importan **estáticamente**, un módulo por idioma
(`lib/textos-es.ts`, `lib/textos-en.ts`), así que el texto está en el HTML del
servidor desde el primer render. No se cargan por HTTP en tiempo de ejecución.
Cada layout raíz monta el proveedor de su idioma (`components/providers-es.tsx`,
`providers-en.tsx`) y solo ese importa sus textos: una página no descarga los
del otro idioma. Un namespace nuevo se añade al módulo de cada idioma.

`lib/locales.ts` no importa nada: lo usan el middleware (edge), Server
Components y Client Components, y tiene que funcionar en los tres. Los Server
Components que solo necesiten el tipo o las constantes deben importar de ahí y
no de `lib/i18n.ts`, que arrastra `react-i18next`.

## SEO y datos estructurados

- `lib/seo.ts` (`buildMetadata`) genera title, description, canonical, Open
  Graph, Twitter y hreflang. El canonical apunta **siempre al slug público**,
  nunca a la carpeta interna.
- `lib/structured-data.ts` y `components/shared/json-ld.tsx` para JSON-LD.
- `lib/breadcrumbs.ts` emite `BreadcrumbList` desde el layout raíz para todo el
  sitio; las páginas de `content/` se resuelven solas.

## Cómo se verifica

**Sobre el HTML realmente servido, con peticiones HTTP sin ejecutar
JavaScript.** El análisis estático del código no basta: los desplegables de
Radix, por ejemplo, no viajan en el HTML, así que un enlace que solo vive ahí no
existe para un rastreador.

```
pnpm build && pnpm start          # y curl contra localhost
pnpm check:orphans                # páginas sin enlaces entrantes
pnpm check:orphans https://…      # también contra producción
node scripts/snapshot-en.mjs      # foto de las rutas /en, para refactors
```

`scripts/check-content-links.mjs` va dentro de `pnpm build` y detiene la
compilación si un documento de `content/` enlaza a una ruta que no existe.

Para un refactor que no debe cambiar nada, toma una foto **antes** con
`snapshot-en.mjs` y compárala después. Un PR no se da por verificado hasta
comprobarlo en producción tras el despliegue.

## Detalles que sorprenden

- **Vercel clona con `git clone --depth=10`.** En un clon superficial,
  `git log -- archivo` devuelve la fecha del commit frontera para cualquier
  archivo no tocado en esa ventana: una fecha falsa, igual para todos.
  `scripts/ensure-git-history.mjs` completa la historia antes del build, y
  `lib/git-dates.ts` descarta los commits frontera si no lo consigue. Nunca
  uses `git log` para fechas sin tener esto en cuenta.
- **Las animaciones de `public/animaciones` se cachean un día** (y una semana
  más con `stale-while-revalidate`) con el mismo nombre de archivo. Por eso
  cada vídeo y póster lleva `?v=<huella del contenido>`, sacada de
  `lib/animaciones-version.json`. `pnpm build` regenera ese JSON con
  `scripts/version-animaciones.mjs`. Si regrabas una animación, ejecuta el
  script y versiona el JSON junto a los vídeos, o `next dev` servirá la huella
  antigua.
- **Una animación se cita por su nombre, nunca por su ruta.** Los JSON y los
  MDX dicen `"video": "accionistas"`; `animacion(nombre, en)` de
  `lib/animaciones.ts` devuelve las URLs completas (webm, mp4 y pósteres de
  cada tema) y es lo único que recibe `<VideoTema fuentes>`. Una cadena
  `/animaciones/<nombre>` sin extensión en el HTML o el RSC la rastrea
  Googlebot y da 404; el middleware responde 301 a la página que la contiene
  (`lib/animaciones-paginas.json`, que regenera `pnpm build` con
  `scripts/animaciones-paginas.mjs`).
- **No se usa el optimizador de imágenes de Vercel** (`/_next/image`): con la
  cuota del plan agotada responde 402 y la imagen sale rota. `next/image` va
  con un loader propio (`lib/image-loader.ts`): las imágenes de
  `funcionalidades`, `animaciones`, `fichas` y `clientes` se sirven desde
  variantes WebP de 640–2048 px (`public/img`, sin versionar), que genera
  `scripts/imagenes-web.mjs` en `pnpm build` y `pnpm dev` con caché en
  `.next/cache`. El resto (logos importados, remotas) se sirve tal cual: un
  logo nuevo no debe pasar de 800 px de ancho.
- `htmlLimitedBots: /.*/` (next.config.mjs) desactiva el streaming de
  metadata: sin él, React completa dos Suspense vacíos con un script que
  contiene `"/$"`, que Googlebot también reporta como 404.
- **`/glosario-societario` viene del antiguo blog de WordPress**
  (`blog.sttok.com/recursos`), con el mismo slug, H1 y texto, sin reescribir.
  El texto está entre las marcas `texto-original` del MDX y
  `node scripts/check-glosario.mjs [url]` lo compara con la copia de
  `content-migration/recursos/`. Su portada incluye también las definiciones
  de una frase (`<DefinicionesBreves />`, texto en `resources-glossary.json`),
  que eran la página `/recursos`: hoy `/recursos` redirige a la portada y su
  gemela inglesa es `/en/resources`, como `/funcionalidades` ↔ `/en/features`.
- **`blog.sttok.com` apunta a esta web** y el middleware responde a todas sus
  URLs con un solo 301 a www (`lib/blog-redirecciones.ts` y `.json`). Para que
  no haya cadena, `skipTrailingSlashRedirect` desactiva la barra final de Next
  y el middleware la quita después (308), así que corre en todas las páginas.
  `node scripts/check-blog-redirects.mjs [url]` lo comprueba.
- **Todo el sitio es SSR dinámico**: el layout raíz llama a `headers()`, así que
  no hay prerenderizado ni caché de CDN en ninguna ruta.
- El `marginTop: -56px` que sube el hero bajo la cabecera solo lo lleva la
  portada de cada idioma: `app/(landing)/layout.tsx` en castellano y
  `app/[locale]/layout.tsx` en `/en`, que la detecta por `x-pathname`.
- `app/solutions/` no tiene `page.tsx`: es solo un prefijo de ruta de las cinco
  páginas de soluciones. La sección castellana vive en `app/soluciones/`.
- Los archivos de `config/product`, `config/solutions`, `config/legal`,
  `config/pricing.ts` y `config/testimonials/testimonials.ts` solo exportan
  `metadata`, que es lo que leen los layouts. El contenido de las páginas vive
  en `public/locales/<idioma>/*.json`.
- La lista de funcionalidades de `/funcionalidades`, de las páginas de módulo
  y de las de solución sale de un solo archivo, `lib/funcionalidades-catalogo.ts`.
- **Las páginas de producto y de solución tienen ficha en PDF**
  (`public/fichas/sttok-<slug>.pdf`, botón `hero.download` de su JSON), salvo
  `/mercado-secundario`, pendiente de revisar la página. La genera
  `pnpm fichas [slug]` con las mismas fuentes que la página: su JSON, el
  catálogo (con la selección de cada solución, leída de su `page.tsx`), los
  planes y las cifras. Necesita Chrome en local y **no corre en Vercel**: si
  cambias el texto, las funcionalidades o los planes de una de esas páginas,
  regenera su ficha y versiona el PDF en el mismo commit. El botón «Reservar
  demo» del PDF lleva a `/demo` (Calendly incrustado, `noindex`).
