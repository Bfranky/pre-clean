export type AnalyticsEventName =
  | "page_view"
  | "form_start"
  | "form_submit"
  | "whatsapp_click";

export function trackEvent(
  event: AnalyticsEventName,
  metadata?: Record<string, string | number | boolean>
): void {
  if (typeof window === "undefined") return;

  // Hook for GA4 / Plausible / custom endpoint when connected
  const w = window as unknown as {
    gtag?: (...args: unknown[]) => void;
    plausible?: (name: string, opts?: { props?: Record<string, unknown> }) => void;
  };

  if (typeof w.gtag === "function") {
    w.gtag("event", event, metadata ?? {});
  }
  if (typeof w.plausible === "function") {
    w.plausible(event, metadata ? { props: metadata } : undefined);
  }
}
