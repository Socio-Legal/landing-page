/**
 * Loader de next/image sin el optimizador de Vercel.
 *
 * Vercel cobra cada transformación de /_next/image y, con la cuota agotada,
 * responde 402 a todo lo que no tiene en caché: imágenes rotas en la web.
 * Aquí cada imagen local apunta a su versión WebP del ancho pedido, que
 * scripts/imagenes-webp.mjs genera en public/_img al compilar. Se sirven como
 * archivos estáticos desde la CDN, sin coste por petición.
 *
 * - /clientes/axa.jpg, ancho 640           → /_img/clientes/axa-640.webp
 * - /animaciones/x-poster.webp?v=abc, 828  → /_img/animaciones/x-poster-828.webp?v=abc
 * - import estático de public/logo-axa.png → /_img/logo-axa-<ancho>.webp
 *
 * Lo demás (SVG, URLs externas) se sirve tal cual.
 *
 * Los anchos posibles son los de `images.deviceSizes` e `images.imageSizes`
 * de next.config.mjs; el script los lee de ahí (lib/imagen-anchos.json).
 */
const RASTER = /\.(png|jpe?g|webp)$/i;
// Next copia los imports estáticos a /_next/static/media/<nombre>.<hash>.<ext>.
const MEDIA = /^\/_next\/static\/media\/(.+?)\.[0-9a-f]{8,}\.(png|jpe?g|webp)$/i;

export default function imagenLoader({ src, width }: { src: string; width: number }) {
  const [ruta, query] = src.split("?");
  let base: string | null = null;
  const media = ruta.match(MEDIA);
  if (media) base = media[1];
  else if (ruta.startsWith("/") && !ruta.startsWith("/_") && RASTER.test(ruta)) {
    base = ruta.slice(1).replace(RASTER, "");
  }
  if (base === null) return src;
  return `/_img/${base}-${width}.webp${query ? `?${query}` : ""}`;
}
