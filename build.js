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
  // Texto que falta no conteúdo vira "undefined" na página: melhor parar aqui do que publicar.
  if (/\.html$/.test(rel) && />\s*undefined\s*<|="undefined"/.test(data)) throw new Error("Texto faltando em " + rel);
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
    <div class="m-main"><div class="m-head"><strong>${esc(m.title)}</strong></div><div class="m-cal">${gutter}<div class="m-week">${colsHtml}</div></div></div>`;
  return frame(label, m.title, inner, "mock-salon");
}

function mockAuto(t, label) {
  const m = t.projects.mock.auto;
  const tiles = m.kpis
    .map((k, i) => `<div class="a-tile" style="--i:${i}"><span>${esc(k)}</span><b>${[6, 1, 3][i]}</b></div>`)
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
    <div class="m-main"><div class="m-head"><strong>${esc(m.title)}</strong></div>
    <div class="a-tiles">${tiles}</div>
    <div class="a-grid"><div class="a-stages">${rows}</div><div class="a-ready">${ready}</div></div></div>`;
  return frame(label, m.title, inner, "mock-auto");
}

function mockPharmacy(t, label) {
  const m = t.projects.mock.pharmacy;
  const lots = ["L-0412", "L-0415", "L-0420"];
  const widths = [86, 22, 64];
  const tiles = m.kpis
    .map((k, i) => `<div class="a-tile" style="--i:${i}"><span>${esc(k)}</span><b>${[148, 2, 1][i]}</b></div>`)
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
    <div class="m-main"><div class="m-head"><strong>${esc(m.title)}</strong></div>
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
          .map(([av]) => `<div class="k-card c${ci}" style="--i:${n++}"><b class="k-nome">${esc(m.cards[av][0])}</b><span class="k-foot"><em>${esc(m.cards[av][1])}</em><span class="f-av a${av % 3}"></span></span></div>`)
          .join("")}</div>`
    )
    .join("");
  const inner = `<div class="m-side"><b></b><b class="on"></b><b></b><b></b><b></b></div>
    <div class="m-main"><div class="m-head"><strong>${esc(m.title)}</strong></div><div class="k-board">${cols}</div></div>`;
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
<meta property="og:image" content="${BASE}/assets/${ctx.og}">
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
  const links = t.menu
    .map((m) => `<a href="${ctx.ir(m.to)}"${m.to === "one" ? ' class="nav-one"' : ""}${ctx.aqui === m.to ? ' aria-current="page"' : ""}>${esc(m.label)}${m.to === "one" ? `<span class="nav-new">${esc(t.one.navBadge)}</span>` : ""}</a>`)
    .join("");
  // Nas páginas do app, o botão principal é testar; no resto do site, pedir orçamento.
  const doApp = ctx.pagina === "one" || ctx.pagina === "ramo";
  const testar = appLink(ctx.ramo, null, "topo");
  const cta = doApp
    ? `<a class="btn btn-sm nav-cta" href="${esc(testar)}" target="_blank" rel="noopener">${esc(t.one.navTry)}</a>`
    : `<a class="btn btn-sm nav-cta" href="${ctx.anchor("contato")}">${esc(t.cta)}</a>`;
  return `<a class="skip" href="#main">${esc(t.ui.skip)}</a>
