/**
 * Feature switches (read at build time).
 *
 * Incident reporting stays hidden until NEXT_PUBLIC_ENABLE_INCIDENTS=1:
 * its pages and API return 404 and the menu/footer/sitemap links are removed.
 */
export const INCIDENTS_ENABLED = process.env.NEXT_PUBLIC_ENABLE_INCIDENTS === "1";
