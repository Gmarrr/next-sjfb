import Script from 'next/script';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import ScrollAnimations from '@/components/layout/ScrollAnimations';
import LiveRefresh from '@/components/layout/LiveRefresh';
import SplashLoader from '@/components/layout/SplashLoader';
import { LegalModalProvider } from '@/components/layout/LegalModals';
import { getContent } from '@/lib/content/get';

const GTM_ID = 'GTM-T2JQR66S';

// Layout for the public website (the admin panel has its own layout).
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [site, legal] = await Promise.all([getContent('site'), getContent('legal')]);
  return (
    <>
      <Script id="gtm" strategy="afterInteractive">
        {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`}
      </Script>
      <noscript>
        <iframe src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`} height="0" width="0" style={{ display: 'none', visibility: 'hidden' }} />
      </noscript>
      <LegalModalProvider legal={legal}>
        <SplashLoader logo={site.logo} />
        <a href="#content" className="skip-link">Skip to main content</a>
        <Header logo={site.logo} cta={site.headerCta} />
        <main id="content" tabIndex={-1} className="outline-none bg-ivory">{children}</main>
        <Footer site={site} />
      </LegalModalProvider>
      <ScrollAnimations />
      <LiveRefresh />
    </>
  );
}
