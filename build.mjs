// Builds the static site into dist/. `node build.mjs` for Netlify, `node build.mjs --preview` for a
// copy with relative links that works anywhere (used for the shareable preview).
import { mkdirSync, writeFileSync, readFileSync, rmSync, cpSync } from "node:fs";
import { dirname, join } from "node:path";
import { brand, stateInfo, yieldPerKw, officialSources } from "./config/site.mjs";
import "./src/assets/rebates.js";
import { guides } from "./src/guides.mjs";

const R = globalThis.Rebates;
const PREVIEW = process.argv.includes("--preview");
const OUT = PREVIEW ? "dist-preview" : "dist";
const money = R.money;
const CODES = Object.keys(stateInfo);
const pages = [];

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync("src/assets", join(OUT, "assets"), { recursive: true });
cpSync("src/assets/favicon.ico", join(OUT, "favicon.ico")); // browsers and Google also ask for /favicon.ico

function page(path, render) { pages.push({ path, render }); }
// Version tag on CSS and JS links, from their contents, so browsers fetch new files after each change
// instead of using a cached copy (assets are cached for an hour).
import { createHash } from "node:crypto";
const V = createHash("sha1").update(["site.css", "site.js", "rebates.js"].map((f) => readFileSync(join("src/assets", f))).join("")).digest("hex").slice(0, 8);

// ---------- helpers ----------
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function makeLink(fromPath) {
  const depth = fromPath ? fromPath.split("/").filter(Boolean).length : 0;
  const root = PREVIEW ? "../".repeat(depth) || "./" : "/";
  const L = (p = "") => {
    if (/^https?:|^#|^tel:|^mailto:/.test(p)) return p;
    if (!PREVIEW) return "/" + p;
    return root + p + (p === "" || p.endsWith("/") ? "index.html" : "");
  };
  L.root = root;
  return L;
}
const logo = "";
// Line icons (24px grid, stroked in currentColor) used across the home page and footer
const ICONS = {
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14c2.8 0 4.5 1.8 4.5 4.5"/>',
  shield: '<path d="M12 2.5 4 5.5v6c0 5 3.4 8.6 8 10 4.6-1.4 8-5 8-10v-6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  arrow: '<path d="M4 12h15M13 6l6 6-6 6"/>',
  award: '<circle cx="12" cy="9" r="6"/><circle cx="12" cy="9" r="2.5"/><path d="m8.5 14-2 7 5.5-3 5.5 3-2-7"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5z"/><path d="m3 12 9 5 9-5"/><path d="m3 16 9 5 9-5"/>',
  hardhat: '<path d="M2.5 18.5h19"/><path d="M4.5 18.5V16a7.5 7.5 0 0 1 15 0v2.5"/><path d="M10 9.5V5.5h4v4"/>',
  doc: '<path d="M6 2.5h8l4 4v15H6z"/><path d="M14 2.5v4h4M9 11h6M9 14.5h6M9 18h4"/>',
  handshake: '<path d="M2 10.5 6 7l3.5 1.5L13 7l4 1.5 5 2.5"/><path d="M5.5 14.5 9 18c.8.8 2 .8 2.8 0l6.2-6.2"/><path d="M13 7 8.5 11.5c-.6.6-.6 1.5 0 2.1.6.6 1.5.6 2.1 0L13 11"/><path d="M2 10.5l3.5 4M22 11l-4 4"/>',
  coins: '<ellipse cx="9" cy="6" rx="6" ry="2.5"/><path d="M3 6v4c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5V6"/><path d="M3 10v4c0 1.4 2.7 2.5 6 2.5"/><ellipse cx="15" cy="14" rx="6" ry="2.5"/><path d="M9 14v4c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-4"/>',
  bars: '<path d="M4 20v-5M9 20v-8M14 20V8M19 20V4"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'
};
const icon = (name, size = 22, cls = "") => `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
// Simplified state outlines for the "where you live" tiles (32px grid)
const STATE_SHAPES = {
  NSW: "M4 4H23L28 5L27 12L25 19L22 27L17 25L13 23L8 22L4 21Z",
  VIC: "M3 7L8 10L14 8L20 11L29 16L26 19L19 20L14 23L10 21L4 22Z",
  QLD: "M9 2L11.5 10L14 6L17 11L22 16L27 20L29 26L28 29H15V25H5V12H9Z",
  WA: "M3 11L9 6L15 3L21 4V27L15 28L9 30L5 28L4 22L2 17Z",
  SA: "M5 3H21V29H19L16 24L14 25L13 20L10 17L5 15Z",
  TAS: "M5 7L11 10L17 8L24 6L26 13L24 21L19 27L15 26L11 22L7 15Z",
  ACT: "M12 3L18 6L19 14L21 20L17 28L13 27L11 20L9 12Z",
  NT: "M7 5L12 3L15 5L20 3L24 6V29H7Z"
};
const stateMap = (code) => `<svg class="map" viewBox="0 0 32 32" aria-hidden="true"><path d="${STATE_SHAPES[code]}" fill="currentColor"/></svg>`;
const wordmark = `<span class="brandmark" aria-label="The Solar Standard"><span class="bm-top" aria-hidden="true">The Solar</span><span class="bm-bot" aria-hidden="true">Standard<i class="bm-slash"></i></span></span>`;

// Structured data shared by every indexable page, so search engines and AI answers know who runs the site
const ld = (obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, "\\u003c")}</script>`;
const ORG = { "@type": "Organization", "@id": brand.domain + "/#org", name: brand.name, alternateName: ["Solar Standard", "thesolarstandard.com.au"], legalName: brand.legalName, url: brand.domain + "/", sameAs: Object.values(brand.social || {}).filter(Boolean), logo: { "@type": "ImageObject", url: brand.domain + "/assets/logo.png", width: 512, height: 512 }, image: brand.domain + "/assets/og.png", email: brand.email, telephone: brand.phone, taxID: "ABN " + brand.abn, areaServed: "AU", description: "A solar marketing service that publishes rebate guides and calculators and passes quote requests to one installation partner. Not a government body." };
const SITE_LD = ld({ "@context": "https://schema.org", "@graph": [ORG, { "@type": "WebSite", "@id": brand.domain + "/#site", url: brand.domain + "/", name: brand.name, publisher: { "@id": brand.domain + "/#org" }, inLanguage: "en-AU" }] });
const MODIFIED = R.asAtYmd; // when the figures were last checked, not the build date
const reviewer = { "@type": "Person", name: brand.reviewer.name, jobTitle: brand.reviewer.role, worksFor: { "@id": brand.domain + "/#org" } };
const reviewedLine = () => `<p class="small muted">Reviewed by ${esc(brand.reviewer.name)}, ${esc(brand.reviewer.role)}. Updated ${R.asAt}.</p>`;
const sourcesBlock = (keys) => keys && keys.length ? `<h2>Sources</h2><ul class="small">${keys.map((k) => officialSources[k]).map((x) => `<li><a href="${x.url}" rel="noopener" target="_blank">${esc(x.title)}</a></li>`).join("")}</ul>` : "";
const crumbsLd = (items) => ({ "@type": "BreadcrumbList", itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: brand.domain + "/" + path })) });

