import Link from "next/link";
import { ArrowRightIcon } from "@radix-ui/react-icons";

import JsonLd from "@/components/shared/json-ld";
import glosario from "@/public/locales/es/resources-glossary.json";

type Termino = { term: string; def: string; href?: string };

/**
 * Las definiciones de una frase de la portada de /glosario-societario. Eran la
 * página /recursos, que ahora redirige aquí; el texto sigue en
 * resources-glossary.json, que también sirve /en/resources en inglés.
 * Emite DefinedTermSet en el HTML del servidor.
 */
export default function DefinicionesBreves() {
  const terminos = glosario.terms as Termino[];
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "DefinedTermSet",
          name: "Glosario societario",
          url: "https://www.sttok.com/glosario-societario",
          inLanguage: "es",
          hasDefinedTerm: terminos.map((t) => ({
            "@type": "DefinedTerm",
            name: t.term,
            description: t.def,
          })),
        }}
      />
      <dl className="not-prose my-8 grid grid-cols-1 gap-x-12 md:grid-cols-2">
        {terminos.map((t) => (
          <div key={t.term} className="border-t border-border py-5">
            <dt className="mb-1.5 text-base font-semibold text-foreground">
              {t.href ? (
                <Link
                  href={t.href}
                  className="group inline-flex items-center gap-1.5 underline-offset-4 hover:underline"
                >
                  {t.term}
                  <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                </Link>
              ) : (
                t.term
              )}
            </dt>
            <dd className="text-sm leading-relaxed text-muted-foreground">
              {t.def}
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}
