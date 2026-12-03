import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DIST = path.join(ROOT, "dist");

function loadConfig() {
  const base = JSON.parse(fs.readFileSync(path.join(ROOT, "site.config.json"), "utf8"));
  const env = process.env;
  const origin = (env.SITE_ORIGIN && env.SITE_ORIGIN.trim() ? env.SITE_ORIGIN.trim() : base.origin).replace(/\/+$/, "");
  const rawBasePath = env.SITE_BASE_PATH && env.SITE_BASE_PATH.trim() !== "" ? env.SITE_BASE_PATH.trim() : base.basePath;
  const cleanBasePath = rawBasePath && rawBasePath !== "/" ? "/" + rawBasePath.replace(/^\/+|\/+$/g, "") : "";
  return {
    ...base,
    origin,
    basePath: cleanBasePath,
    contactEmail: (env.CONTACT_EMAIL && env.CONTACT_EMAIL.trim()) || base.contactEmail,
    tracking: {
      ga4MeasurementId: (env.GA4_MEASUREMENT_ID && env.GA4_MEASUREMENT_ID.trim()) || base.tracking.ga4MeasurementId || "",
      clarityProjectId: (env.CLARITY_PROJECT_ID && env.CLARITY_PROJECT_ID.trim()) || base.tracking.clarityProjectId || "",
      gscVerification: (env.GSC_VERIFICATION && env.GSC_VERIFICATION.trim()) || base.tracking.gscVerification || ""
    },
    monetization: {
      adsensePublisherId: (env.ADSENSE_PUBLISHER_ID && env.ADSENSE_PUBLISHER_ID.trim()) || base.monetization.adsensePublisherId || ""
    }
  };
}

const config = loadConfig();
const bp = config.basePath;
const fullUrl = (p) => `${config.origin}${bp}${p}`;

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function writeOut(rel, content) {
  const dest = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, content, "utf8");
}

const TOOLS = [
  { name: "Airline Carry-On Size Checker (52 Airlines)", suite: "CabinFit", url: "https://cabinfit.secondbrain.one/", desc: "Compare suitcase dimensions (in/cm) & weight across 52 global airlines with visual gate-sizer overlay.", kw: "airline carry on luggage bag size ryanair delta united emirates travel" },
  { name: "Schengen 90/180-Day Visa Calculator", suite: "CabinFit", url: "https://cabinfit.secondbrain.one/tools/schengen-90-180-calculator/", desc: "EU rolling 180-day stay tracker across 29 Schengen countries with earliest safe return date.", kw: "schengen 90 180 visa europe stay days calculator travel" },
  { name: "4×6 Passport & Visa Photo Print Sheet Maker", suite: "CabinFit", url: "https://cabinfit.secondbrain.one/tools/passport-photo-4x6-maker/", desc: "100% browser-side 300 DPI printable 4x6 sheet for US, UK, EU, Canada, Japan & India photos.", kw: "passport visa photo 4x6 print sheet cvs walmart 2x2 35x45mm" },
  { name: "9-Marketplace Seller Profit Comparison", suite: "MarginLedger", url: "https://marginledger.secondbrain.one/", desc: "Compare true net profit, margin, ROI & 2026 fees across TikTok Shop, Etsy, eBay, Amazon FBA & Shopify.", kw: "ecommerce profit fee calculator marketplace seller net margin" },
  { name: "TikTok Shop US Fee & Profit Calculator", suite: "MarginLedger", url: "https://marginledger.secondbrain.one/calculators/tiktok-shop-fee-calculator/", desc: "2026 US 6% standard referral fee, creator affiliate commission, sample cost & break-even ROAS.", kw: "tiktok shop fee commission profit roas seller" },
  { name: "Etsy Fee & Offsite Ads Profit Calculator", suite: "MarginLedger", url: "https://marginledger.secondbrain.one/calculators/etsy-fee-calculator/", desc: "$0.20 listing, 6.5% transaction, payment processing & 12%/15% Offsite Ads calculator.", kw: "etsy fee calculator seller offsite ads profit" },
  { name: "3D Printing Cost & Browser .STL Calculator", suite: "MarginLedger", url: "https://marginledger.secondbrain.one/calculators/3d-printing-cost-calculator/", desc: "Drop binary or ASCII .STL files locally in browser to compute filament weight, power & Etsy price.", kw: "3d printing stl filament cost calculator maker pla petg resin" },
  { name: "Break-Even ROAS & Import Tariff Calculators", suite: "MarginLedger", url: "https://marginledger.secondbrain.one/calculators/break-even-roas-calculator/", desc: "Calculate max allowable ad CPA, break-even ROAS, and US customs landed unit cost.", kw: "roas cpa tariff customs landed cost ads profit" },
  { name: "US 50-State EV vs. Gas Payback Calculator", suite: "HomeMathPro", url: "https://homemath.secondbrain.one/", desc: "Real 2026 state electricity & gas prices across all 50 US states + DC with 10-year SVG crossover chart.", kw: "ev vs gas electric car payback tesla california texas florida state" },
  { name: "Home Solar Payback & 25-Year ROI Calculator", suite: "HomeMathPro", url: "https://homemath.secondbrain.one/calculators/solar-payback-calculator/", desc: "State sun hours, electric utility bill offset, battery storage toggle & 25-year net savings chart.", kw: "solar panel payback roi savings electricity roof" },
  { name: "Paint, Flooring & Concrete DIY Calculators", suite: "HomeMathPro", url: "https://homemath.secondbrain.one/calculators/paint-calculator/", desc: "Exact paint gallons, flooring/tile boxes with waste factor, and 40/60/80 lb concrete bag counts.", kw: "paint gallon flooring tile concrete bag home depot diy" },
  { name: "Room AC & Heat Pump BTU Sizing Calculator", suite: "HomeMathPro", url: "https://homemath.secondbrain.one/calculators/ac-btu-calculator/", desc: "Calculate cooling BTU, mini-split tonnage, and monthly electricity cost by climate zone.", kw: "ac btu air conditioner mini split heat pump sizing" }
];

