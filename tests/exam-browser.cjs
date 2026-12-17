"use strict";
// Offline browser test with a disposable profile. Requires Playwright and Chromium.
const { chromium } = require("playwright");
const { solve, solution } = require("./labs.cjs");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
for (const f of ["course", "course.network", "course.desk", "course.ops", "progress", "career"]) {
  require("../frontend/" + f + ".js");
}
const edge = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const executablePath = process.env.NEXYS_BROWSER || (fs.existsSync(edge) ? edge : undefined);
const url = pathToFileURL(path.resolve(__dirname, "../frontend/index.html")).href;

// Only the prerequisites are prefilled. No exam is solved in the fixture.
function prerequisites(lang) {
  const state = { ...Progress.fresh(), lang };
  for (const m of Course.slice(0, 5)) {
    for (const lesson of m.lessons) {
      Progress.grade(state, lesson, lesson.quiz.map(q => q.answer));
      Progress.recordLab(state, solve(lesson.lab, Progress.variant(lesson)), Date.now(), lesson.id);
    }
  }
  assert.equal(Progress.percent(state), 49);
  return state;
}

async function exercise(browser, lang, width) {
  const fixture = prerequisites(lang);
  const page = await browser.newPage({
    offline: true, viewport: {width, height: 860}, reducedMotion: "reduce"
  });
  try {
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    page.setDefaultTimeout(8000);
    const select = (action, value) => page.locator(
      '[data-a="' + action + '"]' + (value ? '[data-v="' + value + '"]' : "")
    ).first();
    const state = () => page.evaluate(() => JSON.parse(localStorage.getItem("nexys-progress-v1")));
    const resume = async () => {
      await page.reload();
      await page.locator('#main[aria-busy="false"]').waitFor();
      await page.evaluate(() => go("career"));
    };
    await page.goto(url);
    await page.evaluate(f => localStorage.setItem("nexys-progress-v1", JSON.stringify(f)), fixture);
    await resume();
    await select("start").click();
    const attempt = (await state()).exam.attempt;
    for (let i = 0; i < 6; i++) {
      const lab = (await state()).exam.lab;
      assert.equal(lab.steps, 0);
      assert.equal(lab.attempt, attempt);
      for (const [action, input] of solution(lab.id, lab.seed)) {
        if (action === "submit") {
          await page.fill("#command input", input);
          await page.press("#command input", "Enter");
        } else await select("act", action).click();
      }
      await select("submitExam").click();
      await resume();
      await select("start").click();
      const current = (await state()).exam;
      assert.equal(current.attempt, attempt);
      assert.equal(current.evidence.length, i + 1);
      assert.equal(current.evidence[i].attempt, attempt);
    }
    for (let i = 6; i < 10; i++) {
      const answer = Assessment.question((await state()).exam, i, 0).answer;
      const controls = page.locator('[data-a="decision"]');
      const ids = await controls.evaluateAll(buttons => buttons.map(b => JSON.parse(b.dataset.v).choice));
      const index = ids.indexOf(answer);
      assert.ok(index >= 0);
      const stale = await controls.nth((index + 1) % ids.length).getAttribute("data-v");
      await controls.nth(index).click();
      if (i === 6) {
        // Re-deliver a stale click through the UI dispatcher after moving to the next case.
        const before = await state();
        await page.evaluate(value => {
          const button = document.querySelector('[data-a="decision"]').cloneNode(true);
          button.dataset.v = value;
          document.body.append(button);
          button.click();
          button.remove();
        }, stale);
        assert.deepEqual((await state()).exam, before.exam);
      }
    }
    await resume();
    const result = await state();
    assert.equal(result.results[0].answers.filter(Boolean).length, 10);
    assert.equal(result.passes, 1);
    assert.equal(result.xp, fixture.xp + 100);
    assert.equal(await page.evaluate(() => Progress.unlocked(s)), true);
    assert.deepEqual(errors, []);
    console.log(lang, width, "offline exam OK, 6 resumes, stale answer rejected, verified 100%");
  } finally { await page.close(); }
}

(async () => {
  const browser = await chromium.launch({headless: true, executablePath});
  try {
    await exercise(browser, "pt", 390);
    await exercise(browser, "es", 1350);
  } finally { await browser.close(); }
})().catch(e => {console.error(e); process.exitCode = 1;});
