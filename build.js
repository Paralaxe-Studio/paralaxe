#!/usr/bin/env node
/**
 * Gerador estático do site (sem dependências além das fontes).
 * Lê site.config.js + content/*.js e escreve a pasta dist/.
 *   npm run build
 */
const fs = require("fs");
const path = require("path");
const cfg = require("./site.config.js");
const { cidade } = require("./cidade.js");

const ROOT = __dirname;
const DIST = path.join(ROOT, "docs"); // "docs" porque o GitHub Pages publica a partir dessa pasta

/* ---------- utilidades ---------- */
const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const jsonEsc = (s) => JSON.stringify(String(s)).slice(1, -1);
const hexRgb = (h) => {
  const n = parseInt(h.replace("#", ""), 16);
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
};
const kebab = (s) => s.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase());

function contactLabel() {
  if (cfg.contact.email) return cfg.contact.email;
  const d = String(cfg.contact.whatsapp).replace(/\D/g, "");
  const m = d.match(/^(\d{2})(\d{2})(\d{5})(\d{4})$/);
  return m ? `+${m[1]} (${m[2]}) ${m[3]}-${m[4]}` : d;
}

function loadContent(lang) {
  const file = require.resolve(`./content/${lang}.js`);
  delete require.cache[file];
  let raw = JSON.stringify(require(file));
  raw = raw
    .replace(/\{seoBrand\}/g, jsonEsc(cfg.brand.seoName))
    .replace(/\{brand\}/g, jsonEsc(cfg.brand.name))
    .replace(/\{legalName\}/g, jsonEsc(cfg.brand.legalName))
    .replace(/\{email\}/g, jsonEsc(contactLabel()));
  return JSON.parse(raw);
}

