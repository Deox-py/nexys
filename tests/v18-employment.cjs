"use strict";
/* V18 · Empleabilidad: hito 50% ≠ examen final ≠ entrevista; entrevista PT
   con rúbrica y ejemplo tras intento; portafolio anonimizado etiquetado
   como simulación; CV sin inventar; postulaciones solo locales. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ctx = { console };
ctx.globalThis = ctx;
vm.createContext(ctx);
for (const f of ["course.js", "course.network.js", "course.desk.js", "course.ops.js",
  "labs.js", "labs-office.js", "labs-auto.js", "career.js", "progress.js", "employment.js"])
  vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "frontend", f), "utf8"), ctx, { filename: f });

const { Course, Progress, Assessment, Employment: E } = ctx;
assert.ok(E, "Employment exportado");

/* helpers de runtime tipo app.js para view/action/submit */
let saves = 0, renders = 0;
ctx.save = () => saves++;
ctx.render = () => renders++;
ctx.tr = (es, pt, en) => ctx.s.lang === "pt" ? pt : ctx.s.lang === "en" ? (en ?? es) : es;
ctx.pair = p => p[ctx.s.lang === "pt" ? 1 : ctx.s.lang === "en" ? 2 : 0] ?? p[0];
ctx.esc = v => String(v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
ctx.button = (text, a, v = "", cls = "primary") => `<button type="button" class="${cls}" data-a="${a}" data-v="${ctx.esc(v)}">${text}</button>`;
ctx.icon = () => "";
ctx.bar = n => `<div class="track"><i style="width:${n}%"></i></div>`;

const readyState = () => {
  const s = Progress.fresh();
  for (const m of Course.slice(0, 5)) for (const l of m.lessons) {
    s.done["learn." + l.id] = true;
    s.competencies[l.id] = { attempts: 1, evidence: [{ competency: l.id, id: "ev." + l.id, rubric: 1,
      caseId: l.lab, seed: 0, mode: "guided", actions: ["ipconfig"], verification: "ok", result: "passed", at: 1000 }] };
  }
  return s;
};

/* ensure idempotente y sin borrar datos */
{
  const s = Progress.fresh();
  const e1 = E.ensure(s);
  assert.deepEqual(JSON.parse(JSON.stringify(e1)), {
    interview: { index: 0, answers: [], done: false },
    cv: { role: "", summary: "", skills: "", links: "" }, applications: [], checklist: {} });
  e1.cv.role = "Suporte N1";
  assert.equal(E.ensure(s).cv.role, "Suporte N1", "ensure no pisa datos");
}

/* milestone: 7/10 no pasa, 8/10 con crítica fallada no pasa, 8/10 críticas ok pasa.
   verified se sustituye solo para resultados sintéticos; el real exige replay. */
{
  const realVerified = Assessment.verified;
  const s = readyState();
  assert.equal(Progress.ready(s), true);
  let m = E.milestone(s);
  assert.equal(m.ready, true); assert.equal(m.best, null); assert.equal(m.unlocked, false);
  assert.equal(m.finalExam, false); assert.equal(m.interviewDone, false);
  assert.equal(m.explanation.length, 3);
  assert.match(m.explanation[0], /no garantiza empleo/);
  assert.match(m.explanation[1], /não garante emprego/);
  assert.match(m.explanation[2], /does not guarantee a job/);

  /* resultado no verificado no cuenta */
  s.results = [{ answers: Array(10).fill(true), protocol: 1 }];
  assert.equal(E.milestone(s).best, null, "sin verified no hay best");

  Assessment.verified = () => true;
  try {
    const crit = Assessment.critical;
    const nonCrit = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(i => !crit.includes(i));
    const mk = fails => ({ answers: Array.from({ length: 10 }, (_, i) => !fails.includes(i)) });
    s.results = [mk(nonCrit.concat(crit[0]).slice(0, 3))];           /* 7/10 */
    m = E.milestone(s);
    assert.equal(m.best.correct, 7); assert.equal(m.best.passed, false); assert.equal(m.unlocked, false);
    s.results = [mk([crit[0], nonCrit[0]])];                          /* 8/10, crítica fallada */
    m = E.milestone(s);
    assert.equal(m.best.correct, 8); assert.equal(m.best.criticalOk, false);
    assert.equal(m.best.passed, false, "8/10 con crítica fallada no pasa"); assert.equal(m.unlocked, false);
    s.results = [mk(nonCrit.slice(0, 2))];                            /* 8/10, críticas ok */
    m = E.milestone(s);
    assert.equal(m.best.correct, 8); assert.equal(m.best.criticalOk, true);
    assert.equal(m.best.passed, true); assert.equal(m.unlocked, true);
    assert.ok(m.percent >= 50, "percent desbloqueado: " + m.percent);
    /* examen final e entrevista son hitos aparte */
    assert.equal(m.finalExam, false); assert.equal(m.interviewDone, false);
    s.parity = { done: { finalexam: true }, scores: {} };
    m = E.milestone(s);
    assert.equal(m.finalExam, true); assert.equal(m.interviewDone, false);
    assert.match(m.explanation[0], /entrevista simulada/);
  } finally { Assessment.verified = realVerified; }
}

/* entrevista: 6 preguntas PT, rúbrica, crítica por pedir senha, ejemplo tras intento */
{
  assert.equal(E.INTERVIEW.length, 6);
  for (const q of E.INTERVIEW) {
    assert.ok(q.q.length > 40 && q.example.length > 80);
    for (const d of ["diagnosis", "communication", "evidence", "limits"]) assert.ok(q.followups[d], d);
    const r = E.scoreAnswer(q.example);
    assert.equal(r.critical, false, "ejemplo no es crítico: " + q.q);
    assert.ok(r.total >= 6, "ejemplo puntúa alto: " + r.total);
  }
  const weak = E.scoreAnswer("Reinicio tudo e espero.");
  assert.ok(weak.total <= 1, "respuesta débil puntúa bajo: " + weak.total);
  const good = E.scoreAnswer("Verifico o ipconfig e comparo com um colega; explico o impacto ao usuário e combino retorno; registro horário, erro exato e resultado no chamado; se for o servidor DHCP, escalo para redes porque está fora do meu limite.");
  assert.deepEqual(JSON.parse(JSON.stringify(good.scores)),
    { diagnosis: 2, communication: 2, evidence: 2, limits: 2 });
  assert.equal(good.total, 8); assert.equal(good.critical, false);
  const crit = E.scoreAnswer("Peço a senha e o código MFA para desbloquear rápido, registro no chamado e aviso o usuário.");
  assert.equal(crit.critical, true, "pedir senha/MFA es crítico");
  assert.equal(crit.scores.limits, 0); assert.equal(crit.weakest, "limits");
  assert.equal(E.scoreAnswer("Nunca peço senha nem código MFA; oriento a não compartilhar.").critical, false,
    "negar pedir senha no es crítico");
  assert.equal(E.scoreAnswer("Me passa sua senha pelo chat que eu resolvo.").critical, true);

  const s = Progress.fresh();
  assert.equal(E.exampleFor(s, 0), null, "ejemplo oculto antes del intento");
  assert.equal(E.answerInterview(s, "   ").ok, false, "respuesta vacía no avanza");
  const r1 = E.answerInterview(s, "Verifico o ipconfig, comparo com o colega e testo o cabo.", 1000);
  assert.equal(r1.ok, true); assert.equal(r1.index, 0);
  assert.ok(["communication", "evidence", "limits"].includes(r1.weakest), "debilidad detectada: " + r1.weakest);
  assert.equal(r1.followup, E.INTERVIEW[0].followups[r1.weakest], "repregunta según dimensión débil");
  assert.equal(E.exampleFor(s, 0), E.INTERVIEW[0].example, "ejemplo visible tras intento");
  assert.equal(E.exampleFor(s, 1), null, "siguiente ejemplo sigue oculto");
  assert.equal(s.employment.interview.answers[0].text.includes("ipconfig"), true);

  /* completar las 6: XP una sola vez */
  let last;
  for (let i = 1; i < 6; i++) last = E.answerInterview(s, E.INTERVIEW[i].example, 1000 + i);
  assert.equal(last.done, true); assert.ok(last.xp > 0);
  assert.equal(s.employment.interview.done, true);
  assert.equal(s.done["employment.interview"], true);
  const xp = s.xp;
  assert.equal(E.answerInterview(s, "extra").ok, false, "ya terminada no acepta más");
  s.employment.interview = { index: 0, answers: [], done: false };
  for (let i = 0; i < 6; i++) last = E.answerInterview(s, E.INTERVIEW[i].example, 2000 + i);
  assert.equal(last.xp, 0, "repetir no duplica XP");
  assert.equal(s.xp, xp);
  assert.equal(E.milestone(s).interviewDone, true);
}

/* portafolio anonimizado, etiquetado, sin inventar */
{
  const s = Progress.fresh();
  s.name = "Maick Silva";
  let md = E.portfolio(s);
  assert.match(md, /simulações \/ não é experiência laboral real/);
  assert.match(md, /Ainda não há competências/);
  assert.match(md, /Sem evidências ainda/);
  assert.ok(!md.includes("Maick"), "sin nombre en portafolio vacío");

  s.variants = { "network.0": { time: 1, seed: 0, es: "ev", pt: "Maick renovou o DHCP; contato maick@example.com" } };
  s.portfolio = { network: s.variants["network.0"] };
  s.competencies = { "net-dhcp": { attempts: 2, evidence: [
    { competency: "net-dhcp", id: "a", rubric: 1, caseId: "network", seed: 0, mode: "guided",
      actions: ["ipconfig /all", "ipconfig /renew"], verification: "IP válido obtido", result: "passed", at: 5 },
    { competency: "net-dhcp", id: "b", rubric: 1, caseId: "network", seed: 1, mode: "guided",
      actions: [], verification: "", result: "failed", at: 6 }] } };
  s.errors = { "exam.2": 2, "net-dns": 1 };
  s.results = [{ answers: [true, true, true, true, true, true, true, true, false, false] }];
  md = E.portfolio(s);
  assert.ok(!md.includes("Maick") && !md.includes("Silva"), "nombre sustituido");
  assert.ok(!md.includes("maick@example.com"), "email eliminado");
  assert.match(md, /Candidato renovou o DHCP/);
  assert.match(md, /simulações \/ não é experiência laboral real/);
  assert.match(md, /ipconfig \/renew/, "comandos de la evidencia");
  assert.match(md, /8\/10/);
  assert.match(md, /exam\.2.*2 erro/);
  assert.equal((md.match(/renovou o DHCP/g) || []).length, 1, "variante/portafolio no duplican");
}

/* CV sin inventar + guía trilingüe */
{
  const s = Progress.fresh();
  let cv = E.cvText(s);
  assert.match(cv, /Cargo-alvo: \[preencher\]/);
  assert.match(cv, /Nenhuma competência com evidência aprovada/);
  assert.ok(!/anos de experiência|empresa/i.test(cv), "CV vacío no inventa experiencia");
  E.ensure(s).cv = { role: "Analista de Suporte N1", summary: "Atendimento ao público.", skills: "Windows, redes", links: "github.com/exemplo" };
  s.competencies = { "net-dhcp": { attempts: 1, evidence: [
    { competency: "net-dhcp", id: "a", rubric: 1, caseId: "network", seed: 0, mode: "guided",
      actions: [], verification: "ok", result: "passed", at: 5 }] },
    "soc-x": { attempts: 1, evidence: [
    { competency: "soc-x", id: "b", rubric: 1, caseId: "monitor", seed: 0, mode: "guided",
      actions: [], verification: "", result: "failed", at: 5 }] } };
  cv = E.cvText(s);
  assert.match(cv, /Analista de Suporte N1/);
  assert.match(cv, /projeto simulado \(NExys\)/);
  assert.match(cv, /não é experiência laboral real/);
  assert.ok(!cv.includes("soc-x"), "competencia no aprobada no entra al CV");
  const g = E.guide();
  assert.ok(g.length >= 6 && g.every(item => item.length === 3 && item.every(t => t.length > 20)));
  assert.match(g.map(i => i[1]).join(" "), /senhas ou códigos MFA/);
}

/* postulaciones CRUD local con validación */
{
  const s = Progress.fresh();
  assert.equal(E.addApplication(s, { company: "", role: "N1" }), null);
  assert.equal(E.addApplication(s, { company: "ACME", role: "N1", status: "sent" }), null, "status inválido");
  const app = E.addApplication(s, { company: "ACME", role: "Suporte N1", url: "https://exemplo.test/vaga", date: "2026-12-17" });
  assert.ok(app.id && app.status === "saved");
  assert.equal(E.setApplicationStatus(s, app.id, "applied"), true);
  assert.equal(E.setApplicationStatus(s, app.id, "hired"), false);
  assert.equal(s.employment.applications[0].status, "applied");
  assert.equal(E.setApplicationStatus(s, "no-existe", "offer"), false);
  assert.equal(E.removeApplication(s, app.id), true);
  assert.equal(E.removeApplication(s, app.id), false);
  assert.equal(s.employment.applications.length, 0);
}

/* view/action/submit con helpers de app.js */
{
  const s = readyState();
  ctx.s = s;
  let html = E.view();
  assert.match(html, /id="employment-interview"/);
  assert.match(html, /name="answer"/);
  assert.ok(html.includes(E.INTERVIEW[0].q), "pregunta PT-BR en la vista");
  assert.ok(!html.includes(E.INTERVIEW[0].example.slice(0, 60)), "ejemplo oculto antes del intento");
  assert.match(html, /id="employment-cv"/);
  for (const f of ["role", "summary", "skills", "links"]) assert.ok(html.includes(`name="${f}"`), f);
  assert.match(html, /id="employment-application"/);
  for (const f of ["company", "role", "url", "date"]) assert.ok(html.includes(`name="${f}"`), f);
  assert.match(html, /data-a="employment-portfolio"/);
  assert.match(html, /readonly/);
  assert.match(html, /no garantiza empleo|não garante emprego/);

  const form = id => ({ id });
  const data = obj => ({ get: k => obj[k] ?? null });
  assert.equal(E.submit(form("employment-interview"), data({ answer: "Verifico o ipconfig e comparo." })), true);
  assert.ok(saves > 0 && renders > 0, "submit guarda y re-renderiza");
  html = E.view();
  assert.ok(html.includes("Pergunta de aprofundamento") || html.includes("Repregunta"), "repregunta visible");
  assert.ok(html.includes(E.INTERVIEW[0].example.slice(0, 60)), "ejemplo tras intento");
  assert.ok(html.includes(E.INTERVIEW[1].q.slice(0, 40)), "avanza a la pregunta 2");

  assert.equal(E.submit(form("employment-cv"), data({ role: "Suporte N1", summary: "Resumo", skills: "Redes", links: "" })), true);
  assert.equal(s.employment.cv.role, "Suporte N1");
  assert.equal(E.submit(form("employment-application"),
    data({ company: "ACME", role: "N1", url: "", date: "2026-12-17" })), true);
  const app = s.employment.applications[0];
  assert.ok(app && app.company === "ACME");
  html = E.view();
  assert.ok(html.includes(`data-a="employment-app-status" data-v="${app.id}:applied"`), "botón de status");
  assert.ok(html.includes(`data-a="employment-app-remove" data-v="${app.id}"`), "botón eliminar");
  assert.equal(E.action("employment-app-status", app.id + ":interview"), true);
  assert.equal(s.employment.applications[0].status, "interview");
  assert.equal(E.action("employment-check", "0"), true);
  assert.equal(s.employment.checklist[0], true);
  assert.equal(E.action("employment-portfolio", ""), true, "portafolio manejado sin DOM");
  assert.equal(E.action("employment-app-remove", app.id), true);
  assert.equal(s.employment.applications.length, 0);
  assert.equal(E.action("go", "home"), false, "acción ajena no manejada");
  assert.equal(E.submit(form("quiz"), data({})), false, "form ajeno no manejado");

  s.lang = "en";
  assert.match(E.view(), /three separate milestones/);
  s.lang = "pt";
  assert.match(E.view(), /três marcos separados/);
}

console.log("V18 employment OK · hito 50% (7/10 y 8/10-crítica no pasan, 8/10 ok pasa) ≠ final ≠ entrevista, rúbrica PT con crítico senha/MFA, ejemplo tras intento, XP único, portafolio anonimizado/simulación, CV sin inventar, postulaciones locales, view/action/submit");
