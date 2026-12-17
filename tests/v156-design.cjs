"use strict";
/* V15.6 · Canonical navigation, accessibility CSS and WCAG contrast.
   Renders the real frontend in a vm (same harness shape as smoke.cjs),
   checks ES/PT/EN labels, legacy reachability and computed contrast. */
const fs = require("fs"), vm = require("vm"), assert = require("assert");
const root = __dirname + "/../frontend/";
const read = f => fs.readFileSync(root + f, "utf8");
const scripts = ["course.js","course.network.js","course.desk.js","course.ops.js","lab-view.js","reference.js","labs.js","labs-office.js","labs-auto.js","career.js","progress.js","visuals.js","lesson-depth.js","practices.js","network-cards.js","lesson-structure.js","study.js","assessment-ui.js","parity.js","operations.js","i18n-en-course.js","i18n-en-labs.js","i18n-en-ref.js","app.js"];

const CANONICAL = ["home","route","learn","labs","workshift","review","career","stats","settings"];
const LABELS = {
  es: ["Inicio","Ruta","Biblioteca","Labs","WorkShift","Repaso","Carrera","Estadísticas","Ajustes"],
  pt: ["Início","Trilha","Biblioteca","Labs","WorkShift","Revisão","Carreira","Estatísticas","Ajustes"],
  en: ["Home","Path","Library","Labs","WorkShift","Review","Career","Statistics","Settings"]
};
const LEGACY = ["academy","customer","noclive","guided","diagrams","compare","deep911","finalexam","ready","applyplan","interviewpt","automation","audit"];

async function render(lang) {
  const els = {};
  const mk = () => ({ innerHTML:"", textContent:"", dataset:{}, style:{}, focus(){}, setAttribute(){}, querySelector(){return null} });
  const store = new Map([["nexys-progress-v1", JSON.stringify({schema:2,revision:1,name:"Maick",lang,xp:0,done:{},cards:{},quizBest:null,labSolved:false,studyMinutes:0,errors:{},attempts:0,correct:0,portfolio:{},variants:{},labs:{},exam:null,results:[],passes:0,last:""})]]);
  const ctx = {
    console, setTimeout, setInterval: () => 0, confirm: () => true,
    localStorage: { getItem:k=>store.get(k)??null, setItem:(k,v)=>store.set(k,v) },
    document: {
      documentElement:{dataset:{},lang:""}, hidden:false,
      querySelector:q=>els[q]||(els[q]=mk()), querySelectorAll:()=>[],
      addEventListener(){}, createElement:()=>mk()
    },
    window:{ scrollTo(){}, addEventListener(){} },
    URL, Blob, FormData: class {}
  };
  ctx.globalThis = ctx; ctx.window.__TAURI__ = undefined;
  vm.createContext(ctx);
  for (const f of scripts) vm.runInContext(read(f), ctx, {filename:f});
  await new Promise(r=>setTimeout(r,30));
  const go = view => { vm.runInContext(`go(${JSON.stringify(view)})`, ctx); return els["#main"].innerHTML; };
  return { els, go, sidebar: () => els["#sidebar"].innerHTML };
}
const goValues = html => [...html.matchAll(/data-a="go" data-v="([^"]+)"/g)].map(m => m[1]);
const primaryCount = html => (html.match(/class="primary"/g) || []).length;

