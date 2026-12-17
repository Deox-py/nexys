"use strict";
const assert = require("node:assert/strict");
// V15.5: course.ops.js loads BEFORE coverage so automation/operations/SOC
// lessons count too (previously they were required after the calculation).
for (const f of ["course.js","course.network.js","course.desk.js","course.ops.js","reference.js","labs.js","labs-office.js","labs-auto.js","career.js","i18n-en-course.js","i18n-en-labs.js","i18n-en-ref.js","lesson-depth.js"])
  require("../frontend/" + f);
const EN = Object.assign({}, globalThis.EN_COURSE, globalThis.EN_LABS, globalThis.EN_REF);
const pairs = [];
const walk = v => {
  if (Array.isArray(v)) {
    // [es,pt] legacy pairs need a dictionary entry; [es,pt,en] triples
    // (V15.4 optionWhy) already carry English as third element.
    if (v.length === 2 && typeof v[0] === "string" && typeof v[1] === "string" && v[0] !== v[1]) pairs.push(v[0]);
    else v.forEach(walk);
  } else if (v && typeof v === "object") Object.values(v).forEach(walk);
};
walk(globalThis.Course); walk(globalThis.Reference);
const unique = [...new Set(pairs)];
const missing = unique.filter(t => !(t in EN));
const coverage = Math.round(1000 * (unique.length - missing.length) / unique.length) / 10;
console.log(`EN legacy coverage · course+ops+reference ${unique.length - missing.length}/${unique.length} = ${coverage}%`);
if (missing.length) console.log("missing sample:", missing.slice(0, 10));
assert.ok(coverage >= 90, "EN coverage below 90%");

// V15.5: worked-example reasoning (37 lessons) + NOC explanations in PT/EN.
// study.js registers a DOM listener at load; stub it for Node.
globalThis.document = { addEventListener() {} };
require("../frontend/study.js");
require("../frontend/parity.js");
const lessonIds = globalThis.Course.flatMap(m => m.lessons).map(l => l.id);
assert.equal(lessonIds.length, 37);
const cases = globalThis.FieldCases;
assert.deepEqual(Object.keys(cases).sort(), [...lessonIds].sort(), "one field case per lesson");
const triple = (v, label) => {
  assert.ok(Array.isArray(v) && v.length === 3, label + " [es,pt,en]");
  v.forEach((t, i) => assert.ok(typeof t === "string" && t.trim().length > 0, label + " lang " + i));
};
let reasoningFields = 0, reasoningPT = 0, reasoningEN = 0;
for (const id of lessonIds) {
  const c = cases[id];
  for (const field of ["signal", "q", "why", "phrase"]) {
    triple(c[field], id + "." + field);
    reasoningFields++;
    if (c[field][1].trim()) reasoningPT++;
    if (c[field][2].trim()) reasoningEN++;
  }
  // Question and reasoning must really be translated, not ES fallback.
  for (const field of ["q", "why"]) {
    assert.notEqual(c[field][1], c[field][0], id + "." + field + " PT differs from ES");
    assert.notEqual(c[field][2], c[field][0], id + "." + field + " EN differs from ES");
    assert.notEqual(c[field][2], c[field][1], id + "." + field + " EN differs from PT");
  }
  // Professional phrase is PT-BR with ES/EN optional translation.
  assert.notEqual(c.phrase[1], c.phrase[0], id + ".phrase PT differs from ES");
  assert.notEqual(c.phrase[1], c.phrase[2], id + ".phrase PT differs from EN");
}
// Commands / terminal evidence stay untranslated.
assert.ok(cases["win-service"].signal.every(t => t.includes("Get-Service Spooler")), "command not translated");
assert.ok(cases["auto-pipe"].why.every(t => t.includes("Where-Object Status -eq 'Stopped'")), "pipeline command not translated");
console.log(`reasoning coverage · 37 cases · PT ${reasoningPT}/${reasoningFields} · EN ${reasoningEN}/${reasoningFields}`);
assert.equal(reasoningPT, reasoningFields, "reasoning PT coverage");
assert.equal(reasoningEN, reasoningFields, "reasoning EN coverage");

const trail = globalThis.ParityData.incidentTrail;
assert.deepEqual(Object.keys(trail).sort(), ["dns", "power", "wan"], "NOC variants");
let nocSteps = 0, nocPT = 0, nocEN = 0;
for (const [variant, steps] of Object.entries(trail)) {
  assert.equal(steps.length, 3, variant + " NOC steps");
  steps.forEach(([evidence, why, phrase], i) => {
    nocSteps++;
    assert.ok(typeof evidence === "string" && evidence.trim(), variant + i + " evidence");
    triple(why, variant + i + ".why");
    triple(phrase, variant + i + ".phrase");
    assert.notEqual(why[1], why[0], variant + i + " why PT");
    assert.notEqual(why[2], why[0], variant + i + " why EN");
    assert.notEqual(phrase[1], phrase[0], variant + i + " phrase PT");
    if (why[1].trim() && phrase[1].trim()) nocPT++;
    if (why[2].trim() && phrase[2].trim()) nocEN++;
  });
}
console.log(`NOC explanation coverage · ${nocSteps} steps · PT ${nocPT}/${nocSteps} · EN ${nocEN}/${nocSteps}`);
assert.equal(nocPT, nocSteps, "NOC PT coverage");
assert.equal(nocEN, nocSteps, "NOC EN coverage");

// Labs render in EN and differ from ES for goal/context
for (const id of globalThis.Labs.ids) {
  const es = globalThis.Labs.view(globalThis.Labs.create(id), 0);
  const en = globalThis.Labs.view(globalThis.Labs.create(id), 2);
  assert.ok(en.title && en.goal && en.context, id + " EN render");
  assert.notEqual(en.goal, es.goal, id + " EN goal translated");
}
// Lesson glossary for every lesson
assert.equal(Course.flatMap(m=>m.lessons).length,37);
for (const m of globalThis.Course) for (const l of m.lessons)
  assert.ok(globalThis.LessonDepth.LESSON_GLOSSARY[l.id]?.length >= 3, l.id + " glossary");
// Automation lab solvable in EN path
let s = globalThis.Labs.create("auto", 1);
for (const cmd of ["cat app.log",'grep -c "^10:.*ERROR" app.log',"bash analyze.sh --hour 10","cat summary.txt"])
  s = globalThis.Labs.act(s, "submit", cmd);
assert.equal(globalThis.Labs.view(s, 2).done, true, "auto lab EN");
assert.equal(globalThis.Labs.act(globalThis.Labs.create("auto"), "submit", "rm app.log").error, true, "auto destructive fails");
// Career interview EN
const q = globalThis.Assessment.interview(0, 2);
assert.ok(q.q && q.options.length === 3 && !/[¿áéíóúñ]/i.test(q.q), "career EN question");
console.log("i18n OK · labs EN, glossary per lesson, automation lab, career EN, reasoning 37 PT/EN, NOC PT/EN");
