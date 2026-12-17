"use strict";
/* V15.4 · Auditoría de contenido de evaluación.
   Antes: la correcta era la opción más larga en 52/74 preguntas (mediana
   1,50× los distractores) y solo había explicación general, no por elección.
   Este test fija los umbrales alcanzados para que no regrese la pista. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
for (const f of ["course.js", "course.network.js", "course.desk.js", "course.ops.js",
                 "reference.js", "progress.js", "practices.js"])
  require("../frontend/" + f);
const { Course, Reference, Practices } = globalThis;

const lessons = Course.flatMap(m => m.lessons);
const quiz = lessons.flatMap(l => l.quiz.map((q, i) => ({ id: `${l.id}.${i}`, ...q })));
assert.equal(lessons.length, 37, "37 lecciones");
assert.equal(quiz.length, 74, "74 preguntas de evaluación del curso");

function checkOptionWhy(q, id) {
  assert.ok(Array.isArray(q.optionWhy), id + " sin optionWhy");
  assert.equal(q.optionWhy.length, q.options.length, id + " explicación por elección");
  q.optionWhy.forEach((why, j) => {
    assert.ok(Array.isArray(why) && why.length === 3, `${id} opción ${j} trilingüe [es,pt,en]`);
    why.forEach(text => assert.ok(typeof text === "string" && text.trim().length >= 15,
      `${id} opción ${j} explicación útil`));
  });
  // Explicaciones distintas entre sí: nada de plantilla repetida.
  assert.equal(new Set(q.optionWhy.map(w => w[0])).size, q.options.length, id + " explicaciones únicas");
}
quiz.forEach(q => checkOptionWhy(q, q.id));
for (const [id, def] of Object.entries(Practices.defs))
  def.questions.forEach((q, i) => checkOptionWhy(q, `practice:${id}.${i}`));
Reference.quiz.forEach((q, i) => checkOptionWhy(q, `reference.${i}`));
assert.equal(Reference.quiz.length, 8, "prueba de redes");
assert.equal(Object.values(Practices.defs).reduce((n, d) => n + d.questions.length, 0), 12, "prácticas");

// Distribución de la posición correcta en origen (la UI además baraja).
const pos = [0, 0, 0];
quiz.forEach(q => pos[q.answer]++);
pos.forEach((n, i) => assert.ok(n >= 20 && n <= 30, `posición ${i}: ${n}/74`));

// Sin pista por longitud: la correcta no es sistemáticamente la más larga.
function lengthStats(questions) {
  let longest = 0, correctChars = 0, distractorChars = 0, distractors = 0;
  const ratios = questions.map(q => {
    const lens = q.options.map(o => o[0].length);
    const correct = lens[q.answer];
    const others = lens.filter((_, j) => j !== q.answer);
    correctChars += correct;
    distractorChars += others.reduce((a, b) => a + b, 0);
    distractors += others.length;
    if (correct === Math.max(...lens) && lens.filter(x => x === correct).length === 1) longest++;
    return correct / (others.reduce((a, b) => a + b, 0) / others.length);
  }).sort((a, b) => a - b);
  return {
    longest,
    median: ratios[ratios.length >> 1],
    meanRatio: (correctChars / questions.length) / (distractorChars / distractors),
    over15: ratios.filter(r => r > 1.5).length,
    max: ratios[ratios.length - 1],
  };
}
const course = lengthStats(quiz);
assert.ok(course.longest <= 37, `correcta más larga en ${course.longest}/74 (antes 52)`);
assert.ok(course.median <= 1.2, `mediana de longitud ${course.median.toFixed(2)} (antes 1.50)`);
assert.ok(course.meanRatio <= 1.15, `longitud media relativa ${course.meanRatio.toFixed(2)} (antes 1.54)`);
assert.ok(course.over15 <= 3, `preguntas con ratio >1.5: ${course.over15} (rutas/comandos)`);
assert.ok(course.max <= 1.9, `ratio máximo ${course.max.toFixed(2)}`);

const practices = lengthStats(Object.values(Practices.defs).flatMap(d => d.questions));
assert.ok(practices.longest <= 8, `prácticas: correcta más larga en ${practices.longest}/12 (antes 9)`);
assert.ok(practices.median <= 1.3, `prácticas: mediana ${practices.median.toFixed(2)} (antes 2.18)`);

// La UI baraja también las prácticas (en origen la correcta va 9/12 en índice 1)
// y muestra la explicación de la elección elegida y de la correcta.
const study = fs.readFileSync(__dirname + "/../frontend/study.js", "utf8");
assert.match(study, /shuffled\(q\.options\.map\(\(_,j\)=>j\)\)/, "prácticas barajadas al mostrar");
assert.match(study, /function choiceWhy\(q,chosen\)/, "explicación por elección en la UI");
assert.ok((study.match(/choiceWhy\(q,answers\[i\]\)/g) || []).length >= 2, "quiz y prácticas la muestran");

// Distractores absurdos eliminados (no deben volver).
const absurd = new Set(["Solo el cable", "Carga de CPU", "Estado de la impresora", "Cola de impresión",
  "El equipo tiene dos pantallas", "Canal Wi-Fi", "Tiempo de CPU", "Contraseña de dominio"]);
for (const q of quiz) for (const o of q.options)
  assert.ok(!absurd.has(o[0]), `${q.id} distractor absurdo: ${o[0]}`);

// Variantes de transferencia: escenario nuevo, no recuerdo literal de la lección.
const byId = Object.fromEntries(quiz.map(q => [q.id, q]));
assert.match(byId["fund-hw.1"].q[0], /Guardaste la hoja/);
assert.match(byId["win-process.1"].q[0], /Dos ventanas del mismo programa/);
assert.match(byId["net-dhcp.0"].q[0], /portátil nuevo recibe Offer de dos servidores/);
assert.match(byId["linux-shell.1"].q[0], /sudo/);

// Procedimientos: permiso, impacto, reversión y comprobación en los 10,
// tanto en la guía visible (Reference) como en procedures.js.
assert.equal(Reference.procedures.length, 10, "10 procedimientos");
for (const p of Reference.procedures)
  for (const key of ["why", "permission", "how", "impact", "risk", "rollback", "verify"]) {
    assert.ok(Array.isArray(p[key]) && p[key].length === 2, `${p.title[0]}.${key} [es,pt]`);
    p[key].forEach(t => assert.ok(t.trim().length >= 10, `${p.title[0]}.${key} útil`));
  }
const sandbox = {};
vm.runInNewContext(fs.readFileSync(__dirname + "/../frontend/procedures.js", "utf8") +
  "\nthis.PROCEDURES = PROCEDURES;", sandbox);
assert.equal(sandbox.PROCEDURES.length, 10, "procedures.js: 10 procedimientos");
for (const tuple of sandbox.PROCEDURES) {
  assert.equal(tuple.length, 8, tuple[0] + " tupla completa");
  const [name, , , verify, , permission, impact, rollback] = tuple;
  for (const [label, value] of [["comprobación", verify], ["permiso", permission],
                                ["impacto", impact], ["reversión", rollback]])
    assert.ok(value && value.trim().length >= 10, `${name}: ${label}`);
}

// Glosario: 34 términos únicos con definición útil en ES/PT.
assert.equal(Reference.glossary.length, 34, "34 términos del glosario");
assert.equal(new Set(Reference.glossary.map(g => g.title[0])).size, 34, "términos únicos");
for (const g of Reference.glossary)
  g.what.forEach(t => assert.ok(t.trim().length >= 40, g.title[0] + " definición útil"));

// Guardarraíles conceptuales: ping ≠ aplicación disponible; escalar ≠ cerrar.
const term = name => Reference.glossary.find(g => g.title[0].startsWith(name)).what[0];
assert.match(term("Escalamiento"), /no cierra ni resuelve el ticket/);
assert.match(term("ICMP"), /no prueba que la aplicación funcione/);
assert.match(term("Latencia"), /no la latencia de la aplicación/);
const ping = Reference.procedures.find(p => p.title[0].startsWith("ping"));
assert.match(ping.rollback[0], /no prueba que la aplicación funcione/);

console.log(`V15.4 contenido OK · 74 preguntas (posiciones ${pos.join("/")}, correcta más larga ` +
  `${course.longest}/74, mediana ${course.median.toFixed(2)}×, media ${course.meanRatio.toFixed(2)}×) · ` +
  `explicación por elección en 74+12+8 · 10 procedimientos completos · 34 términos`);