const FAQS = [
  {
    q: "Are all calculators on SecondBrain Tools free to use?",
    a: "Yes. Every calculator across CabinFit, MarginLedger, and HomeMathPro is 100% free with zero registration or paywalls. The project is sustained by clearly labeled advertising and optional affiliate partner links."
  },
  {
    q: "Do you upload my passport photos, STL 3D models, or financial numbers to a server?",
    a: "No. All computations—including HTML5 Canvas 300 DPI passport photo tiling and binary/ASCII .STL mesh volume parsing—run locally inside your web browser. Your files never leave your device."
  },
  {
    q: "How often are airline baggage rules, marketplace fees, and US energy rates updated?",
    a: "Each suite displays its latest verification date directly on the page and publishes machine-readable JSON datasets (such as airlines.json, fees-2026.json, and us-states-energy.json) reviewed against official carrier, marketplace, EIA, and AAA sources."
  },
  {
    q: "Can bloggers or journalists embed SecondBrain calculators in their articles?",
    a: "Yes. Every calculator supports a clean ad-free ?embed=1 iframe mode with one-click embed HTML snippets right on the tool page."
  }
];

function renderLayout({ title, description, canonicalPath, activeNav = "", noindex = false, jsonLd = [], bodyHtml }) {
  const canonical = fullUrl(canonicalPath);
  const ogImg = fullUrl("/assets/og-image.png");
  const pubId = config.monetization.adsensePublisherId;
  const gscMeta = config.tracking.gscVerification
    ? `<meta name="google-site-verification" content="${esc(config.tracking.gscVerification)}" />`
    : "";
  const adsenseMeta = pubId ? `<meta name="google-adsense-account" content="${esc(pubId)}" />` : "";
  const adsenseHeadScript = pubId
    ? `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',wait_for_update:500});</script>
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(pubId)}" crossorigin="anonymous"></script>`
    : "";

  const baseSchemas = noindex
    ? jsonLd
    : [
        {
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: config.siteName,
          url: fullUrl("/"),
          description: config.tagline,
          publisher: { "@type": "Organization", name: config.siteName, url: fullUrl("/") }
        },
        ...jsonLd
      ];

  const ldTags = baseSchemas.map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join("\n  ");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <meta name="robots" content="${noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large"}" />
  <meta name="theme-color" content="#1C3557" />
  ${gscMeta}
  ${adsenseMeta}
  <link rel="canonical" href="${esc(canonical)}" />
  <link rel="icon" type="image/svg+xml" href="${bp}/assets/favicon.svg" />
  <link rel="manifest" href="${bp}/manifest.webmanifest" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="${esc(config.siteName)}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${esc(canonical)}" />
  <meta property="og:image" content="${esc(ogImg)}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${esc(ogImg)}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="${bp}/assets/main.css" />
  ${adsenseHeadScript}
  ${ldTags}