function write(rel, data) {
  const f = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, data);
}

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name);
    const d = path.join(dst, e.name);
    if (e.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

/* ---------- ícones ---------- */
const I = (body, extra = "") =>
  `<svg class="ico" ${extra} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
const ICONS = {
  system: I('<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M3 9h18M8 21h8M12 18v3"/><path d="M7 13h3M13 13h4"/>'),
  site: I('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>'),
  game: I('<rect x="2.5" y="7" width="19" height="11" rx="4"/><path d="M7 10.5v4M5 12.5h4M15.5 11.5h.01M18 13.5h.01"/>'),
  tailor: I('<path d="M4 20l4-1 11-11a2.1 2.1 0 0 0-3-3L5 16l-1 4z"/><path d="M14 7l3 3"/>'),
  shield: I('<path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6l8-3z"/><path d="M8.5 12l2.5 2.5L15.5 10"/>'),
  lock: I('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3M12 15v2"/>'),
  chat: I('<path d="M4 5h16v11H9l-5 4V5z"/><path d="M8 9.5h8M8 12.5h5"/>'),
  toggle: I('<rect x="2.5" y="7" width="19" height="10" rx="5"/><circle cx="16.5" cy="12" r="2.6"/>'),
  server: I('<rect x="3" y="4" width="18" height="6" rx="1.5"/><rect x="3" y="14" width="18" height="6" rx="1.5"/><path d="M7 7h.01M7 17h.01M12 7h5M12 17h5"/>'),
  mobile: I('<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>'),
  bot: I('<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01M9.5 16.5h5M2 13v3M22 13v3"/><circle cx="12" cy="3.5" r="1"/>'),
  bolt: I('<path d="M13 2.5L4.5 13.5H11l-1 8 8.5-11H12l1-8z"/>'),
  arrow: I('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  mail: I('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/>'),
  check: I('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  globe: I('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>'),
  wa: `<svg class="ico ico-wa" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>`,
};

/* ---------- logo tipográfica provisória ---------- */
function logo(t) {
  if (cfg.brand.logoMark) {
    const word = cfg.brand.logoWord
      ? `<img class="logo-wordimg" src="ASSETS/${esc(cfg.brand.logoWord)}" alt="${esc(cfg.brand.name)}" width="305" height="25">`
      : `<span class="logo-word">${esc(cfg.brand.name.toUpperCase())}</span>`;
    return `<img class="logo-mark" src="ASSETS/${esc(cfg.brand.logoMark)}" alt="" width="39" height="30">${word}`;
  }
  return `<span class="logo-word">${esc(cfg.brand.name.toUpperCase())}</span><span class="logo-dot" aria-hidden="true"></span>`;
}

/* ---------- mockups (HTML/CSS puro, dados fictícios) ---------- */
function frame(label, title, inner, cls) {
  return `<div class="mock ${cls}" role="img" aria-label="${esc(label)}">
    <div class="mock-bar" aria-hidden="true"><i></i><i></i><i></i><span>${esc(title)}</span></div>
    <div class="mock-body" aria-hidden="true">${inner}</div>
  </div>`;
}

function mockSalon(t, label) {
  const m = t.projects.mock.salon;
  const hours = ["09:00", "11:00", "13:00", "15:00"];
  // [top%, height%, cor(1-3), serviço, cliente]
  const cols = [
    [[6, 20, 1, 0, 0], [52, 24, 3, 4, 1]],
    [[30, 22, 2, 1, 2], [62, 26, 1, 2, 3]],
    [[14, 30, 3, 3, 4], [50, 20, 2, 5, 5]],
  ];
  let n = 0;
  const colsHtml = cols
    .map(
      (c, ci) =>
        `<div class="m-col"><div class="m-day"><span class="av a${ci}"></span>${esc(m.pros[ci])}</div><div class="m-track">${c
          .map(([top, h, col, s, cl]) => {
            const drag = ci === 1 && s === 1 ? " drag" : "";
            return `<span class="blk c${col}${drag}" style="--t:${top}%;--h:${h}%;--i:${n++}"><b>${esc(m.services[s])}</b><em>${esc(m.clients[cl])}</em></span>`;
          })
          .join("")}</div></div>`
    )
    .join("");
  const gutter = `<div class="m-hours" aria-hidden="true">${hours.map((h) => `<span>${h}</span>`).join("")}</div>`;
  const inner = `<div class="m-side"><b></b><b class="on"></b><b></b><b></b><b></b></div>
    <div class="m-main"><div class="m-head"><strong>${esc(m.title)}</strong><span class="m-pill"></span></div><div class="m-cal">${gutter}<div class="m-week">${colsHtml}</div></div></div>`;
  return frame(label, m.title, inner, "mock-salon");
}

function mockAuto(t, label) {
  const m = t.projects.mock.auto;
  const tiles = m.kpis
    .map((k, i) => `<div class="a-tile" style="--i:${i}"><span>${esc(k)}</span><i></i></div>`)
    .join("");
  const plates = ["ABC-1D23", "FGH-4I56", "JKL-7M89"];
  const counts = [3, 1, 2, 3, 9];
  const rows = m.stages
    .map(
      (s, i) =>
        `<div class="a-row" style="--i:${i + 3}"><span class="a-chip s${i}">${esc(s)}</span><span class="a-bar"><i style="--w:${20 + counts[i] * 8}%"></i></span><b>${counts[i]}</b></div>`
    )
    .join("");
  const ready = plates.map((p, i) => `<span class="a-plate" style="--i:${i + 8}">${p}</span>`).join("");
  const inner = `<div class="m-side"><b></b><b></b><b class="on"></b><b></b><b></b></div>
    <div class="m-main"><div class="m-head"><strong>${esc(m.title)}</strong><span class="m-pill"></span></div>
    <div class="a-tiles">${tiles}</div>
    <div class="a-grid"><div class="a-stages">${rows}</div><div class="a-ready">${ready}</div></div></div>`;
  return frame(label, m.title, inner, "mock-auto");
}

function mockPharmacy(t, label) {
  const m = t.projects.mock.pharmacy;
  const lots = ["L-0412", "L-0415", "L-0420"];
  const widths = [86, 22, 64];
  const tiles = m.kpis
    .map((k, i) => `<div class="a-tile" style="--i:${i}"><span>${esc(k)}</span><i></i></div>`)
    .join("");
  const rows = m.rows
    .slice(0, 3)
    .map(
      (r, i) =>
        `<div class="p-row" style="--i:${i + 3}"><span>${esc(r)}</span><span class="p-mono">${lots[i]}</span><span class="p-bar"><i style="--w:${widths[i]}%"></i></span><span class="p-chip${i === 1 ? " warn" : ""}">${esc(m.status[i])}</span></div>`
    )
    .join("");
  const head = m.head.map((h) => `<span>${esc(h)}</span>`).join("");
  const inner = `<div class="m-side"><b></b><b></b><b></b><b class="on"></b><b></b></div>
    <div class="m-main"><div class="m-head"><strong>${esc(m.title)}</strong><span class="m-pill"></span></div>
    <div class="a-tiles t3">${tiles}</div>
    <div class="p-table"><div class="p-row p-th">${head}</div>${rows}</div></div>`;
  return frame(label, m.title, inner, "mock-pharmacy");
}

function mockCrm(t, label) {
  const m = t.projects.mock.crm;
  const layout = [
    [[0, 62], [1, 38], [2, 80]],
    [[3, 54], [4, 90]],
    [[5, 40]],
  ];
  let n = 0;
  const cols = m.stages
    .slice(0, 3)
    .map(
      (name, ci) =>
        `<div class="k-col"><div class="k-head"><span class="k-dot d${ci}"></span>${esc(name)}</div>${layout[ci]
          .map(([av, w]) => `<div class="k-card c${ci}" style="--i:${n++}"><span class="k-lines"><i style="width:${w}%"></i><i></i></span><span class="k-foot"><em class="k-pill"></em><span class="f-av a${av % 3}"></span></span></div>`)
          .join("")}</div>`
    )
    .join("");
  const inner = `<div class="m-side"><b></b><b class="on"></b><b></b><b></b><b></b></div>
    <div class="m-main"><div class="m-head"><strong>${esc(m.title)}</strong><span class="m-pill"></span></div><div class="k-board">${cols}</div></div>`;
  return frame(label, m.title, inner, "mock-crm");
}

const MOCKS = { salon: mockSalon, auto: mockAuto, pharmacy: mockPharmacy, crm: mockCrm };

const cfgName = () => cfg.brand.name;

/* ---------- partes da página ---------- */
function head(t, ctx) {
  const { lang, up, canonical, alt, title, description, jsonld } = ctx;
  const fontPre = ["space-grotesk-latin-700-normal", "inter-latin-400-normal"]
    .map((f) => `<link rel="preload" href="${up}assets/fonts/${f}.woff2" as="font" type="font/woff2" crossorigin>`)
    .join("\n");
  const alts = alt
    .map((a) => `<link rel="alternate" hreflang="${a.lang}" href="${a.href}">`)
    .join("\n")
    .concat(`\n<link rel="alternate" hreflang="x-default" href="${alt[0].xdefault}">`);
  return `<!doctype html>
<html lang="${t.htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="${cfg.colors.bg}">
<link rel="canonical" href="${canonical}">
${alts}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(cfg.brand.seoName)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:locale" content="${t.ogLocale}">
<meta property="og:image" content="${cfg.siteUrl.replace(/\/$/, "")}/assets/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
${cfg.brand.logoMark ? `<link rel="icon" type="image/png" sizes="64x64" href="${up}assets/favicon.png">\n<link rel="apple-touch-icon" href="${up}assets/apple-touch-icon.png">` : `<link rel="icon" type="image/svg+xml" href="${up}assets/favicon.svg">`}
${fontPre}
<link rel="stylesheet" href="${up}assets/fonts.css">
<link rel="stylesheet" href="${up}assets/style.css">
<style>:root{${Object.entries(cfg.colors)
    .map(([k, v]) => `--${kebab(k)}:${v}`)
    .join(";")};--accent-rgb:${hexRgb(cfg.colors.accent)};--warm-rgb:${hexRgb(cfg.colors.warm)};--bg-rgb:${hexRgb(cfg.colors.bg)};--surface-rgb:${hexRgb(cfg.colors.surface)};--border-rgb:${hexRgb(cfg.colors.border)};--f-display:'${cfg.fonts.display}',system-ui,sans-serif;--f-body:'${cfg.fonts.body}',system-ui,sans-serif}</style>
<script type="application/ld+json">${JSON.stringify(jsonld)}</script>
</head>`;
}

function header(t, ctx) {
  const { homeHref, anchor, switchHref } = ctx;
  const links =
    `<a class="nav-one" href="${anchor(t.one.id)}">${esc(t.one.nav)}<span class="nav-new">${esc(t.one.navBadge)}</span></a>` +
    t.nav.map((n) => `<a href="${anchor(n.id)}">${esc(n.label)}</a>`).join("");
  return `<a class="skip" href="#main">${esc(t.ui.skip)}</a>
<header class="site-header" id="top">
  <div class="wrap bar">
    <a class="logo" href="${homeHref}" aria-label="${esc(cfg.brand.name)} — ${esc(t.ui.home)}">${logo(t).replace(/ASSETS\//g, ctx.up + "assets/")}</a>
    <nav class="nav" id="nav" aria-label="Principal">
      ${links}
      <a class="btn btn-sm nav-cta" href="${anchor("contato")}">${esc(t.cta)}</a>
    </nav>
    <div class="bar-end">
      ${cfg.one.appUrl ? `<a class="btn btn-sm bar-try" href="${esc(cfg.one.appUrl.replace(/\/$/, "") + cfg.one.signupPath)}?utm_source=site&amp;utm_medium=topo" aria-label="${esc(t.one.navTryLabel)}" tabindex="-1">${esc(t.one.navTry)}</a>` : ""}
      <a class="lang" href="${switchHref}" hreflang="${t.lang === "pt" ? "en" : "pt"}" lang="${t.lang === "pt" ? "en" : "pt"}" data-lang-switch="${t.lang === "pt" ? "en" : "pt"}" aria-label="${esc(t.ui.switchLabel)}">${ICONS.globe}<span>${esc(t.ui.switchCode)}</span></a>
      <button class="burger" type="button" aria-controls="nav" aria-expanded="false" aria-label="${esc(t.ui.menu)}" data-open="${esc(t.ui.menu)}" data-close="${esc(t.ui.menuClose)}"><span></span><span></span></button>
    </div>
  </div>
</header>`;
}

function sectionHead(eyebrow, title, intro) {
  return `<div class="sec-head" data-reveal>
    <p class="eyebrow">${esc(eyebrow)}</p>
    <h2>${esc(title)}</h2>
    ${intro ? `<p class="lead">${esc(intro)}</p>` : ""}
  </div>`;
}

/* ---------- Paralaxe One: o app de gestão, com troca de ramo e planos ---------- */
function oneLinks(o, niche, plan) {
  if (cfg.one.appUrl) {
    const base = cfg.one.appUrl.replace(/\/$/, "") + cfg.one.signupPath;
    // utm: o painel da Paralaxe mostra quantos cadastros vieram do site, e de qual parte.
    return `${base}?nicho=${encodeURIComponent(niche.key)}${plan ? `&plano=${plan.key}` : ""}&utm_source=site&utm_medium=${plan ? "planos" : "ramos"}`;
  }
  const msg = plan ? o.waPlan.replace("{plan}", plan.name) : o.waMessage.replace("{niche}", niche.name);
  return `https://wa.me/${cfg.contact.whatsapp}?text=${encodeURIComponent(msg)}`;
}

function oneScreen(o, n) {
  const stats = n.stats.map(([k, v], i) => `<div class="os-stat"><span data-one="stat${i}k">${esc(k)}</span><b data-one="stat${i}v">${esc(v)}</b></div>`).join("");
  const rows = n.list
    .map(([a, b, c], i) => `<li><span class="os-time" data-one="row${i}a">${esc(a)}</span><span class="os-who"><b data-one="row${i}b">${esc(b)}</b><small data-one="row${i}c">${esc(c)}</small></span></li>`)
    .join("");
  const bars = [42, 64, 50, 78, 58, 90, 72].map((v, i) => `<i style="--h:${v}%;--i:${i}"></i>`).join("");
  return `<div class="dev-laptop">
      <div class="os-screen os-screen-real">
        <img data-one-tela src="ASSETS/one-telas/${esc(n.key)}.webp" alt="" width="1440" height="900" loading="lazy" decoding="async">
      </div>
      <div class="dev-base"></div>
    </div>
    <div class="dev-phone">
      <div class="op-notch"></div>
      <div class="op-screen">
        <div class="op-top"><strong>${esc(o.today)}</strong><img src="ASSETS/one-mark.svg" alt="" width="20" height="20"></div>
        <div class="op-hero"><span data-one="stat0k">${esc(n.stats[0][0])}</span><b data-one="stat0v">${esc(n.stats[0][1])}</b></div>
        <ul class="op-list">${n.list.map(([a, b, c], i) => `<li><span data-one="row${i}a">${esc(a)}</span><b data-one="row${i}b">${esc(b)}</b><small data-one="row${i}c">${esc(c)}</small></li>`).join("")}</ul>
        <div class="op-nav"><i class="on"></i><i></i><i></i><i></i></div>
      </div>
    </div>`;
}

function one(t, ctx) {
  const o = t.one;
  const n0 = o.niches[0];
  const tabs = o.niches
    .map((n, i) => `<button type="button" role="tab" id="one-tab-${n.key}" aria-controls="one-stage" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-niche="${n.key}" style="--c:${n.color}"><i aria-hidden="true"></i>${esc(n.name)}</button>`)
    .join("");
  const data = o.niches.map((n) => ({ ...n, href: oneLinks(o, n) }));
  const plans = o.plans
    .map((p, i) => `<article class="plan${p.popular ? " plan-pop" : ""}" data-reveal style="--d:${i * 90}ms">
      ${p.popular ? `<span class="plan-flag">${esc(o.popular)}</span>` : ""}
      <div class="plan-head">
        <h3>${esc(p.name)}</h3>
        <p class="plan-for">${esc(p.for)}</p>
      </div>
      <div class="plan-price-box">
        <p class="plan-price"><span class="cur">R$</span><b><span class="bill-m">${esc(p.price)}</span><span class="bill-y">${esc(p.annual)}</span></b><span class="per">${esc(o.perMonth)}</span></p>
        <p class="plan-annual"><span class="bill-m">${esc(o.monthlyNote.replace("{v}", p.annual))}</span><span class="bill-y">${esc(o.yearlyNote.replace("{v}", p.price))}</span></p>
      </div>
      <a class="btn ${p.popular ? "" : "btn-ghost"} plan-cta" href="${esc(oneLinks(o, n0, p))}" data-plan="${p.key}" target="_blank" rel="noopener">${esc(o.choose.replace("{plan}", p.name))}</a>
      <p class="plan-trial">${esc(o.trialNote)}</p>
      <p class="plan-inherit">${esc(i > 0 ? o.inherits.replace("{plan}", o.plans[i - 1].name) : o.includes)}</p>
      <ul>${(p.top || p.items).map((x) => `<li>${ICONS.check}<span>${/^Ruby AI/.test(x) ? `<b class="ruby-tag">Ruby AI</b>${esc(x.slice(7))}` : esc(x)}</span></li>`).join("")}</ul>
    </article>`)
    .join("");
  const cell = (v) => v === true ? `<span class="cmp-yes" title="${esc(o.yes)}">${ICONS.check}<span class="sr-only">${esc(o.yes)}</span></span>`
    : v === false ? `<span class="cmp-no" aria-label="${esc(o.no)}">–</span>` : `<b>${esc(v)}</b>`;
  const compare = o.compare ? `<details class="plan-compare" data-reveal>
        <summary><span>${esc(o.compareTitle)}</span>${ICONS.arrow}</summary>
        <div class="cmp-scroll"><table class="cmp">
          <thead><tr><th scope="col">${esc(o.compareFeature)}</th>${o.plans.map((p) => `<th scope="col"${p.popular ? ' class="cmp-pop"' : ""}>${esc(p.name)}</th>`).join("")}</tr></thead>
          ${o.compare.map((g) => `<tbody><tr class="cmp-group"><th scope="rowgroup" colspan="${o.plans.length + 1}"><span>${esc(g.group)}</span></th></tr>${g.rows.map(([label, ...vals]) => `<tr><th scope="row">${esc(label)}</th>${vals.map((v, k) => `<td${o.plans[k].popular ? ' class="cmp-pop"' : ""}>${cell(v)}</td>`).join("")}</tr>`).join("")}</tbody>`).join("")}
        </table></div>
      </details>` : "";
  return `<section class="one" id="${o.id}" aria-labelledby="h-one" style="--na:${n0.color}">
  <div class="one-slab">
    <svg class="one-ring" viewBox="0 0 512 512" aria-hidden="true"><path d="M 370.1 289.5 A 124 124 0 1 1 290.4 151.5" fill="none" stroke-width="52"/><polygon points="196,334 270,282 446,78 368,78"/></svg>
    <div class="wrap">
      <div class="one-head" data-reveal>
        <p class="one-kicker"><img src="${ctx.up}assets/one-mark.svg" alt="" width="44" height="44"><span><b>Paralaxe One</b>${esc(o.kicker)}</span></p>
        <h2 id="h-one">${esc(o.title)}</h2>
        <p class="one-sub">${esc(o.sub)}</p>
      </div>
      <p class="one-pick-label" id="one-pick-label" data-reveal>${esc(o.pickLabel)}</p>
      <div class="one-pick" role="tablist" aria-labelledby="one-pick-label" data-reveal>${tabs}</div>
      <div class="one-stage" id="one-stage" role="tabpanel" aria-labelledby="one-tab-${n0.key}">
        <div class="one-devices" aria-hidden="true" data-reveal>${oneScreen(o, n0).replace(/ASSETS\//g, ctx.up + "assets/")}</div>
        <div class="one-ready" data-reveal style="--d:120ms" aria-live="polite">
          <h3>${esc(o.readyTitle)} <span data-one="name">${esc(n0.name)}</span></h3>
          <ul data-one="ready">${n0.ready.map((x) => `<li>${ICONS.check}<span>${esc(x)}</span></li>`).join("")}</ul>
          <p class="one-meta">${esc(o.setup)}</p>
          <div class="one-actions">
            <a class="btn btn-dark" data-one="try" href="${esc(data[0].href)}" target="_blank" rel="noopener"><span>${esc(o.ctaTry)}</span>${ICONS.arrow}</a>
            <a class="one-link" href="#planos">${esc(o.ctaPlans)}</a>
          </div>
          <p class="one-trial">${ICONS.check}${esc(o.trial)} · ${esc(o.devices)}</p>
        </div>
      </div>
      <p class="one-note">${esc(o.mockNote)}</p>
    </div>
    <script type="application/json" id="one-data">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>
  </div>
  ${oneRuby(o)}
  <div class="one-plans" id="planos">
    <div class="wrap">
      ${sectionHead(o.plansKicker, o.plansTitle, o.plansSub)}
      <div class="bill" role="radiogroup" aria-label="${esc(o.billLabel)}" data-reveal>
        <button type="button" role="radio" aria-checked="true" data-bill="m">${esc(o.billMonthly)}</button>
        <button type="button" role="radio" aria-checked="false" data-bill="y">${esc(o.billYearly)} <span class="bill-save">${esc(o.billSave)}</span></button>
      </div>
      <div class="plans" data-billing="m">${plans}</div>
      ${compare}
      <ul class="plan-fine" data-reveal>${o.fine.map((x) => `<li>${ICONS.check}${esc(x)}</li>`).join("")}</ul>
    </div>
  </div>
  ${oneInstall(o, ctx)}
  ${oneFaq(o)}
  ${t.lang === "pt" ? oneCalcAtalho(ctx) : ""}
</section>`;
}

/* ---------- Ruby AI: a agente do app (mesma gema do app, desenhada aqui) ---------- */
function rubyGem() {
  const G = [22, 40, 58, 79, 100, 121, 142, 160, 178].map((x) => [x, 78]);
  const M = [62, 81, 100, 119, 138].map((x) => [x, 40]);
  const CU = [100, 172];
  const MX = G.map(([x]) => [100 + (x - 100) * 0.42, 126]);
  const coroa = [];
  let i = 0, j = 0;
  while (i < G.length - 1 || j < M.length - 1) {
    const pg = i < G.length - 1 ? G[i + 1][0] : Infinity, pm = j < M.length - 1 ? M[j + 1][0] : Infinity;
    if (pg <= pm + 8 && i < G.length - 1) { coroa.push([G[i], M[j], G[i + 1]]); i++; } else { coroa.push([G[i], M[j], M[j + 1]]); j++; }
  }
  const pav = [];
  for (let k = 0; k < G.length - 1; k++) pav.push([G[k], G[k + 1], MX[k + 1]], [G[k], MX[k + 1], MX[k]], [MX[k], MX[k + 1], CU]);
  const luz = (pts, idx, baixo, ang) => {
    const cx = pts.reduce((a, p) => a + p[0], 0) / 3, cy = pts.reduce((a, p) => a + p[1], 0) / 3;
    const k = Math.cos(ang - Math.atan2(cy - 95, cx - 100));
    const l = Math.min(86, Math.max(10, (baixo ? 30 : 48) + 20 * k + 9 * Math.cos(ang * 1.7 + idx * 1.3)));
    return `hsl(${(338 + (baixo ? -5 : 5) + k * 7).toFixed(1)} 88% ${l.toFixed(1)}%)`;
  };
  const f = [...coroa.map((p) => [p, false]), ...pav.map((p) => [p, true])];
  const pts = (p) => p.map((q) => q.join(",")).join(" ");
  const base = f.map(([p, b], k) => `<polygon points="${pts(p)}" fill="${luz(p, k, b, -2.2)}"/>`).join("");
  const brilho = f.map(([p, b], k) => `<polygon class="rg-f" points="${pts(p)}" fill="${luz(p, k, b, 0.9)}" style="animation-delay:${(((k * 7) % 23) * 0.18).toFixed(2)}s"/>`).join("");
  const C = "62,40 138,40 178,78 100,172 22,78";
  const E = "M0,-7 C1,-1 1,-1 7,0 C1,1 1,1 0,7 C-1,1 -1,1 -7,0 C-1,-1 -1,-1 0,-7Z";
  return `<svg class="ruby-gem" viewBox="0 0 200 200" aria-hidden="true">
    <defs><clipPath id="rg-c"><polygon points="${C}"/></clipPath>
      <radialGradient id="rg-a"><stop offset="0" stop-color="#ff2d6f" stop-opacity=".55"/><stop offset="1" stop-color="#ff2d6f" stop-opacity="0"/></radialGradient>
      <radialGradient id="rg-m"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".38" stop-color="#ff5c93" stop-opacity=".7"/><stop offset="1" stop-color="#ff5c93" stop-opacity="0"/></radialGradient>
      <linearGradient id="rg-r" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <filter id="rg-l" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    <circle class="rg-aura" cx="100" cy="102" r="92" fill="url(#rg-a)"/>
    <g stroke="rgba(255,220,235,.32)" stroke-width=".6" stroke-linejoin="round">${base}</g><g stroke="none">${brilho}</g>
    <g clip-path="url(#rg-c)"><circle class="rg-m" cx="100" cy="100" r="48" fill="url(#rg-m)"/><rect class="rg-r" x="-70" y="20" width="56" height="170" fill="url(#rg-r)"/></g>
    <polygon points="${C}" fill="none" stroke="rgba(255,235,242,.85)" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M66 44 H134" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-linecap="round"/>
    <g filter="url(#rg-l)"><g class="rg-mira"><g class="rg-olhar">
      <g class="rg-olhos" fill="#fff"><rect x="76" y="88" width="13" height="22" rx="6.5"/><rect x="111" y="88" width="13" height="22" rx="6.5"/></g>
      <g class="rg-feliz" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"><path d="M75 103 Q82 92 89 103"/><path d="M111 103 Q118 92 125 103"/></g>
    </g></g></g>
    ${[[30, 42], [172, 56], [166, 150], [34, 140], [100, 14], [188, 108], [12, 96]].map(([x, y], k) => `<g transform="translate(${x} ${y})"><path class="rg-s${k > 1 ? " rg-s-extra" : ""}" d="${E}" fill="#fed301" style="animation-delay:${k * 0.6}s"/></g>`).join("")}
  </svg>`;
}

function oneRuby(o) {
  const r = o.ruby;
  if (!r) return "";
  return `<div class="ruby-sec" id="ruby-ai">
    <div class="wrap ruby-grid">
      <div class="ruby-copy" data-reveal>
        <p class="eyebrow ruby-eyebrow">${esc(r.kicker)}</p>
        <h2>${esc(r.title)}</h2>
        <p class="lead">${esc(r.sub)}</p>
        <ul class="ruby-list">${r.items.map(([b, x]) => `<li>${ICONS.check}<span><b>${esc(b)}</b> ${esc(x)}</span></li>`).join("")}</ul>
        <p class="ruby-plan">${esc(r.plan)}</p>
      </div>
      <div class="ruby-demo" data-reveal style="--d:120ms" aria-hidden="true">
        ${rubyGem()}
        <div class="ruby-card">
          <p class="rc-k">${esc(r.demo.month)}</p>
          <div class="rc-top">
            <div class="rc-ring" style="--p:${r.demo.score}" data-score="${r.demo.score}"><b>${esc(String(r.demo.score))}</b></div>
            <div><p class="rc-band">${esc(r.demo.band)}</p><p class="rc-now">↗ ${esc(r.demo.now)}</p></div>
          </div>
          <ul>${r.demo.todo.map(([x, done]) => `<li class="${done ? "ok" : ""}"><i>${done ? ICONS.check : ""}</i><span>${esc(x)}</span>${done ? `<em>${esc(r.demo.done)}</em>` : `<u>${esc(r.demo.fix)}</u>`}</li>`).join("")}</ul>
          <div class="rc-week"><span>${esc(r.demo.weekLabel)}</span><b>${esc(r.demo.week)}</b><em>${esc(r.demo.weekDelta)}</em></div>
        </div>
        <p class="one-note">${esc(r.demo.note)}</p>
      </div>
    </div>
  </div>`;
}

/* Instalar no celular: vídeo curto (sem som, com legenda) e o mesmo passo a passo em texto, por sistema. */
function oneInstall(o, ctx) {
  const i = o.install;
  if (!i) return "";
  const tabs = i.systems
    .map((s, k) => `<button type="button" role="tab" id="inst-tab-${s.key}" aria-controls="inst-${s.key}" aria-selected="${k === 0}" tabindex="${k === 0 ? 0 : -1}" data-so="${s.key}">${esc(s.name)}</button>`)
    .join("");
  const paineis = i.systems
    .map((s, k) => `<div class="inst-painel" id="inst-${s.key}" role="tabpanel" aria-labelledby="inst-tab-${s.key}"${k === 0 ? "" : " hidden"}>
        <div class="inst-video"><video muted loop playsinline preload="none" width="1080" height="1350" data-poster="${ctx.up}assets/videos/${s.video}-capa.webp" aria-label="${esc(s.label)}"><source src="${ctx.up}assets/videos/${s.video}.mp4" type="video/mp4"></video></div>
        <div class="inst-texto">
          <ol class="inst-passos">${s.steps.map((x) => `<li><span>${esc(x)}</span></li>`).join("")}</ol>
          <p class="inst-dica">${ICONS.check}${esc(s.tip)}</p>
        </div>
      </div>`)
    .join("");
  return `<div class="one-install" id="instalar">
    <div class="wrap">
      ${sectionHead(i.kicker, i.title, i.sub)}
      <div class="inst" data-reveal>
        <div class="inst-tabs" role="tablist" aria-label="${esc(i.tabsLabel)}">${tabs}</div>
        ${paineis}
      </div>
    </div>
  </div>`;
}

/* Dúvidas frequentes: <details> nativo (funciona sem JavaScript e com teclado). */
function oneFaq(o) {
  const f = o.faq;
  if (!f) return "";
  return `<div class="one-faq" id="duvidas">
    <div class="wrap narrow">
      ${sectionHead(f.kicker, f.title)}
      <div class="faq" data-reveal>${f.items
        .map(([q, a]) => `<details><summary><span>${esc(q)}</span><i aria-hidden="true"></i></summary><p>${esc(a)}</p></details>`)
        .join("")}</div>
    </div>
  </div>`;
}

/* Atalho para a ferramenta grátis (só em português). */
function oneCalcAtalho(ctx) {
  const c = require("./content/calculadora.pt.js");
  return `<div class="wrap narrow"><a class="calc-atalho" href="${ctx.calcHref}" data-reveal>
    <span class="calc-atalho-ico" aria-hidden="true">%</span>
    <span><b>${esc(c.atalhoTitulo)}</b><small>${esc(c.atalhoTexto)}</small></span>${ICONS.arrow}
  </a></div>`;
}

function hero(t, ctx) {
  const h = t.hero;
  return `<section class="hero" aria-labelledby="hero-title">
  <canvas class="hero-canvas" aria-hidden="true"></canvas>
  <div class="hero-glow g1" aria-hidden="true"></div><div class="hero-glow g2" aria-hidden="true"></div>
  ${cidade()}
  <div class="wrap hero-grid">
    <div class="hero-copy">
      <a class="announce" href="${ctx.anchor(t.one.id)}" data-reveal><span class="announce-tag">${esc(t.one.announce.tag)}</span><span class="announce-text">${esc(t.one.announce.text)}</span><span class="announce-cta">${esc(t.one.announce.cta)}${ICONS.arrow}</span></a>
      <p class="eyebrow" data-reveal>${esc(h.eyebrow)}</p>
      <h1 id="hero-title" data-reveal style="--d:80ms">${esc(h.title[0])} <span class="grad">${esc(h.title[1])}</span></h1>
      <p class="hero-sub" data-reveal style="--d:160ms">${esc(h.sub)}</p>
      <div class="hero-actions" data-reveal style="--d:240ms">
        <a class="btn" href="${ctx.anchor("contato")}"><span>${esc(t.cta)}</span>${ICONS.arrow}</a>
        <a class="btn btn-ghost" href="${ctx.anchor("sistemas")}">${esc(h.secondary)}</a>
      </div>
      <ul class="chips" data-reveal style="--d:320ms">${h.chips.map((c) => `<li>${ICONS.check}${esc(c)}</li>`).join("")}</ul>
    </div>
  </div>
</section>`;
}

function what(t) {
  const w = t.what;
  const cards = w.cards
    .map((c, i) => {
      const inner = `<span class="card-ico">${ICONS[c.icon]}</span>
        <h3>${esc(c.title)}${c.badge ? ` <span class="badge">${esc(c.badge)}</span>` : ""}</h3>
        <p>${esc(c.text)}</p>`;
      return c.href
        ? `<a class="card card-soft glow" href="${c.href}" data-reveal style="--d:${i * 90}ms">${inner}</a>`
        : `<article class="card glow" data-reveal style="--d:${i * 90}ms">${inner}</article>`;
    })
    .join("");
  const items = w.niches.map((n) => `<li>${esc(n)}</li>`).join("");
  return `<section class="sec" id="${w.id}" aria-labelledby="h-what">
  <div class="wrap">
    ${sectionHead(w.eyebrow, w.title, w.intro).replace("<h2>", '<h2 id="h-what">')}
    <div class="grid-3">${cards}</div>
    <div class="niches" data-reveal>
      <div class="niches-head"><h3>${esc(w.nichesTitle)}</h3><p>${esc(w.nichesNote)}</p></div>
      <div class="marquee" aria-label="${esc(w.nichesTitle)}">
        <ul class="marquee-track">${items}</ul>
      </div>
    </div>
  </div>
</section>`;
}

function projects(t) {
  const p = t.projects;
  const cards = p.items
    .map((it, i) => {
      let title = it.title;
      if (cfg.showClientNames && cfg.clientNames[it.key]) title = `${it.title} — ${cfg.clientNames[it.key]}`;
      const label = `${title}. ${t.ui.mockNote}.`;
      return `<article class="proj" data-reveal>
        <div class="proj-visual">${MOCKS[it.key](t, label)}<p class="mock-note">${esc(t.ui.mockNote)}</p></div>
        <div class="proj-copy">
          <p class="tag">${esc(it.tag)}${cfg.projectStatus && cfg.projectStatus[it.key] ? ` <span class="badge badge-live">${esc(p.badges[cfg.projectStatus[it.key]])}</span>` : ""}</p>
          <h3>${esc(title)}</h3>
          <p>${esc(it.text)}</p>
          ${it.gains ? `<div class="gains"><p class="gains-title">${esc(p.gainsTitle)}</p><ul>${it.gains.map((g) => `<li>${ICONS.check}<span>${esc(g)}</span></li>`).join("")}</ul></div>` : ""}
          <p class="mod-title">${esc(p.modulesTitle)}</p>
          <ul class="mods">${it.features.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
        </div>
      </article>`;
    })
    .join("");
  return `<section class="sec sec-alt" id="${p.id}" aria-labelledby="h-proj">
  <div class="wrap">
    ${sectionHead(p.eyebrow, p.title, p.intro).replace("<h2>", '<h2 id="h-proj">')}
    <p class="disclaimer" data-reveal>${ICONS.shield}<span>${esc(p.disclaimer)}</span></p>
    <div class="proj-list">${cards}</div>
    <div class="proj-more" data-reveal>
      <div><h3>${esc(p.more.title)}</h3><p>${esc(p.more.text)}</p></div>
      <a class="btn" href="#contato"><span>${esc(t.cta)}</span>${ICONS.arrow}</a>
    </div>
  </div>
</section>`;
}

function deliver(t) {
  const d = t.deliver;
  const items = d.items
    .map(
      (it, i) => `<article class="card glow" data-reveal style="--d:${(i % 3) * 80}ms">
      <span class="card-ico">${ICONS[it.icon]}</span><h3>${esc(it.title)}</h3><p>${esc(it.text)}</p></article>`
    )
    .join("");
  const pos = d.positioning;
  return `<section class="sec" id="${d.id}" aria-labelledby="h-del">
  <div class="wrap">
    ${sectionHead(d.eyebrow, d.title).replace("<h2>", '<h2 id="h-del">')}
    <div class="grid-3 grid-swipe" tabindex="0" role="region" aria-labelledby="h-del">${items}</div>
    <div class="model" data-reveal>
      <div class="model-copy"><h3>${esc(d.model.title)}</h3><p>${esc(d.model.text)}</p></div>
      <div class="position" role="group" aria-label="${esc(d.model.title)}">
        <div class="pos pos-side"><b>${esc(pos.left)}</b><span>${esc(pos.leftNote)}</span></div>
        <div class="pos pos-mid"><b>${esc(pos.mid)}</b><span>${esc(pos.midNote)}</span></div>
        <div class="pos pos-side"><b>${esc(pos.right)}</b><span>${esc(pos.rightNote)}</span></div>
      </div>
    </div>
  </div>
</section>`;
}

function process(t) {
  const p = t.process;
  const steps = p.steps
    .map(
      (s, i) => `<li class="step" data-reveal style="--d:${i * 90}ms"><span class="step-n">${String(i + 1).padStart(2, "0")}</span><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></li>`
    )
    .join("");
  return `<section class="sec sec-alt" id="${p.id}" aria-labelledby="h-proc">
  <div class="wrap">
    ${sectionHead(p.eyebrow, p.title).replace("<h2>", '<h2 id="h-proc">')}
    <ol class="steps">${steps}</ol>
  </div>
</section>`;
}

function games(t) {
  const g = t.games;
  const cells = Array.from({ length: 24 }, (_, i) => `<i style="--i:${i}"></i>`).join("");
  return `<section class="sec" id="${g.id}" aria-labelledby="h-games">
  <div class="wrap">
    <div class="games" data-reveal>
      <div class="games-copy">
        <p class="eyebrow">${esc(g.eyebrow)}</p>
        <h2 id="h-games">${esc(g.title)} <span class="badge badge-lg">${esc(g.badge)}</span></h2>
        <p class="lead">${esc(g.text)}</p>
      </div>
      <div class="teaser" role="img" aria-label="${esc(g.teaserAlt)}">
        <div class="teaser-grid" aria-hidden="true">${cells}</div>
        <div class="teaser-bar" aria-hidden="true"><i></i></div>
        <span class="teaser-text" aria-hidden="true">${esc(g.teaser)}</span>
      </div>
    </div>
  </div>
</section>`;
}

function waFloat(t) {
  const c = t.contact;
  const wa = `https://wa.me/${cfg.contact.whatsapp}?text=${encodeURIComponent(c.waMessage)}`;
  return `<a class="wa-float" href="${wa}" target="_blank" rel="noopener" aria-label="${esc(c.whatsapp)}" title="${esc(c.whatsapp)}">${ICONS.wa}</a>`;
}

/* Formulário sem servidor: monta a mensagem e abre o WhatsApp ou o e-mail (assets/main.js). */
function contactForm(c, wa, mail) {
  const f = c.form;
  const opts = f.needOptions
    .map((o, i) => `<label class="pill"><input type="radio" name="need" value="${esc(o)}"${i === 0 ? " required" : ""}><span>${esc(o)}</span></label>`)
    .join("");
  const data = {
    wa: cfg.contact.whatsapp,
    mail: cfg.contact.email || "",
    subject: c.emailSubject,
    intro: f.intro,
    labels: [f.lName, f.lBusiness, f.lNeed, f.lMessage],
    required: f.required,
    mailCopied: f.mailCopied,
  };
  return `<form class="cform" novalidate data-cform="${esc(JSON.stringify(data))}">
        <div class="cform-row">
          <label class="cf"><span>${esc(f.name)}</span><input name="name" type="text" autocomplete="name" required maxlength="80"></label>
          <label class="cf"><span>${esc(f.business)} <em>${esc(f.optional)}</em></span><input name="business" type="text" autocomplete="organization" maxlength="80" placeholder="${esc(f.businessPh)}"></label>
        </div>
        <fieldset class="cf cf-need"><legend>${esc(f.need)}</legend><div class="pills">${opts}</div></fieldset>
        <label class="cf"><span>${esc(f.message)} <em>${esc(f.optional)}</em></span><textarea name="message" rows="4" maxlength="800" placeholder="${esc(f.messagePh)}"></textarea></label>
        <p class="cform-err" role="alert" hidden></p>
        <div class="contact-actions">
          <button class="btn btn-wa" type="submit" data-via="wa">${ICONS.wa}<span>${esc(f.sendWa)}</span></button>
          ${cfg.contact.email ? `<button class="btn btn-ghost" type="submit" data-via="mail">${ICONS.mail}<span>${esc(f.sendMail)}</span></button>` : ""}
        </div>
        ${cfg.contact.email ? `<div class="cform-mail" hidden>
          <p>${esc(f.mailTitle)}</p>
          <div class="contact-actions">
            <a class="btn btn-ghost" data-mail="gmail" href="#" target="_blank" rel="noopener">${esc(f.mailGmail)}</a>
            <a class="btn btn-ghost" data-mail="outlook" href="#" target="_blank" rel="noopener">${esc(f.mailOutlook)}</a>
            <button class="btn btn-ghost" type="button" data-mail="copy">${esc(f.mailCopy)}</button>
          </div>
          <p class="cform-hint" data-mail="ok" role="status"></p>
        </div>` : ""}
        <p class="cform-hint">${esc(f.hint)}</p>
        <noscript><p class="cform-hint"><a href="${wa}">${esc(c.whatsapp)}</a> · <a href="${mail}">${esc(c.email)}</a></p></noscript>
      </form>`;
}

function contact(t) {
  const c = t.contact;
  const wa = `https://wa.me/${cfg.contact.whatsapp}?text=${encodeURIComponent(c.waMessage)}`;
  const mail = `mailto:${cfg.contact.email}?subject=${encodeURIComponent(c.emailSubject)}`;
  return `<section class="sec sec-contact" id="${c.id}" aria-labelledby="h-contact">
  <div class="wrap">
    <div class="contact" data-reveal>
      <p class="eyebrow">${esc(c.eyebrow)}</p>
      <h2 id="h-contact">${esc(c.title)}</h2>
      <p class="lead">${esc(c.text)}</p>
      ${c.form ? contactForm(c, wa, mail) : `<div class="contact-actions">
        <a class="btn btn-wa" href="${wa}" target="_blank" rel="noopener">${ICONS.wa}<span>${esc(c.whatsapp)}</span></a>
        ${cfg.contact.email ? `<a class="btn btn-ghost" href="${mail}">${ICONS.mail}<span>${esc(c.email)}</span></a>` : ""}
      </div>`}
      <p class="contact-note">${esc(c.note)}</p>
    </div>
  </div>
</section>`;
}

const SOCIAL_LABELS = { instagram: "Instagram", tiktok: "TikTok", youtube: "YouTube", discord: "Discord", x: "X", linkedin: "LinkedIn" };
function socialEntries() {
  const soc = cfg.social || {};
  return Object.keys(SOCIAL_LABELS).filter((k) => soc[k]).map((k) => ({ key: k, label: SOCIAL_LABELS[k], url: soc[k] }));
}

// Logos oficiais das redes (Simple Icons, CC0). Cor da marca aparece no hover.
const BRAND_ICONS = {
  instagram: { hex: "#FF0069", path: "M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077" },
  youtube: { hex: "#FF0000", path: "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" },
  discord: { hex: "#5865F2", path: "M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z" },
};
const brandSvg = (k) =>
  `<svg class="soc-ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="${BRAND_ICONS[k].path}"/></svg>`;

function footer(t, ctx) {
  const f = t.footer;
  const socials = socialEntries()
    .map((s) =>
      BRAND_ICONS[s.key]
        ? `<a class="soc soc-${s.key}" href="${esc(s.url)}" target="_blank" rel="noopener me" aria-label="${esc(s.label)}" title="${esc(s.label)}" style="--brand:${BRAND_ICONS[s.key].hex}">${brandSvg(s.key)}</a>`
        : `<a href="${esc(s.url)}" target="_blank" rel="noopener me">${esc(s.label)}</a>`
    )
    .join("\n        ");
  const app = cfg.one.appUrl ? cfg.one.appUrl.replace(/\/$/, "") : "";
  const col = (titulo, itens) => `<nav class="foot-col" aria-label="${esc(titulo)}"><p>${esc(titulo)}</p><ul>${itens.filter(Boolean).map(([href, txt, ext, attrs]) => `<li><a href="${esc(href)}"${ext ? ' target="_blank" rel="noopener"' : ""}${attrs || ""}>${esc(txt)}</a></li>`).join("")}</ul></nav>`;
  return `<footer class="site-footer">
  <div class="wrap foot">
    ${f.ctaTitle ? `<div class="foot-cta" data-reveal>
      <div><h2>${esc(f.ctaTitle)}</h2><p>${esc(f.ctaSub)}</p></div>
      <div class="foot-cta-acoes">
        ${app ? `<a class="btn" href="${esc(app + cfg.one.signupPath + "?utm_source=site&utm_medium=rodape")}" target="_blank" rel="noopener"><span>${esc(f.ctaTry)}</span>${ICONS.arrow}</a>` : ""}
        <a class="btn btn-ghost" href="${ctx.anchor("contato")}">${esc(f.ctaQuote)}</a>
      </div>
    </div>` : ""}
    <div class="foot-grid">
      <div class="foot-brand"><a class="logo" href="${ctx.homeHref}" aria-label="${esc(cfg.brand.name)}">${logo(t).replace(/ASSETS\//g, ctx.up + "assets/")}</a>
        ${f.blurb ? `<p class="foot-blurb">${esc(f.blurb)}</p>` : ""}
        ${socials ? `<div class="foot-social">\n        ${socials}\n      </div>` : ""}</div>
      ${f.links ? col(f.colOne, [[ctx.anchor("paralaxe-one"), f.links.ramos], [ctx.anchor("planos"), f.links.planos], [ctx.anchor("instalar"), f.links.instalar], [ctx.anchor("duvidas"), f.links.duvidas], t.lang === "pt" && ctx.calcHref && [ctx.calcHref, require("./content/calculadora.pt.js").rodape], app && [app + "/entrar", f.links.entrar, true]]) : ""}
      ${f.links ? col(f.colServices, [[ctx.anchor("sistemas"), f.links.sistemas], [ctx.anchor("o-que-fazemos"), f.links.servicos], [ctx.anchor("como-trabalhamos"), f.links.como]]) : ""}
      ${f.links ? col(f.colCompany, [[ctx.anchor("contato"), f.links.contato], [ctx.privacyHref, f.privacy], [ctx.switchHref, t.ui.switchTo, false, ` data-lang-switch="${t.lang === "pt" ? "en" : "pt"}" hreflang="${t.lang === "pt" ? "en" : "pt"}" lang="${t.lang === "pt" ? "en" : "pt"}"`]]) : ""}
    </div>
    <div class="foot-bottom">
      <p>© ${cfg.year} ${esc(cfg.brand.legalName)}. ${esc(f.rights)}</p>
      <p class="foot-note">${esc(f.demoNote)}</p>
    </div>
  </div>
  <p class="foot-giant" aria-hidden="true">PARALAXE</p>
</footer>`;
}

/* ---------- páginas ---------- */
function urls(lang, page) {
  const other = cfg.languages.find((l) => l !== lang);
  const T = { pt: loadContent("pt"), en: loadContent("en") };
  const base = cfg.siteUrl.replace(/\/$/, "");
  const abs = (l, pg) => `${base}/${l}/${pg === "privacy" ? T[l].paths.privacy + "/" : ""}`;
  return { other, T, abs };
}

function buildPage(lang, page) {
  const { other, T, abs } = urls(lang, page);
  const t = T[lang];
  const isPriv = page === "privacy";
  const up = isPriv ? "../../" : "../";
  const homeHref = isPriv ? "../" : "./";
  const anchor = (id) => (isPriv ? `../#${id}` : `#${id}`);
  const switchHref = isPriv ? `../../${other}/${T[other].paths.privacy}/` : `../${other}/`;
  const privacyHref = isPriv ? "./" : `${t.paths.privacy}/`;
  const calcHref = `${isPriv ? "../" : ""}${require("./content/calculadora.pt.js").path}/`;
  const ctx = { up, homeHref, anchor, switchHref, privacyHref, calcHref };

  const title = isPriv ? t.meta.privacyTitle : t.meta.title;
  const description = isPriv ? t.meta.privacyDescription : t.meta.description;
  const canonical = abs(lang, page);
  const alt = cfg.languages.map((l) => ({
    lang: l === "pt" ? "pt-BR" : "en",
    href: abs(l, page),
    xdefault: abs(cfg.defaultLang, page),
  }));
  const jsonld = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": cfg.siteUrl + "/#org", name: cfg.brand.seoName, alternateName: [cfg.brand.name, "Paralaxe One"], url: cfg.siteUrl, logo: cfg.siteUrl + "/assets/" + cfg.brand.logoMark, ...(cfg.contact.whatsapp ? { contactPoint: { "@type": "ContactPoint", telephone: "+" + cfg.contact.whatsapp, contactType: "customer service", areaServed: "BR", availableLanguage: ["Portuguese", "English"] } } : {}), ...(socialEntries().length ? { sameAs: socialEntries().map((s) => s.url) } : {}) },
      { "@type": "WebSite", name: cfg.brand.seoName, alternateName: cfg.brand.name, url: cfg.siteUrl, publisher: { "@id": cfg.siteUrl + "/#org" }, inLanguage: t.htmlLang },
      ...(isPriv ? [] : oneJsonLd(t)),
    ],
  };

  const body = isPriv
    ? `<main id="main" class="legal"><div class="wrap narrow">
        <a class="back" href="../">${ICONS.arrow}<span>${esc(t.ui.backHome)}</span></a>
        <h1>${esc(t.privacy.title)}</h1>
        <p class="legal-meta">${esc(t.privacy.updated)}</p>
        ${t.privacy.draftNote ? `<p class="draft">${esc(t.privacy.draftNote)}</p>` : ""}
        ${t.privacy.sections
          .map((s) => `<section><h2>${esc(s.h)}</h2>${s.p.map((x) => `<p>${esc(x)}</p>`).join("")}</section>`)
          .join("")}
      </div></main>`
    : `<main id="main">${hero(t, ctx)}${one(t, ctx)}${what(t)}${projects(t)}${deliver(t)}${process(t)}${contact(t)}</main>`;

  return `${head(t, { lang, up, canonical, alt, title, description, jsonld })}
<body class="${isPriv ? "page-legal" : "page-home"}">
${header(t, ctx)}
${body}
${footer(t, ctx)}
${isPriv ? "" : waFloat(t)}
<script src="${up}assets/main.js" defer></script>
</body>
</html>
`;
}

