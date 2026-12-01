'use client'

import Script from 'next/script'
import {useEffect, useState} from 'react'
import {cookieConsentEvent, hasCookieConsent} from '../lib/cookieConsent'
import {serializeJson} from '../lib/serializeJson'

export function AnalyticsScripts() {
  const gtmId = process.env.NEXT_PUBLIC_GTM_ID?.trim()
  const gaId = process.env.NEXT_PUBLIC_GA_ID?.trim()
  const [accepted, setAccepted] = useState(false)
  useEffect(() => {
    const syncConsent = () => setAccepted(hasCookieConsent())
    syncConsent()
    window.addEventListener(cookieConsentEvent, syncConsent)
    window.addEventListener('storage', syncConsent)
    return () => {
      window.removeEventListener(cookieConsentEvent, syncConsent)
      window.removeEventListener('storage', syncConsent)
    }
  }, [])
  if (!accepted) return null

  // Prefer the container so GA4 is not loaded twice when both IDs are configured.
  if (gtmId && /^GTM-[A-Z0-9]+$/.test(gtmId)) {
    return <Script id="gtm-script" strategy="afterInteractive">{`
      (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
      new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
      j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
      'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
      })(window,document,'script','dataLayer',${serializeJson(gtmId)});
    `}</Script>
  }

  if (!gaId || !/^G-[A-Z0-9]+$/.test(gaId)) return null

  return <>
    <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`} strategy="afterInteractive" />
    <Script id="ga4-script" strategy="afterInteractive">{`
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', ${serializeJson(gaId)}, {
        page_path: window.location.pathname,
      });
    `}</Script>
  </>
}
