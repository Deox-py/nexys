"use strict";
/* V17 · Adaptive: repaso espaciado 1/3/7/14/30, transferencia solo con caso
   nuevo, recomendación razonada, readiness sin veredicto binario y sesiones
   con pausa/XP único. Orden de carga como tests/smoke.cjs (adaptive antes
   que progress; progress necesita Labs/Course/Assessment de career). */
const assert = require("assert"), fs = require("fs"), vm = require("vm"), path = require("path");
const ctx = { console };
ctx.globalThis = ctx;
vm.createContext(ctx);
for (const f of ["course.js", "course.network.js", "course.desk.js", "course.ops.js",
  "labs.js", "labs-office.js", "labs-auto.js", "career.js", "adaptive.js", "progress.js"])
  vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "frontend", f), "utf8"), ctx, { filename: f });

const A = ctx.Adaptive, P = ctx.Progress;
assert(A && P, "Adaptive y Progress exportados");
const DAY = 86400000, T0 = Date.UTC(2026, 0, 1);
const all = ctx.Course.flatMap(m => m.lessons);
const [L0, L1, L2, L3] = all;
const fresh = () => P.fresh();
const eq = (a, b, msg) => assert.strictEqual(JSON.stringify(a), JSON.stringify(b), msg); // objetos vm: otro realm

/* ensure idempotente y reparador sin pisar historial */
let s = fresh();
const a1 = A.ensure(s);
assert.strictEqual(A.ensure(s), a1, "ensure idempotente (misma referencia)");
A.record(s, { skill: L0.id, mode: "theory", ok: true, at: T0 });
A.ensure(s);
assert.strictEqual(s.adaptive.attempts.length, 1, "ensure conserva intentos");
delete s.adaptive.reviews;
A.ensure(s);
eq(s.adaptive.reviews, {}, "ensure repara reviews ausente");

/* registro completo + defaults */
s = fresh();
let r = A.record(s, { id: "att-1", skill: L0.id, mode: "guided", ok: true, hints: 2,
  evidence: "lab ok", autonomy: 0.5, version: 2, caseId: "case-a", at: T0 });
assert(r.recorded && !r.duplicate && r.transfer === false, "guiada no certifica transferencia");
eq(
  (({ id, skill, mode, ok, hints, evidence, autonomy, version, caseId, critical, error, at }) =>
    ({ id, skill, mode, ok, hints, evidence, autonomy, version, caseId, critical, error, at }))(s.adaptive.attempts[0]),
  { id: "att-1", skill: L0.id, mode: "guided", ok: true, hints: 2, evidence: "lab ok",
    autonomy: 0.5, version: 2, caseId: "case-a", critical: false, error: "", at: T0 },
  "intento guardado completo");
r = A.record(s, { skill: L0.id, mode: "autonomous", ok: true, caseId: "case-b", at: T0 });
assert(r.transfer && s.adaptive.attempts[1].autonomy === 1, "autonomía inferida 1 en autónomo");
assert(s.adaptive.attempts[1].id, "id generado si falta");
assert.strictEqual(A.record(s, { skill: L0.id, mode: "magia", ok: true, at: T0 }).recorded, false,
  "modo inválido rechazado sin registrar");

/* dedupe por id: ni duplica ni reprograma aunque cambie el payload */
const dueBefore = A.schedule(s, L0.id).nextDue, nBefore = s.adaptive.attempts.length;
r = A.record(s, { id: "att-1", skill: L0.id, mode: "autonomous", ok: false, critical: true, at: T0 + 99 * DAY });
assert(!r.recorded && r.duplicate && r.transfer === false, "duplicado detectado");
assert.strictEqual(s.adaptive.attempts.length, nBefore, "duplicado no añade intento");
assert.strictEqual(A.schedule(s, L0.id).nextDue, dueBefore, "duplicado no reprograma");