async function navigation() {
  for (const lang of ["es","pt","en"]) {
    const { els, go, sidebar } = await render(lang);
    const side = sidebar();
    // Canonical order = first occurrence order in the sidebar.
    const first = CANONICAL.map(id => side.indexOf(`data-a="go" data-v="${id}"`));
    assert.ok(first.every(i => i >= 0), lang + " canonical ids in sidebar");
    assert.deepEqual([...first].sort((a,b)=>a-b), first, lang + " canonical order");
    for (const label of LABELS[lang])
      assert.ok(side.includes(`<span>${label}</span>`), lang + " nav label " + label);
    assert.ok(side.includes('aria-current="page"'), lang + " aria-current on active nav");
    // Legacy shortcuts kept in the secondary group.
    for (const id of ["academy","customer","noclive"])
      assert.ok(side.includes(`data-a="go" data-v="${id}"`), lang + " sidebar legacy " + id);
    // Mobile "Más" menu lists every canonical + legacy destination once.
    const menu = go("menu"), menuIds = goValues(menu);
    for (const id of [...CANONICAL, ...LEGACY])
      assert.equal(menuIds.filter(x => x === id).length, 1, lang + " menu " + id);
    // Legacy also reachable from the Labs hub and/or the Academy hub.
    const labs = go("labs"), academy = go("academy");
    for (const id of LEGACY.filter(x => x !== "academy"))
      assert.ok(labs.includes(`data-v="${id}"`) || academy.includes(`data-a="go" data-v="${id}"`),
        lang + " legacy reachable " + id);
    assert.ok(labs.includes('data-a="hub" data-v="workshop"'), lang + " workshop in Labs");
    assert.ok(labs.includes('data-a="hub" data-v="networkQuiz"'), lang + " networkQuiz in Labs");
    assert.ok(go("career").includes('data-a="interview"'), lang + " interview from career");
    // Estadísticas is a real view with one primary action.
    const stats = go("stats");
    assert.ok(stats.includes(LABELS[lang][7]), lang + " stats title");
    assert.ok(!/undefined|NaN|\[object Object\]/.test(stats), lang + " stats clean");
    assert.equal(primaryCount(stats), 1, lang + " stats one primary");
    // One highlighted primary action in the app.js-owned views.
    assert.equal(primaryCount(go("home")), 1, lang + " home one primary");
    assert.equal(primaryCount(go("route")), 1, lang + " route one primary");
    assert.equal(primaryCount(go("settings")), 1, lang + " settings one primary");
    assert.ok(els["#sidebar"].innerHTML.includes('data-v="stats"'), lang + " stats in nav");
    console.log("nav", lang, "OK · canonical 9 + legacy", LEGACY.length);
  }
}

