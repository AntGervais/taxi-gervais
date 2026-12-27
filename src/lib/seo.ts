import { taxiPhoto } from "../assets/taxi-photo";
import { filAriane, infoPage } from "../data/pages";
import { listeTrajets } from "../data/trajets";
import { taxiTariffs } from "../data/taxi-tariffs";

const SITE = "https://taxi-gervais-85.fr";
const ENTREPRISE = { "@id": `${SITE}/#entreprise` };
const SITE_WEB = { "@id": `${SITE}/#site` };
const FICHE_GOOGLE = "https://www.google.com/maps?cid=9109825493011978074";
const absolue = (chemin: string) => new URL(chemin, SITE).href;

const typesZone: Record<string, string> = {
  Vendée: "AdministrativeArea",
  France: "Country",
  "Puy du Fou": "Place",
  Noirmoutier: "Place",
};
const zone = (name: string) => ({ "@type": typesZone[name] ?? "City", name });

const entreprise = {
  "@type": "LocalBusiness",
  ...ENTREPRISE,
  name: "Taxi Anthony Gervais",
  alternateName: "Taxi Gervais",
  description:
    "Taxi conventionné CPAM basé à La Roche-sur-Yon. Véhicule 8 places, trajets en Vendée, gares et aéroport Nantes Atlantique, sur réservation.",
  image: absolue(taxiPhoto.src),
  logo: absolue("/web-app-manifest-512x512.png"),
  telephone: "+33633968023",
  email: "tag85@gmx.fr",
  url: `${SITE}/`,
  hasMap: FICHE_GOOGLE,
  sameAs: [FICHE_GOOGLE],
  address: {
    "@type": "PostalAddress",
    streetAddress: "Stationnement Place Napoléon",
    addressLocality: "La Roche-sur-Yon",
    postalCode: "85000",
    addressRegion: "Pays de la Loire",
    addressCountry: "FR",
  },
  geo: { "@type": "GeoCoordinates", latitude: 46.6705, longitude: -1.426 },
  areaServed: [
    "Vendée",
    "La Roche-sur-Yon",
    "Nantes",
    ...listeTrajets.map(({ nom }) => nom),
  ].map(zone),
  priceRange: `À partir de ${taxiTariffs.minimum} € la course`,
  currenciesAccepted: "EUR",
  openingHoursSpecification: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    opens: "00:00",
    closes: "23:59",
  },
};

/** Données structurées communes à toutes les pages indexables. */
export function donneesStructurees(chemin: string, title: string, description: string) {
  const url = absolue(chemin);
  const etapes = filAriane(chemin);
  const service = infoPage(chemin)?.service;

  return {
    "@context": "https://schema.org",
    "@graph": [
      entreprise,
      {
        "@type": "WebSite",
        ...SITE_WEB,
        url: `${SITE}/`,
        name: "Taxi Anthony Gervais",
        inLanguage: "fr-FR",
        publisher: ENTREPRISE,
      },
      {
        "@type": "WebPage",
        "@id": `${url}#page`,
        url,
        name: title,
        description,
        inLanguage: "fr-FR",
        isPartOf: SITE_WEB,
        about: service ? { "@id": `${url}#service` } : ENTREPRISE,
        ...(chemin === "/" && { primaryImageOfPage: absolue(taxiPhoto.src) }),
        ...(etapes.length && { breadcrumb: { "@id": `${url}#fil-ariane` } }),
      },
      ...(etapes.length
        ? [
            {
              "@type": "BreadcrumbList",
              "@id": `${url}#fil-ariane`,
              itemListElement: etapes.map(({ nom, href }, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: nom,
                item: absolue(href),
              })),
            },
          ]
        : []),
      ...(service
        ? [
            {
              "@type": "Service",
              "@id": `${url}#service`,
              name: service.type,
              serviceType: service.type,
              description,
              url,
              provider: ENTREPRISE,
              areaServed: service.zones.map(zone),
            },
          ]
        : []),
    ],
  };
}

/** JSON sûr à insérer dans une balise <script>. */
export const jsonLd = (donnees: unknown) => JSON.stringify(donnees).replace(/</g, "\\u003c");
