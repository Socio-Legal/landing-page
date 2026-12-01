import { createElement, type ComponentType } from "react";

import { TestimonialCase } from "@/components/testimonials/testimonial-case";
import casoCaballeroEn from "@/public/locales/en/testimonials-caballero-page.json";
import casoFactorialEn from "@/public/locales/en/testimonials-factorial-page.json";
import casoMyInvestorEn from "@/public/locales/en/testimonials-myinvestor-page.json";
import casoPldSpaceEn from "@/public/locales/en/testimonials-pldspace-page.json";
import casoTaxdownEn from "@/public/locales/en/testimonials-taxdown-page.json";
import casoAxaEn from "@/public/locales/en/testimonials-axa-page.json";
import casoOsborneEn from "@/public/locales/en/testimonials-osborne-page.json";
import casoFanalcaEn from "@/public/locales/en/testimonials-fanalca-page.json";
import casoMultiverseEn from "@/public/locales/en/testimonials-multiverse-page.json";
import casoSadeEn from "@/public/locales/en/testimonials-sade-page.json";

import PageHome from "@/app/(es)/(landing)/page";
import PageAbogados from "@/app/(es)/solutions/lawyers/page";
import PageAvisoLegal from "@/app/(es)/(legal)/disclaimer/page";
import PageEmpresas from "@/app/(es)/solutions/companies/page";
import PageInversores from "@/app/(es)/solutions/investors/page";
import PageJuntasConsejos from "@/app/(es)/(product)/shareholder-meetings/page";
import PageComunicacionesYFirma from "@/app/(es)/(product)/communications-signatures/page";
import PageLibroDeSocios from "@/app/(es)/(product)/partners-book/page";
import PageMercadoSecundario from "@/app/(es)/(product)/secondary-market/page";
import PagePlanesDeIncentivos from "@/app/(es)/(product)/incentive-plans/page";
import PagePoliticaSeguridad from "@/app/(es)/(legal)/security/page";
import PagePortalDelInversor from "@/app/(es)/solutions/investors-dashboard/page";
import PagePrecios from "@/app/(es)/pricing/page";
import PagePrivacidad from "@/app/(es)/(legal)/privacy/page";
import PageProducto from "@/app/(es)/(product)/product/page";
import PageSimulador from "@/app/(es)/(product)/operation-drafts/page";
import PageSobreNosotros from "@/app/(es)/sobre-nosotros/page";
import PageStartups from "@/app/(es)/solutions/startups/page";
import PageSttokVsExcel from "@/app/(es)/sttok-vs-excel/page";
import PageTestimonios from "@/app/(es)/testimonials/page";
import FeaturesPageEn from "@/components/product/features-page-en";
import ResourcesPageEn from "@/components/resources/resources-page-en";
import type { Locale } from "@/lib/locales";

/**
 * Registro de paginas con version en varios idiomas.
 *
 * La clave es SIEMPRE la ruta publica castellana, la misma que usa ROUTE_MAP.
 * Cada entrada declara el componente —compartido entre idiomas, el contenido
 * lo resuelve la instancia i18n del layout raiz— y la metadata propia de cada
 * idioma no castellano.
 *
 * Generado la primera vez desde los layouts de app/en/**, que es donde vivia
 * esta metadata repetida en 20 archivos. A partir de aqui se edita a mano:
 * añadir un idioma a una pagina es añadir una clave en "meta".
 */
export type PageMeta = {
  title: string;
  description: string;
  keywords?: string;
};

export type PageEntry = {
  Component: ComponentType;
  meta: Partial<Record<Locale, PageMeta>>;
  /** Emite la ficha SoftwareApplication del producto Sttok, con sus planes. */
  softwareApplication?: boolean;
  /**
   * Pagina de un modulo de producto: emite ademas su propia ficha
   * SoftwareApplication, atada a la del producto con isPartOf.
   */
  productModule?: boolean;
};