function layout({ path, title, description, body, landing = false, home = false, noindex = false, jsonld = "" }, L) {
  const canonical = brand.domain + "/" + path;
  const pixel = brand.metaPixelId && !PREVIEW ? `<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${brand.metaPixelId}');fbq('track','PageView');</script>` : "";
  const tagIds = [brand.googleTagId, brand.googleAdsId].filter(Boolean);
  const gtag = tagIds.length && !PREVIEW ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${tagIds[0]}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());${tagIds.map((id) => `gtag('config','${id}'${id.startsWith("AW-") ? ",{allow_enhanced_conversions:true}" : ""});`).join("")}</script>` : "";
  const verify = brand.googleSiteVerification ? `<meta name="google-site-verification" content="${esc(brand.googleSiteVerification)}">` : "";
  const site = { brand: brand.name, phone: brand.phone, root: L.root, pretty: !PREVIEW, preview: PREVIEW, yields: yieldPerKw, leadValues: brand.leadValues || {}, googleAdsConversion: brand.googleAdsConversion || "" };
  const head = landing
    ? `<header class="site-head lp-head"><div class="wrap"><span class="logo">${logo}${wordmark}</span><span class="small muted">Questions? <b>${esc(brand.phone)}</b></span></div></header>`
    : `<header class="site-head"><div class="wrap"><a class="logo" href="${L("")}">${logo}${wordmark}</a>
      <nav class="nav" aria-label="Main"><div class="nav-item"><a href="${L("rebates/")}">Rebates</a><div class="dropdown"><ul><li><a href="${L("rebates/")}">All rebates</a></li>${CODES.map((c) => `<li><a href="${L("rebates/" + stateInfo[c].slug + "/")}">${R.states[c]}</a></li>`).join("")}</ul></div></div><div class="nav-item"><a href="${L("tools/")}">Calculators</a><div class="dropdown"><ul><li><a href="${L("tools/stc-calculator/")}">STC rebate calculator</a></li><li><a href="${L("tools/battery-rebate-calculator/")}">Battery rebate calculator</a></li><li><a href="${L("tools/solar-savings-calculator/")}">Solar savings calculator</a></li></ul></div></div><a href="${L("guides/")}">Guides</a><a href="${L("the-standard/")}">The Standard</a><a href="${L("how-it-works/")}">How it works</a><a class="btn btn-small" href="${L("rebate-quiz/")}" data-keep-tags>See my rebate ${icon("arrow", 16)}</a></nav></div></header>`;
  const foot = `<footer class="site-foot"><div class="wrap">
    <div class="foot-top"><span class="logo">${wordmark}</span><a class="foot-mail" href="mailto:${esc(brand.email)}">${icon("mail", 20)}${esc(brand.email)}</a><p class="foot-about">${esc(brand.name)} is a solar and battery rebate information and marketing platform. We are not a retailer, installer or reseller.</p></div>
    <div class="foot-cols">${landing ? "" : `<div><h2>Rebates</h2><ul>${CODES.map((c) => `<li><a href="${L("rebates/" + stateInfo[c].slug + "/")}">${R.states[c]}</a></li>`).join("")}</ul></div>
    <div><h2>Calculators</h2><ul><li><a href="${L("tools/stc-calculator/")}">STC rebate calculator</a></li><li><a href="${L("tools/battery-rebate-calculator/")}">Battery rebate calculator</a></li><li><a href="${L("tools/solar-savings-calculator/")}">Solar savings calculator</a></li></ul></div>
    <div><h2>Guides</h2><ul>${guides.map((g) => `<li><a href="${L("guides/" + g.slug + "/")}">${esc(g.short)}</a></li>`).join("")}</ul></div>`}
    <div><h2>${esc(brand.name)}</h2><ul><li><a href="${L("the-standard/")}">The Solar Standard checklist</a></li><li><a href="${L("how-it-works/")}">How it works</a></li><li><a href="${L("privacy/")}">Privacy policy</a></li><li><a href="${L("collection-statement/")}">Collection statement</a></li><li><a href="${L("terms/")}">Terms of use</a></li>${brand.social?.facebook ? `<li><a href="${brand.social.facebook}" rel="me noopener" target="_blank">Facebook</a></li>` : ""}${brand.social?.instagram ? `<li><a href="${brand.social.instagram}" rel="me noopener" target="_blank">Instagram</a></li>` : ""}<li>${esc(brand.email)}</li></ul></div>
    </div>
    <div class="foot-legal"><span>${esc(brand.name)} is operated by ${esc(brand.legalName)}, ABN ${esc(brand.abn)}. We are a marketing service, not a solar retailer or installer. Quotes and installations are provided by our installation partner, named in our collection statement.</span><span>The Solar Standard is a private business. It is not a government body and is not affiliated with or endorsed by Standards Australia. References to AS/NZS standards describe the requirements our installation partner commits to.</span><span>Rebate figures are estimates as at ${R.asAt}. Your installer confirms the exact amount after assessing your home.</span></div>
    <div class="foot-base"><nav aria-label="Legal"><a href="${L("privacy/")}">Privacy Policy</a><a href="${L("collection-statement/")}">Collection Statement</a><a href="${L("terms/")}">Terms of Use</a></nav><span>&copy; ${new Date().getFullYear()} ${esc(brand.name)}. All rights reserved.</span></div>
  </div></footer>`;
  return `<!doctype html><html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="claude:viewport-fit-sides" content="cover">
<meta name="description" content="${esc(description)}">${verify}<link rel="icon" type="image/svg+xml" href="/assets/favicon.svg?v=2"><link rel="icon" type="image/png" sizes="48x48" href="/assets/favicon-48.png?v=2"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png?v=2">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${canonical}">`}
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:type" content="website"><meta property="og:locale" content="en_AU"><meta property="og:url" content="${brand.domain}/${path}"><meta property="og:site_name" content="${esc(brand.name)}"><meta property="og:image" content="${brand.domain}/assets/og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,700;0,800;0,900;1,800;1,900&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500;600;700&display=swap" media="print" onload="this.media='all'"><noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,700;0,800;0,900;1,800;1,900&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500;600;700&display=swap"></noscript>
<link rel="stylesheet" href="${L.root}assets/site.css?v=${V}">
${noindex ? "" : SITE_LD}${jsonld}${pixel}${gtag}
</head><body${landing ? ' class="lp"' : home ? ' class="home"' : ""}>
<a class="skip" href="#main">Skip to content</a>
${head}
<main id="main" tabindex="-1">${body}</main>
${foot}
<script>window.SITE=${JSON.stringify(site)};</script>
<script src="${L.root}assets/rebates.js?v=${V}"></script><script src="${L.root}assets/site.js?v=${V}"></script>
</body></html>`;
}

const nextStep = R.longDate(R.addDays(R.currentWindow().to, 1));
const countdown = `<span class="countdown"><span>Battery rebate steps down ${nextStep}</span><span><span class="num" data-countdown>soon</span> to go</span></span>`;
const quizCard = (attrs = "") => `<div class="quiz" data-quiz ${attrs} aria-live="polite"><noscript>Turn on JavaScript to use the rebate quiz, or call ${esc(brand.phone)}.</noscript></div>`;
const trust = `<ul class="trust"><li>Takes about 60 seconds</li><li>One company contacts you, not five</li><li>Quotes held to The Solar Standard</li></ul>`;

