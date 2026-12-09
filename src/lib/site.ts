/** Canonical origin. Used for metadataBase, the sitemap, and robots.txt. */
export const SITE_URL = "https://www.zachsallen.com";

export const SITE_NAME = "Zach Allen";
export const SITE_TITLE = "Zach Allen - Frontend Dev";
/*
 * Next replaces a parent's `openGraph` wholesale when a route sets its own,
 * so every route spreads these in rather than restating them.
 */
export const BASE_OPEN_GRAPH = {
  type: "website",
  siteName: SITE_NAME,
  locale: "en_US",
} as const;

export const SITE_DESCRIPTION =
  "Portfolio of Zach Allen, an Atlanta-based front-end developer building smart, performant, and accessible sites.";