export const PAGE_REGISTRY: Record<string, PageEntry> = {
  "/": {
    Component: PageHome,
    meta: {
      en: {
        title: "Sttok: shareholder register, meetings and boards for companies and groups",
        description: "Corporate governance software for companies and groups: shareholder register, meetings and boards with built-in communications and e-signature, and incentive plans. ISO 27001 and GDPR.",
        keywords:
          "corporate management software, corporate groups, shareholder registry, cap table, shareholder meetings, board of directors, incentive plans, corporate governance",
      },
    },
    // La portada emitia la ficha de producto desde app/en/page.tsx, no desde
    // su layout, asi que no la recogio la extraccion inicial.
    softwareApplication: true,
  },
  "/abogados": {
    Component: PageAbogados,
    meta: {
      en: {
        title: "Shareholder registers and minutes for law firms and advisers",
        description: "Every company the firm manages on one screen: shareholder registers, minute books, meetings, certificates and legalisation, with permissions per company.",
      keywords: "corporate management, lawyers, captable, shareholder register, incentive plans, shareholder meetings, boards, testimonials",
      },
    },
  },
  "/aviso-legal": {
    Component: PageAvisoLegal,
    meta: {
      en: {
        title: "Legal Notice and General Terms and Conditions",
        description: "Legal notice for Sttok Barcelona, S.L.: site ownership, terms of use and intellectual property.",
      },
    },
  },
  "/empresas": {
    Component: PageEmpresas,
    meta: {
      en: {
        title: "Corporate records for groups and companies with many shareholders",
        description: "Register with encumbrances and co-owners, general meeting, board, officers and beneficial owner for every group company, with permissions per company.",
      keywords: "Shareholder Register, Company, corporate group, shareholder meeting, incentive plans, board of directors",
      },
    },
  },
  "/inversores": {
    Component: PageInversores,
    meta: {
      en: {
        title: "Investee tracking for funds, family offices and holding companies",
        description: "Investees with their percentage and value, chain of control on any date, and simulation of capital increases, convertible notes and sales.",
      keywords: "investors, investees, portfolio, captable, shareholder register, investor",
      },
    },
  },
  "/comunicaciones-y-firma": {
    Component: PageComunicacionesYFirma,
    meta: {
      en: {
        title: "Built-in communications and e-signature",
        description: "Notices and notifications emailed to shareholders and directors with proof of delivery, built-in DocuSign e-signature, automatic signature placement and automatic filing in the company records.",
        keywords: "shareholder communications, meeting notice by email, proof of delivery, e-signature, DocuSign, signing minutes, minute book",
      },
    },
    softwareApplication: true,
    productModule: true,
  },
  "/juntas-consejos": {
    Component: PageJuntasConsejos,
    meta: {
      en: {
        title: "Shareholder meetings and board meetings, run digitally",
        description: "Notice with certified delivery, proxies signed from the shareholder portal, voting, quorum, minutes and certification with signature, for the general meeting and the board of directors.",
        keywords: "shareholder meetings, board meetings, digital meeting management, meeting notices, proxy voting, digital minutes",
      },
    },
    softwareApplication: true,
    productModule: true,
  },
  "/libro-de-socios": {
    Component: PageLibroDeSocios,
    meta: {
      en: {
        title: "Digital shareholder register with numbered share ranges",
        description: "The official shareholder register, kept by recording every transaction: transfers by share range, encumbrances, co-owners and certificates, exportable for legalisation.",
      keywords: "Shareholder Register, Shareholders, Registry, Operations, Excel",
      },
    },
    softwareApplication: true,
    productModule: true,
  },
  "/mercado-secundario": {
    Component: PageMercadoSecundario,
    meta: {
      en: {
        title: "Secondary market for shares and incentive units",
        description: "A platform for buy and sell offers on shares or incentive plan units, switched on by the company. KYC and contracts signed on the platform. Add-on module.",
      keywords: "secondary market, share transfers, tender offer, liquidity",
      },
    },
    softwareApplication: true,
    productModule: true,
  },
  "/planes-de-incentivos": {
    Component: PagePlanesDeIncentivos,
    meta: {
      en: {
        title: "Incentive plans: phantom shares and stock options",
        description: "Pool approved by the general meeting, grants, vesting, invitation letters, beneficiary portal and tender offers, calculated on the actual shareholder register.",
      keywords: "incentive plans, phantoms, stock options, flexible compensation, incentive management, vesting",
      },
    },
    softwareApplication: true,
    productModule: true,
  },
  // El castellano lo sirve app/funcionalidades (MDX); esta entrada solo da
  // la versión inglesa del catálogo.
  "/funcionalidades": {
    Component: FeaturesPageEn,
    meta: {
      en: {
        title: "Sttok features: register, meetings, board, groups and incentives",
        description: "Every Sttok feature by module: shareholder register, general meeting and e-voting, board, groups of companies, documents, incentive plans and simulator.",
      },
    },
  },
  "/politica-seguridad": {
    Component: PagePoliticaSeguridad,
    meta: {
      en: {
        title: "Sttok security: ISO 27001, GDPR and security policy",
        description: "ISO 27001 certified and GDPR compliant. Data in AWS Europe encrypted with TLS 1.3 and AES-256, Google or Microsoft SSO, and permissions per company.",
      },
    },
  },
  "/portal-del-inversor": {
    Component: PagePortalDelInversor,
    meta: {
      en: {
        title: "Investor portal: shareholder positions, certificates and meetings",
        description: "Each shareholder and investor with their own access: position, certificates, meetings and communications with proof of delivery, with your branding.",
      keywords: "investors, investees, portfolio, captable, document management, operations simulator, investor portal",
      },
    },
  },
  "/precios": {
    Component: PagePrecios,
    meta: {
      en: {
        title: "Pricing — Sttok corporate management software",
        description: "Sttok is billed per company per year, from €450 excluding taxes. A standard price for groups of more than 5 companies and special rates for companies with more than 50 shareholders.",
      keywords: "corporate management pricing, cap table software pricing, shareholder registry software",
      },
    },
    softwareApplication: true,
  },
  "/privacidad": {
    Component: PagePrivacidad,
    meta: {
      en: {
        title: "Privacy and Cookies",
        description: "Sttok’s privacy policy: what data is processed, on what legal basis and how to exercise your rights.",
      },
    },
  },
  "/producto": {
    Component: PageProducto,
    meta: {
      en: {
        title: "How Sttok works: shareholder register, meetings and board",
        description: "Shareholder register with numbered share ranges, general meetings and board through to certified minutes, incentive plans and company groups.",
      keywords: "shareholder register, share ledger, general meeting, board of directors, company groups, beneficial owner, incentive plans",
      },
    },
    softwareApplication: true,
  },
  // El castellano lo sirve app/glosario-societario (MDX), con las mismas
  // definiciones breves; esta entrada solo da /en/resources.
  "/glosario-societario": {
    Component: ResourcesPageEn,
    meta: {
      en: {
        title: "Corporate glossary — cap table, phantom shares, vesting and more",
        description: "Corporate terms explained in one sentence: cap table, shareholder register, phantom shares, stock options, vesting, quorum, dilution and more.",
      keywords: "corporate glossary, what is a cap table, phantom shares, vesting, dilution",
      },
    },
  },
  "/simulador": {
    Component: PageSimulador,
    meta: {
      en: {
        title: "Transaction simulator: capital increases, reductions and share sales",
        description: "Simulate capital increases and reductions, share sales, accordion transactions and convertible notes on the actual shareholder register, in minutes and without errors, with Word drafts.",
      keywords: "operations simulator, investment rounds, capital increases, convertible notes, corporate simulations",
      },
    },
    softwareApplication: true,
    productModule: true,
  },
  "/sobre-nosotros": {
    Component: PageSobreNosotros,
    meta: {
      en: {
        title: "About us — the team behind Sttok",
        description: "Sttok is built by a team with technical and legal backgrounds. Over 250 customers and more than €20bn in equity under management.",
      keywords: "about Sttok, Sttok team, corporate management company",
      },
    },
  },
  "/startups": {
    Component: PageStartups,
    meta: {
      en: {
        title: "Sttok for scale-ups: cap table, incentive plans and simulator",
        description: "For companies with several rounds and many investors: share classes, simulation of capital increases and notes, phantom shares, stock options and tender offers.",
      keywords: "scale-up, shareholder register, incentive plans, phantom shares, stock options, tender offer, convertible note, capital increase",
      },
    },
  },
  "/sttok-vs-excel": {
    Component: PageSttokVsExcel,
    meta: {
      en: {
        title: "Sttok versus Excel — comparison for managing your cap table",
        description: "Shareholder register in Excel or in dedicated software? An honest comparison: errors, versions, certificates, meetings, security, due diligence and cost.",
      keywords: "cap table excel, shareholder registry excel, excel alternative cap table",
      },
    },
  },
  "/testimonios": {
    Component: PageTestimonios,
    meta: {
      en: {
        title: "Sttok customers: case studies and testimonials",
        description: "How Factorial, PLD Space, Grupo Caballero, TaxDown and MyInvestor run their shareholder register, meetings and incentive plans, and what Sttok customers say.",
      keywords: "Sttok customers, case studies, testimonials, shareholder register, incentive plans, meetings",
      },
    },
  },
  ...casos(),
};

/**
 * Casos de cliente con version inglesa: la plantilla de /testimonios/<cliente>
 * con el cliente fijado, y la metadata inglesa del propio JSON del caso.
 */
function casos(): Record<string, PageEntry> {
  const meta = {
    Factorial: casoFactorialEn.metadata,
    PldSpace: casoPldSpaceEn.metadata,
    Caballero: casoCaballeroEn.metadata,
    Taxdown: casoTaxdownEn.metadata,
    MyInvestor: casoMyInvestorEn.metadata,
    Axa: casoAxaEn.metadata,
    Osborne: casoOsborneEn.metadata,
    Fanalca: casoFanalcaEn.metadata,
    Multiverse: casoMultiverseEn.metadata,
    Sade: casoSadeEn.metadata,
  };
  return Object.fromEntries(
    Object.entries(meta).map(([client, en]) => {
      const Component = () => createElement(TestimonialCase, { client });
      Component.displayName = `Caso${client}`;
      return [`/testimonios/${client}`, { Component, meta: { en } }];
    }),
  );
}
