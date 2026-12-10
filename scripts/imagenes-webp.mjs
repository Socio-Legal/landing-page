// Genera public/_img/<ruta>-<ancho>.webp para cada PNG, JPG o WebP de
// public/, en cada ancho de lib/imagen-anchos.json. Es lo que sirve
// lib/imagen-loader.ts en lugar del optimizador de Vercel (/_next/image),
// que cobra por transformación y con la cuota agotada respondía 402.
//
// Nunca amplía: si la imagen es más estrecha que el ancho pedido, ese archivo
// lleva la imagen a su tamaño original.
//
// Caché en .next/cache/imagenes-webp (Vercel conserva .next/cache entre
// despliegues), por huella del contenido: solo se recodifica lo que cambia.
//
// Uso: node scripts/imagenes-webp.mjs   (va dentro de `pnpm build`)
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import sharp from "sharp";

const RAIZ = process.cwd();
const PUBLIC = join(RAIZ, "public");
const SALIDA = join(PUBLIC, "_img");
const CACHE = join(RAIZ, ".next", "cache", "imagenes-webp");
const { deviceSizes, imageSizes } = JSON.parse(readFileSync(join(RAIZ, "lib", "imagen-anchos.json"), "utf8"));
const ANCHOS = [...new Set([...imageSizes, ...deviceSizes])].sort((a, b) => a - b);
const RASTER = /\.(png|jpe?g|webp)$/i;
// Carpetas sin imágenes de página: no se procesan.
const FUERA = new Set(["_img", "locales"]);

function* imagenes(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) {
      if (dir === PUBLIC && FUERA.has(e.name)) continue;
      yield* imagenes(p);
    } else if (RASTER.test(e.name)) yield p;
  }
}

rmSync(SALIDA, { recursive: true, force: true });
mkdirSync(CACHE, { recursive: true });
const inicio = Date.now();
let archivos = 0;
let codificadas = 0;

const lista = [...imagenes(PUBLIC)];
const LOTE = 8;
for (let i = 0; i < lista.length; i += LOTE) {
  await Promise.all(lista.slice(i, i + LOTE).map(async (origen) => {
    const rel = relative(PUBLIC, origen).replace(/\\/g, "/").replace(RASTER, "");
    const datos = readFileSync(origen);
    const huella = createHash("sha1").update(datos).digest("hex");
    let ancho;
    try {
      ancho = (await sharp(datos).metadata()).width;
    } catch (e) {
      console.warn(`imagenes-webp: no se puede leer ${rel}: ${e.message}`);
      return;
    }
    let previo = null; // archivo del ancho anterior si ya estaba a tamaño original
    for (const w of ANCHOS) {
      const destino = join(SALIDA, `${rel}-${w}.webp`);
      mkdirSync(dirname(destino), { recursive: true });
      const efectivo = Math.min(w, ancho);
      const enCache = join(CACHE, `${huella}-${efectivo}.webp`);
      if (!existsSync(enCache)) {
        if (previo && efectivo === ancho) {
          copyFileSync(previo, enCache);
        } else {
          const buf = await sharp(datos).resize({ width: efectivo, withoutEnlargement: true }).webp({ quality: 78 }).toBuffer();
          writeFileSync(enCache, buf);
          codificadas++;
        }
      }
      copyFileSync(enCache, destino);
      if (efectivo === ancho) previo = enCache;
      archivos++;
    }
  }));
}

const mb = (n) => (n / 1024 / 1024).toFixed(1);
let bytes = 0;
const sumar = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) sumar(p); else bytes += statSync(p).size; } };
sumar(SALIDA);
console.log(`imagenes-webp: ${lista.length} imágenes, ${archivos} archivos (${mb(bytes)} MB), ${codificadas} codificadas, ${((Date.now() - inicio) / 1000).toFixed(1)} s`);
