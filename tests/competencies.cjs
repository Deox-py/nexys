"use strict";
// P0.1–P0.4: evidencia por competencia, sin acreditación cruzada.
const assert = require("node:assert/strict");
const { solve } = require("./labs.cjs");
for (const f of ["course","course.network","course.desk","course.ops","reference","progress","career","practices"])
  require("../frontend/" + f + ".js");
const P = Progress, json = JSON.stringify;
const lesson = id => Course.flatMap(m => m.lessons).find(l => l.id === id);
const FOUR = ["desk-itil","desk-sla","desk-record","ops-restore"];

// P0.1: resolver tickets.0 no acredita las cuatro competencias.
{
  const s = P.fresh();
  P.recordLab(s, solve("tickets", 0));
  for (const id of FOUR)
    assert.equal(P.practiced(s, lesson(id)), false, id + " acreditada por tickets.0 sin evidencia propia");
}
// P0.2: con contexto de lección solo se acredita esa competencia; DHCP no acredita DNS.
{
  const s = P.fresh();
  P.recordLab(s, solve("tickets", 0), 1000, "desk-itil");
  assert.equal(P.practiced(s, lesson("desk-itil")), true);
  for (const id of ["desk-sla","desk-record","ops-restore"])
    assert.equal(P.practiced(s, lesson(id)), false, id);
  const ev = s.competencies["desk-itil"].evidence.at(-1);
  for (const k of ["id","rubric","caseId","seed","mode","actions","verification","result","at"])
    assert.ok(k in ev, "evidencia sin " + k);
  assert.equal(ev.result, "passed");
  const xp = s.xp;
  assert.equal(P.recordLab(s, solve("tickets", 0), 2000, "desk-itil"), 0, "repetir no da XP");
  assert.equal(s.xp, xp);
  const s2 = P.fresh();
  P.recordLab(s2, solve("windows", 0), 1000, "net-dhcp");
  assert.equal(P.practiced(s2, lesson("net-dns")), false, "DHCP no acredita DNS");
  // Evidencia de otra competencia/caso no sirve aunque se copie.
  const s3 = P.fresh();
  s3.competencies["ops-restore"] = JSON.parse(json(s.competencies["desk-itil"]));
  assert.equal(P.practiced(s3, lesson("ops-restore")), false, "evidencia intercambiada");
}
// P0.3: cuatro prácticas separadas, acierto y fallo.
for (const id of FOUR) {
  const def = Practices.defs[id];
  assert.ok(def && def.questions.length >= 2, "práctica " + id);
  const s = P.fresh();
  const wrong = Practices.grade(s, id, def.questions.map(q => (q.answer + 1) % q.options.length), 1000);
  assert.equal(wrong.passed, false, id + " fallo");
  assert.equal(P.practiced(s, lesson(id)), false);
  const ok = Practices.grade(s, id, def.questions.map(q => q.answer), 2000);
  assert.equal(ok.passed, true, id + " acierto");
  assert.equal(P.practiced(s, lesson(id)), true);
  assert.ok(ok.xp > 0);
  const again = Practices.grade(s, id, def.questions.map(q => q.answer), 3000);
  assert.equal(again.xp, 0, id + " repetir no duplica XP");
  for (const other of FOUR.filter(x => x !== id))
    assert.equal(P.practiced(s, lesson(other)), false, id + " no acredita " + other);
}
// P0.4: migración esquema 2, reimportación idempotente, XP conservado.
{
  const legacy = { schema:2, revision:5, name:"Maick", lang:"pt", xp:520, studyMinutes:90,
    done:{ "learn.desk-itil":true, "practice.tickets.0":true, "n1v1-0":true },
    cards:{ "desk-itil":{interval:3,due:9999999999999} }, errors:{}, attempts:4, correct:4,
    portfolio:{ tickets:{time:111,seed:0,es:"ev",pt:"ev"} },
    variants:{ "tickets.0":{time:111,seed:0,es:"ev",pt:"ev"} },
    labs:{}, exam:null, results:[], passes:0, last:"desk-itil", quizBest:7, labSolved:false };
  const s = P.parse(json(legacy));
  assert.equal(s.xp, 520, "XP histórico conservado");
  assert.equal(s.done["n1v1-0"], true, "logro conservado");
  for (const id of FOUR) {
    assert.equal(P.practiced(s, lesson(id)), false, id + " ambiguo no acredita");
    assert.equal(P.competencyState(s, lesson(id)), "revalidate", id + " marcado revalidación");
  }
  const once = json(s), twice = json(P.parse(once));
  assert.equal(twice, once, "reimportar dos veces = mismo estado");
  assert.equal(P.parse(twice).xp, 520, "0 XP extra al reimportar");
  // Revalidar una no revalida las demás ni da XP ya cobrado.
  const r = Practices.grade(s, "desk-itil", Practices.defs["desk-itil"].questions.map(q => q.answer), 5000);
  assert.equal(P.practiced(s, lesson("desk-itil")), true);
  assert.equal(P.practiced(s, lesson("ops-restore")), false);
  assert.equal(s.xp, 520 + r.xp);
}
// Estados de aprendizaje distinguibles.
{
  const s = P.fresh(), l = lesson("desk-sla");
  assert.equal(P.competencyState(s, l), "not-started");
  P.grade(s, l, l.quiz.map(q => q.answer), 0);
  assert.equal(P.competencyState(s, l), "theory");
  Practices.grade(s, "desk-sla", Practices.defs["desk-sla"].questions.map(q => q.answer), 1000);
  assert.ok(["guided","demonstrated"].includes(P.competencyState(s, l, 1000)));
}
console.log("Competencies OK · P0.1 sin acreditación cruzada, P0.2 evidencia propia, P0.3 cuatro prácticas, P0.4 migración idempotente");