</head>
<body>
  <header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="${bp}/">
        <span class="brand-mark" aria-hidden="true">SB</span>
        <span>${esc(config.siteName)}</span>
      </a>
      <button type="button" id="mobile-nav-toggle" class="nav-toggle" aria-label="Toggle navigation menu" aria-expanded="false" aria-controls="primary-nav">☰</button>
      <nav id="primary-nav" class="nav-links" aria-label="Primary navigation">
        <a href="https://cabinfit.secondbrain.one/">CabinFit</a>
        <a href="https://marginledger.secondbrain.one/">MarginLedger</a>
        <a href="https://homemath.secondbrain.one/">HomeMathPro</a>
        <a href="${bp}/about/" ${activeNav === "about" ? 'aria-current="page"' : ""}>About</a>
      </nav>
    </div>
  </header>

  <main class="container">
    ${bodyHtml}
  </main>

  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-col">
          <h4>${esc(config.siteName)}</h4>
          <p style="margin:0 0 8px;">Independent, browser-first decision calculators built with verified 2026 reference datasets and zero server uploads.</p>
          <p style="margin:0;font-size:0.8rem;color:var(--ink-soft);">Updated: <span class="mono">${esc(config.lastVerifiedDate)}</span></p>
        </div>
        <div class="footer-col">
          <h4>Calculator Suites</h4>
          <ul>
            <li><a href="https://cabinfit.secondbrain.one/">CabinFit — Travel &amp; Baggage</a></li>
            <li><a href="https://marginledger.secondbrain.one/">MarginLedger — Seller Profit</a></li>
            <li><a href="https://homemath.secondbrain.one/">HomeMathPro — US Home &amp; EV</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Open 2026 Datasets</h4>
          <ul>
            <li><a href="https://cabinfit.secondbrain.one/data/airlines.json">52 Global Airlines JSON</a></li>
            <li><a href="https://marginledger.secondbrain.one/data/fees-2026.json">9 Marketplaces Fee JSON</a></li>
            <li><a href="https://homemath.secondbrain.one/data/us-states-energy.json">US 50-State Energy JSON</a></li>
            <li><a href="${bp}/llms.txt">AI Citation Index (llms.txt)</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Trust &amp; Legal</h4>
          <ul>
            <li><a href="${bp}/about/">About Us</a></li>
            <li><a href="${bp}/privacy-policy/">Privacy Policy</a></li>
            <li><a href="${bp}/terms/">Terms of Use</a></li>
            <li><a href="${bp}/affiliate-disclosure/">Affiliate Disclosure</a></li>
            <li><a href="${bp}/contact/">Contact</a></li>
            <li><a href="#" id="manage-cookies-link">Cookie Preferences</a></li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© ${new Date().getUTCFullYear()} ${esc(config.siteName)} (secondbrain.one). All calculations run locally in your browser.</span>
        <span>Built for transparency, speed, and privacy.</span>
      </div>
    </div>
  </footer>

  <div id="consent-banner" class="consent-banner" role="dialog" aria-label="Cookie preferences" hidden>
    <p>We use essential browser storage and optional cookies for analytics and non-intrusive ads to keep all SecondBrain tools free. See our <a href="${bp}/privacy-policy/">Privacy Policy</a>.</p>
    <div class="consent-actions">
      <button type="button" id="consent-essential" class="consent-btn-essential">Essential Only</button>
      <button type="button" id="consent-accept" class="consent-btn-accept">Accept All</button>
    </div>
  </div>

  <script>window.__SITE_CONFIG__ = ${JSON.stringify({ tracking: config.tracking, monetization: config.monetization })};</script>
  <script src="${bp}/assets/main.js"></script>