function examples(code) {
  const zone = code === "VIC" || code === "TAS" ? 4 : code === "NT" ? 2 : 3;
  const s66 = R.solarStcs(6.6, zone, 2026), s10 = R.solarStcs(10, zone, 2026), s133 = R.solarStcs(13.3, zone, 2026);
  const f = R.batteryWindows[0], f2 = R.batteryWindows[1], f3 = R.batteryWindows[3];
  const b10 = R.batteryStcs(10, f), b135 = R.batteryStcs(13.5, f), b20 = R.batteryStcs(20, f);
  return { zone, rows: [
    ["6.6 kW solar", s66, s66 * R.stcPrice],
    ["10 kW solar", s10, s10 * R.stcPrice],
    ["13.3 kW solar", s133, s133 * R.stcPrice],
    ["10 kWh battery", b10, b10 * R.stcPrice, R.batteryStcs(10, f2) * R.stcPrice, R.batteryStcs(10, f3) * R.stcPrice],
    ["13.5 kWh battery", b135, b135 * R.stcPrice, R.batteryStcs(13.5, f2) * R.stcPrice, R.batteryStcs(13.5, f3) * R.stcPrice],
    ["20 kWh battery", b20, b20 * R.stcPrice, R.batteryStcs(20, f2) * R.stcPrice, R.batteryStcs(20, f3) * R.stcPrice]
  ] };
}
function exampleTable(code) {
  const ex = examples(code);
  return `<div class="table-wrap"><table><caption class="hp">Federal rebate by system size</caption><thead><tr><th>System</th><th class="num">Certificates</th><th class="num">Rebate if installed in 2026</th><th class="num">Battery, Jan to Feb 2027</th><th class="num">Battery, Apr to Jun 2027</th></tr></thead><tbody>
  ${ex.rows.map((r) => `<tr><td>${r[0]}</td><td class="num mono">${r[1]}</td><td class="num mono">${money(r[2])}</td><td class="num mono">${r[3] != null ? money(r[3]) : "<span class='muted'>steps down 1 Jan</span>"}</td><td class="num mono">${r[4] != null ? money(r[4]) : "<span class='muted'>steps down 1 Jan</span>"}</td></tr>`).join("")}
  </tbody></table></div><p class="small muted">STC zone ${ex.zone}, ${R.stcLabel} per certificate. Solar uses a ${R.deeming[2026]}-year deeming period for 2026 installs (${R.deeming[2027]} years in 2027).</p>`;
}

// ---------- pages ----------
const HOME_STD = [["award", "Accredited installer."], ["layers", "Approved products."], ["hardhat", "Installed to Australian standards."], ["doc", "Itemised written quote."], ["shield", "A warranty you can use."], ["handshake", "No pressure."]];
const HOME_GUIDES = [["solar-battery-price", "guide-1", "Battery prices in Australia: what to expect"], ["solar-panel-cost", "guide-2", "How much do solar panels cost in Australia?"], ["solar-installation-process", "guide-3", "What to know about solar installation"], ["how-to-choose-a-home-battery", "guide-4", "Choosing the right battery"], ["battery-rebate-2027", "guide-5", "Battery rebates in 2027: what's changing?"]];
page("", (L) => layout({
  path: "", home: true, title: `${brand.name}: Solar & Battery Rebates ${R.yearOf(R.ymd())} by Postcode`, description: brand.tagline,
  body: `<section class="h-hero"><img class="h-hero-img" src="${L.root}assets/img/hero.jpg" alt="" width="1024" height="788" fetchpriority="high"><div class="wrap"><div class="h-hero-copy">
    <p class="eyebrow">Australia's solar rebate platform</p>
    <h1 class="disp">Hold your solar quote to a higher <em>standard.</em></h1>
    <p class="lead">Find out what solar and battery rebates you're eligible for in seconds and receive a tailored written quote.</p>
    <form class="pc-form" action="${L("rebate-quiz/")}" method="get" data-pc-form novalidate><label>${icon("pin", 20)}<span class="hp">Postcode</span><input name="postcode" inputmode="numeric" autocomplete="postal-code" maxlength="4" pattern="\\d{4}" placeholder="Enter your postcode" aria-describedby="pc-err"></label><button class="btn" type="submit">See my rebate ${icon("arrow", 18)}</button></form>
    <p class="pc-err" id="pc-err" role="alert"></p>
    <ul class="h-trust"><li>${icon("bolt", 26)}<span>Takes about<br>60 seconds.</span></li><li>${icon("users", 26)}<span>One company<br>contacts you, not five.</span></li><li>${icon("shield", 26)}<span>Quotes held to<br>The Solar Standard.</span></li></ul>
  </div></div></section>
  <section class="h-band h-steps-band"><div class="wrap"><div class="h-head"><p class="eyebrow">How it works</p><h2 class="disp">Three steps, <em>one phone call.</em></h2></div>
    <ol class="h-steps"><li><span class="n">1</span><h3>Check your rebate.</h3><p>Enter a few details to see what you're eligible for.</p></li>
    <li><span class="n">2</span><h3>One company calls you.</h3><p>Discuss your needs and confirm your options.</p></li>
    <li><span class="n">3</span><h3>Get a written quote.</h3><p>A clear, tailored quote held to The Solar Standard.</p></li></ol></div></section>
  <section class="h-band h-std-band"><div class="wrap"><div class="h-head"><p class="eyebrow">The Solar Standard</p><h2 class="disp">Six things every solar quote <em>should meet.</em></h2></div>
    <ul class="h-std-grid">${HOME_STD.map(([ic, t]) => `<li>${icon(ic, 34)}<span>${t}</span></li>`).join("")}</ul>
    <p class="h-std-more"><a class="h-link" href="${L("the-standard/")}">Read the full checklist ${icon("arrow", 16)}</a></p></div></section>
  <section class="h-band h-states-band"><img class="coast" src="${L.root}assets/img/coast.jpg" alt="" loading="lazy" width="1260" height="174"><div class="wrap"><div class="h-head"><p class="eyebrow">Rebates by state</p><h2 class="disp">What's on offer <em>where you live.</em></h2><p>Rebates, eligibility and offers differ across Australia. Select your state or territory to see what's available.</p></div>
    <div class="state-grid">${["NSW", "VIC", "QLD", "WA", "SA", "TAS", "ACT", "NT"].filter((c) => stateInfo[c]).map((c) => `<a class="state-tile" href="${L("rebates/" + stateInfo[c].slug + "/")}" aria-label="${R.states[c]} rebates">${stateMap(c)}<span>${c} ${icon("arrow", 18)}</span></a>`).join("")}</div></div></section>
  <section class="h-band h-calc-band"><div class="wrap"><div class="h-head"><p class="eyebrow">Calculators</p><h2 class="disp">Run the numbers <em>yourself.</em></h2><p>Quick, free calculators to estimate your rebates, system costs and potential savings.</p></div>
    <div class="calc-cards">
      <a class="calc-card" href="${L("tools/stc-calculator/")}"><img src="${L.root}assets/img/calc-stc.jpg" alt="" loading="lazy"><span>${icon("coins", 26, "ic")}<b>STC Rebate Calculator ${icon("arrow", 18)}</b></span></a>
      <a class="calc-card" href="${L("tools/battery-rebate-calculator/")}"><img src="${L.root}assets/img/calc-battery.jpg" alt="" loading="lazy"><span>${icon("bolt", 26, "ic")}<b>Battery Rebate Calculator ${icon("arrow", 18)}</b></span></a>
      <a class="calc-card" href="${L("tools/solar-savings-calculator/")}"><img src="${L.root}assets/img/calc-savings.jpg" alt="" loading="lazy"><span>${icon("bars", 26, "ic")}<b>Solar Savings Calculator ${icon("arrow", 18)}</b></span></a></div></div></section>
  <section class="h-band h-guides-band"><div class="wrap"><div class="h-head"><p class="eyebrow">Education &amp; guides</p><h2 class="disp">Know what <em>you're signing.</em></h2><p>Clear, practical guides to help you understand rebates, batteries, system sizing and more before you decide.</p><p><a class="h-link" href="${L("guides/")}">All guides ${icon("arrow", 16)}</a></p></div>
    <div class="guide-cards">${HOME_GUIDES.map(([slug, img, label]) => guides.find((g) => g.slug === slug) && `<a class="guide-card" href="${L("guides/" + slug + "/")}"><img src="${L.root}assets/img/${img}.jpg" alt="" loading="lazy" width="342" height="222"><div><h3>${esc(label)}</h3>${icon("arrow", 18)}</div></a>`).filter(Boolean).join("")}</div></div></section>`
}, L));