/* intervalos 1/3/7/14/30 con reloj inyectado y casos nuevos; tope en 30 */
s = fresh();
let at = T0;
[1, 3, 7, 14, 30].forEach((days, stage) => {
  r = A.record(s, { skill: L0.id, mode: stage < 4 ? "autonomous" : "retention",
    ok: true, caseId: "nuevo-" + stage, version: 1, at });
  assert(r.transfer, "caso nuevo transfiere en stage " + stage);
  assert.strictEqual(r.stage, stage);
  assert.strictEqual(r.nextDue, at + days * DAY, "intervalo " + days + "d");
  assert.strictEqual(A.schedule(s, L0.id).intervalDays, days);
  at = r.nextDue; // siguiente repaso justo al vencer
});
r = A.record(s, { skill: L0.id, mode: "retention", ok: true, caseId: "nuevo-extra", at });
assert.strictEqual(r.stage, 4, "stage con tope");
assert.strictEqual(r.nextDue, at + 30 * DAY, "intervalo se mantiene en 30d");

/* fallo: repaso temprano en 1 día, stage a 0, historial conservado */
const histBefore = s.adaptive.attempts.length;
r = A.record(s, { skill: L0.id, mode: "retention", ok: false, caseId: "nuevo-fallo",
  error: "gateway", at: at + DAY });
assert.strictEqual(r.stage, 0, "fallo resetea stage");
assert.strictEqual(r.nextDue, at + DAY + DAY, "fallo programa repaso en 1 día");
assert.strictEqual(s.adaptive.attempts.length, histBefore + 1, "historial conservado tras fallo");
assert.strictEqual(A.schedule(s, L0.id).history.length, histBefore + 1, "historial de revisión conservado");
assert.strictEqual(A.dueReviews(s, r.nextDue).length, 1, "vencido al llegar nextDue");
assert.strictEqual(A.dueReviews(s, r.nextDue - 1).length, 0, "no vencido antes");

/* mismo caseId+version ya aprobado NO transfiere ni avanza; versión nueva sí */
s = fresh();
A.record(s, { skill: L0.id, mode: "autonomous", ok: true, caseId: "mismo", version: 1, at: T0 });
const sched1 = A.schedule(s, L0.id);
r = A.record(s, { skill: L0.id, mode: "retention", ok: true, caseId: "mismo", version: 1, at: T0 + DAY });
assert.strictEqual(r.transfer, false, "mismo caso+versión no certifica transferencia");
assert.strictEqual(r.stage, sched1.stage, "mismo caso no avanza stage");
assert.strictEqual(r.nextDue, sched1.nextDue, "mismo caso no reprograma retención");
r = A.record(s, { skill: L0.id, mode: "retention", ok: true, caseId: "mismo", version: 2, at: T0 + DAY });
assert(r.transfer && r.stage === sched1.stage + 1, "versión nueva del caso sí transfiere");
/* guiada aprobada y luego autónoma con el MISMO caso tampoco transfiere */
A.record(s, { skill: L1.id, mode: "guided", ok: true, caseId: "guiado-1", at: T0 });
r = A.record(s, { skill: L1.id, mode: "autonomous", ok: true, caseId: "guiado-1", at: T0 });
assert.strictEqual(r.transfer, false, "autónoma repitiendo caso guiado no transfiere");
r = A.record(s, { skill: L1.id, mode: "autonomous", ok: true, caseId: "guiado-2", at: T0 });
assert.strictEqual(r.transfer, true, "autónoma con caso nuevo sí transfiere");

/* dueReviews fusiona cards vencidas de Progress */
s = fresh();
s.cards[L2.id] = { interval: 2, due: T0 - DAY };
let due = A.dueReviews(s, T0);
assert.strictEqual(due.length, 1);
assert.strictEqual(due[0].skill, L2.id);
assert.strictEqual(due[0].overdueDays, 1);
assert.strictEqual(A.schedule(s, L2.id).source, "card");

