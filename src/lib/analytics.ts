/**
 * Google Analytics 4 helpers.
 *
 * Set NEXT_PUBLIC_GA_ID (e.g. "G-ABC123XYZ") to send real data to GA4.
 * Without it the site runs in MOCK mode: nothing is sent to Google, and in
 * development (or with NEXT_PUBLIC_ANALYTICS_DEBUG=1) every page view and
 * tracked click is printed to the browser console as "[analytics:mock] …".
 */

const rawId = (process.env.NEXT_PUBLIC_GA_ID ?? "").trim();

/** Only accept a well-formed GA4 measurement ID, so nothing odd is injected into the script tag. */
export const GA_ID = /^G-[A-Z0-9]{4,20}$/.test(rawId) ? rawId : "";

export const ANALYTICS_MOCK = GA_ID === "";

const DEBUG_LOGGING =
  process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_ANALYTICS_DEBUG === "1";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export type EventParams = Record<string, string | number | boolean | undefined>;

/** Send a custom GA4 event (or log it in mock mode). Safe to call anywhere on the client. */
export function trackEvent(name: string, params: EventParams = {}) {
  if (typeof window === "undefined") return;

  if (!ANALYTICS_MOCK && typeof window.gtag === "function") {
    window.gtag("event", name, params);
    return;
  }

  if (DEBUG_LOGGING) {
    console.info(`[analytics:mock] ${name}`, params);
  }
}

/** Only used in mock mode — GA4 tracks real page views itself (including client-side navigation). */
export function logMockPageView(path: string) {
  if (ANALYTICS_MOCK && DEBUG_LOGGING && typeof window !== "undefined") {
    console.info("[analytics:mock] page_view", { page_path: path });
  }
}