page("rebate-quiz/", (L) => layout({
  path: "rebate-quiz/", title: `Rebate Quiz | ${brand.name}`, description: "Check your solar and battery rebates in about 60 seconds, then get one free quote from an accredited local installer.",
  body: `<section class="hero"><div class="wrap"><div class="hero-copy">${countdown}<h1>Your rebate, worked out for your postcode</h1><p class="lead">Six questions. No account. Our installation partner contacts you with a free written quote.</p>${trust}</div>${quizCard()}</div></section>`
}, L));

// Ad landing pages: no menu, quiz first, noindex so they don't compete with the rebate pages
for (const code of CODES) {
  const s = stateInfo[code];
  const ex = examples(code);
  const extra = s.extras[0];
  page(`quote/${s.slug}/`, (L) => layout({
    path: `quote/${s.slug}/`, landing: true, noindex: true,
    title: `${R.states[code]} Solar & Battery Rebates | ${brand.name}`,
    description: `Check your ${R.states[code]} solar and battery rebates and get one free quote from an accredited local installer.`,
    body: `<section class="hero"><div class="wrap"><div class="hero-copy">${countdown}
      <h1>${R.states[code]} homeowners: see your solar and battery rebate</h1>
      <p class="lead">A typical 10 kWh battery attracts about <b class="mono">${money(R.batteryStcs(10, R.currentWindow()) * R.stcPrice)}</b> in federal rebate if it's installed by ${R.longDate(R.currentWindow().to)}.${code === "VIC" ? " Victoria adds up to $1,400 on solar panels." : code === "WA" ? " WA adds up to $1,300, or $3,800 with Horizon Power." : ""}</p>
      ${trust}</div>${quizCard(`data-state="${code}"`)}</div></section>
    <section class="section band"><div class="wrap stack-lg">
      <div class="section-head"><h2>What happens after you finish</h2></div>
      <ol class="steps"><li><h3>You see your estimate</h3><p class="muted">Worked out for your postcode, STC zone ${ex.zone}${code === "NT" || code === "WA" ? " in most areas" : ""}.</p></li><li><h3>Our installation partner calls</h3><p class="muted">Usually within one business day.</p></li><li><h3>You get a written quote</h3><p class="muted">With every rebate shown as its own line. No obligation.</p></li></ol>
      <div class="callout"><b>${esc(extra.title)}.</b> ${esc(extra.body)}</div>
      <div class="faq">${landingFaq(code).map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>
      <p class="notice">${esc(brand.name)} is a marketing service operated by ${esc(brand.legalName)}. Quotes come from our installation partner. Rebate figures are estimates as at ${R.asAt}.</p>
    </div></section>`
  }, L));
}
function landingFaq(code) {
  return [
    ["Is this a government website?", `No. ${brand.name} is a private marketing service. The rebates are real government programs, and your installer applies them to your quote as a discount.`],
    ["Do I have to apply for the rebate myself?", "No. The federal solar and battery rebates come off the installer's price as a point-of-sale discount. State rebates such as Solar Homes in Victoria have their own application, which the installer helps with. Queensland's Supercharged Solar for Renters is for landlords only, and the landlord applies to the Queensland Government before the install."],
    ["How many companies will call me?", `One. Your details go only to our installation partner.`],
    ["Does the battery rebate end soon?", `Not yet. It steps down on ${nextStep}, cuts back for batteries over 14 kWh on 1 March 2027, then steps down every quarter from 1 April 2027 until it closes to installs on 1 January 2030. What counts is when the battery is installed, not when you sign.`]
  ];
}

page("rebates/", (L) => layout({
  path: "rebates/", title: `Solar & Battery Rebates ${R.yearOf(R.ymd())} by State | ${brand.name}`, description: "Federal STC and battery rebates plus each state's top-ups, with worked examples by system size.",
  body: `<div class="wrap"><div class="article"><div class="article-body">
    <p class="crumbs"><a href="${L("")}">Home</a> / Rebates</p>
    <h1>Solar and battery rebates in ${new Date().getFullYear()}</h1>
    <p>Two federal programs apply everywhere in Australia. The solar rebate is paid as small-scale technology certificates (STCs) that your system creates. The Cheaper Home Batteries Program uses the same certificates for batteries. Both come off your installer's price as a discount.</p>
    <h2>Federal rebate by system size</h2><p class="muted">Shown for STC zone 3, which covers Sydney, Brisbane, Perth, Adelaide and Canberra.</p>${exampleTable("NSW")}
    <h2>Pick your state</h2><div class="tiles">${CODES.map((c) => `<a class="tile" href="${L("rebates/" + stateInfo[c].slug + "/")}"><h3>${R.states[c]}</h3><p class="muted small">${esc(stateInfo[c].extras[0].title)}</p></a>`).join("")}</div>
  </div><aside class="article-aside">${quizCard()}</aside></div></div>`
}, L));

