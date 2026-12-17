"use strict";
const assert = require("node:assert/strict");
require("../frontend/course.js");
require("../frontend/course.network.js");
require("../frontend/course.desk.js");
require("../frontend/course.ops.js");
require("../frontend/labs.js");
require("../frontend/labs-office.js");
require("../frontend/progress.js");

const { Course, Labs, Progress } = globalThis;
const ids = new Set(), labs = new Set();
const prompts = [new Set(), new Set()];
let count = 0;
function pair(value, key) {
  assert.ok(Array.isArray(value) && value.length === 2, key + " requires ES and PT-BR");
  for (const text of value) {
    assert.ok(typeof text === "string" && text.trim(), key);
    assert.doesNotMatch(text, /\b(TODO|FIXME|undefined|null)\b|�/, key);
  }
}
assert.deepEqual(Course.map(m => m.id), ["fund", "win", "net", "corp", "desk", "linux", "auto", "ops", "soc"]);
const stages = [0, 10, 20, 30, 40, 50, 65, 75, 85, 100];
for (const [i, m] of Course.entries()) {
  assert.deepEqual([m.start, m.end], stages.slice(i, i + 2));
  pair(m.title, m.id);
  assert.ok(m.lessons.length >= 3, m.id);
  for (const l of m.lessons) {
    assert.ok(!ids.has(l.id) && l.id.startsWith(m.id + "-"), l.id);
    ids.add(l.id);
    for (const k of ["title", "what", "why", "how", "daily", "job", "mistake", "practice"]) {
      pair(l[k], l.id + "." + k);
    }
    assert.ok(l.steps.length >= 3, l.id);
    for (const step of l.steps) pair(step, l.id + ".steps");
    assert.ok(Labs.ids.includes(l.lab), l.id);
    labs.add(l.lab);
    const state = Labs.create(l.lab, Progress.variant(l));
    for (const lang of [0, 1]) {
      const view = Labs.view(state, lang);
      assert.ok(view.title && view.goal && !view.done, l.id);
    }
    assert.ok(l.quiz.length >= 2, l.id);
    for (const q of l.quiz) {
      count++;
      pair(q.q, l.id + ".prompt");
      pair(q.feedback, l.id + ".feedback");
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, l.id);
      assert.ok(q.options.length >= 3, l.id);
      for (const option of q.options) pair(option, l.id + ".option");
      for (const lang of [0, 1]) {
        assert.ok(!prompts[lang].has(q.q[lang]), l.id + " duplicate question");
        prompts[lang].add(q.q[lang]);
        assert.equal(new Set(q.options.map(o => o[lang])).size, q.options.length, l.id);
      }
    }
    const user = Progress.fresh();
    const answers = l.quiz.map(q => q.answer);
    const wrong = answers.slice();
    wrong[0] = (wrong[0] + 1) % l.quiz[0].options.length;
    assert.equal(Progress.grade(user, l, wrong).xp, 0, l.id);
    assert.ok(Progress.grade(user, l, answers).success, l.id);
    assert.equal(Progress.grade(user, l, answers).xp, 0, l.id);
    assert.equal(Progress.passed(user, l), false, "Quiz alone must not certify " + l.id);
  }
}
assert.deepEqual(labs, new Set(Labs.ids.filter(id=>id!=="auto")));
assert.ok(ids.size >= 37 && count >= 74);
console.log("Curriculum ES/PT-BR: " + Course.length + " modules, " + ids.size + " lessons, " + count + " questions, " + labs.size + " labs.");
