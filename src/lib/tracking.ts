import type { BrokerConfig } from '../types';

export interface AttributionSnapshot {
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmTerm: string;
  gclid: string;
  referrer: string;
  landingPage: string;
}

let cachedAttribution: AttributionSnapshot | null = null;

export function captureAttribution(): AttributionSnapshot {
  if (cachedAttribution) return cachedAttribution;
  if (typeof window === 'undefined') {
    return {
      utmSource: '',
      utmMedium: '',
      utmCampaign: '',
      utmTerm: '',
      gclid: '',
      referrer: '',
      landingPage: '',
    };
  }

  const params = new URLSearchParams(window.location.search);
  cachedAttribution = {
    utmSource: params.get('utm_source') || '',
    utmMedium: params.get('utm_medium') || '',
    utmCampaign: params.get('utm_campaign') || '',
    utmTerm: params.get('utm_term') || '',
    gclid: params.get('gclid') || '',
    referrer: document.referrer || '',
    landingPage: window.location.href,
  };
  return cachedAttribution;
}

export function resolveTrafficLabel(attr: AttributionSnapshot): string {
  const src = attr.utmSource.toLowerCase();
  const med = attr.utmMedium.toLowerCase();
  const ref = attr.referrer.toLowerCase();

  if (attr.gclid || (src.includes('google') && med.includes('cpc'))) return 'Google Ads';
  if (src.includes('google') || ref.includes('google.')) return 'Google Orgânico';
  if (src.includes('instagram') || ref.includes('instagram.')) return 'Instagram';
  if (!src && !ref) return 'Site Direto';
  return 'Outro';
}

export function trackAnalyticsEvent(
  kind: 'pageview' | 'imovel' | 'empreendimento',
  targetId?: string
): void {
  if (typeof window === 'undefined') return;
  const attr = captureAttribution();
  const source = resolveTrafficLabel(attr);

  fetch('/api/analytics', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kind, targetId, source }),
    keepalive: true,
  }).catch(() => {});
}

export function injectGoogleTags(config: BrokerConfig): void {
  if (typeof document === 'undefined') return;

  const gaId = config.googleAnalyticsId?.trim();
  const adsId = config.googleAdsId?.trim();
  const gtmId = config.googleTagManagerId?.trim();

  const primaryGtagId = gaId || adsId;
  if (primaryGtagId && !document.getElementById('rk-gtag-script')) {
    const script = document.createElement('script');
    script.id = 'rk-gtag-script';
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(primaryGtagId)}`;
    document.head.appendChild(script);

    const inline = document.createElement('script');
    inline.id = 'rk-gtag-inline';
    inline.textContent = [
      'window.dataLayer = window.dataLayer || [];',
      'function gtag(){dataLayer.push(arguments);}',
      'gtag("js", new Date());',
      gaId ? `gtag("config", ${JSON.stringify(gaId)});` : '',
      adsId ? `gtag("config", ${JSON.stringify(adsId)});` : '',
    ]
      .filter(Boolean)
      .join('\n');
    document.head.appendChild(inline);
  }

  if (gtmId && !document.getElementById('rk-gtm-script')) {
    const script = document.createElement('script');
    script.id = 'rk-gtm-script';
    script.textContent = `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+encodeURIComponent(i)+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer',${JSON.stringify(gtmId)});`;
    document.head.appendChild(script);
  }
}

export function fireGoogleLeadConversion(config: BrokerConfig, labelText: string): void {
  if (typeof window === 'undefined') return;
  const w = window as unknown as { gtag?: (...args: unknown[]) => void; dataLayer?: unknown[] };

  if (typeof w.gtag === 'function') {
    w.gtag('event', 'generate_lead', {
      event_category: 'lead',
      event_label: labelText,
    });

    if (config.googleAdsId && config.googleAdsConversionLabel) {
      w.gtag('event', 'conversion', {
        send_to: `${config.googleAdsId.trim()}/${config.googleAdsConversionLabel.trim()}`,
      });
    }
  }

  if (Array.isArray(w.dataLayer)) {
    w.dataLayer.push({
      event: 'generate_lead',
      lead_label: labelText,
    });
  }
}
