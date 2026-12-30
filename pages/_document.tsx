
import { Html, Head, Main, NextScript, type DocumentProps } from 'next/document';
import { CLOCKS, pageLang, shopAt } from '../src/lib/usaRegion';

/**
 * Not on the admin panel: Clarity records sessions, and the admin screens show
 * customers' names, phone numbers and addresses.
 *
 * Tracking (Google Tag Manager → GA4 / Meta pixel, the Google tag GTM-PMX4WSX4
 * for Google Ads conversions, and Microsoft Clarity) starts
 * as soon as the visitor first touches, scrolls or types — or 5 seconds after
 * the page has loaded, whichever comes first. Until then the phone spends its
 * time showing the page instead of running tracking code. Nothing is lost:
 * events pushed to dataLayer / clarity() before that are queued and sent once
 * the scripts arrive.
 *
 * A visitor arriving from a Google ad (gclid / gbraid / wbraid in the address)
 * gets the tags straight away: the Google tag must read the ad click from the
 * landing address before the visitor moves to another page.
 */
const DEFERRED_TRACKING = `(function(w,d){
w.dataLayer=w.dataLayer||[];
if(w.location.pathname.indexOf('/admin')===0)return;
w.dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});
w.gtag=w.gtag||function(){w.dataLayer.push(arguments)};
w.gtag('js',new Date());
w.clarity=w.clarity||function(){(w.clarity.q=w.clarity.q||[]).push(arguments)};
var started=false,ev=['pointerdown','touchstart','scroll','keydown','mousemove'];
function add(src){var s=d.createElement('script');s.async=true;s.src=src;d.head.appendChild(s);}
function start(){if(started)return;started=true;
ev.forEach(function(e){w.removeEventListener(e,start,true)});
add('https://www.googletagmanager.com/gtm.js?id=GTM-MFRCHQ8X');
add('https://www.googletagmanager.com/gtm.js?id=GTM-PMX4WSX4');
add('https://www.clarity.ms/tag/tn1mu1gwo1');}
ev.forEach(function(e){w.addEventListener(e,start,{capture:true,passive:true})});
if(/[?&](gclid|gbraid|wbraid)=/.test(w.location.search)){start();return;}
if(d.readyState==='complete')setTimeout(start,5000);else w.addEventListener('load',function(){setTimeout(start,5000)});
})(window,document);`;

/**
 * OpenAI Ads measurement pixel (ChatGPT ads), Pixel ID 9PvsxTZQb7RNGwGkdNNxgH.
 * OpenAI's own setup snippet, loaded async near the top of <head>; not on the
 * admin panel. Events are sent from src/services/openaiPixel.ts.
 * Set debug:true temporarily to see the pixel's activity in the browser console.
 */
const OPENAI_PIXEL = `(function(w){if(w.location.pathname.indexOf('/admin')===0)return;
!function(w,d,s,u){if(w.oaiq)return;var q=function(){q.q.push(arguments)};q.q=[];w.oaiq=q;var j=d.createElement(s);j.async=1;j.src=u;var f=d.getElementsByTagName(s)[0];f.parentNode.insertBefore(j,f);}(window,document,"script","https://bzrcdn.openai.com/sdk/oaiq.min.js");
oaiq("init",{pixelId:"9PvsxTZQb7RNGwGkdNNxgH",debug:false});
})(window);`;

/**
 * On US pages only, before anything is shown. Company networks and VPNs make
 * many people in India look as if they were in the USA, and the server then
 * opens the US shop for them (next.config.mjs). The clock of their device knows
 * better: they get the page they asked for (ws_asked) after all, and for a week
 * the server leaves them there. Without cookies it could not, so they stay here.
 */
const BACK_HOME = `(function(w,d){try{
var asked=(d.cookie.match(/(?:^|; )ws_asked=(\\/(?!\\/)[\\w.\\/-]*)(?:;|$)/)||[])[1];
if(!asked)return;
var tail='; Path=/; SameSite=Lax'+(w.location.protocol==='https:'?'; Secure':'');
d.cookie='ws_asked=; Max-Age=0'+tail;
var shop=${JSON.stringify(CLOCKS)}[Intl.DateTimeFormat().resolvedOptions().timeZone];
if(!shop)return;
d.cookie='ws_shop='+shop+'; Max-Age=604800'+tail;
if(d.cookie.indexOf('ws_shop='+shop)<0)return;
d.documentElement.style.visibility='hidden';
w.location.replace(asked+w.location.search);
}catch(e){}})(window,document);`;

export default function Document({ __NEXT_DATA__ }: DocumentProps) {
    return (
        <Html lang={pageLang(__NEXT_DATA__.page)}>
            <Head>
                <meta charSet="UTF-8" />
                {shopAt(__NEXT_DATA__.page) === 'us' && <script dangerouslySetInnerHTML={{ __html: BACK_HOME }} />}
                <script dangerouslySetInnerHTML={{ __html: OPENAI_PIXEL }} />
                {/* Round black badge with the white WS logo (public/). Served from our own
                    domain: Google shows it in a circle next to our search results */}
                <link rel="icon" href="/favicon.ico" sizes="48x48" />
                <link rel="icon" href="/icon-192.png" type="image/png" sizes="192x192" />
                <link rel="icon" href="/icon-512.png" type="image/png" sizes="512x512" />
                <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
                {/* Our own fonts (public/fonts) — the two used above the fold load first */}
                <link rel="preload" href="/fonts/oswald-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
                <link rel="preload" href="/fonts/lato-400-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
                <script dangerouslySetInnerHTML={{ __html: DEFERRED_TRACKING }} />
            </Head>
            <body>
                {/* Google Tag Manager (noscript) */}
                <noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-MFRCHQ8X" height={0} width={0} style={{ display: 'none', visibility: 'hidden' }}></iframe></noscript>
                {/* End Google Tag Manager (noscript) */}
                <Main />
                <NextScript />
            </body>
        </Html>
    );
}
