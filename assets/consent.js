/* HitSweep cookie consent: basic consent mode, GA4 analytics only.
   From Designer Dina's cookie-banner reference script (Dec 19, 2026) and Mable's
   implementation notes (cookie-banner-copy.md).

   - On load: analytics_storage, ad_storage, ad_user_data and ad_personalization are
     all denied, and the GA4 script is NOT loaded.
   - Accept: stores "granted" in localStorage (hs_analytics_consent), updates
     analytics_storage to granted, then loads GA4. Ad consent stays denied.
   - Decline: stores "denied". GA4 is not loaded. If GA4 was loaded earlier in the
     visit, analytics_storage goes back to denied.
   - The banner shows only when no choice is saved. "Cookie settings" in the footer
     reopens it. The choice is shared by every page on hitsweep.io.

   GA4 MEASUREMENT ID: placeholder. No hitsweep.io GA4 property / measurement ID has
   been provisioned yet. While GA4_MEASUREMENT_ID is the placeholder, Accept stores
   the choice but loads nothing, so the site makes no third-party requests.
   Replace "G-XXXXXXXXXX" with the real ID (format G-XXXXXXX) before launch. */
(function () {
  "use strict";

  var KEY = "hs_analytics_consent"; /* "granted" or "denied" */
  var GA4_MEASUREMENT_ID = "G-XXXXXXXXXX"; /* [CONFIRM: GA4 measurement ID for hitsweep.io] */
  var GA4_CONFIGURED = /^G-[A-Z0-9]+$/.test(GA4_MEASUREMENT_ID) && GA4_MEASUREMENT_ID !== "G-XXXXXXXXXX";
  /* Same live-host list as waitlist.js: local, screenshot and branch previews never load GA4. */
  var LIVE_HOSTS = ["hitsweep.io", "www.hitsweep.io"];
  var LIVE_HOST = LIVE_HOSTS.indexOf(location.hostname) !== -1;
  /* The landing page embeds /sample-report/ in an iframe; the framed copy never shows its own banner. */
  var FRAMED = false;
  try { FRAMED = window.self !== window.top; } catch (e) { FRAMED = true; }
  var DISABLE_KEY = "ga-disable-" + GA4_MEASUREMENT_ID;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  gtag("consent", "default", {
    analytics_storage: "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied"
  });

  var loaded = false;
  function loadGA() {
    if (loaded || !GA4_CONFIGURED || !LIVE_HOST || FRAMED) return;
    loaded = true;
    window[DISABLE_KEY] = false;
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA4_MEASUREMENT_ID);
    document.head.appendChild(s);
    gtag("js", new Date());
    gtag("config", GA4_MEASUREMENT_ID, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
  }

  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  if (get() === "granted") {
    window[DISABLE_KEY] = false;
    gtag("consent", "update", { analytics_storage: "granted" });
    loadGA();
  } else if (get() === "denied") {
    window[DISABLE_KEY] = true;
  }

  function init() {
    var banner = document.getElementById("cookie-banner");
    if (!banner) return;
    var settings = document.getElementById("cc-settings");
    var accept = document.getElementById("cc-accept");
    var decline = document.getElementById("cc-decline");
    var openedFromSettings = false;

    function hide() { banner.hidden = true; }
    function show(focusFirst) {
      banner.hidden = false;
      if (focusFirst) accept.focus();
    }

    var saved = get();
    /* Mable's note: the Privacy Policy and Terms pages should not be covered by the
       banner while a visitor reads them. There it opens only from "Cookie settings". */
    var legalPage = /^\/(privacy|terms)\/?/.test(location.pathname);
    if (FRAMED || saved === "granted" || saved === "denied" || legalPage) hide();
    else show(false); /* first visit: show, do not move focus */

    function choose(granted) {
      if (granted) {
        set("granted");
        window[DISABLE_KEY] = false;
        gtag("consent", "update", { analytics_storage: "granted" });
        loadGA();
      } else {
        set("denied");
        /* Hard off: also stops cookieless pings from GA4 already loaded earlier in this visit. */
        window[DISABLE_KEY] = true;
        if (loaded) gtag("consent", "update", { analytics_storage: "denied" });
      }
      hide();
      if (openedFromSettings && settings) settings.focus();
      openedFromSettings = false;
    }

    accept.addEventListener("click", function () { choose(true); });
    decline.addEventListener("click", function () { choose(false); });

    if (settings) {
      settings.addEventListener("click", function () {
        openedFromSettings = true;
        show(true);
      });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
