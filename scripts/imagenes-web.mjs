#!/usr/bin/env node
/**
 * Genera las variantes WebP que sirve el loader de imágenes
 * (lib/image-loader.ts): public/img/<carpeta>/<nombre>-<ancho>.webp.
 *
 * El sitio no usa el optimizador de Vercel (/_next/image): con la cuota del
 * plan agotada responde 402 a toda variante que no tenga en caché y la imagen
 * sale rota. Las variantes se generan aquí, en `pnpm build` y en `pnpm dev`.
 *
 * public/img no se versiona. Para no recodificar en cada despliegue, cada
 * variante se guarda en .next/cache/imagenes-web (Vercel conserva .next/cache
 * entre builds) con la huella del archivo de origen.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";

import { ANCHOS, CARPETAS } from "../lib/image-loader-config.mjs";

const ROOT = process.cwd();
const PUBLIC = path.join(ROOT, "public");
const DESTINO = path.join(PUBLIC, "img");
const CACHE = path.join(ROOT, ".next", "cache", "imagenes-web");
const EXT = /\.(png|jpe?g|webp)$/i;

const recorrer = (dir) =>
  fs.existsSync(dir)
    ? fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
        const p = path.join(dir, e.name);
        return e.isDirectory() ? recorrer(p) : EXT.test(e.name) ? [p] : [];
      })
    : [];

const origenes = CARPETAS.flatMap((c) => recorrer(path.join(PUBLIC, c)));
fs.mkdirSync(CACHE, { recursive: true });

const esperadas = new Set();
const trabajos = [];
for (const origen of origenes) {
  const rel = path.relative(PUBLIC, origen).replace(EXT, "");
  for (const ancho of ANCHOS) {
    const salida = path.join(DESTINO, `${rel}-${ancho}.webp`);
    esperadas.add(salida);
    trabajos.push({ origen, salida, ancho });
  }
}

let nuevas = 0;
let cacheadas = 0;
const huellas = new Map();
const huella = (f) => {
  if (!huellas.has(f)) huellas.set(f, crypto.createHash("sha1").update(fs.readFileSync(f)).digest("hex").slice(0, 16));
  return huellas.get(f);
};

const procesar = async ({ origen, salida, ancho }) => {
  const enCache = path.join(CACHE, `${huella(origen)}-${ancho}.webp`);
  if (!fs.existsSync(enCache)) {
    await sharp(origen)
      .resize({ width: ancho, withoutEnlargement: true })
      .webp({ quality: 80, effort: 4 })
      .toFile(enCache);
    nuevas++;
  } else cacheadas++;
  fs.mkdirSync(path.dirname(salida), { recursive: true });
  fs.copyFileSync(enCache, salida);
};

const cola = [...trabajos];
await Promise.all(
  Array.from({ length: Math.max(2, os.cpus().length) }, async () => {
    while (cola.length) await procesar(cola.shift());
  }),
);

// Variantes de imágenes que ya no existen.
let borradas = 0;
for (const f of recorrer(DESTINO)) if (!esperadas.has(f)) (fs.rmSync(f), borradas++);

console.log(
  `imagenes-web: ${origenes.length} imágenes, ${trabajos.length} variantes (${nuevas} nuevas, ${cacheadas} de caché, ${borradas} borradas)`,
);