for (const code of CODES) {
  const s = stateInfo[code];
  const faq = [
    [`What rebates can I get in ${R.states[code]}?`, `The federal solar rebate (STCs) and the federal Cheaper Home Batteries rebate apply everywhere. ${s.extras.map((e) => e.title + ": " + e.body).join(" ")}`],
    ["When does the battery rebate drop?", `The battery rebate steps down on ${nextStep}, from ${R.currentWindow().factor} to ${(R.nextWindow(R.currentWindow()) || R.currentWindow()).factor} certificates per kWh. ${R.scheduleText} The install date sets the rate, not the signing date.`],
    ["Who claims the rebate?", "Your installer. You assign the certificates to them and they take the value off your price. State rebates have their own application, which the installer guides you through."]
  ];
  const jsonld = ld({ "@context": "https://schema.org", "@graph": [
    { "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })), dateModified: MODIFIED, reviewedBy: reviewer, publisher: { "@id": brand.domain + "/#org" } },
    crumbsLd([["Home", ""], ["Rebates", "rebates/"], [R.states[code], `rebates/${s.slug}/`]])
  ] });
  const summary = code === "QLD"
    ? `Queensland homeowners get two federal rebates: about ${money(R.solarStcs(6.6, 3, R.yearOf(R.ymd())) * R.stcPrice)} off a 6.6 kW solar system and about ${money(R.batteryStcs(13.5, R.currentWindow()) * R.stcPrice)} off a 13.5 kWh battery if installed by ${R.longDate(R.currentWindow().to)}. The state Battery Booster has closed, so there is no Queensland rebate for owner-occupiers. Landlords can get up to $3,500 towards solar through Supercharged Solar for Renters.`
    : code === "SA"
    ? `Adelaide homes get two federal rebates: about ${money(R.solarStcs(6.6, 3, R.yearOf(R.ymd())) * R.stcPrice)} off a 6.6 kW solar system and about ${money(R.batteryStcs(13.5, R.currentWindow()) * R.stcPrice)} off a 13.5 kWh battery if installed by ${R.longDate(R.currentWindow().to)}. The state Home Battery Scheme has closed. Some households can add a REPS incentive for joining an approved virtual power plant, set by the provider and paid after connection.`
    : `Homes in ${["ACT", "NT"].includes(code) ? "the " : ""}${R.states[code]} get two federal rebates: about ${money(R.solarStcs(6.6, s.zone, R.yearOf(R.ymd())) * R.stcPrice)} off a 6.6 kW solar system in ${s.city} and about ${money(R.batteryStcs(13.5, R.currentWindow()) * R.stcPrice)} off a 13.5 kWh battery if installed by ${R.longDate(R.currentWindow().to)}. ${s.short}`;
  const stateSources = code === "QLD" ? ["batteries", "qldBooster", "qldRenters", "qldRentersRules"] : code === "SA" ? ["batteries", "saReps"] : ["batteries"];
  const faqLink = { QLD: ["guides/queensland-solar-battery-rebates-faq/", "Queensland solar and battery rebates, questions answered"], SA: ["guides/adelaide-solar-battery-rebates-faq/", "Adelaide and SA solar and battery rebates, questions answered"] }[code] || [`guides/${s.slug}-solar-battery-rebates-faq/`, `${R.states[code]} solar and battery rebates, questions answered`];
  page(`rebates/${s.slug}/`, (L) => layout({
    path: `rebates/${s.slug}/`, jsonld,
    title: `${R.states[code]} Solar & Battery Rebates ${R.yearOf(R.ymd())} | ${brand.name}`,
    description: `Solar and battery rebates available in ${R.states[code]}, with worked examples for common system sizes and the 2027 battery rebate changes.`,
    body: `<div class="wrap"><div class="article"><div class="article-body">
      <p class="crumbs"><a href="${L("")}">Home</a> / <a href="${L("rebates/")}">Rebates</a> / ${code}</p>
      <h1>Solar and battery rebates in ${R.states[code]}</h1>
      ${summary ? `<p class="lead-sm"><b>Short answer:</b> ${esc(summary)}</p>` : ""}
      ${reviewedLine()}
      <p>${esc(s.note)}</p>
      <h2>Federal rebates on common systems</h2>${exampleTable(code)}
      ${s.extras.map((e) => `<h2>${esc(e.title)}</h2><p>${esc(e.body)}</p>`).join("")}
      <h2>How the battery rebate is tiered</h2>
      <p>Until 28 February 2027 the first 14 kWh of usable capacity gets the full rate, each kWh from 14 to 28 gets 60%, and each kWh from 28 to 50 gets 15%. From 1 March 2027 the 14 to 28 kWh share drops to 30%. From 1 April 2027 only the first 25 kWh counts (batteries up to 100 kWh stay eligible) and the rate steps down every quarter until the program closes on 1 January 2030. Batteries under 5 kWh aren't eligible. A battery sized to your evening use usually gets the best rebate per dollar.</p>
      <div class="callout">The rebate is set by the <b>install date</b>, not the date you sign. A battery signed in December but installed in January gets the lower 2027 rate.</div>
      <h2>Common questions</h2><div class="faq">${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>
      ${faqLink ? `<p>More detail: <a href="${L(faqLink[0])}">${faqLink[1]}</a>.</p>` : ""}
      <h2>Related guides</h2><ul><li><a href="${L("guides/solar-battery-price/")}">Solar battery prices in 2026</a></li><li><a href="${L("guides/solar-panel-cost/")}">How much solar panels cost in 2026</a></li><li><a href="${L("guides/battery-rebate-2027/")}">Battery rebate changes in 2027</a></li><li><a href="${L("guides/solar-feed-in-tariffs-by-state/")}">Solar feed-in tariffs by state</a></li><li><a href="${L("guides/how-to-choose-a-home-battery/")}">How to choose a home battery</a></li><li><a href="${L("guides/solar-installation-process/")}">Installation, step by step</a></li></ul>
      <p>Work out your own figures with the <a href="${L("tools/stc-calculator/")}">STC solar rebate calculator</a> or the <a href="${L("tools/battery-rebate-calculator/")}">battery rebate calculator</a>.</p>
      ${sourcesBlock(stateSources)}
      <p class="small muted">Figures as at ${R.asAt}, with certificates valued at ${R.stcLabel}. Certificate values move with the market. Check current program rules before you sign.</p>
    </div><aside class="article-aside"><p class="eyebrow">Your rebate</p>${quizCard(`data-state="${code}"`)}</aside></div></div>`
  }, L));
}

page("tools/", (L) => layout({
  path: "tools/", title: `Solar Rebate Calculators | ${brand.name}`, description: "Free calculators for the STC solar rebate, the battery rebate and solar savings.",
  body: `<div class="wrap section"><div class="section-head"><p class="crumbs"><a href="${L("")}">Home</a> / Calculators</p><h1>Calculators</h1><p class="muted">Each one shows its working, so you can check it against a quote.</p></div>
  <div class="tiles"><a class="tile" href="${L("tools/stc-calculator/")}"><h2>STC rebate calculator</h2><p class="muted small">Postcode, system size, install year.</p></a><a class="tile" href="${L("tools/battery-rebate-calculator/")}"><h2>Battery rebate calculator</h2><p class="muted small">Federal tiers plus WA's scheme.</p></a><a class="tile" href="${L("tools/solar-savings-calculator/")}"><h2>Solar savings calculator</h2><p class="muted small">Savings and payback from your bill.</p></a></div></div>`
}, L));

const calcCta = (L) => `<div class="callout">Want this checked against your actual roof? <a href="${L("rebate-quiz/")}">Get a free quote</a> from our installation partner.</div>`;
// Related reading under each calculator, so tools pass visitors (and link equity) on to guides and state pages.
const calcRelated = (L, links) => `<p class="small"><b>Related:</b> ${links.map(([href, text]) => `<a href="${L(href)}">${text}</a>`).join(" · ")}</p>`;

page("tools/stc-calculator/", (L) => layout({
  path: "tools/stc-calculator/", title: `STC Rebate Calculator | ${brand.name}`, description: "Work out how many STCs your solar system creates and what they're worth, by postcode and system size.",
  body: `<div class="wrap"><p class="crumbs" style="padding-top:1.5rem"><a href="${L("")}">Home</a> / <a href="${L("tools/")}">Calculators</a> / STC</p>
  <div class="calc" id="calc-stc"><div class="calc-inputs"><h1 style="font-size:var(--step-2)">STC rebate calculator</h1>
    <div class="field"><label for="stc-postcode">Postcode</label><input id="stc-postcode" inputmode="numeric" maxlength="4" value="4152"></div>
    <div class="range-row"><label for="stc-kw"><b>System size</b> <output data-out="kw"></output></label><input id="stc-kw" type="range" min="3" max="20" step="0.1" value="6.6"></div>
    <div class="field"><label for="stc-year">Install year</label><select id="stc-year"><option value="2026">2026</option><option value="2027">2027</option><option value="2028">2028</option></select></div>
    <p class="small muted">Sample values loaded: a 6.6 kW system in Brisbane.</p></div>
  <div class="stack"><div class="bigfigs"><div class="fig"><div class="k">Rebate</div><div class="v" data-out="value"></div></div><div class="fig"><div class="k">Certificates</div><div class="v" data-out="stcs" style="font-size:1.1rem"></div></div><div class="fig"><div class="k"><span data-out="where"></span></div><div class="v" data-out="zone" style="font-size:1.1rem"></div></div></div>
    <p class="mono small muted" data-out="working"></p>
    <p class="small">The zone is estimated from your postcode. The Clean Energy Regulator sets the exact zone, and your installer's quote uses it. Certificate prices move; this uses ${R.stcLabel}.</p>${calcCta(L)}${calcRelated(L, [["guides/how-solar-rebates-work/", "How solar rebates work"], ["guides/solar-panel-cost/", "Solar panel cost in 2026"], ["rebates/qld/", "Queensland solar rebates"], ["rebates/", "Rebates by state"]])}</div></div></div>`
}, L));

page("tools/battery-rebate-calculator/", (L) => layout({
  path: "tools/battery-rebate-calculator/", title: `Battery Rebate Calculator | ${brand.name}`, description: "Federal Cheaper Home Batteries rebate by battery size and install date, including the 2027 changes, plus WA's battery scheme.",
  body: `<div class="wrap"><p class="crumbs" style="padding-top:1.5rem"><a href="${L("")}">Home</a> / <a href="${L("tools/")}">Calculators</a> / Battery</p>
  <div class="calc" id="calc-battery"><div class="calc-inputs"><h1 style="font-size:var(--step-2)">Battery rebate calculator</h1>
    <div class="range-row"><label for="bat-kwh"><b>Usable capacity</b> <output data-out="kwh"></output></label><input id="bat-kwh" type="range" min="5" max="100" step="0.5" value="13.5"></div>
    <div class="field"><label for="bat-window">When it's installed</label><select id="bat-window">${R.batteryWindows.map((w) => `<option value="${w.id}">${w.label}</option>`).join("")}</select></div>
    <div class="field"><label for="bat-wa">WA battery scheme</label><select id="bat-wa"><option value="">Not in WA</option><option value="synergy">WA, Synergy customer</option><option value="horizon">WA, Horizon Power customer</option></select></div>
    <p class="small muted">Sample values loaded: a 13.5 kWh battery outside WA.</p></div>
  <div class="stack"><div class="bigfigs"><div class="fig"><div class="k">Total rebate</div><div class="v" data-out="total"></div></div><div class="fig"><div class="k">Federal</div><div class="v" data-out="fed"></div></div><div class="fig"><div class="k">WA scheme</div><div class="v" data-out="state"></div></div></div>
    <p class="small"><b data-out="perkwh"></b> of capacity.</p><p class="mono small muted" data-out="working"></p>
    <p class="small">The WA scheme needs the battery to join a virtual power plant. From 1 April 2027 only the first 25 kWh earns a federal rebate and the rate steps down every quarter, as announced on ${R.batteryAnnounced}. The program closes to installs from 1 January 2030.</p>${calcCta(L)}${calcRelated(L, [["guides/battery-rebate-2027/", "The 2027 battery rebate changes"], ["guides/solar-battery-price/", "Battery prices after the rebate"], ["guides/how-to-choose-a-home-battery/", "How to choose a home battery"], ["rebates/wa/", "WA battery rebates"]])}</div></div></div>`
}, L));

page("tools/solar-savings-calculator/", (L) => layout({
  path: "tools/solar-savings-calculator/", title: `Solar Savings Calculator | ${brand.name}`, description: "Estimate yearly savings and payback for solar, with or without a battery, from your quarterly power bill.",
  body: `<div class="wrap"><p class="crumbs" style="padding-top:1.5rem"><a href="${L("")}">Home</a> / <a href="${L("tools/")}">Calculators</a> / Savings</p>
  <div class="calc" id="calc-savings"><div class="calc-inputs"><h1 style="font-size:var(--step-2)">Solar savings calculator</h1>
    <div class="grid-2"><div class="field"><label for="sav-state">State</label><select id="sav-state">${CODES.map((c) => `<option value="${c}"${c === "QLD" ? " selected" : ""}>${R.states[c]}</option>`).join("")}</select></div>
    <div class="field"><label for="sav-bill">Quarterly bill ($)</label><input id="sav-bill" inputmode="decimal" value="650"></div></div>
    <div class="range-row"><label for="sav-kw"><b>Solar size</b> <output data-out="kw"></output></label><input id="sav-kw" type="range" min="3" max="20" step="0.1" value="10"></div>
    <label class="check"><input type="checkbox" id="sav-battery"><span>Add a 13.5 kWh battery</span></label>
    <div class="grid-2"><div class="field"><label for="sav-tariff">Your usage rate (c/kWh)</label><input id="sav-tariff" inputmode="decimal" value="32"></div><div class="field"><label for="sav-fit">Feed-in tariff (c/kWh)</label><input id="sav-fit" inputmode="decimal" value="5"></div></div>
    <p class="small muted">Sample values loaded: a $650 quarterly bill in Queensland.</p></div>
  <div class="stack"><div class="bigfigs"><div class="fig"><div class="k">Yearly saving</div><div class="v" data-out="saving"></div></div><div class="fig"><div class="k">Payback</div><div class="v" data-out="payback"></div></div><div class="fig"><div class="k">Yearly output</div><div class="v" data-out="gen" style="font-size:1.1rem"></div></div><div class="fig"><div class="k">Cost after rebates</div><div class="v" data-out="cost" style="font-size:1.1rem"></div></div></div>
    <p class="small">Assumptions: about $1,000 per kW for solar and $1,050 per kWh for a battery before rebates, a $1.10 daily supply charge, and you use 30% of your solar during the day (70% with a battery). Change the rates above to match your bill.</p>${calcCta(L)}${calcRelated(L, [["guides/is-a-battery-worth-it/", "Is a home battery worth it?"], ["guides/solar-feed-in-tariffs-by-state/", "Feed-in tariffs by state"], ["guides/solar-panel-cost/", "Solar panel cost in 2026"]])}</div></div></div>`
}, L));

page("guides/", (L) => layout({
  path: "guides/", title: `Solar & Battery Guides | ${brand.name}`, description: "Plain-English guides to solar rebates, battery rebates and reading a solar quote.",
  body: `<div class="wrap section"><div class="section-head"><p class="crumbs"><a href="${L("")}">Home</a> / Guides</p><h1>Guides</h1></div>
  <div class="tiles">${guides.map((g) => `<a class="tile" href="${L("guides/" + g.slug + "/")}"><h2>${esc(g.title)}</h2><p class="muted small">${esc(g.description)}</p></a>`).join("")}</div></div>`
}, L));

// Every general guide links to each state's rebate page with descriptive anchor text.
const stateLinks = (L) => `<h2>Rebates where you live</h2><p>The federal rebates are the same everywhere, but state extras and STC zones differ. See the figures for your state:</p><ul>${CODES.map((c) => `<li><a href="${L("rebates/" + stateInfo[c].slug + "/")}">${R.states[c]} solar and battery rebates</a></li>`).join("")}</ul>`;

for (const g of guides) {
  const gl =ld({ "@context": "https://schema.org", "@graph": [
    { "@type": "Article", headline: g.title, description: g.description, datePublished: g.published || brand.published, dateModified: MODIFIED, author: { "@id": brand.domain + "/#org" }, publisher: { "@id": brand.domain + "/#org" }, reviewedBy: reviewer, mainEntityOfPage: brand.domain + `/guides/${g.slug}/`, inLanguage: "en-AU" },
    ...(g.faq || g.pageFaq ? [{ "@type": "FAQPage", mainEntity: (g.faq || g.pageFaq)({ R, money }).map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a.replace(/<[^>]+>/g, "") } })) }] : []),
    crumbsLd([["Home", ""], ["Guides", "guides/"], [g.short, `guides/${g.slug}/`]])
  ] });
  page(`guides/${g.slug}/`, (L) => layout({
    path: `guides/${g.slug}/`, title: `${g.seoTitle || g.title} | ${brand.name}`, description: g.description, jsonld: gl,
    body: `<div class="wrap"><div class="article"><article class="article-body">
      <p class="crumbs"><a href="${L("")}">Home</a> / <a href="${L("guides/")}">Guides</a></p>
      <h1>${esc(g.title)}</h1>${reviewedLine()}${g.html({ R, money, L })}${g.faq ? "" : stateLinks(L)}${sourcesBlock(g.sources)}
    </article><aside class="article-aside"><p class="eyebrow">Your rebate</p>${quizCard()}</aside></div></div>`
  }, L));
}

