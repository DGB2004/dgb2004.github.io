// Every Bottleneck: cookie consent (CookieConsent v3, self-hosted) and the tags it controls.
// Nothing below loads until the visitor accepts that category. A blank ID means that tag never loads.
(function () {
  var IDS = {
    ga4: "G-EZVYFJ0Q8W", // Google Analytics 4 measurement ID, e.g. "G-XXXXXXXXXX"
    linkedin: "",  // LinkedIn Insight Tag partner ID, e.g. "1234567"
    meta: ""       // Meta Pixel (dataset) ID, e.g. "123456789012345"
  };

  var loaded = { analytics: false, advertising: false };

  function addScript(src) {
    var s = document.createElement("script");
    s.async = true;
    s.src = src;
    document.head.appendChild(s);
  }

  function loadGA4(adsGranted) {
    if (!IDS.ga4) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    var ads = adsGranted ? "granted" : "denied";
    window.gtag("consent", "default", {
      analytics_storage: "granted",
      ad_storage: ads, ad_user_data: ads, ad_personalization: ads
    });
    window.gtag("js", new Date());
    window.gtag("config", IDS.ga4);
    addScript("https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(IDS.ga4));
  }

  function loadLinkedIn() {
    if (!IDS.linkedin) return;
    window._linkedin_partner_id = IDS.linkedin;
    window._linkedin_data_partner_ids = window._linkedin_data_partner_ids || [];
    window._linkedin_data_partner_ids.push(IDS.linkedin);
    if (!window.lintrk) {
      window.lintrk = function (a, b) { window.lintrk.q.push([a, b]); };
      window.lintrk.q = [];
    }
    addScript("https://snap.licdn.com/li.lms-analytics/insight.min.js");
  }

  function loadMeta() {
    if (!IDS.meta || window.fbq) return;
    var n = window.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!window._fbq) window._fbq = n;
    n.push = n; n.loaded = true; n.version = "2.0"; n.queue = [];
    addScript("https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", IDS.meta);
    window.fbq("track", "PageView");
  }

  function applyConsent() {
    var analytics = CookieConsent.acceptedCategory("analytics");
    var advertising = CookieConsent.acceptedCategory("advertising");
    if (analytics && !loaded.analytics) { loaded.analytics = true; loadGA4(advertising); }
    if (advertising && !loaded.advertising) { loaded.advertising = true; loadLinkedIn(); loadMeta(); }
  }

  if (typeof CookieConsent === "undefined") return;

  CookieConsent.run({
    cookie: { name: "eb_consent", expiresAfterDays: 182 },
    guiOptions: {
      consentModal: { layout: "box", position: "bottom left", equalWeightButtons: true, flipButtons: false },
      preferencesModal: { layout: "box", equalWeightButtons: true, flipButtons: false }
    },
    categories: {
      necessary: { enabled: true, readOnly: true },
      analytics: {
        autoClear: { cookies: [{ name: /^_ga/ }, { name: "_gid" }], reloadPage: true }
      },
      advertising: {
        autoClear: { cookies: [{ name: /^_fb/ }, { name: /^li_/ }, { name: /^_gcl/ }], reloadPage: true }
      }
    },
    onConsent: applyConsent,
    onChange: applyConsent,
    language: {
      default: "en",
      translations: {
        en: {
          consentModal: {
            title: "Cookies on this site",
            description: "I'd like to use analytics and advertising cookies to see how people find this site and to show my ads to people who've visited. They only switch on if you say yes, and you can change your mind any time from \"Cookie settings\" at the bottom of every page.",
            acceptAllBtn: "Accept all",
            acceptNecessaryBtn: "Reject all",
            showPreferencesBtn: "Choose",
            footer: "<a href=\"/privacy/#cookies\">Privacy notice</a>"
          },
          preferencesModal: {
            title: "Cookie settings",
            acceptAllBtn: "Accept all",
            acceptNecessaryBtn: "Reject all",
            savePreferencesBtn: "Save my choices",
            closeIconLabel: "Close",
            sections: [
              { description: "Choose which cookies this site can use. You can come back and change this any time." },
              { title: "Needed for the site", description: "Remembers the choice you make here. Always on.", linkedCategory: "necessary" },
              { title: "Analytics", description: "Google Analytics: which pages get visited and how people found the site.", linkedCategory: "analytics" },
              { title: "Advertising", description: "LinkedIn and Meta: lets me show my ads to people who've visited this site, and see whether those ads work.", linkedCategory: "advertising" },
              { description: "More detail in the <a href=\"/privacy/#cookies\">privacy notice</a>." }
            ]
          }
        }
      }
    }
  });
})();
