/**
 * Lo comparten el loader de imágenes (lib/image-loader.ts) y el script que
 * genera sus variantes (scripts/imagenes-web.mjs): si no coinciden, el loader
 * pediría archivos que no existen.
 */

/** Anchos generados de cada imagen (px). */
export const ANCHOS = [640, 1080, 1600, 2048];

/** Carpetas de public/ cuyas imágenes tienen variantes en public/img. */
export const CARPETAS = ["funcionalidades", "animaciones", "fichas", "clientes"];