const STANDARD = [
  { title: "Accredited installer", short: "The person designing and signing off your system holds current Solar Accreditation Australia (SAA) accreditation.", body: "Ask for the installer's SAA accreditation number and check it on the SAA website. Without it, your system can't claim the federal STC or battery rebates." },
  { title: "Approved products", short: "Panels, inverter and battery are on the Clean Energy Council approved lists.", body: "Only listed products are eligible for the federal rebates. The quote should name the exact model of each, not just a brand." },
  { title: "Installed to the Australian standards", short: "AS/NZS 5033 for solar, AS/NZS 4777 for grid connection and AS/NZS 5139 for batteries.", body: "These are the installation standards electricians work to. Your installer should confirm the system will be installed and certified to them, and you should receive an electrical safety certificate when it's done." },
  { title: "Itemised written quote", short: "System price, STC discount, state rebate and what you pay, each on its own line.", body: "One total hides what's included. A quote that meets the standard lists every component by model and shows each rebate separately, so you can compare it with any other quote." },
  { title: "A warranty you can use", short: "A written workmanship warranty from a business with a real trading history.", body: "Product warranties come from the manufacturer. The workmanship warranty comes from the installer and only lasts as long as they do, so check their ABN and how long they've traded." },
  { title: "No pressure", short: "No deadline that isn't real, and your full cooling-off rights explained.", body: "Federal rebates step down on set dates, which is real and worth knowing. A salesperson inventing a deadline isn't. Agreements signed at home usually carry a 10 business day cooling-off period under the Australian Consumer Law." }
];