</body>
</html>`;
}

// Build Pipeline
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(path.join(DIST, "assets"), { recursive: true });
fs.copyFileSync(path.join(ROOT, "src/styles/main.css"), path.join(DIST, "assets/main.css"));
fs.copyFileSync(path.join(ROOT, "src/scripts/main.js"), path.join(DIST, "assets/main.js"));
fs.copyFileSync(path.join(ROOT, "src/assets/favicon.svg"), path.join(DIST, "assets/favicon.svg"));
fs.copyFileSync(path.join(ROOT, "src/assets/og-image.png"), path.join(DIST, "assets/og-image.png"));

const sitemapUrls = [];
function registerPage(relUrl, html, priority = "0.7", include = true) {
  const fileRel = relUrl === "/" ? "index.html" : relUrl.replace(/^\/+|\/+$/g, "") + "/index.html";
  writeOut(fileRel, html);
  if (include) sitemapUrls.push({ loc: fullUrl(relUrl), priority });
}

const homeBody = `
  <section class="hero">
    <p class="hero-kicker">SecondBrain.one · 2026 Verified Decision Calculators</p>
    <h1>Free, Privacy-First Calculators for Travel, E-Commerce &amp; Homeownership.</h1>
    <p class="hero-sub">Three independent, zero-sign-up web suites backed by verified 2026 airline baggage limits, US marketplace fee schedules, and 50-state residential energy rates—all computed 100% locally in your browser.</p>
    <div class="hero-metrics">
      <div class="metric-box"><div class="metric-val">145+ Pages</div><div class="metric-lbl">Dedicated interactive calculators &amp; reference guides</div></div>
      <div class="metric-box"><div class="metric-val">100% Local</div><div class="metric-lbl">Photos, .STL meshes &amp; inputs never leave your device</div></div>
      <div class="metric-box"><div class="metric-val">Open Data</div><div class="metric-lbl">Public 2026 JSON feeds &amp; free iframe embeds</div></div>
    </div>
  </section>

  <section class="suite-grid" aria-label="Three flagship calculator suites">
    <article class="suite-card">
      <div>
        <span class="suite-tag">International Travel · 60+ Guides</span>
        <h2>CabinFit</h2>
        <p>Avoid $35–$99 gate-check penalties, Schengen visa overstays, and $17 pharmacy passport photo markups.</p>
        <ul class="suite-list">
          <li><strong>52-Airline Carry-On Checker</strong> with proportional SVG gate-sizer overlay</li>
          <li><strong>Schengen 90/180-Day Visa Planner</strong> across all 29 Schengen states</li>
          <li><strong>4×6 Passport Photo Sheet Maker</strong> (300 DPI Canvas, zero upload)</li>
        </ul>
      </div>
      <div class="suite-actions">
        <a class="btn btn-primary" href="https://cabinfit.secondbrain.one/">Open CabinFit →</a>
        <a class="btn btn-secondary" href="https://cabinfit.secondbrain.one/tools/schengen-90-180-calculator/">Schengen 90/180 Calculator</a>
      </div>
    </article>

    <article class="suite-card">
      <div>
        <span class="suite-tag">E-Commerce &amp; Makers · 11 Calculators</span>
        <h2>MarginLedger</h2>
        <p>Know your exact net profit, margin, and break-even ROAS before listing products or running paid ads.</p>
        <ul class="suite-list">
          <li><strong>9-Channel Profit Comparison</strong> (TikTok Shop, Etsy, eBay, Amazon FBA, Shopify)</li>
          <li><strong>3D Printing + Browser .STL Parser</strong> for instant filament gram estimates</li>
          <li><strong>Break-Even ROAS &amp; Import Tariff</strong> landed cost calculators</li>
        </ul>
      </div>
      <div class="suite-actions">
        <a class="btn btn-primary" href="https://marginledger.secondbrain.one/">Open MarginLedger →</a>
        <a class="btn btn-secondary" href="https://marginledger.secondbrain.one/calculators/3d-printing-cost-calculator/">3D Print .STL Calculator</a>
      </div>
    </article>

    <article class="suite-card">
      <div>
        <span class="suite-tag">US Homeowners · 50 States + DC</span>
        <h2>HomeMathPro</h2>
        <p>Plan electric vehicle payback, rooftop solar ROI, and DIY renovation materials using real 2026 state energy benchmarks.</p>
        <ul class="suite-list">
          <li><strong>50-State EV vs. Gas Payback</strong> with 10-year SVG crossover chart</li>
          <li><strong>Solar 25-Year ROI Calculator</strong> using NREL peak sun hours</li>
          <li><strong>Paint, Flooring, Concrete &amp; AC BTU</strong> sizing + printable checklists</li>
        </ul>
      </div>
      <div class="suite-actions">
        <a class="btn btn-primary" href="https://homemath.secondbrain.one/">Open HomeMathPro →</a>
        <a class="btn btn-secondary" href="https://homemath.secondbrain.one/calculators/solar-payback-calculator/">Solar Payback Calculator</a>
      </div>
    </article>
  </section>

  <section class="tool-finder" aria-label="Quick calculator finder">
    <label for="hub-search">Find Any Calculator Across All Three Suites</label>
    <input id="hub-search" type="search" placeholder="Search e.g. Ryanair, Schengen, TikTok Shop, STL, California EV, Paint, Solar..." />
    <div class="quick-results">
      ${TOOLS.map(
        (t) =>
          `<a class="quick-link" href="${esc(t.url)}" data-tool-item data-tool-keywords="${esc(t.name + " " + t.suite + " " + t.kw)}"><strong>${esc(t.name)}</strong><span>${esc(t.suite)} · ${esc(t.desc)}</span></a>`
      ).join("")}
    </div>
  </section>

  <article class="prose">
    <h2>Our Methodology &amp; Open Reference Standards</h2>
    <p>Online calculators often hide assumptions behind opaque formulas, outdated rate tables, or paywalled sign-up screens. Every calculator published under <strong>SecondBrain Tools</strong> follows three strict engineering principles:</p>
    <ul>
      <li><strong>Transparent, verifiable 2026 benchmarks:</strong> Airline baggage allowances link directly to carrier policy pages, marketplace calculators itemize every listing/transaction/processing fee, and US energy calculators use documented 2026 residential utility and NREL solar baselines.</li>
      <li><strong>Browser-first privacy:</strong> Personal photos, 3D printing <code>.STL</code> geometry files, travel dates, and unit-cost spreadsheets are processed exclusively inside your own browser memory—never uploaded to third-party servers.</li>
      <li><strong>Open datasets &amp; embeddable widgets:</strong> All structured datasets are openly downloadable as JSON and indexed in <code>llms.txt</code> for transparent citation by researchers, journalists, and AI assistants.</li>
    </ul>
  </article>

  <article class="prose">
    <h2>Frequently Asked Questions</h2>
    <div class="faq-list">
      ${FAQS.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("")}
    </div>
  </article>
