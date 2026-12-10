/**
 * Loader de next/image (next.config.mjs, images.loaderFile).
 *
 * El sitio no usa el optimizador de Vercel: con la cuota agotada, /_next/image
 * responde 402 y la imagen sale rota. Las imágenes de las carpetas de
 * CARPETAS se sirven desde variantes WebP ya generadas
 * (public/img/<ruta>-<ancho>.webp, scripts/imagenes-web.mjs); el resto
 * (logos importados, imágenes remotas, archivos sueltos de public/) se sirve
 * tal cual.
 */
import { ANCHOS, CARPETAS } from "./image-loader-config.mjs";

const RUTA = new RegExp(`^/((?:${CARPETAS.join("|")})/.+)\\.(?:png|jpe?g|webp)(\\?.*)?$`, "i");

export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }) {
  const m = RUTA.exec(src);
  if (!m) return src;
  const ancho = ANCHOS.find((a) => a >= width) ?? ANCHOS[ANCHOS.length - 1];
  return `/img/${m[1]}-${ancho}.webp${m[2] ?? ""}`;
}