page("the-standard/", (L) => layout({
  path: "the-standard/", title: `The Solar Standard Checklist`, description: "Six things every solar and battery quote should meet, and the standard our installation partner quotes to.",
  body: `<div class="wrap"><div class="article"><div class="article-body">
    <p class="crumbs"><a href="${L("")}">Home</a> / The Standard</p>
    <h1>The Solar Standard</h1>
    <p class="lead-sm">Six things every solar and battery quote should meet. It's the standard our installation partner quotes and installs to, and you can use it on any quote you get.</p>
    <ol class="std-full">${STANDARD.map((x) => `<li><h2>${esc(x.title)}</h2><p><b>${esc(x.short)}</b></p><p class="muted">${esc(x.body)}</p></li>`).join("")}</ol>
    <h2>How we use it</h2>
    <p>Every quote from this site comes from our installation partner, which has committed to quote and install to this standard. If you think a quote or installation hasn't met it, tell us at ${esc(brand.email)} and we'll take it up with them.</p>
    <div class="callout">The Solar Standard is our own checklist. It isn't an Australian Standard, a government scheme or a certification. The AS/NZS standards named above are published by Standards Australia; we refer to them so you know what to ask for.</div>
  </div><aside class="article-aside"><p class="eyebrow">Your rebate</p>${quizCard()}</aside></div></div>`
}, L));

page("how-it-works/", (L) => layout({
  path: "how-it-works/", title: `How ${brand.name} Works`, description: `How ${brand.name} works and who quotes you.`,
  body: `<div class="wrap"><div class="article"><div class="article-body">
    <h1>How it works</h1>
    <p>${esc(brand.name)} is a solar marketing service. We publish rebate guides and calculators, and when a homeowner asks for a quote we pass their enquiry to our installation partner for a free written quote.</p>
    <h2>What happens to your details</h2>
    <ol><li>You answer the quiz and see your rebate estimate.</li><li>Your name, contact details, address and quiz answers go to our installation partner.</li><li>They call you, usually within one business day, and gives you a free written quote.</li><li>We may call or email you afterwards to check how it went.</li></ol>
    <h2>Your details</h2>
    <p>The rebate check and quote are free. Your details go only to our installation partner, so they are not sold to several companies.</p>
    <h2>Who we work with</h2>
    <p>Quotes and installations are provided by our installation partner, which has committed to <a href="${L("the-standard/")}">The Solar Standard</a>: SAA-accredited installers, products on the Clean Energy Council approved lists, installation to the relevant AS/NZS standards, and itemised written quotes. Your contract is with them, not with us. You'll know who they are as soon as you submit your details, and they're named in our <a href="${L("collection-statement/")}">collection statement</a>.</p>
    <h2>Your choice</h2><p>A quote is free and doesn't commit you to anything. You're welcome to get other quotes too.</p>
  </div><aside class="article-aside">${quizCard()}</aside></div></div>`
}, L));

page("thank-you/", (L) => layout({
  path: "thank-you/", noindex: true, title: `Thanks | ${brand.name}`, description: "Your enquiry has been received.",
  body: `<div class="wrap"><div class="article"><div class="article-body">
    <h1>Thanks<span id="ty-name"></span>. Your enquiry is in.</h1>
    <p hidden>Estimated rebates: <b class="mono" id="ty-total"></b></p>
    <p class="lead-sm">Your free quote is coming from <b>${esc(brand.partner)}</b>, our installation partner.</p>
    <p>They'll call you, usually within one business day, to confirm a few details and book your quote. We've emailed you a copy of your estimate. The quote is free and you're under no obligation.</p>
    <h2>Save time on the call</h2><p class="muted">These help the installer quote accurately. All optional.</p>
    <form id="followup" class="stack" novalidate>
      <div class="grid-2"><div class="field"><label for="t-roof">Roof</label><select id="t-roof" name="roof"><option value="">Choose</option><option value="tin">Tin / Colorbond</option><option value="tile">Tile</option><option value="flat">Flat or low pitch</option><option value="other">Something else / not sure</option></select></div>
      <div class="field"><label for="t-storeys">Storeys</label><select id="t-storeys" name="storeys"><option value="">Choose</option><option value="1">Single storey</option><option value="2">Two storeys</option><option value="3">Three or more</option></select></div></div>
      <div class="grid-2"><div class="field"><label for="t-phase">Power supply</label><select id="t-phase" name="phase"><option value="">Choose</option><option value="single">Single phase</option><option value="three">Three phase</option><option value="unknown">Not sure</option></select></div>
      <div class="field"><label for="t-call">Best time to call</label><select id="t-call" name="callTime"><option value="">Any time</option><option value="morning">Morning (9 to 12)</option><option value="afternoon">Afternoon (12 to 5)</option><option value="evening">Early evening (5 to 7)</option></select></div></div>
      <div class="field"><label for="t-notes">Anything else the installer should know?</label><textarea id="t-notes" name="notes" rows="3" maxlength="500"></textarea></div>
      <div class="formerror" id="ty-err" hidden></div>
      <button class="btn" type="submit">Send these details</button></form>
    <div class="callout" id="ty-msg" hidden>Thanks. We've added these to your enquiry.</div>
  </div><aside class="article-aside"><div class="tile"><h3>While you wait</h3><p class="small muted">Read what a good quote should include, so you know what to ask.</p><a href="${L("guides/how-to-read-a-solar-quote/")}">How to read a solar quote</a></div></aside></div></div>`
}, L));

