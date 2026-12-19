"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { GA_ID, logMockPageView, trackEvent } from "@/lib/analytics";

/**
 * Loads GA4 when NEXT_PUBLIC_GA_ID is set, and wires up click tracking.
 *
 * Click tracking: any element with a `data-track="event_name"` attribute sends
 * that event when clicked. Optional `data-track-label="…"` sets the label
 * (defaults to the element's text). GA4's Enhanced Measurement additionally
 * records outbound links, file downloads and scroll depth automatically.
 */
export default function GoogleAnalytics() {
  const pathname = usePathname();

  useEffect(() => {
    logMockPageView(pathname);
  }, [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      const el = target?.closest<HTMLElement>("[data-track]");
      if (!el?.dataset.track) return;

      trackEvent(el.dataset.track, {
        label: el.dataset.trackLabel ?? el.textContent?.trim().slice(0, 100) ?? "",
        link_url: el.getAttribute("href") ?? undefined,
        page_path: window.location.pathname,
      });
    };

    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  if (!GA_ID) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_ID}', {
  allow_google_signals: false,
  allow_ad_personalization_signals: false
});`}
      </Script>
    </>
  );
}
