"use strict";
const assert = require("node:assert/strict");
for (const f of ["course.js","course.network.js","course.desk.js","reference.js","labs.js","labs-office.js","labs-auto.js","career.js","i18n-en-course.js","i18n-en-labs.js","i18n-en-ref.js","lesson-depth.js"])
  require("../frontend/" + f);
const EN = Object.assign({}, globalThis.EN_COURSE, globalThis.EN_LABS, globalThis.EN_REF);
const pairs = [];
const walk = v => {
  if (Array.isArray(v)) {
    if (v.length >= 2 && typeof v[0] === "string" && typeof v[1] === "string" && v[0] !== v[1]) pairs.push(v[0]);
    else v.forEach(walk);
  } else if (v && typeof v === "object") Object.values(v).forEach(walk);
};
walk(globalThis.Course); walk(globalThis.Reference);
const unique = [...new Set(pairs)];
const missing = unique.filter(t => !(t in EN));
const coverage = Math.round(1000 * (unique.length - missing.length) / unique.length) / 10;
console.log(`EN legacy coverage · course+reference ${unique.length - missing.length}/${unique.length} = ${coverage}%`);
if (missing.length) console.log("missing sample:", missing.slice(0, 10));
assert.ok(coverage >= 90, "EN coverage below 90%");
// Labs render in EN and differ from ES for goal/context
for (const id of globalThis.Labs.ids) {
  const es = globalThis.Labs.view(globalThis.Labs.create(id), 0);
  const en = globalThis.Labs.view(globalThis.Labs.create(id), 2);
  assert.ok(en.title && en.goal && en.context, id + " EN render");
  assert.notEqual(en.goal, es.goal, id + " EN goal translated");
}
// Lesson glossary for every lesson
require("../frontend/course.ops.js");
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
console.log("i18n OK · labs EN, glossary per lesson, automation lab, career EN");
