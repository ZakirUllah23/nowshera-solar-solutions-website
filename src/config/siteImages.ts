/**
 * Centralized Static Images Configuration
 * 
 * All non-database static assets (heroes, banners, branding, and fixed showcases)
 * are mapped here to standard local paths inside /public/images/...
 * 
 * To replace any visual across the site, swap the file in the designated
 * /public/images/ folder or update the path reference below.
 */

export const SITE_IMAGES = {
  logo: "/images/logo/logo.webp",
  heroes: {
    home: [
      "/images/home/Home-page-hero.webp",
      "/images/home/showcase-2.webp",
      "/images/home/showcase-3.webp",
      "/images/home/showcase-4.jpg",
    ],
    products: "/images/heroes/Products-page-hero.webp",
    packages: "/images/heroes/Packages-page-hero.webp",
    offers: "/images/heroes/Offers-page-hero.webp",
    about: "/images/heroes/About-page-hero.webp",
    contact: "/images/heroes/Contact-page-hero.webp",
  },
  divisions: {
    panels: "/images/divisions/panels.webp",
    inverters: "/images/divisions/inverters.webp",
    batteries: "/images/divisions/batteries.webp",
  },
  installations: [
    "/images/installations/install-1.webp",
    "/images/installations/install-2.webp",
    "/images/installations/install-3.webp",
    "/images/installations/install-4.webp",
    "/images/installations/install-5.webp",
    "/images/installations/install-6.webp",
    "/images/installations/install-7.webp",
  ],
  about: {
    managerHeadshot: "/images/about/owner.jpeg",
    repairShop: "/images/about/Repair_section.webp",
  },
} as const;

export type SiteImages = typeof SITE_IMAGES;