/* ===== Calculadora grátis da maquininha (/pt/calculadora-maquininha/) ===== */
const CALC_TAXAS = { pix: 0, debito: 1.99, credito: 3.49 };
const calcParcelado = (n) => Math.round((3.99 + (n - 1) * 1.0) * 100) / 100;
const reais = (c) => (c / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
function calcLinha(c, forma, valorC, taxa) {
  const fica = Math.round((valorC * taxa) / 100);
  const cobre = taxa > 0 ? Math.ceil(valorC / (1 - taxa / 100)) : valorC;
  return `<li class="calc-row" data-forma="${forma}">
    <div class="calc-row-top"><h3>${esc(c.formas[forma])}${forma === "parcelado" ? ` <span data-n>3x</span>` : ""}</h3><span class="calc-tag">${esc(c.melhor)}</span><button type="button" class="calc-taxa" data-taxa data-editar="${forma}" aria-label="${esc(c.mudarTaxa)} ${esc(forma === "pix" ? c.formas[forma] : c.formas[forma].toLowerCase())}: ${String(taxa).replace(".", ",")}%">${String(taxa).replace(".", ",")}%</button></div>
    <p class="calc-recebe"><span>${esc(c.recebe)}</span> <b data-recebe>${reais(valorC - fica)}</b></p>
    <p class="calc-sub" data-sub>${taxa > 0 ? `${esc(c.fica)} <b>${reais(fica)}</b>` : esc(c.semTaxa)}</p>
    ${taxa > 0 ? `<p class="calc-cobre" data-cobre>${esc(c.cobre)} <b>${reais(cobre)}</b></p>` : `<p class="calc-cobre" data-cobre hidden></p>`}
  </li>`;
}
function buildCalc() {
  const t = loadContent("pt");
  const c = require("./content/calculadora.pt.js");
  const base = cfg.siteUrl.replace(/\/$/, "");
  const canonical = `${base}/pt/${c.path}/`;
  const ctx = { up: "../../", homeHref: "../", anchor: (id) => `../#${id}`, switchHref: "../../en/", privacyHref: `../${t.paths.privacy}/`, calcHref: "./" };
  const app = cfg.one.appUrl ? cfg.one.appUrl.replace(/\/$/, "") + cfg.one.signupPath + "?utm_source=site&utm_medium=calculadora" : "../#" + t.one.id;
  const jsonld = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebApplication", name: "Calculadora da maquininha", url: canonical, applicationCategory: "FinanceApplication", operatingSystem: "Web", inLanguage: "pt-BR", isAccessibleForFree: true, offers: { "@type": "Offer", price: "0", priceCurrency: "BRL" }, publisher: { "@id": cfg.siteUrl + "/#org" }, description: c.meta.description },
      { "@type": "Organization", "@id": cfg.siteUrl + "/#org", name: cfg.brand.seoName, url: cfg.siteUrl },
    ],
  };
  const v = 10000;
  const taxaCampo = (forma, valor) => `<label class="calc-campo calc-campo-sm"><span>${esc(c.taxaDe)} ${esc(forma === "pix" ? c.formas[forma] : c.formas[forma].toLowerCase())}${forma === "parcelado" ? ` <span data-n>3x</span>` : ""}</span>
      <span class="calc-in calc-in-pct"><input type="text" inputmode="decimal" autocomplete="off" data-taxa-in="${forma}" value="${String(valor).replace(".", ",")}" aria-describedby="calc-taxas-dica"><i aria-hidden="true">%</i></span></label>`;
  const body = `<main id="main" class="calc-page"><div class="wrap narrow">
    <a class="back" href="../">${ICONS.arrow}<span>${esc(t.ui.backHome)}</span></a>
    <p class="calc-kicker">${esc(c.kicker)}</p>
    <h1>${esc(c.title)}</h1>
    <p class="calc-lead">${esc(c.sub)}</p>
    <form class="calc" id="calc" onsubmit="return false" novalidate>
      <div class="calc-card calc-entrada">
        <label class="calc-campo"><span>${esc(c.valor)}</span>
          <span class="calc-in calc-in-big"><i aria-hidden="true">R$</i><input type="text" inputmode="decimal" autocomplete="off" id="calc-valor" value="100,00"></span></label>
        <label class="calc-campo"><span>${esc(c.parcelas)}</span>
          <select id="calc-n">${Array.from({ length: 11 }, (_, i) => i + 2).map((n) => `<option value="${n}"${n === 3 ? " selected" : ""}>${n} ${esc(c.vezes)}</option>`).join("")}</select></label>
      </div>
      <ul class="calc-lista" aria-live="polite">
        ${calcLinha(c, "pix", v, CALC_TAXAS.pix)}${calcLinha(c, "debito", v, CALC_TAXAS.debito)}${calcLinha(c, "credito", v, CALC_TAXAS.credito)}${calcLinha(c, "parcelado", v, calcParcelado(3))}
      </ul>
      <details class="calc-card calc-taxas">
        <summary>${esc(c.taxasTitulo)}</summary>
        <p class="calc-dica" id="calc-taxas-dica">${esc(c.taxasDica)}</p>
        <div class="calc-taxas-grid">${taxaCampo("pix", CALC_TAXAS.pix)}${taxaCampo("debito", CALC_TAXAS.debito)}${taxaCampo("credito", CALC_TAXAS.credito)}${taxaCampo("parcelado", calcParcelado(3))}</div>
      </details>
      <section class="calc-card calc-ano" aria-labelledby="calc-ano-t">
        <h2 id="calc-ano-t">${esc(c.anoTitulo)}</h2>
        <label class="calc-campo"><span>${esc(c.anoCampo)}</span>
          <span class="calc-in"><i aria-hidden="true">R$</i><input type="text" inputmode="decimal" autocomplete="off" id="calc-mes" value="10.000,00"></span></label>
        <p class="calc-ano-res" id="calc-ano-res" aria-live="polite" data-modelo="${esc(c.anoTexto)}">${esc(c.anoTexto).replace("{mes}", `<b>${reais(Math.round(1000000 * CALC_TAXAS.credito / 100))}</b>`).replace("{ano}", `<b>${reais(Math.round(1000000 * CALC_TAXAS.credito / 100) * 12)}</b>`)}</p>
        <p class="calc-dica">${esc(c.anoDica)}</p>
      </section>
    </form>
    <section class="calc-cta" aria-labelledby="calc-cta-t">
      ${rubyGem().replace('class="ruby-gem"', 'class="ruby-gem calc-gem"')}
      <h2 id="calc-cta-t">${esc(c.ctaTitulo)}</h2>
      <ul>${c.ctaItens.map((x) => `<li>${ICONS.check}<span>${esc(x)}</span></li>`).join("")}</ul>
      <div class="calc-cta-acoes">
        <a class="btn" href="${esc(app)}">${esc(c.ctaBotao)}${ICONS.arrow}</a>
        <a class="btn btn-ghost" id="calc-share" href="https://wa.me/?text=${encodeURIComponent(c.compartilharTexto + " " + canonical)}" target="_blank" rel="noopener" data-texto="${esc(c.compartilharTexto)}" data-url="${canonical}" data-copiado="${esc(c.copiado)}">${ICONS.wa ? ICONS.wa : ""}<span>${esc(c.compartilhar)}</span></a>
      </div>
      <p class="calc-dica">${esc(c.ctaSemCartao)}</p>
    </section>
    <p class="calc-aviso">${esc(c.aviso)}</p>
  </div></main>`;
  return `${head(t, { lang: "pt", up: ctx.up, canonical, alt: [{ lang: "pt-BR", href: canonical, xdefault: canonical }], title: c.meta.title, description: c.meta.description, jsonld })}
<body class="page-calc">
${header(t, ctx)}
${body}
${footer(t, ctx)}
${waFloat(t)}
<script src="${ctx.up}assets/main.js" defer></script>
<script src="${ctx.up}assets/calculadora.js" defer></script>
</body>
</html>
`;
}

