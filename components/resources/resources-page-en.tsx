import CallToActionSection from "@/components/landing/cta-section";
import Glossary from "@/components/resources/glossary";

/**
 * /en/resources: las definiciones de una frase en inglés. Su gemela castellana
 * es la portada de /glosario-societario (content/), que las incluye; /recursos
 * redirige allí.
 */
export default function ResourcesPageEn() {
  return (
    <>
      <Glossary />
      <CallToActionSection />
    </>
  );
}