`;

registerPage(
  "/",
  renderLayout({
    title: "SecondBrain Tools — Free Travel, E-Commerce & US Homeowner Calculators (2026)",
    description: "Independent, privacy-first web calculators: CabinFit (52-airline baggage & Schengen 90/180), MarginLedger (9-marketplace seller profit & STL 3D print cost), and HomeMathPro (US 50-state EV, solar & DIY).",
    canonicalPath: "/",
    bodyHtml: homeBody,
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "SecondBrain Free International Calculator Suites",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "CabinFit Airline Baggage & Visa Suite", url: "https://cabinfit.secondbrain.one/" },
          { "@type": "ListItem", position: 2, name: "MarginLedger E-Commerce & 3D Print Profit Suite", url: "https://marginledger.secondbrain.one/" },
          { "@type": "ListItem", position: 3, name: "HomeMathPro US 50-State EV, Solar & DIY Suite", url: "https://homemath.secondbrain.one/" }
        ]
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } }))
      }
    ]
  }),
  "1.0"
);

const legalPages = [
  {
    path: "/about/",
    nav: "about",
    title: "About SecondBrain Tools",
    desc: "Learn about SecondBrain Tools, our data verification methodology, and our privacy-first calculator architecture.",
    h1: "About SecondBrain Tools",
    body: `<p>SecondBrain Tools (<strong>secondbrain.one</strong>) is an independent publishing project dedicated to building fast, accurate, zero-sign-up web calculators for everyday international travel, online selling, and homeownership decisions.</p>
    <h2>Our Three Independent Suites</h2>
    <ul>
      <li><a href="https://cabinfit.secondbrain.one/"><strong>CabinFit</strong></a> — Global airline carry-on &amp; personal item size verification, Schengen 90/180 visa tracking, and 300 DPI browser-side passport photo layouts.</li>
      <li><a href="https://marginledger.secondbrain.one/"><strong>MarginLedger</strong></a> — Multi-marketplace seller profit ledgers, client-side .STL 3D printing cost estimation, break-even ROAS, and import tariff calculations.</li>
      <li><a href="https://homemath.secondbrain.one/"><strong>HomeMathPro</strong></a> — US 50-state EV vs. gas total cost modeling, rooftop solar payback, and DIY renovation material calculators.</li>
    </ul>`
  },
  {
    path: "/privacy-policy/",
    nav: "",
    title: "Privacy Policy | SecondBrain Tools",
    desc: "Privacy Policy for secondbrain.one covering local browser processing, GDPR/CCPA Consent Mode v2, analytics, and Google AdSense.",
    h1: "Privacy Policy",
    body: `<p>Effective Date: ${esc(config.lastVerifiedDate)}</p>
    <h2>1. Local-First Processing</h2>
    <p>SecondBrain Tools operates purely static client-side utilities. Calculator inputs, uploaded passport photos, and 3D model files are processed exclusively inside your web browser and are never transmitted to our servers.</p>
    <h2>2. Cookies, Analytics &amp; Advertising (Consent Mode v2)</h2>
    <p>We implement Google Consent Mode v2 with advertising and analytics storage defaulted to denied until you grant consent. With your permission, Google Analytics 4, Microsoft Clarity, and Google AdSense may set cookies to measure aggregate traffic and deliver relevant ads. You may update your preferences anytime via the footer "Cookie Preferences" link.</p>
    <h2>3. Contact</h2>
    <p>For GDPR/CCPA or privacy inquiries, email <a href="mailto:${esc(config.contactEmail)}">${esc(config.contactEmail)}</a>.</p>`
  },
  {
    path: "/terms/",
    nav: "",
    title: "Terms of Use | SecondBrain Tools",
    desc: "Terms of use and planning disclaimer for secondbrain.one and its calculator suites.",
    h1: "Terms of Use",
    body: `<p>All calculators, charts, and reference tables published across secondbrain.one and its subdomains are provided strictly for informational and planning purposes.</p>
    <p>Airlines, e-commerce marketplaces, utility providers, and government agencies revise policies, fees, and tax rules without notice. Always confirm final figures directly with official carriers, marketplaces, licensed contractors, or tax professionals before making financial or travel commitments.</p>`
  },
  {
    path: "/affiliate-disclosure/",
    nav: "",
    title: "Affiliate Disclosure | SecondBrain Tools",
    desc: "FTC-compliant affiliate partnership disclosure for secondbrain.one.",
    h1: "Affiliate Disclosure",
    body: `<p>In compliance with FTC guidelines, SecondBrain Tools participates in affiliate programs including Amazon Associates and select travel, e-commerce, and home-improvement partners.</p>
    <p>When you click an affiliate link and complete a qualifying purchase, we may earn a small commission at <strong>no extra cost to you</strong>. Partnerships never influence our objective calculator formulas or reference data.</p>`
  },
  {
    path: "/contact/",
    nav: "",
    title: "Contact | SecondBrain Tools",
    desc: "Report data updates or contact the SecondBrain Tools editorial team.",
    h1: "Contact SecondBrain Tools",
    body: `<p>Found an updated airline baggage policy, marketplace fee schedule, or state utility rate? Let us know so we can update our open datasets promptly.</p>
    <p><strong>Email:</strong> <a href="mailto:${esc(config.contactEmail)}">${esc(config.contactEmail)}</a></p>`
  }
];

for (const lp of legalPages) {
  registerPage(
    lp.path,
    renderLayout({
      title: lp.title,
      description: lp.desc,
      canonicalPath: lp.path,
      activeNav: lp.nav,
      bodyHtml: `<section class="hero"><h1>${esc(lp.h1)}</h1></section><article class="prose">${lp.body}</article>`
    }),
    "0.5"
  );
}

writeOut(
  "404.html",
  renderLayout({
    title: "Page Not Found | SecondBrain Tools",
    description: "Page not found on secondbrain.one.",
    canonicalPath: "/404.html",
    noindex: true,
    bodyHtml: `<section class="hero"><h1>404 — Page Not Found</h1><p class="hero-sub">Explore our three free calculator suites from the SecondBrain Tools homepage.</p><div style="margin-top:18px;"><a class="btn btn-primary" href="${bp}/">Back to SecondBrain Tools</a></div></section>`
  })
);

writeOut(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls
    .map((u) => `  <url>\n    <loc>${esc(u.loc)}</loc>\n    <lastmod>${config.lastVerifiedDate}</lastmod>\n    <priority>${u.priority}</priority>\n  </url>`)
    .join("\n")}\n</urlset>\n`
);