/* shuffled determinista, permutación, sin mutar; variantFor varía datos */
const input = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
eq(A.shuffled(input, "semilla-1"), A.shuffled(input, "semilla-1"), "shuffled determinista");
eq(A.shuffled(input, 42).slice().sort((x, y) => x - y), input, "shuffled es permutación");
eq(input, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], "shuffled no muta la entrada");
assert.notStrictEqual(JSON.stringify(A.shuffled(input, "semilla-1")), JSON.stringify(A.shuffled(input, "semilla-2")), "otra semilla, otro orden");
const v0 = A.variantFor(L0.id, 0), v1 = A.variantFor(L0.id, 1);
eq(A.variantFor(L0.id, 0), v0, "variantFor determinista");
assert(v0.caseId !== v1.caseId && v0.seed !== v1.seed, "variantFor cambia caso y semilla por intento");
assert.notStrictEqual(JSON.stringify(v0.data), JSON.stringify(v1.data), "variantFor varía los datos");

/* skillSummary distingue teoría/guiada/autónoma/retención */
s = fresh();
A.record(s, { skill: L0.id, mode: "theory", ok: true, autonomy: 0.6, caseId: "quiz", at: T0 });
A.record(s, { skill: L0.id, mode: "guided", ok: true, hints: 1, autonomy: 0.5, caseId: "lab-1", at: T0 });
A.record(s, { skill: L0.id, mode: "autonomous", ok: true, autonomy: 1, caseId: "lab-2", at: T0 });
let sum = A.skillSummary(s, L0, T0 + DAY);
assert.strictEqual(sum.state, "demonstrated");
assert.strictEqual(sum.attempts, 3);
assert.strictEqual(sum.hints, 1);
assert(Math.abs(sum.autonomyAvg - 0.7) < 1e-9, "autonomía media");
eq(sum.missing, ["retention"], "solo falta retención");
assert(sum.byMode.theory.passed && sum.byMode.guided.passed && sum.byMode.autonomous.passed &&
  !sum.byMode.retention.passed, "byMode distingue modos");
sum = A.skillSummary(s, L0, T0 + 4 * DAY); // autónoma avanzó a 3d: ya venció
assert.strictEqual(sum.state, "review", "repaso vencido tras autónoma");
assert(sum.due && sum.nextDue === T0 + 3 * DAY);
/* crítico vigente y su corrección con autónoma de caso nuevo */
A.record(s, { skill: L0.id, mode: "autonomous", ok: false, critical: true, error: "credenciales", caseId: "lab-3", at: T0 + 4 * DAY });
sum = A.skillSummary(s, L0, T0 + 4 * DAY);
assert.strictEqual(sum.state, "critical");
assert.strictEqual(sum.critical, 1);
assert(sum.missing.includes("critical"));
A.record(s, { skill: L0.id, mode: "autonomous", ok: true, caseId: "lab-4", at: T0 + 5 * DAY });
assert.strictEqual(A.skillSummary(s, L0, T0 + 5 * DAY).critical, 0, "autónoma nueva corrige el crítico");

/* recommend: crítico > repaso vencido > fallo reciente */
s = fresh();
A.record(s, { skill: L1.id, mode: "autonomous", ok: true, caseId: "viejo", at: T0 - 10 * DAY }); // vencido
A.record(s, { skill: L0.id, mode: "autonomous", ok: false, critical: true, caseId: "crit", at: T0 });
let rec = A.recommend(s, all, T0);
assert.strictEqual(rec.lesson.id, L0.id, "crítico gana a repaso vencido");
assert.strictEqual(rec.kind, "critical");
assert.strictEqual(rec.reason.length, 3, "razón ES/PT/EN");
assert(rec.reason.every(x => x.includes(L0.id)), "razón concreta con la competencia");
s = fresh();
A.record(s, { skill: L1.id, mode: "autonomous", ok: true, caseId: "viejo", at: T0 - 10 * DAY });
A.record(s, { skill: L0.id, mode: "theory", ok: false, caseId: "quiz", at: T0 }); // fallo reciente, repaso mañana
rec = A.recommend(s, all, T0);
assert.strictEqual(rec.lesson.id, L1.id, "repaso vencido gana a fallo reciente");
assert.strictEqual(rec.kind, "due-review");
assert(rec.reason[0].includes("Repaso vencido"));
/* teoría sin guiada > guiada sin autónoma > siguiente sin iniciar */
const fake = ["a", "b", "c"].map(id => ({ id, title: [id, id, id], lab: "task", quiz: [] }));
s = fresh();
A.record(s, { skill: "b", mode: "guided", ok: true, caseId: "g1", at: T0 });
A.record(s, { skill: "a", mode: "theory", ok: true, caseId: "q1", at: T0 });
rec = A.recommend(s, fake, T0);
assert.strictEqual(rec.kind, "theory-to-guided");
assert.strictEqual(rec.lesson.id, "a");
A.record(s, { skill: "a", mode: "guided", ok: true, caseId: "g2", at: T0 });
rec = A.recommend(s, fake, T0);
assert.strictEqual(rec.kind, "guided-to-autonomous");
A.record(s, { skill: "a", mode: "autonomous", ok: true, caseId: "au1", at: T0 });
A.record(s, { skill: "b", mode: "autonomous", ok: true, caseId: "au2", at: T0 });
rec = A.recommend(s, fake, T0);
assert.strictEqual(rec.kind, "next-lesson");
assert.strictEqual(rec.lesson.id, "c");