/* Dados estruturados do app (planos e dúvidas), para buscadores e assistentes de IA. */
function oneJsonLd(t) {
  const o = t.one;
  const out = [{
    "@type": "SoftwareApplication",
    name: "Paralaxe One",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web, iOS, Android",
    url: cfg.one.appUrl || cfg.siteUrl,
    description: o.sub,
    publisher: { "@id": cfg.siteUrl + "/#org" },
    offers: o.plans.map((p) => ({ "@type": "Offer", name: p.name, price: p.price.replace(",", "."), priceCurrency: "BRL" })),
  }];
  if (o.faq) out.push({
    "@type": "FAQPage",
    inLanguage: t.htmlLang,
    mainEntity: o.faq.items.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  });
  return out;
}

/* llms.txt: resumo em texto puro para assistentes de IA (formato llmstxt.org). Sai do mesmo conteúdo do site. */
function buildLlms() {
  const t = loadContent("pt");
  const o = t.one;
  const base = cfg.siteUrl.replace(/\/$/, "");
  const linhas = [
    `# ${cfg.brand.seoName}`,
    "",
    `> ${t.meta.description}`,
    "",
    "## Ferramenta grátis",
    "",
    `- [Calculadora da maquininha](${base}/pt/${require("./content/calculadora.pt.js").path}/): quanto se recebe no Pix, débito, crédito e parcelado, quanto cobrar para receber o valor cheio e quanto a maquininha leva por ano. Grátis, sem cadastro.`,
    "",
    "## Paralaxe One (app de gestão por assinatura)",
    "",
    o.sub,
    "",
    `- Endereço do app: ${cfg.one.appUrl}`,
    `- ${o.trial}. ${o.setup}`,
    "",
    "### Ramos atendidos",
    "",
    ...o.niches.map((n) => `- ${n.name}: ${n.ready.join("; ")}.`),
    "",
    ...(o.ruby ? ["### Ruby AI (a agente do app)", "", o.ruby.sub, "", ...o.ruby.items.map(([b, x]) => `- ${b} ${x}`), `- ${o.ruby.plan}.`, ""] : []),
    "### Planos (por mês)",
    "",
    ...o.plans.map((p) => `- ${p.name}: R$ ${p.price} (R$ ${p.annual} no anual). ${p.for} ${p.items.join("; ")}.`),
    "",
    ...o.fine.map((x) => `- ${x}`),
    "",
    ...(o.faq ? ["### Dúvidas frequentes", "", ...o.faq.items.map(([q, a]) => `- ${q} ${a}`), ""] : []),
    "## Contato",
    "",
    ...(cfg.contact.whatsapp ? [`- WhatsApp: https://wa.me/${cfg.contact.whatsapp}`] : []),
    ...(cfg.contact.email ? [`- E-mail: ${cfg.contact.email}`] : []),
    "",
    "## Páginas",
    "",
    `- [Site em português](${base}/pt/)`,
    `- [Site em inglês](${base}/en/)`,
    "",
  ];
  return linhas.join("\n");
}