const legal = (path, title, html) => page(path, (L) => layout({ path, title: `${title} | ${brand.name}`, description: `${brand.name} ${title.toLowerCase()}.`, body: `<div class="wrap"><div class="article"><div class="article-body"><h1>${title}</h1>${html(L)}</div></div></div>` }, L));

legal("collection-statement/", "Collection statement", (L) => `
<p>${esc(brand.legalName)} (ABN ${esc(brand.abn)}), trading as ${esc(brand.name)}, collects your name, phone number, email, address and quiz answers when you ask for a quote.</p>
<p>We collect them so we can estimate your rebates and pass your enquiry to our installation partner, ${esc(brand.partner)}. We disclose them to ${esc(brand.partner)}, who will contact you about a quote, and to the service providers that run our website, email and customer records. Some of these providers store data outside Australia, including in the United States.</p>
<p>We also share a scrambled (hashed) copy of your email and phone with advertising platforms such as Meta and Google so we can measure our ads. They can't read your details from it.</p>
<p>If you don't give us these details we can't arrange a quote. You can ask to see or correct your information, or make a complaint, by emailing ${esc(brand.email)}. Our <a href="${L("privacy/")}">privacy policy</a> has the detail.</p>`);

legal("privacy/", "Privacy policy", (L) => `
<p>${esc(brand.legalName)} (ABN ${esc(brand.abn)}) runs ${esc(brand.name)}. This policy explains how we handle personal information under the Privacy Act 1988 (Cth).</p>
<h2>What we collect</h2><ul><li>Contact details you give us: name, mobile, email and address.</li><li>Your quiz answers: what you want installed, whether you own the home, your bill range and timeframe, and anything you add after submitting.</li><li>How you found us: campaign tags, the page you landed on, and advertising cookies if you allow them.</li></ul>
<h2>Why we collect it</h2><ul><li>To estimate your rebates.</li><li>To pass your enquiry to our installation partner, ${esc(brand.partner)}, who contacts you about a quote.</li><li>To check the service worked, improve our website, and measure our advertising.</li></ul>
<h2>Who we share it with</h2><ul><li>Our installation partner, ${esc(brand.partner)}.</li><li>Service providers that host our website and run our email and customer records.</li><li>Advertising platforms (Meta, Google), which receive a hashed version of your email and phone for ad measurement.</li></ul>
<p>Some providers store data overseas, including in the United States. We take reasonable steps to make sure they protect it.</p>
<h2>Marketing</h2><p>We'll only contact you about your enquiry unless you agree to more. You can opt out of any message by replying STOP or using the unsubscribe link.</p>
<h2>Access, correction and complaints</h2><p>Email ${esc(brand.email)} to see or correct your information, or to complain. If you're not satisfied with our response, you can contact the Office of the Australian Information Commissioner at oaic.gov.au.</p>`);

legal("terms/", "Terms of use", () => `
<p>${esc(brand.name)} gives general information about solar and battery rebates. It isn't financial advice, and it isn't a quote.</p>
<p>Rebate estimates use typical system sizes and published program rules as at ${R.asAt}. Certificate prices, program rules and eligibility change. Your installer confirms the exact rebate and price in writing after assessing your home.</p>
<p>Quotes and installations are provided by our installation partner, ${esc(brand.partner)}, not by us. Your contract is with ${esc(brand.partner)}, and the Australian Consumer Law, including your cooling-off rights, applies to that contract.</p>`);

page("404.html", (L) => layout({ path: "404.html", noindex: true, title: `Page Not Found | ${brand.name}`, description: "Page not found.",
  body: `<div class="wrap section stack"><h1>We can't find that page</h1><p><a href="${L("")}">Go to the home page</a> or <a href="${L("rebate-quiz/")}">check your rebate</a>.</p></div>` }, L));

// ---------- write ----------
for (const p of pages) {
  const L = makeLink(p.path.endsWith(".html") ? "" : p.path);
  const file = p.path.endsWith(".html") ? join(OUT, p.path) : join(OUT, p.path, "index.html");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, p.render(L));
}
if (!PREVIEW) {
  const urls = pages.filter((p) => !p.path.startsWith("quote/") && !["thank-you/", "404.html"].includes(p.path)).map((p) => `<url><loc>${brand.domain}/${p.path}</loc><lastmod>${MODIFIED}</lastmod></url>`).join("");
  writeFileSync(join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`);
  // Search and AI assistants are welcome on the guides and rebate pages; ad landing pages and thank-you stay out
  const bots = ["*", "Googlebot", "Bingbot", "OAI-SearchBot", "ChatGPT-User", "GPTBot", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot", "Applebot-Extended"];
  writeFileSync(join(OUT, "robots.txt"), bots.map((b) => `User-agent: ${b}\nAllow: /\nDisallow: /thank-you/\nDisallow: /quote/\n`).join("\n") + `\nSitemap: ${brand.domain}/sitemap.xml\n`);
  const idx = pages.filter((p) => !p.path.startsWith("quote/") && !["thank-you/", "404.html"].includes(p.path));
  const titleOf = (p) => { const m = p.render(makeLink(p.path)).match(/<title>([^<]*)<\/title>/); return m ? m[1].replace(` | ${brand.name}`, "").replace(/&amp;/g, "&") : p.path; };
  writeFileSync(join(OUT, "llms.txt"), `# ${brand.name}

> ${brand.name} (${brand.domain.replace("https://", "")}) publishes Australian solar and battery rebate guides and calculators, worked out by postcode, and passes quote requests to one installation partner. It is a private marketing service operated by ${brand.legalName} (ABN ${brand.abn}), not a government body. Figures are as at ${R.asAt}, with STCs valued at ${R.stcLabel}.

Key facts as at ${R.asAt}:
- Federal battery rebate (Cheaper Home Batteries): ${R.currentWindow().factor} STCs per usable kWh on the first 14 kWh, 60% of that from 14 to 28 kWh, 15% from 28 to 50 kWh; minimum 5 kWh. Steps down to ${(R.nextWindow(R.currentWindow()) || R.currentWindow()).factor} on ${nextStep}. ${R.scheduleText} The install date sets the rate.
- Federal solar rebate (STCs): system kW x zone rating x deeming years (${R.deeming[R.yearOf(R.ymd())]} for installs in ${R.yearOf(R.ymd())}). South-east Queensland is zone 3.
- Queensland: no state rebate for owner-occupiers (Battery Booster closed). Landlords can get $2,500 to $3,500 towards solar through Supercharged Solar for Renters, applying before installation.
- South Australia: Home Battery Scheme closed. Some households can get a REPS incentive for joining an approved virtual power plant; the amount is set by the provider and paid after connection.

## Rebates and guides
${idx.filter((p) => /^(rebates|guides)\//.test(p.path)).map((p) => `- [${titleOf(p)}](${brand.domain}/${p.path})`).join("\n")}

## Calculators
${idx.filter((p) => /^tools\/./.test(p.path)).map((p) => `- [${titleOf(p)}](${brand.domain}/${p.path})`).join("\n")}

## About
- [How it works](${brand.domain}/how-it-works/)
- [The Solar Standard checklist](${brand.domain}/the-standard/)
- [Collection statement](${brand.domain}/collection-statement/)

## Official sources
${Object.values(officialSources).map((x) => `- [${x.title}](${x.url})`).join("\n")}
`);
}
console.log(`Built ${pages.length} pages into ${OUT}/`);
