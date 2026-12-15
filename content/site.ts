// canonical, sitemap and OG links; set at build time (Docker build arg), the default is the future domain
export const SITE_URL = process.env.SITE_URL || "https://guldala.kz";
// Botanica is a separate landing on its own subdomain of the same site
export const BOTANICA_URL = SITE_URL.replace("://", "://botanica.");

export const CONTACTS = {
  // Tatiana's WhatsApp (Nikita, 13.11.2026); Nikita's +7 775 111 44 47 was here for the presentation
  phone: "+7 777 100 66 67",
  waPhone: "77771006667",
  instagramTulpan: "guldala.tulpan.kz",
  instagramBotanica: "guldala.botanica",
};

// The greenhouse, ул. Мамыр, 1, с. Бесагаш: its point from 2GIS (Nikita, 25.10.2026)
export const GEO = { latitude: 43.353729, longitude: 77.078248 };
const ll = `${GEO.longitude},${GEO.latitude}`; // longitude first, as Yandex wants

// Yandex Metrica counter number (metrika.yandex.ru, the client's account); 0 = no counter on the site
export const YM_ID = 115062964;

export const MAP = {
  gis: "https://go.2gis.com/OhBXy",
  yandex: `https://yandex.kz/maps/?ll=${ll}&z=16&pt=${ll}`,
  embed: `https://yandex.kz/map-widget/v1/?ll=${ll}&z=15&pt=${ll},pm2rdm`,
};

// the PDF catalog: built from the CRM's numbered varieties around the client's own pages (app/guldala-catalog-2027.pdf,
// Nikita 15.12.2026); a new season = a new template in assets/catalog, a new address here and in that folder's name
export const CATALOG_PDF = "/guldala-catalog-2027.pdf";

export const waLink = (text: string) =>
  `https://wa.me/${CONTACTS.waPhone}?text=${encodeURIComponent(text)}`;

export const instagramUrl = (handle: string) => `https://instagram.com/${handle}`;