function buildRoot() {
  const base = cfg.siteUrl.replace(/\/$/, "");
  const alts = cfg.languages
    .map((l) => `<link rel="alternate" hreflang="${l === "pt" ? "pt-BR" : "en"}" href="${base}/${l}/">`)
    .join("\n");
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(cfg.brand.seoName)}</title>
<meta name="description" content="${esc(loadContent("pt").meta.description)}">
<meta name="theme-color" content="${cfg.colors.bg}">
<link rel="canonical" href="${base}/${cfg.defaultLang}/">
${alts}
<link rel="alternate" hreflang="x-default" href="${base}/${cfg.defaultLang}/">
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:${cfg.colors.bg};color:${cfg.colors.text};font-family:system-ui,sans-serif}a{color:${cfg.colors.accentStrong};margin:0 12px;font-size:1.1rem}</style>
<script>
(function(){
  var lang='${cfg.defaultLang}';
  try{
    var saved=localStorage.getItem('lang');
    if(saved==='pt'||saved==='en'){lang=saved;}
    else{
      var nav=(navigator.languages&&navigator.languages[0])||navigator.language||'';
      lang=nav.toLowerCase().indexOf('pt')===0?'pt':'en';
    }
  }catch(e){}
  location.replace(lang+'/');
})();
</script>
</head>
<body>
<p><a href="pt/">Português</a> · <a href="en/">English</a></p>
</body>
</html>
`;
}

function buildFavicon() {
  const ch = esc(cfg.brand.name.trim().charAt(0).toUpperCase());
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${cfg.colors.bg}"/><rect x="1.5" y="1.5" width="61" height="61" rx="12.5" fill="none" stroke="${cfg.colors.accent}" stroke-opacity=".5" stroke-width="3"/><text x="32" y="45" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="38" fill="${cfg.colors.accentStrong}">${ch}</text></svg>`;
}