/* readiness: explicación por competencia, counts, crítico visible, sin veredicto */
s = fresh();
A.record(s, { skill: L0.id, mode: "autonomous", ok: false, critical: true, error: "x", caseId: "c1", at: T0 });
A.record(s, { skill: L1.id, mode: "theory", ok: true, caseId: "q", at: T0 });
const ready = A.readiness(s, all, T0);
assert.strictEqual(ready.competencies.length, all.length, "una fila por competencia");
assert.strictEqual(ready.counts.critical, 1);
assert.strictEqual(ready.counts.theory, 1);
assert.strictEqual(ready.counts["not-started"], all.length - 2);
assert.strictEqual(ready.critical.length, 1, "crítico visible en readiness");
assert.strictEqual(ready.critical[0].skill, L0.id);
assert.strictEqual(ready.nextExercise.skill, L0.id, "siguiente ejercicio ataca el crítico");
assert(ready.competencies[0].explanation.length === 3 &&
  ready.competencies[0].explanation[0].includes("crítico"), "explicación trilingüe concreta");
assert(!("percent" in ready) && !("ready" in ready) && !("score" in ready),
  "sin promedio binario como veredicto");

/* sessionPlan: sumas exactas y 120 = 60+45+15 */
for (const m of [15, 30, 60, 120]) {
  const plan = A.sessionPlan(m);
  assert.strictEqual(plan.reduce((v, b) => v + b.minutes, 0), m, "plan " + m + " suma exacto");
  eq(plan.map(b => b.kind), ["theory", "practice", "portuguese"]);
}
eq(A.sessionPlan(120).map(b => b.minutes), [60, 45, 15]);
eq(A.sessionPlan(60).map(b => b.minutes), [30, 22, 8]);
eq(A.sessionPlan(30).map(b => b.minutes), [15, 11, 4]);
eq(A.sessionPlan(15).map(b => b.minutes), [7, 6, 2]);

/* sesiones: pausa no cuenta, XP una sola vez, restaurar no duplica */
s = fresh();
const ses = A.startSession(s, 30, T0);
assert.strictEqual(A.startSession(s, 60, T0 + 1000).id, ses.id, "start con sesión activa no la pisa");
A.pauseSession(s, T0 + 10 * 60000);
A.pauseSession(s, T0 + 12 * 60000); // pausa repetida: no-op
assert.strictEqual(A.sessionElapsed(s, T0 + 25 * 60000), 10 * 60000, "la pausa no acumula");
A.resumeSession(s, T0 + 25 * 60000);
A.resumeSession(s, T0 + 26 * 60000); // reanudar repetido: no-op
let done = A.completeSession(s, T0 + 35 * 60000);
assert(done.completed && !done.duplicate);
assert.strictEqual(done.elapsedMs, 20 * 60000, "elapsed sin contar la pausa");
assert.strictEqual(done.xp, 20, "XP de sesión de 30 min");
assert.strictEqual(s.xp, 20);
assert.strictEqual(s.studyMinutes, 20, "minutos estudiados = elapsed, no la pausa");
assert.strictEqual(s.adaptive.session, null);
assert.strictEqual(s.adaptive.sessions.length, 1);
done = A.completeSession(s, T0 + 36 * 60000);
assert(!done.completed && done.duplicate && done.xp === 0, "completar dos veces no duplica XP");
assert.strictEqual(s.xp, 20);
/* restaurar la sesión completada y repetir: tampoco duplica */
s.adaptive.session = JSON.parse(JSON.stringify(s.adaptive.sessions[0]));
done = A.completeSession(s, T0 + 40 * 60000);
assert(done.duplicate && done.xp === 0, "restaurar+repetir no duplica XP");
assert.strictEqual(s.adaptive.sessions.length, 1, "restaurar+repetir no duplica la sesión");
assert.strictEqual(s.xp, 20);
assert.strictEqual(s.awardHistory.filter(x => x.id.startsWith("adaptive.session")).length, 1,
  "un solo award de sesión en el historial");
