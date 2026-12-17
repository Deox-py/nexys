"use strict";
// P0.5 matriz 37 + límite 49% + repaso no altera examen; P0.6 falsas señales;
// V15 piloto tarjetas de redes.
const assert = require("node:assert/strict");
for (const f of ["course","course.network","course.desk","course.ops","reference","labs","labs-office","labs-auto","career","progress","practices","network-cards"])
  require("../frontend/" + f + ".js");
const P = Progress, lessons = Course.flatMap(m => m.lessons), lesson = id => lessons.find(l => l.id === id);

// P0.5: 37 asociaciones, cada una con laboratorio/variante/estado/evidencia.
assert.equal(lessons.length, 37);
assert.equal(Object.keys(Practices.matrix).length, 37);
for (const l of lessons) {
  const m = Practices.matrix[l.id];
  assert.ok(m, "sin matriz " + l.id);
  assert.equal(m[0], l.lab, l.id + " lab");
  assert.equal(m[1], P.variant(l), l.id + " variante");
  assert.ok(["specific","guided-lab"].includes(m[2]), l.id + " estado");
  assert.ok(m[3].length > 20, l.id + " evidencia exigida");
}
assert.equal(Object.values(Practices.matrix).filter(m => m[2] === "specific").length, 4);

// Límite 49%: todo aprobado sin examen independiente no supera 49.
{
  const s = P.fresh();
  for (const l of lessons) { P.grade(s, l, l.quiz.map(q => q.answer), 1000);
    P.recordEvidence(s, {competency:l.id, rubric:1, caseId:"x", seed:0, mode:"guided", actions:[], verification:true, result:"passed", at:1000}); }
  assert.ok(P.percent(s) <= 49, "sin examen independiente máximo 49, fue " + P.percent(s));
  assert.equal(P.unlocked(s), false);
}
// Repaso no altera el resultado de un examen previo.
{
  const s = P.fresh(); const l = lesson("net-dns");
  s.results = [{seed:1, answers:Array(10).fill(true), time:500}];
  const before = JSON.stringify(s.results);
  P.grade(s, l, l.quiz.map(q => q.answer), 1000);
  P.grade(s, l, l.quiz.map(q => (q.answer + 1) % q.options.length), 2000);
  assert.equal(JSON.stringify(s.results), before, "repaso alteró examen previo");
}
// Guiada / autónoma / retención separadas.
{
  const s = P.fresh(), l = lesson("net-dhcp");
  P.grade(s, l, l.quiz.map(q => q.answer), 0);
  const ev = mode => P.recordEvidence(s, {competency:l.id, rubric:1, caseId:"c", seed:0, mode, actions:[], verification:true, result:"passed", at:1000});
  ev("guided"); assert.equal(P.competencyState(s, l, 1000), "guided");
  ev("autonomous"); assert.equal(P.competencyState(s, l, 1000), "demonstrated");
  ev("retention"); assert.equal(P.competencyState(s, l, 1000), "retained");
}
// P0.6: repetir, recargar/importar y cambiar idioma no dan XP; historial con fecha/motivo.
{
  const s = P.fresh(), l = lesson("desk-sla");
  Practices.grade(s, "desk-sla", Practices.defs["desk-sla"].questions.map(q => q.answer), 5000);
  const xp = s.xp; assert.ok(xp > 0);
  Practices.grade(s, "desk-sla", Practices.defs["desk-sla"].questions.map(q => q.answer), 6000);
  assert.equal(s.xp, xp, "repetir dio XP");
  const reloaded = P.parse(JSON.stringify(s));
  assert.equal(reloaded.xp, xp, "recargar/importar dio XP");
  reloaded.lang = "en"; assert.equal(P.parse(JSON.stringify(reloaded)).xp, xp, "idioma dio XP");
  const h = P.history(reloaded);
  assert.ok(h.length >= 1 && h[0].at === 5000 && h[0].reason.includes("desk-sla"), "historial fecha/motivo");
}
// Error crítico visible aunque el promedio sea alto; se corrige con evidencia posterior.
{
  const s = P.fresh(), l = lesson("corp-ad");
  P.grade(s, l, l.quiz.map(q => q.answer), 0);
  P.recordEvidence(s, {competency:l.id, rubric:1, caseId:"c", seed:0, mode:"guided", actions:[], verification:true, result:"passed", at:1000});
  P.recordEvidence(s, {competency:l.id, rubric:1, caseId:"c2", seed:1, mode:"guided", actions:["ask-password"], verification:false, result:"failed", critical:true, at:2000});
  assert.equal(P.competencyState(s, l, 2000), "critical");
  assert.equal(P.criticalErrors(s, l.id).length, 1);
  P.recordEvidence(s, {competency:l.id, rubric:1, caseId:"c3", seed:2, mode:"guided", actions:[], verification:true, result:"passed", at:3000});
  assert.notEqual(P.competencyState(s, l, 3000), "critical");
}
// V15 DHCP: DORA completo, APIPA sin servidor, sin cable no hay Discover.
{
  let st = NetworkCards.fresh("dhcp");
  for (let i = 0; i < 4; i++) st = NetworkCards.act("dhcp", st, "step");
  assert.equal(NetworkCards.dhcpResult(st, 0).state, "leased");
  st = NetworkCards.act("dhcp", st, "server");
  st = NetworkCards.act("dhcp", st, "step");
  assert.equal(NetworkCards.dhcpResult(st, 0).state, "apipa");
  st = NetworkCards.act("dhcp", st, "cable");
  assert.equal(NetworkCards.dhcpResult(st, 0).state, "no-link");
}
// V15 DNS: caché, NXDOMAIN y timeout distintos.
{
  let st = NetworkCards.fresh("dns");
  assert.equal(NetworkCards.dnsResolve(st, 0).state, "cache");
  st = NetworkCards.act("dns", st, "mode:nxdomain");
  assert.equal(NetworkCards.dnsResolve(st, 0).state, "nxdomain");
  st = NetworkCards.act("dns", st, "mode:timeout");
  assert.equal(NetworkCards.dnsResolve(st, 0).state, "timeout");
}
// V15 subnetting: /24, /31, /32 y bits.
{
  const a = NetworkCards.subnet("192.168.1.50", 24);
  assert.deepEqual([a.network, a.broadcast, a.hosts, a.mask], ["192.168.1.0","192.168.1.255",254,"255.255.255.0"]);
  assert.equal(NetworkCards.subnet("192.168.1.50", 31).hosts, 2);
  assert.equal(NetworkCards.subnet("192.168.1.50", 32).hosts, 1);
  assert.equal(a.bits.length, 32);
  assert.equal(NetworkCards.subnet("999.1.1.1", 24), null);
}
// V15 gateway: local directo, remoto por gateway.
{
  assert.equal(NetworkCards.gatewayHop("192.168.1.20", 0).local, true);
  assert.equal(NetworkCards.gatewayHop("203.0.113.8", 0).next, "192.168.1.1");
}
// Vistas ES/PT/EN con predicción, efecto y enlace a práctica; sin XP.
for (const id of NetworkCards.ids) for (const lang of [0,1,2]) {
  const html = NetworkCards.view(id, NetworkCards.fresh(id), lang);
  assert.ok(html.includes('data-a="lesson"'), id + " enlace práctica");
  assert.ok(html.includes('role="status"'), id + " efecto accesible");
  assert.ok(!html.includes("XP"), id + " sin XP por explorar");
}
console.log("P0.5/P0.6/V15 OK · matriz 37, límite 49%, repaso intacto, falsas señales, tarjetas DHCP/DNS/subnet/gateway ES/PT/EN");
