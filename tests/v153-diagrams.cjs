"use strict";
/* V15.3 · Live diagrams: TCP phases, OSI layers, sender/receiver/change,
   controls, full text alternative, clamped step, no XP for exploring. */
const fs = require("fs"), vm = require("vm"), assert = require("assert");
const read = f => fs.readFileSync(__dirname + "/../frontend/" + f, "utf8");

let L = 0, saves = 0;
function load(withCards) {
  const ctx = { console, globalThis: {} };
  Object.assign(ctx, {
    s: { xp: 0 }, save() { saves++; }, render() {},
    icon: () => "", title: (h, sub = "") => h + sub,
    tr: (...a) => a[L] ?? a[0], lang: () => L, pair: a => a[L] ?? a[0],
    bar: () => "", shuffled: a => a,
    esc: v => String(v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])),
    button: (t, a, v = "", cls = "soft") => `<button type="button" class="${cls}" data-a="${a}" data-v="${v}">${t}</button>`
  });
  vm.createContext(ctx);
  if (withCards) vm.runInContext(read("network-cards.js"), ctx, { filename: "network-cards.js" });
  vm.runInContext(read("parity.js"), ctx, { filename: "parity.js" });
  return ctx;
}
const ctx = load(true);
const D = ctx.globalThis.ParityData.DIAGRAMS;
const frames = vm.runInContext("frames", ctx);
const OSI = vm.runInContext("OSI_LAYERS", ctx);
const PHASES = vm.runInContext("TCP_PHASES", ctx);
const escT = v => String(v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const run = code => vm.runInContext(code, ctx);
const act = (a, v = "") => assert.strictEqual(ctx.parityAction(a, String(v)), true, a);
const view = () => ctx.diagramsView();
const eq = (a, b, msg) => assert.strictEqual(JSON.stringify(a), JSON.stringify(b), msg); // vm realms: no deepStrictEqual
const triple = (a, what) => {
  assert(Array.isArray(a) && a.length >= 3, what + " is a triple");
  for (let l = 0; l < 3; l++) assert(typeof a[l] === "string" && a[l].trim(), what + " lang " + l);
};

/* --- Structure: every step says who sends, who receives, what changes --- */
eq(Object.keys(D), ["dns", "dora", "subnet", "osi", "tcp"]);
for (const [id, d] of Object.entries(D)) {
  triple(d.name, id + " name");
  assert(d.steps.length >= 4, id + " steps");
  assert.strictEqual(frames[id].length, d.steps.length, id + " frames align with steps");
  d.steps.forEach((step, i) => {
    triple(step, `${id}[${i}] text`);
    const m = step[3];
    assert(m && typeof m === "object", `${id}[${i}] meta`);
    triple(m.from, `${id}[${i}] from`); triple(m.to, `${id}[${i}] to`); triple(m.change, `${id}[${i}] change`);
  });
}

/* --- TCP: setup (SYN, SYN-ACK, ACK) apart from teardown (FIN, ACK, FIN, ACK) --- */
assert.strictEqual(D.tcp.steps.length, 7, "TCP has 3 setup + 4 teardown steps");
eq(D.tcp.steps.map(s => s[3].phase),
  ["open", "open", "open", "close", "close", "close", "close"], "TCP phases distinguishable");
eq(frames.tcp, ["SYN →", "← SYN-ACK", "ACK →", "FIN →", "← ACK", "← FIN", "ACK →"]);
eq(D.tcp.steps.map(s => s[0].split(":")[0]),
  ["SYN", "SYN-ACK", "ACK", "FIN", "ACK", "FIN", "ACK"], "TCP segment order ES");
eq(D.tcp.steps.map(s => s[2].split(":")[0]),
  ["SYN", "SYN-ACK", "ACK", "FIN", "ACK", "FIN", "ACK"], "TCP segment order EN");
triple(PHASES.open, "phase open"); triple(PHASES.close, "phase close");
assert(D.tcp.steps[2][3].change[0].includes("ESTABLISHED"), "setup ends ESTABLISHED");
assert(D.tcp.steps[6][3].change[0].includes("TIME_WAIT"), "teardown ends in TIME_WAIT");

/* --- OSI ping: ICMP is layer 3; layers 7-4 do not take part --- */
eq(OSI.map(l => l.n), [7, 6, 5, 4, 3, 2, 1]);
eq(OSI.map(l => l.on), [false, false, false, false, true, true, true],
  "only layers 3, 2, 1 take part in a ping");
OSI.forEach(l => { triple(l.name, "OSI " + l.n + " name"); triple(l.why, "OSI " + l.n + " why"); });
for (let l = 0; l < 3; l++) {
  assert(OSI[4].why[l].includes("ICMP"), "layer 3 why mentions ICMP, lang " + l);
  assert(OSI[3].why[l].includes("TCP/UDP"), "layer 4 why excludes TCP/UDP, lang " + l);
}
assert(!/TCP|UDP/.test(D.osi.steps[1][0].replace("sin TCP ni UDP", "")), "ICMP step is not TCP/UDP");

/* --- DNS/DORA: original step texts kept, network-cards logic not duplicated --- */
assert.strictEqual(D.dns.steps[0][0], "El navegador pide la IP de portal.test");
assert.strictEqual(D.dora.steps[0][0], "Discover: el cliente busca servidores (broadcast)");
const paritySrc = read("parity.js").split("/* ---------- Live diagrams")[1].split("/* ---------- Comparisons")[0];
for (const marker of ["169.254.20.7", "NXDOMAIN", "flushdns", "dhcpStep", "dnsResolve(st"])
  assert(!paritySrc.includes(marker), "parity.js does not duplicate network-cards logic: " + marker);
assert(paritySrc.includes("NetworkCards") && paritySrc.includes("dhcpResult") && paritySrc.includes("dnsResolve"),
  "closing check reuses NetworkCards content");

/* --- Rendering in ES/PT/EN: controls, aria-current, text alternative --- */
const labels = [
  { from: "Envía", to: "Recibe", change: "Qué cambia", alt: "Alternativa textual completa", on: "✓ participa", off: "— no participa" },
  { from: "Envia", to: "Recebe", change: "O que muda", alt: "Alternativa textual completa", on: "✓ participa", off: "— não participa" },
  { from: "Sends", to: "Receives", change: "What changes", alt: "Full text alternative", on: "✓ takes part", off: "— does not take part" }];
for (L = 0; L < 3; L++) {
  for (const [id, d] of Object.entries(D)) {
    act("diag-pick", id);
    assert.strictEqual(run("diagStep"), 0, id + " pick resets step");
    let html = view();
    for (const a of ["diag-prev", "diag-next", "diag-reset"])
      assert(new RegExp(`<button type="button"[^>]*data-a="${a}"`).test(html), `${id} control ${a} lang ${L}`);
    assert(/data-a="diag-prev"[^>]*disabled/.test(html), id + " prev disabled at start");
    assert(!/data-a="diag-next"[^>]*disabled/.test(html), id + " next enabled at start");
    assert(html.includes(labels[L].from + ":") && html.includes(labels[L].to + ":") &&
      html.includes(labels[L].change + ":"), id + " sender/receiver/change labels lang " + L);
    /* Full numbered text alternative, steps in order, all fields present. */
    assert(html.includes("<details>") && html.includes("<summary>" + labels[L].alt + "</summary>"),
      id + " details summary lang " + L);
    const alt = html.slice(html.indexOf("<details>"));
    assert(alt.includes("<ol>"), id + " alternative is a numbered list");
    assert.strictEqual((alt.match(/<li>/g) || []).length, d.steps.length, id + " alternative lists every step");
    let pos = -1;
    d.steps.forEach((step, i) => {
      for (const text of [step[L], step[3].from[L], step[3].to[L], step[3].change[L], frames[id][i]]) {
        assert(alt.includes(escT(text)), `${id}[${i}] alternative has "${text}" lang ${L}`);
      }
      const at = alt.indexOf(escT(step[L]));
      assert(at > pos, id + " alternative steps in order"); pos = at;
    });
    /* Walk every step: frame shown, exactly one aria-current="step" button. */
    d.steps.forEach((step, i) => {
      act("diag-jump", i);
      html = view();
      assert(html.includes("<strong>" + frames[id][i] + "</strong>"), `${id}[${i}] frame shown`);
      assert(html.includes(escT(step[L])) && html.includes(escT(step[3].from[L])) &&
        html.includes(escT(step[3].to[L])) && html.includes(escT(step[3].change[L])), `${id}[${i}] current step detail lang ${L}`);
      assert.strictEqual((html.match(/aria-current="step"/g) || []).length, 1, id + " one aria-current step");
      assert(new RegExp(`<button type="button" data-a="diag-jump" data-v="${i}"[^>]*aria-current="step"`).test(html),
        `${id}[${i}] jump button is the current one`);
    });
    assert(/data-a="diag-next"[^>]*disabled/.test(html), id + " next disabled at end");
    assert(!/data-a="diag-prev"[^>]*disabled/.test(html), id + " prev enabled at end");
    assert(html.includes('data-a="card"'), id + " practice link at end");
  }
  /* TCP phase panel and OSI layer panel. */
  act("diag-pick", "tcp"); let html = view();
  assert(html.includes("1–3 · SYN, SYN-ACK, ACK") && html.includes("4–7 · FIN, ACK, FIN, ACK"), "TCP phase ranges lang " + L);
  assert(html.includes(PHASES.open[L]) && html.includes(PHASES.close[L]), "TCP phase names lang " + L);
  act("diag-jump", 4); html = view();
  assert(html.includes(PHASES.close[L]), "TCP current phase shown in teardown lang " + L);
  act("diag-pick", "osi"); html = view();
  OSI.forEach(l => assert(html.includes(l.n + " · " + l.name[L]) && html.includes(l.why[L]),
    "OSI layer " + l.n + " panel lang " + L));
  assert.strictEqual((html.match(new RegExp(labels[L].on.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g")) || []).length >= 3, true);
  assert(html.includes(labels[L].off), "OSI non-participating marked lang " + L);
  /* DNS/DORA closing check comes from NetworkCards, same wording. */
  const NC = ctx.globalThis.NetworkCards;
  act("diag-pick", "dora"); act("diag-jump", 3);
  assert(view().includes(escT(NC.dhcpResult({ server: true, cable: true, stage: 4 }, L).text)),
    "DORA check reuses dhcpResult lang " + L);
  act("diag-pick", "dns"); act("diag-jump", 3);
  assert(view().includes(escT(NC.dnsResolve({ cache: false, mode: "ok" }, L).text)),
    "DNS check reuses dnsResolve lang " + L);
}
L = 0;

/* --- Navigation never leaves the range; exploring earns no XP and saves nothing --- */
act("diag-pick", "tcp");
for (let i = 0; i < 10; i++) act("diag-next");
assert.strictEqual(run("diagStep"), 6, "next clamps at last TCP step");
act("diag-next"); assert.strictEqual(run("diagStep"), 6, "next at end stays");
act("diag-prev"); assert.strictEqual(run("diagStep"), 5, "prev moves back");
act("diag-jump", 99); assert.strictEqual(run("diagStep"), 6, "jump clamps high");
act("diag-jump", -5); assert.strictEqual(run("diagStep"), 0, "jump clamps low");
act("diag-prev"); assert.strictEqual(run("diagStep"), 0, "prev at start stays");
act("diag-jump", "abc"); assert.strictEqual(run("diagStep"), 0, "jump NaN falls back to 0");
act("diag-jump", 2.9); assert.strictEqual(run("diagStep"), 2, "jump truncates");
act("diag-reset"); assert.strictEqual(run("diagStep"), 0, "reset returns to first step");
act("diag-pick", "nope"); assert.strictEqual(run("diagId"), "tcp", "invalid pick keeps current diagram");
run("diagStep=999"); view(); assert.strictEqual(run("diagStep"), 6, "view clamps corrupted step");
run('diagId="bogus"'); assert(view().includes(D.dns.name[0]), "view falls back to DNS on corrupted id");
assert.strictEqual(ctx.s.xp, 0, "no XP for exploring diagrams");
assert.strictEqual(saves, 0, "diagram actions never save progress");

/* --- Without network-cards loaded, diagrams still render (guarded reuse) --- */
const bare = load(false);
bare.parityAction("diag-pick", "dora"); bare.parityAction("diag-jump", "3");
assert(bare.diagramsView().includes(escT(D.dora.steps[3][0])), "renders without NetworkCards");
assert.strictEqual(bare.s.xp, 0, "no XP without NetworkCards either");

console.log("V15.3 diagrams OK · TCP 3+4 fases · OSI 3/2/1 participan, 7-4 no · " +
  "emisor/receptor/cambio · alternativa textual ES/PT/EN · paso acotado · sin XP");