<header class="site-header${ctx.pagina === "home" ? "" : " past-hero"}" id="top">
  <div class="wrap bar">
    <a class="logo" href="${ctx.homeHref}" aria-label="${esc(cfg.brand.name)} — ${esc(t.ui.home)}">${logo(t).replace(/ASSETS\//g, ctx.up + "assets/")}</a>
    <nav class="nav" id="nav" aria-label="Principal">
      ${links}
      ${cta}
    </nav>
    <div class="bar-end">
      ${ctx.pagina === "custom"
        ? `<a class="btn btn-sm bar-try" href="#contato">${esc(t.ctaCurta)}</a>`
        : `<a class="btn btn-sm bar-try" href="${esc(testar)}" aria-label="${esc(t.one.navTry)}: Paralaxe One"${ctx.pagina === "home" ? ' tabindex="-1"' : ""}>${esc(t.one.navTry)}</a>`}
      <a class="lang" href="${ctx.switchHref}" hreflang="${t.lang === "pt" ? "en" : "pt"}" lang="${t.lang === "pt" ? "en" : "pt"}" data-lang-switch="${t.lang === "pt" ? "en" : "pt"}" aria-label="${esc(t.ui.switchCode)}: ${esc(t.ui.switchLabel)}">${ICONS.globe}<span>${esc(t.ui.switchCode)}</span></a>
      <button class="burger" type="button" aria-controls="nav" aria-expanded="false" aria-label="${esc(t.ui.menu)}" data-open="${esc(t.ui.menu)}" data-close="${esc(t.ui.menuClose)}"><span></span><span></span></button>
    </div>
  </div>
</header>`;
}

function sectionHead(eyebrow, title, intro) {
  return `<div class="sec-head" data-reveal>
    <h2>${esc(title)}</h2>
    ${intro ? `<p class="lead">${esc(intro)}</p>` : ""}
  </div>`;
}

/* ---------- Paralaxe One: o app de gestão, com troca de ramo e planos ---------- */
/* Cadastro do app. O utm diz ao painel da Paralaxe de qual parte do site veio o cadastro. */
function appLink(ramoKey, planKey, origem) {
  const base = cfg.one.appUrl.replace(/\/$/, "") + cfg.one.signupPath;
  return `${base}?${ramoKey ? `nicho=${encodeURIComponent(ramoKey)}&` : ""}${planKey ? `plano=${planKey}&` : ""}utm_source=site&utm_medium=${origem}`;
}
const oneLinks = (o, niche, plan) => appLink(niche.key, plan && plan.key, plan ? "planos" : "ramos");

function oneScreen(o, n) {
  return `<div class="dev-laptop">
      <div class="os-screen os-screen-real">
        <img data-one-tela src="ASSETS/one-telas/${esc(n.key)}.webp" alt="" width="1440" height="900" loading="lazy" decoding="async">
      </div>
      <div class="dev-base"></div>
    </div>
    <div class="dev-phone">
      <div class="op-notch"></div>
      <img class="op-real" data-one-cel src="ASSETS/one-telas/celular/${esc(n.key)}.webp" alt="" width="520" height="1067" loading="lazy" decoding="async">
    </div>`;
}

/* Ramo do app -> endereço da página dele (só em português). */
const RAMOS = require("./content/ramos.pt.js");
const ramoHref = (ctx, key) => (ctx.lang === "pt" && RAMOS[key] ? `${ctx.raiz}${RAMOS[key].slug}/` : "");

/* Faixa amarela: escolher o ramo e ver o app. Na página do One ela é a abertura (h1). */
function oneVitrine(t, ctx) {
  const o = t.one;
  const n0 = o.niches[0];
  const abre = ctx.pagina === "one";
  const H = abre ? "h1" : "h2";
  const tabs = o.niches
    .map((n, i) => `<button type="button" role="tab" id="one-tab-${n.key}" aria-controls="one-stage" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-niche="${n.key}" style="--c:${n.color}"><i aria-hidden="true"></i>${esc(n.name)}</button>`)
    .join("");
  const data = o.niches.map((n) => ({ key: n.key, name: n.name, color: n.color, ready: n.ready, href: oneLinks(o, n), pagina: ramoHref(ctx, n.key) }));
  const segundo = ctx.lang === "pt"
    ? `<a class="one-link" data-one-pagina href="${data[0].pagina}">${esc(t.oneResumo.conhecer)} <span data-one="name">${esc(n0.name)}</span></a>`
    : `<a class="one-link" href="${ctx.ir("planos")}">${esc(o.ctaPlans)}</a>`;
  return `<section class="one${abre ? " one-abre" : ""}" id="${o.id}" aria-labelledby="h-one" style="--na:${n0.color}">
  <div class="one-slab">
    <svg class="one-ring" viewBox="0 0 512 512" aria-hidden="true"><path d="M 370.1 289.5 A 124 124 0 1 1 290.4 151.5" fill="none" stroke-width="52"/><polygon points="196,334 270,282 446,78 368,78"/></svg>
    <div class="wrap">
      <div class="one-head"${abre ? "" : " data-reveal"}>
        <p class="one-kicker"><img src="${ctx.up}assets/one-mark.svg" alt="" width="44" height="44"><span><b>Paralaxe One</b>${esc(o.kicker)}</span></p>
        <${H} id="h-one">${esc(o.title)}</${H}>
        <p class="one-sub">${esc(o.sub)}</p>
      </div>
      <p class="one-pick-label" id="one-pick-label">${esc(o.pickLabel)}</p>
      <div class="one-pick" role="tablist" aria-labelledby="one-pick-label">${tabs}</div>
      <div class="one-stage" id="one-stage" role="tabpanel" aria-labelledby="one-tab-${n0.key}">
        <div class="one-devices" aria-hidden="true">${oneScreen(o, n0).replace(/ASSETS\//g, ctx.up + "assets/")}</div>
        <div class="one-ready" aria-live="polite">
          <${abre ? "h2" : "h3"} class="one-ready-t">${esc(o.readyTitle)} <span data-one="name">${esc(n0.name)}</span></${abre ? "h2" : "h3"}>
          <ul data-one="ready">${n0.ready.map((x) => `<li>${ICONS.check}<span>${esc(x)}</span></li>`).join("")}</ul>
          <div class="one-actions">
            <a class="btn btn-dark" data-one="try" href="${esc(data[0].href)}" target="_blank" rel="noopener"><span>${esc(o.ctaTry)}</span>${ICONS.arrow}</a>
            ${segundo}
          </div>
          <p class="one-trial">${ICONS.check}${esc(o.trial)}</p>
        </div>
      </div>
      <div class="one-rodape">
        <p class="one-note">${esc(o.mockNote)}</p>
        ${abre ? "" : `<a class="one-link" href="${ctx.ir("one")}">${esc(t.oneResumo.mais)} ${ICONS.arrow}</a>`}
      </div>
    </div>
    <script type="application/json" id="one-data">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>
  </div>
</section>`;
}

/* Miolo da página do Paralaxe One: ramos, Ruby, planos, instalar e dúvidas. */
function oneMiolo(t, ctx) {
  const o = t.one;
  const n0 = o.niches[0];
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
  return `<div class="one one-miolo">
  ${ramosGrade(t, ctx)}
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
</div>`;
}

/* Todos os ramos, cada um com a sua cor e a sua página. */
function ramosGrade(t, ctx, fora) {
  if (ctx.lang !== "pt") return "";
  const itens = t.one.niches
    .filter((n) => n.key !== fora)
    .map((n) => `<li><a href="${ramoHref(ctx, n.key)}" style="--c:${n.color}"><span>${esc(n.name)}</span>${ICONS.arrow}</a></li>`)
    .join("");
  return `<section class="sec ramos" id="ramos" aria-labelledby="h-ramos"><div class="wrap">
    ${sectionHead("", fora ? t.ramo.outros : t.ramosGrade.title, fora ? "" : t.ramosGrade.text).replace("<h2>", '<h2 id="h-ramos">')}
    <ul class="ramos-grade">${itens}</ul>
  </div></section>`;
}

/* ---------- página de um ramo: abre com a cor dele, como o link público do app ---------- */
function paginaRamo(t, ctx, key) {
  const n = t.one.niches.find((x) => x.key === key);
  const p = RAMOS[key];
  const k = t.ramo;
  const troca = (x) => x.replace(/\{para\}/g, p.para);
  const img = `${ctx.up}assets/one-telas/`;
  const testar = esc(appLink(key, null, "pagina-ramo"));
  return `<main id="main" class="ramo" style="--na:${n.color}">
  <section class="ramo-abre" aria-labelledby="h-ramo">
    <svg class="one-ring" viewBox="0 0 512 512" aria-hidden="true"><path d="M 370.1 289.5 A 124 124 0 1 1 290.4 151.5" fill="none" stroke-width="52"/><polygon points="196,334 270,282 446,78 368,78"/></svg>
    <div class="wrap ramo-grid">
      <div class="ramo-copy">
        <nav class="migalha" aria-label="Você está em"><a href="${ctx.ir("one")}">Paralaxe One</a><span aria-hidden="true">/</span><a href="${ctx.ir("ramos")}">${esc(k.voltar)}</a></nav>
        <h1 id="h-ramo">${esc(troca(k.h1)).replace("lava-jato", '<span style="white-space:nowrap">lava-jato</span>')}</h1>
        <p class="ramo-sub">${esc(p.sub)}</p>
        <div class="one-actions">
          <a class="btn btn-dark" href="${testar}" target="_blank" rel="noopener"><span>${esc(t.one.ctaTry)}</span>${ICONS.arrow}</a>
          <a class="one-link" href="#planos">${esc(t.one.ctaPlans)}</a>
        </div>
        <p class="one-trial">${ICONS.check}${esc(t.one.trial)}</p>
      </div>
      <div class="one-devices ligado" aria-hidden="true">${oneScreen(t.one, n).replace(/ASSETS\//g, ctx.up + "assets/").replace(/ loading="lazy"/g, "")}</div>
    </div>
  </section>
  <section class="sec ramo-dia" aria-labelledby="h-dia"><div class="wrap duas">
    ${sectionHead("", k.dia).replace("<h2>", '<h2 id="h-dia">')}
    <ol>${p.dia.map(([h, a, x]) => `<li data-reveal><time>${esc(h)}</time><div><h3>${esc(a)}</h3><p>${esc(x)}</p></div></li>`).join("")}</ol>
  </div></section>
  <section class="sec ramo-tela" aria-labelledby="h-tela"><div class="wrap">
    ${sectionHead("", p.tela[0], p.tela[1]).replace("<h2>", '<h2 id="h-tela">')}
    <figure data-reveal><div class="janela"><img src="${img}${key}-2.webp" alt="Tela do Paralaxe One para ${esc(p.para)}, com dados fictícios" width="1440" height="900" loading="lazy" decoding="async"></div><figcaption>${esc(t.one.mockNote)}</figcaption></figure>
    <h3 class="ramo-itens-t">${esc(k.itens)}</h3>
    <dl class="ramo-itens">${p.itens.map(([a, x]) => `<div><dt>${esc(a)}</dt><dd>${esc(x)}</dd></div>`).join("")}</dl>
  </div></section>
  <section class="ramo-link" aria-labelledby="h-link"><div class="wrap ramo-link-grid">
    <div class="ramo-fone" data-reveal><img src="${img}link/${key}.webp" alt="O que o cliente vê pelo link, com dados fictícios" width="520" height="1067" loading="lazy" decoding="async"></div>
    <div data-reveal>
      <h2 id="h-link">${esc(p.cliente[0])}</h2>
      <p class="lead">${esc(p.cliente[1])}</p>
    </div>
  </div></section>
  <section class="sec" id="planos" aria-labelledby="h-planos"><div class="wrap duas">
    ${sectionHead("", k.planos, k.planosTexto).replace("<h2>", '<h2 id="h-planos">')}
    <div data-reveal>
      <ul class="precos">${t.one.plans.map((q) => `<li><a href="${esc(appLink(key, q.key, "pagina-ramo"))}" target="_blank" rel="noopener"><div><b>${esc(q.name)}</b><span>${esc(q.for)}</span></div><p>R$ <strong>${esc(q.price)}</strong>${esc(t.one.perMonth)}</p>${ICONS.arrow}</a></li>`).join("")}</ul>
      <a class="link-seta" href="${ctx.ir("planos")}">${esc(k.planosLink)} ${ICONS.arrow}</a>
    </div>
  </div></section>
  <div class="one-faq"><div class="wrap faq-grid">
    ${sectionHead("", k.faq)}
    <div class="faq" data-reveal>${faqItens([...p.faq, ...t.one.faq.items.slice(0, 3)])}</div>
  </div></div>
  ${ramosGrade(t, ctx, key)}
  </main>`;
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

const faqItens = (itens) => itens.map(([q, a]) => `<details><summary><span>${esc(q)}</span><i aria-hidden="true"></i></summary><p>${esc(a)}</p></details>`).join("");

/* Dúvidas frequentes: <details> nativo (funciona sem JavaScript e com teclado). */
function oneFaq(o) {
  const f = o.faq;
  if (!f) return "";
  return `<div class="one-faq" id="duvidas">
    <div class="wrap faq-grid">
      ${sectionHead(f.kicker, f.title)}
      <div class="faq" data-reveal>${faqItens(f.items)}</div>
    </div>
  </div>`;
}

function hero(t, ctx) {
  const h = t.hero;
  return `<section class="hero" aria-labelledby="hero-title">
  <canvas class="hero-canvas" aria-hidden="true"></canvas>
  <div class="hero-glow g1" aria-hidden="true"></div><div class="hero-glow g2" aria-hidden="true"></div>
  ${cidade()}
  <div class="wrap hero-grid">
    <div class="hero-copy">
      <h1 id="hero-title" data-reveal style="--d:80ms">${esc(h.title[0])} <span class="grad">${esc(h.title[1])}</span></h1>
      <p class="hero-sub" data-reveal style="--d:160ms">${esc(h.sub)}</p>
      <div class="caminhos" data-reveal style="--d:240ms">
        ${["one", "custom"].map((k) => `<a class="caminho caminho-${k}" href="${ctx.ir(k)}"><b>${esc(t.caminhos[k].titulo)}${ICONS.arrow}</b><span>${esc(t.caminhos[k].texto)}</span><small>${esc(t.caminhos[k].nota)}</small></a>`).join("")}
      </div>
    </div>
  </div>
</section>`;
}

/* Início: sob medida, em lista (a página própria tem o detalhe). */
function servicos(t, ctx) {
  const v = t.servicos;
  return `<section class="sec servicos" id="o-que-fazemos" aria-labelledby="h-serv"><div class="wrap duas">
    <div class="sec-head" data-reveal><h2 id="h-serv">${esc(v.title)}</h2><p class="lead">${esc(v.text)}</p><a class="btn btn-ghost" href="${ctx.ir("custom")}"><span>${esc(v.cta)}</span>${ICONS.arrow}</a></div>
    <ul class="serv-lista" data-reveal>${v.lista.map(([ic, a, x]) => `<li>${ICONS[ic]}<div><h3>${esc(a)}</h3><p>${esc(x)}</p></div></li>`).join("")}</ul>
  </div></section>`;
}

function quem(t) {
  const q = t.quem;
  return `<section class="quem" id="quem-somos" aria-labelledby="h-quem"><div class="wrap">
    <div class="quem-topo"><h2 id="h-quem" data-reveal>${esc(q.title)}</h2>
    <p class="quem-texto" data-reveal>${esc(q.text)}</p></div>
    <dl data-reveal>${q.pontos.map(([a, x]) => `<div><dt>${esc(a)}</dt><dd>${esc(x)}</dd></div>`).join("")}</dl>
  </div></section>`;
}

/* Abertura da página de sistemas sob medida: duas telas nossas em perspectiva. */
function sobMedidaAbre(t, ctx) {
  const m = t.sobMedida;
  return `<section class="sm-abre" aria-labelledby="h-sm"><div class="wrap sm-grid">
    <div class="sm-copy">
      <h1 id="h-sm">${esc(m.title)}</h1>
      <p class="hero-sub">${esc(m.sub)}</p>
      <div class="hero-actions"><a class="btn" href="#contato"><span>${esc(t.cta)}</span>${ICONS.arrow}</a><a class="btn btn-ghost" href="#sistemas">${esc(m.ver)}</a></div>
    </div>
    <div class="sm-telas proj-visual proj" data-reveal aria-hidden="true">${MOCKS.crm(t, "")}${MOCKS.pharmacy(t, "")}</div>
  </div></section>`;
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
  return `<section class="sec" id="${w.id}" aria-labelledby="h-what">
  <div class="wrap">
    ${sectionHead(w.eyebrow, w.title, w.intro).replace("<h2>", '<h2 id="h-what">')}
    <div class="grid-3 grid-servicos">${cards}</div>
  </div>
</section>`;
}

const PRONTO = { salon: "salao", auto: "oficina", pharmacy: "manipulacao" };
function projects(t, ctx) {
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
          ${PRONTO[it.key] && ramoHref(ctx, PRONTO[it.key]) ? `<a class="link-seta" href="${ramoHref(ctx, PRONTO[it.key])}">${esc(t.oneResumo.pronto)} ${ICONS.arrow}</a>` : ""}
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
    <div class="grid-3 grid-swipe" tabindex="0" role="group" aria-label="${esc(d.eyebrow)}">${items}</div>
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

function waFloat(t, ctx) {
  const c = t.contact;
  const msg = ctx.ramo ? t.ramo.waMsg.replace("{para}", RAMOS[ctx.ramo].para) : c.waMessage;
  const wa = `https://wa.me/${cfg.contact.whatsapp}?text=${encodeURIComponent(msg)}`;
  return `<aside aria-label="WhatsApp"><a class="wa-float" href="${wa}" target="_blank" rel="noopener" aria-label="${esc(c.whatsapp)}" title="${esc(c.whatsapp)}">${ICONS.wa}</a></aside>`;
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
      <div class="contact-copy">
        <h2 id="h-contact">${esc(c.title)}</h2>
        <p class="lead">${esc(c.text)}</p>
        <p class="contact-note">${esc(c.note)}</p>
      </div>
      ${c.form ? contactForm(c, wa, mail) : `<div class="contact-actions">
        <a class="btn btn-wa" href="${wa}" target="_blank" rel="noopener">${ICONS.wa}<span>${esc(c.whatsapp)}</span></a>
        ${cfg.contact.email ? `<a class="btn btn-ghost" href="${mail}">${ICONS.mail}<span>${esc(c.email)}</span></a>` : ""}
      </div>`}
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

const foneVisivel = () => String(cfg.contact.whatsapp).replace(/^55(\d{2})(\d{5})(\d{4})$/, "($1) $2-$3");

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
    ${ctx.pagina === "one" || ctx.pagina === "ramo" ? `<div class="foot-cta" data-reveal>
      <div><h2>${esc(ctx.ramo ? t.ramo.ctaTitulo : f.ctaTitle)}</h2><p>${esc(ctx.ramo ? t.ramo.ctaTexto : f.ctaSub)}</p></div>
      <div class="foot-cta-acoes">
        ${app ? `<a class="btn" href="${esc(appLink(ctx.ramo, null, "rodape"))}" target="_blank" rel="noopener"><span>${esc(f.ctaTry)}</span>${ICONS.arrow}</a>` : ""}
        <a class="btn btn-ghost" href="${ctx.anchor("contato")}">${esc(f.ctaQuote)}</a>
      </div>
    </div>` : ""}
    <div class="foot-grid">
      <div class="foot-brand"><a class="logo" href="${ctx.homeHref}" aria-label="${esc(cfg.brand.name)}">${logo(t).replace(/ASSETS\//g, ctx.up + "assets/")}</a>
        ${f.blurb ? `<p class="foot-blurb">${esc(f.blurb)}</p>` : ""}
        <p class="foot-contato"><a href="https://wa.me/${cfg.contact.whatsapp}" target="_blank" rel="noopener">${ICONS.wa}<span>${esc(foneVisivel())}</span></a>${cfg.contact.email ? `<a href="mailto:${esc(cfg.contact.email)}">${ICONS.mail}<span>${esc(cfg.contact.email)}</span></a>` : ""}</p>
        ${socials ? `<div class="foot-social">\n        ${socials}\n      </div>` : ""}</div>
      ${col(f.colOne, [[ctx.ir("one"), f.links.conhecer], ctx.lang === "pt" && [ctx.ir("ramos"), f.links.ramos], [ctx.ir("planos"), f.links.planos], [ctx.ir("instalar"), f.links.instalar], [ctx.ir("duvidas"), f.links.duvidas], app && [app + "/entrar", f.links.entrar, true]])}
      ${col(f.colServices, [[ctx.ir("sistemas"), f.links.sistemas], [ctx.ir("o-que-fazemos"), f.links.servicos], [ctx.ir("como-trabalhamos"), f.links.como]])}
      ${col(f.colCompany, [[ctx.ir("quem"), t.menu[t.menu.length - 1].label], [ctx.anchor("contato"), f.links.contato], [ctx.privacyHref, f.privacy], [ctx.switchHref, t.ui.switchTo, false, ` data-lang-switch="${t.lang === "pt" ? "en" : "pt"}" hreflang="${t.lang === "pt" ? "en" : "pt"}" lang="${t.lang === "pt" ? "en" : "pt"}"`]])}
    </div>
    <div class="foot-bottom">
      <p>© <span data-ano>${new Date().getFullYear()}</span> ${esc(cfg.brand.legalName)}. ${esc(f.rights)}</p>
      <p class="foot-note">${esc(f.demoNote)}</p>
    </div>
  </div>
</footer>`;
}

/* ---------- páginas ----------
 * home, one (Paralaxe One), custom (sob medida), privacy e ramo:<chave> (só em português). */
const BASE = cfg.siteUrl.replace(/\/$/, "");
const TEXTOS = {};
const texto = (l) => TEXTOS[l] || (TEXTOS[l] = loadContent(l));
function caminho(lang, pg) {
  const t = texto(lang);
  if (pg === "home") return "";
  if (pg === "privacy") return t.paths.privacy + "/";
  if (pg.startsWith("ramo:")) return RAMOS[pg.slice(5)].slug + "/";
  return t.paginas[pg].slug + "/";
}
const absoluto = (lang, pg) => `${BASE}/${lang}/${caminho(lang, pg)}`;
// Em que página mora cada âncora (o início guarda este mapa para links antigos, como /pt/#planos).
const MORADA = { planos: "one", instalar: "one", duvidas: "one", "ruby-ai": "one", ramos: "one", sistemas: "custom", entregamos: "custom", "como-trabalhamos": "custom" };
const linguasDe = (pg) => (pg.startsWith("ramo:") ? ["pt"] : cfg.languages);

function buildPage(lang, pg) {
  const t = texto(lang);
  const other = cfg.languages.find((l) => l !== lang);
  const ramo = pg.startsWith("ramo:") ? pg.slice(5) : "";
  const pagina = ramo ? "ramo" : pg;
  const raiz = pg === "home" ? "./" : "../"; // raiz do idioma
  const up = pg === "home" ? "../" : "../../"; // raiz do site
  const pagHref = (p) => (p === pg ? "" : raiz + (caminho(lang, p) || ""));
  const ir = (alvo) => {
    if (alvo === "quem") return pagHref("home") + "#quem-somos";
    if (alvo === "o-que-fazemos") return pagHref("custom") + "#o-que-fazemos";
    if (MORADA[alvo]) return pagHref(MORADA[alvo]) + "#" + alvo;
    return pagHref(alvo) || "#main";
  };
  const temContato = pg === "home" || pg === "custom";
  const anchor = (id) => (id === "contato" ? (temContato ? "#contato" : raiz + "#contato") : ir(id));
  const switchHref = `${up}${other}/${linguasDe(pg).includes(other) ? caminho(other, pg) : caminho(other, "one")}`;
  const ctx = { lang, up, raiz, pagina, ramo, homeHref: raiz, anchor, ir, switchHref, privacyHref: pg === "privacy" ? "./" : raiz + caminho(lang, "privacy"), aqui: pagina === "ramo" ? "ramos" : pagina };

  const p = RAMOS[ramo];
  const troca = (x) => x.replace("{para}", p.para).replace("{sub}", p.sub);
  const [title, description] = ramo
    ? [troca(t.ramo.metaTitle), troca(t.ramo.metaDesc)]
    : pg === "privacy" ? [t.meta.privacyTitle, t.meta.privacyDescription]
    : pg === "home" ? [t.meta.title, t.meta.description]
    : [t.paginas[pg].title, t.paginas[pg].description];
  const alt = linguasDe(pg).map((l) => ({ lang: l === "pt" ? "pt-BR" : "en", href: absoluto(l, pg), xdefault: absoluto(cfg.defaultLang, pg) }));
  const jsonld = { "@context": "https://schema.org", "@graph": dadosEstruturados(t, lang, pg, ramo, description) };

  const corpo = {
    home: () => `<main id="main">${hero(t, ctx)}${oneVitrine(t, ctx)}${servicos(t, ctx)}${quem(t)}${contact(t)}</main>`,
    one: () => `<main id="main">${oneVitrine(t, ctx)}${oneMiolo(t, ctx)}</main>`,
    custom: () => `<main id="main">${sobMedidaAbre(t, ctx)}${what(t)}${projects(t, ctx)}${deliver(t)}${process(t)}${contact(t)}</main>`,
    ramo: () => paginaRamo(t, ctx, ramo),
    privacy: () => `<main id="main" class="legal"><div class="wrap narrow">
        <a class="back" href="../">${ICONS.arrow}<span>${esc(t.ui.backHome)}</span></a>
        <h1>${esc(t.privacy.title)}</h1>
        <p class="legal-meta">${esc(t.privacy.updated)}</p>
        ${t.privacy.draftNote ? `<p class="draft">${esc(t.privacy.draftNote)}</p>` : ""}
        ${t.privacy.sections.map((s) => `<section><h2>${esc(s.h)}</h2>${s.p.map((x) => `<p>${esc(x)}</p>`).join("")}</section>`).join("")}
      </div></main>`,
  }[pagina]();

  // Links antigos (/pt/#planos) continuam funcionando: o início manda para a página nova.
  const mudou = pg === "home" ? ` data-mudou="${esc(JSON.stringify(Object.fromEntries(Object.keys(MORADA).map((k) => [k, ir(k)]))))}"` : "";
  const og = ramo ? `og/${ramo}.jpg` : pg === "one" ? "og/one.jpg" : "og.jpg";
  return `${head(t, { lang, up, canonical: absoluto(lang, pg), alt, title, description, jsonld, og: fs.existsSync(path.join(ROOT, "assets", og)) ? og : "og.jpg" })}
<body class="page-${pagina}"${mudou}>
${header(t, ctx)}
${corpo}
${footer(t, ctx)}
${pg === "privacy" ? "" : waFloat(t, ctx)}
<script src="${up}assets/main.js" defer></script>
${cfg.analytics ? `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='${JSON.stringify({ token: cfg.analytics })}'></script>` : ""}
</body>
</html>
`;
}

function dadosEstruturados(t, lang, pg, ramo, description) {
  const org = { "@id": cfg.siteUrl + "/#org" };
  const empresa = { "@type": "Organization", ...org, name: cfg.brand.seoName, alternateName: [cfg.brand.name, "Paralaxe One"], url: cfg.siteUrl, logo: cfg.siteUrl + "/assets/" + cfg.brand.logoMark, ...(cfg.contact.whatsapp ? { contactPoint: { "@type": "ContactPoint", telephone: "+" + cfg.contact.whatsapp, contactType: "customer service", areaServed: "BR", availableLanguage: ["Portuguese", "English"] } } : {}), ...(socialEntries().length ? { sameAs: socialEntries().map((s) => s.url) } : {}) };
  const site = { "@type": "WebSite", name: cfg.brand.seoName, alternateName: cfg.brand.name, url: cfg.siteUrl, publisher: org, inLanguage: t.htmlLang };
  const trilha = (...itens) => ({ "@type": "BreadcrumbList", itemListElement: itens.map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) });
  const faq = (itens) => ({ "@type": "FAQPage", inLanguage: t.htmlLang, mainEntity: itens.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
  const inicio = [cfg.brand.name, absoluto(lang, "home")];
  if (pg === "one") return [empresa, oneApp(t), faq(t.one.faq.items), trilha(inicio, ["Paralaxe One", absoluto(lang, "one")])];
  if (pg === "custom") return [empresa, { "@type": "Service", name: t.sobMedida.title, description, provider: org, areaServed: "BR", url: absoluto(lang, "custom") }, trilha(inicio, [t.menu.find((m) => m.to === "custom").label, absoluto(lang, "custom")])];
  if (ramo) {
    const p = RAMOS[ramo];
    return [empresa, { ...oneApp(t), description: p.sub, audience: { "@type": "BusinessAudience", name: p.para } }, faq(p.faq), trilha(inicio, ["Paralaxe One", absoluto(lang, "one")], [t.ramo.h1.replace("{para}", p.para), absoluto(lang, pg)])];
  }
  return [empresa, site];
}

/* O app, com os planos, para buscadores e assistentes de IA. */
function oneApp(t) {
  const o = t.one;
  return {
    "@type": "SoftwareApplication",
    name: "Paralaxe One",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web, iOS, Android",
    url: cfg.one.appUrl || cfg.siteUrl,
    description: o.sub,
    publisher: { "@id": cfg.siteUrl + "/#org" },
    offers: o.plans.map((p) => ({ "@type": "Offer", name: p.name, price: p.price.replace(",", "."), priceCurrency: "BRL" })),
  };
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
    `- [Início](${base}/pt/)`,
    `- [Paralaxe One](${absoluto("pt", "one")})`,
    `- [Sistemas sob medida](${absoluto("pt", "custom")})`,
    ...Object.keys(RAMOS).map((k) => `- [Sistema para ${RAMOS[k].para}](${absoluto("pt", "ramo:" + k)}): ${RAMOS[k].sub}`),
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

/* Endereço que não existe (o GitHub Pages serve este arquivo em qualquer pasta: por isso os caminhos começam com /). */
function build404() {
  const t = texto("pt");
  const v = t.naoAchou;
  const ctx = { lang: "pt", up: "/", og: "og.jpg" };
  return `${head(t, { ...ctx, canonical: BASE + "/404.html", alt: [{ lang: "pt-BR", href: BASE + "/pt/", xdefault: BASE + "/pt/" }], title: v.title + " | " + cfg.brand.seoName, description: v.text, jsonld: { "@context": "https://schema.org", "@type": "WebPage", name: v.title } }).replace('<meta name="theme-color"', '<meta name="robots" content="noindex">\n<meta name="theme-color"')}
<body class="page-404"><main id="main" class="nao-achou"><div class="wrap">
  <a class="logo" href="/pt/" aria-label="${esc(cfg.brand.name)}">${logo(t).replace(/ASSETS\//g, "/assets/")}</a>
  <h1>${esc(v.title)}</h1><p class="hero-sub">${esc(v.text)}</p>
  <div class="hero-actions"><a class="btn" href="/pt/">${esc(v.inicio)}</a><a class="btn btn-ghost" href="/pt/paralaxe-one/">${esc(v.one)}</a></div>
  <p class="en" lang="en"><a href="/en/">Go to the English site</a></p>
</div></main></body></html>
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
  const paginas = ["home", "one", "custom", "privacy", ...Object.keys(RAMOS).map((k) => "ramo:" + k)];
  const mapa = [];
  for (const pg of paginas)
    for (const lang of linguasDe(pg)) {
      write(`${lang}/${caminho(lang, pg)}index.html`, buildPage(lang, pg));
      const alts = linguasDe(pg).map((a) => `<xhtml:link rel="alternate" hreflang="${a === "pt" ? "pt-BR" : "en"}" href="${absoluto(a, pg)}"/>`).join("");
      mapa.push(`  <url><loc>${absoluto(lang, pg)}</loc>${alts}</url>`);
    }
  const base = BASE;
  write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${mapa.join("\n")}\n</urlset>\n`);
  write("404.html", build404());
  write("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${base}/sitemap.xml\n`);
  write("llms.txt", buildLlms());
  write(".nojekyll", "");
  if (cfg.customDomain) write("CNAME", cfg.customDomain + "\n");
  console.log("Site gerado em docs/");
}

main();