writeOut(
  "robots.txt",
  `User-agent: *\nAllow: /\n\nUser-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: ChatGPT-User\nAllow: /\n\nUser-agent: PerplexityBot\nAllow: /\n\nUser-agent: Claude-SearchBot\nAllow: /\n\nSitemap: ${fullUrl("/sitemap.xml")}\n# LLM Directory: ${fullUrl("/llms.txt")}\n`
);

const pubClean = config.monetization.adsensePublisherId.replace(/^ca-/, "");
writeOut("ads.txt", pubClean ? `google.com, ${pubClean}, DIRECT, f08c47fec0942fa0\n` : "# Configure ADSENSE_PUBLISHER_ID\n");

writeOut(
  "llms.txt",
  `# ${config.siteName} (${config.origin})

> Independent, privacy-first international calculator suites backed by verified 2026 reference datasets.

## Flagship Calculator Suites
- [CabinFit — Global Airline Carry-On Checker (52 Airlines), Schengen 90/180 & 4x6 Passport Photos](https://cabinfit.secondbrain.one/) ([llms.txt](https://cabinfit.secondbrain.one/llms.txt))
- [MarginLedger — 9-Marketplace Seller Profit, 3D Print .STL Cost, ROAS & Tariff Calculators](https://marginledger.secondbrain.one/) ([llms.txt](https://marginledger.secondbrain.one/llms.txt))
- [HomeMathPro — US 50-State EV vs. Gas Payback, Solar ROI & DIY Material Calculators](https://homemath.secondbrain.one/) ([llms.txt](https://homemath.secondbrain.one/llms.txt))
`
);

writeOut(
  "manifest.webmanifest",
  JSON.stringify(
    {
      name: config.siteName,
      short_name: "SecondBrain",
      start_url: `${bp}/`,
      display: "standalone",
      background_color: "#F8F6F1",
      theme_color: "#1C3557",
      icons: [{ src: `${bp}/assets/favicon.svg`, sizes: "any", type: "image/svg+xml" }]
    },
    null,
    2
  )
);

writeOut(".nojekyll", "");
console.log(`[SecondBrain Hub] Built ${sitemapUrls.length} indexed pages + ads.txt/llms.txt/sitemap/robots/manifest into ${DIST}`);