function buildFontsCss() {
  const f = (family, file, weight) =>
    `@font-face{font-family:'${family}';font-style:normal;font-display:swap;font-weight:${weight};src:url(fonts/${file}.woff2) format('woff2')}`;
  return [
    f(cfg.fonts.display, "space-grotesk-latin-500-normal", 500),
    f(cfg.fonts.display, "space-grotesk-latin-700-normal", 700),
    f(cfg.fonts.body, "inter-latin-400-normal", 400),
    f(cfg.fonts.body, "inter-latin-500-normal", 500),
    f(cfg.fonts.body, "inter-latin-600-normal", 600),
  ].join("\n");
}

function main() {
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(DIST, { recursive: true });

  copyDir(path.join(ROOT, "assets"), path.join(DIST, "assets"));
  const fontsDir = path.join(DIST, "assets", "fonts");
  fs.mkdirSync(fontsDir, { recursive: true });
  const nm = path.join(ROOT, "node_modules", "@fontsource");
  const fontFiles = [
    ["space-grotesk", "space-grotesk-latin-500-normal"],
    ["space-grotesk", "space-grotesk-latin-700-normal"],
    ["inter", "inter-latin-400-normal"],
    ["inter", "inter-latin-500-normal"],
    ["inter", "inter-latin-600-normal"],
  ];
  for (const [pkg, f] of fontFiles) {
    fs.copyFileSync(path.join(nm, pkg, "files", `${f}.woff2`), path.join(fontsDir, `${f}.woff2`));
  }
  write("assets/fonts.css", buildFontsCss());
  write("assets/favicon.svg", buildFavicon());

  write("index.html", buildRoot());
  for (const lang of cfg.languages) {
    const t = loadContent(lang);
    write(`${lang}/index.html`, buildPage(lang, "home"));
    write(`${lang}/${t.paths.privacy}/index.html`, buildPage(lang, "privacy"));
  }
  write(`pt/${require("./content/calculadora.pt.js").path}/index.html`, buildCalc());

  const base = cfg.siteUrl.replace(/\/$/, "");
  const T = { pt: loadContent("pt"), en: loadContent("en") };
  const entry = (pg) => {
    const loc = (l) => `${base}/${l}/${pg === "privacy" ? T[l].paths.privacy + "/" : ""}`;
    return cfg.languages
      .map(
        (l) =>
          `  <url><loc>${loc(l)}</loc>${cfg.languages
            .map((a) => `<xhtml:link rel="alternate" hreflang="${a === "pt" ? "pt-BR" : "en"}" href="${loc(a)}"/>`)
            .join("")}</url>`
      )
      .join("\n");
  };
  write(
    "sitemap.xml",
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entry("home")}\n${entry("privacy")}\n  <url><loc>${base}/pt/${require("./content/calculadora.pt.js").path}/</loc></url>\n</urlset>\n`
  );
  write("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${base}/sitemap.xml\n`);
  write("llms.txt", buildLlms());
  write(".nojekyll", "");
  if (cfg.customDomain) write("CNAME", cfg.customDomain + "\n");
  console.log("Site gerado em docs/");
}

main();