function cssRules() {
  const css = read("styles.css"), lab = read("lab-view.css"), both = css + lab;
  const checks = [
    [/button[^{]*\{[^}]*min-height:44px/, "buttons ≥44px"],
    [/\.link\{min-height:44px/, "links ≥44px"],
    [/\.navlink\{min-height:44px/, "nav links ≥44px"],
    [/input\[type=range\]\{min-height:44px/, "range ≥44px"],
    [/summary[^{]*\{[^}]*min-height:44px|button,summary,input,textarea,select\{min-height:44px\}/, "summary/inputs ≥44px"],
    [/:focus-visible\{outline:3px solid var\(--blue\)/, "visible keyboard focus"],
    [/@media\(prefers-reduced-motion:reduce\)/, "reduced motion"],
    [/env\(safe-area-inset-bottom\)/, "safe-area bottom"],
    [/scroll-margin-bottom:calc\(104px \+ env\(safe-area-inset-bottom\)\)/, "scroll-margin above bottom bar"],
    [/scroll-padding-bottom:calc\(104px \+ env\(safe-area-inset-bottom\)\)/, "scroll-padding above bottom bar"],
    [/#main\{padding-bottom:calc\(104px \+ env\(safe-area-inset-bottom\)\)\}/, "last action clears bottom bar"],
    [/input,textarea,select\{font-size:16px\}/, "16px fields (no mobile zoom)"],
    [/\.primary\{min-height:48px;font-weight:700/, "primary action highlighted"],
    [/\.navlink\.active\{font-weight:700;box-shadow:inset 3px 0 0/, "active nav: bar + bold, not only colour"],
    [/\.choice:has\(input:checked\)::after[^}]*content:"✓"/, "checked choice shows ✓"],
    [/\.callout\.warn::before[^}]*content:"⚠ /, "warning shows ⚠ + text"],
    [/\.lv-status\.lv-ok::before\{content:"✓ /, "lab ok state shows ✓ + text"],
    [/\.lv-status\.lv-alert::before[^}]*content:"⚠ /, "lab alert state shows ⚠ + text"],
    [/interactive-widget=resizes-content/, "mobile keyboard resizes layout"]
  ];
  const html = read("index.html");
  for (const [re, name] of checks)
    assert.ok(re.test(both) || re.test(html), "CSS rule: " + name);
  console.log("css rules OK ·", checks.length, "checks");
}

/* ---- WCAG contrast, computed from the variables actually in styles.css ---- */
function themeVars(css, theme) {
  const vars = {}, re = /(:root(?:\[[^\]]+\]|:not\([^)]+\))?)\{([^}]*)\}/g;
  let m;
  while ((m = re.exec(css))) {
    const sel = m[1];
    const applies = sel === ":root" ||
      (sel.includes(":not") ? theme !== "light" : sel.includes(`data-theme="${theme}"`));
    if (!applies) continue;
    for (const decl of m[2].split(";")) {
      const i = decl.indexOf(":");
      if (i > 0 && decl.slice(0, i).trim().startsWith("--"))
        vars[decl.slice(0, i).trim()] = decl.slice(i + 1).trim();
    }
  }
  return vars;
}
const lum = hex => {
  hex = hex.replace("#", "");
  if (hex.length === 3) hex = [...hex].map(c => c + c).join("");
  const [r, g, b] = [0, 2, 4].map(i => parseInt(hex.substr(i, 2), 16) / 255)
    .map(c => c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

function contrast() {
  const css = read("styles.css");
  const themes = ["graphite","violet","midnight","ocean","amber","light"];
  for (const theme of themes) {
    const v = themeVars(css, theme);
    const pairs = [];
    for (const fg of ["--text","--muted","--violet","--blue","--teal","--warn"])
      for (const bg of ["--bg","--card","--side"]) pairs.push([fg, bg]);
    pairs.push(["--primary-text", "--violet"]); // filled primary button label
    let min = Infinity, worst = "";
    for (const [fg, bg] of pairs) {
      assert.ok(/^#[0-9a-f]{6}$/i.test(v[fg] || ""), theme + " " + fg + " is a hex var");
      assert.ok(/^#[0-9a-f]{6}$/i.test(v[bg] || ""), theme + " " + bg + " is a hex var");
      const r = ratio(v[fg], v[bg]);
      if (r < min) { min = r; worst = fg + " on " + bg; }
      assert.ok(r >= 4.5, `${theme} ${fg} (${v[fg]}) on ${bg} (${v[bg]}) = ${r.toFixed(2)} < 4.5`);
    }
    // Simulator scene (.lv) fixed dark surface in dark themes, --bg in light.
    const lvBg = theme === "light" ? v["--bg"] : "#101521";
    for (const fg of ["--text","--muted","--violet","--blue","--teal","--warn"]) {
      const r = ratio(v[fg], lvBg);
      assert.ok(r >= 4.5, `${theme} lab ${fg} on ${lvBg} = ${r.toFixed(2)} < 4.5`);
      if (r < min) { min = r; worst = "lab " + fg; }
    }
    console.log(`contrast ${theme} OK · min ${min.toFixed(2)}:1 (${worst})`);
  }
  // Hard-coded pairs fixed in V15.6 (extracted from the CSS, not assumed).
  const pick = re => { const m = css.match(re); assert.ok(m, "extract " + re); return m[1]; };
  const fixed = [
    ["toast text", pick(/#toast\{color:(#[0-9a-f]{6})\}/i), "#203d40"],
    ["notice text", pick(/#notice\{color:(#[0-9a-f]{6})\}/i), "#412d22"],
    ["light eyebrow", pick(/data-theme="light"\] \.eyebrow\{color:(#[0-9a-f]{6})\}/i), "#dfd4f7"],
    ["light hero/body text", pick(/data-theme="light"\] \.hero p[^{]*\{color:(#[0-9a-f]{6})\}/i), "#dfd4f7"],
    ["light placeholder", pick(/data-theme="light"\] input::placeholder[^{]*\{color:(#[0-9a-f]{6})/i), "#f8f7fb"],
    ["light bit-net", pick(/data-theme="light"\] \.network-card \.bit-net\{color:(#[0-9a-f]{6})\}/i), "#ffffff"]
  ];
  for (const [name, fg, bg] of fixed) {
    const r = ratio(fg, bg);
    assert.ok(r >= 4.5, `${name} ${fg} on ${bg} = ${r.toFixed(2)} < 4.5`);
    console.log(`contrast ${name} OK · ${r.toFixed(2)}:1`);
  }
}

(async () => {
  await navigation();
  cssRules();
  contrast();
  console.log("v156-design OK");
})().catch(e => { console.error(e); process.exit(1); });