/* el estado con adaptive sobrevive al parse de Progress (persistencia) */
const restored = P.parse(JSON.stringify(s));
assert.strictEqual(restored.adaptive.sessions.length, 1);
assert.strictEqual(restored.xp, 20);

/* view/action con helpers globales del runtime (stubs) */
let saves = 0, renders = 0;
ctx.s = fresh();
ctx.lessons = all.slice(0, 3);
ctx.lesson = id => all.find(l => l.id === id);
ctx.tr = (es, pt, en) => ctx.s.lang === "pt" ? pt : ctx.s.lang === "en" ? (en ?? es) : es;
ctx.pair = p => p[ctx.s.lang === "pt" ? 1 : ctx.s.lang === "en" ? 2 : 0] ?? p[0];
ctx.esc = v => String(v).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
ctx.button = (text, action, value = "", cls = "primary") =>
  `<button type="button" class="${cls}" data-a="${action}" data-v="${ctx.esc(value)}">${text}</button>`;
ctx.icon = () => "<svg></svg>";
ctx.bar = n => `<div class="track"><i style="width:${n}%"></i></div>`;
ctx.save = () => saves++;
ctx.render = () => renders++;
A.record(ctx.s, { skill: L0.id, mode: "autonomous", ok: false, critical: true, caseId: "crit", at: Date.now() });
let html = A.view();
for (const m of [15, 30, 60, 120])
  assert(html.includes(`data-a="adaptive-session" data-v="${m}"`), "botón sesión " + m);
for (const a of ["adaptive-pause", "adaptive-resume", "adaptive-complete"])
  assert(html.includes(`data-a="${a}"`), "botón " + a);
assert(html.includes("1 / 3 / 7 / 14 / 30"), "escalera de revisiones visible");
assert(html.includes("CRÍTICO"), "crítico visible en la vista");
assert(html.includes("Siguiente ejercicio recomendado"), "recomendación con porqué");
assert(!html.includes("undefined"), "vista sin undefined");
ctx.s.lang = "pt";
assert(A.view().includes("Próximo exercício recomendado"), "vista PT");
ctx.s.lang = "en";
assert(A.view().includes("Recommended next exercise"), "vista EN");
ctx.s.lang = "es";
assert.strictEqual(A.action("otra-cosa", ""), false, "action ajena no se maneja");
assert.strictEqual(A.action("adaptive-session", "15"), true);
assert(ctx.s.adaptive.session && ctx.s.adaptive.session.minutes === 15, "action inicia sesión");
assert.strictEqual(A.action("adaptive-pause", ""), true);
assert.strictEqual(ctx.s.adaptive.session.status, "paused");
assert.strictEqual(A.action("adaptive-resume", ""), true);
assert.strictEqual(ctx.s.adaptive.session.status, "active");
const xpBefore = ctx.s.xp;
assert.strictEqual(A.action("adaptive-complete", ""), true);
assert.strictEqual(ctx.s.adaptive.session, null);
assert(ctx.s.xp > xpBefore, "action completar otorga XP");
assert(saves >= 4 && renders >= 4, "action llama save()/render(false)");

console.log("v17-adaptive OK · intervalos 1/3/7/14/30, transferencia, recomendación, readiness, sesiones y vista verificados");
