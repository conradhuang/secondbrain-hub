(function () {
  const CONSENT_KEY = "secondbrain_consent_v2";
  const cfg = window.__SITE_CONFIG__ || { tracking: {}, monetization: {} };

  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = window.gtag || gtag;

  gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
    functionality_storage: "granted",
    security_storage: "granted",
    wait_for_update: 500
  });

  function applyConsent(choice) {
    gtag("consent", "update", {
      ad_storage: choice.ads ? "granted" : "denied",
      ad_user_data: choice.ads ? "granted" : "denied",
      ad_personalization: choice.ads ? "granted" : "denied",
      analytics_storage: choice.analytics ? "granted" : "denied"
    });
    if (choice.analytics && cfg.tracking.ga4MeasurementId && !window.__sbGaLoaded) {
      window.__sbGaLoaded = true;
      const s = document.createElement("script");
      s.async = true;
      s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(cfg.tracking.ga4MeasurementId);
      document.head.appendChild(s);
      gtag("js", new Date());
      gtag("config", cfg.tracking.ga4MeasurementId, { anonymize_ip: true });
    }
  }

  function initConsent() {
    const banner = document.getElementById("consent-banner");
    let saved = null;
    try {
      saved = JSON.parse(localStorage.getItem(CONSENT_KEY) || "null");
    } catch {
      saved = null;
    }
    if (saved) {
      applyConsent(saved);
      if (banner) banner.hidden = true;
      return;
    }
    if (!banner) return;
    banner.hidden = false;
    document.getElementById("consent-accept")?.addEventListener("click", () => {
      const c = { analytics: true, ads: true };
      localStorage.setItem(CONSENT_KEY, JSON.stringify(c));
      applyConsent(c);
      banner.hidden = true;
    });
    document.getElementById("consent-essential")?.addEventListener("click", () => {
      const c = { analytics: false, ads: false };
      localStorage.setItem(CONSENT_KEY, JSON.stringify(c));
      applyConsent(c);
      banner.hidden = true;
    });
  }

  function initMobileNav() {
    const toggle = document.getElementById("mobile-nav-toggle");
    const nav = document.getElementById("primary-nav");
    if (!toggle || !nav) return;
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  function initToolFinder() {
    const input = document.getElementById("hub-search");
    const items = Array.from(document.querySelectorAll("[data-tool-item]"));
    if (!input || !items.length) return;
    input.addEventListener("input", () => {
      const q = input.value.trim().toLowerCase();
      items.forEach((el) => {
        const hay = (el.getAttribute("data-tool-keywords") || "").toLowerCase();
        el.style.display = !q || hay.includes(q) ? "" : "none";
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initConsent();
    initMobileNav();
    initToolFinder();
    document.getElementById("manage-cookies-link")?.addEventListener("click", (e) => {
      e.preventDefault();
      localStorage.removeItem(CONSENT_KEY);
      initConsent();
    });
  });
})();
