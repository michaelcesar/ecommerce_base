import Script from 'next/script';

interface GoogleAnalyticsProps {
  measurementId?: string;
}

/**
 * Injeta o Google Analytics 4 quando há `NEXT_PUBLIC_GA_ID`.
 *
 * Carrega com `strategy="afterInteractive"` para não bloquear LCP. Sem
 * `measurementId`, retorna `null` (zero impacto em dev). O Next ainda
 * cuida do `gtag('config')` aqui — eventos custom devem usar
 * `window.gtag('event', …)` nos componentes que precisarem.
 */
export function GoogleAnalytics({ measurementId }: GoogleAnalyticsProps) {
  if (!measurementId) return null;
  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){window.dataLayer.push(arguments);}
          window.gtag = gtag;
          gtag('js', new Date());
          gtag('config', '${measurementId}', { anonymize_ip: true });
        `}
      </Script>
    </>
  );
}
