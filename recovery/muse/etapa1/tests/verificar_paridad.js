/* NExys V14 Etapa 1.1 — paridad modelo canónico <-> contenido incrustado en la demo.
   Ejecutar: node tests/verificar_paridad.js [--app ruta/app.js] [--modelo ruta.json]
   Falla (exit 1) si la demo diverge del modelo en: preguntas (texto ES/PT,
   opciones, correct, competencia), competencias (id y nombre ES/PT),
   títulos de teoría progresiva, pesos de la rúbrica y valores del simulador.
   La demo incrusta contenido porque file:// bloquea fetch; esta prueba es
   la red de seguridad contra la deriva modelo<->demo. */
'use strict';
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
function argVal(flag, def) { const i = args.indexOf(flag); return i >= 0 ? args[i + 1] : def; }
const appPath = argVal('--app', path.join(__dirname, '..', 'demo', 'app.js'));
const modeloPath = argVal('--modelo', path.join(__dirname, '..', 'modelo', 'leccion-modelo.json'));
const simPath = argVal('--sim', path.join(__dirname, '..', 'demo', 'sim.js'));

const modelo = JSON.parse(fs.readFileSync(modeloPath, 'utf8'));
const appSrc = fs.readFileSync(appPath, 'utf8');
const Sim = require(path.resolve(simPath));

/* Extrae un literal `var NOMBRE = [...];` de app.js por balanceo de corchetes
   y lo evalúa con el constructor bilingüe T de la propia demo. */
function extractArray(name) {
  const start = appSrc.indexOf('var ' + name + ' = [');
  if (start < 0) throw new Error('no se encontró var ' + name + ' en la demo');
  let i = appSrc.indexOf('[', start), depth = 0, inStr = null;
  for (let j = i; j < appSrc.length; j++) {
    const c = appSrc[j];
    if (inStr) { if (c === '\\') j++; else if (c === inStr) inStr = null; continue; }
    if (c === "'" || c === '"') inStr = c;
    else if (c === '[' || c === '{') depth++;
    else if (c === ']' || c === '}') { if (--depth === 0) {
      const literal = appSrc.slice(i, j + 1);
      return new Function('T', 'return (' + literal + ');')((es, pt) => ({ es, pt }));
    } }
  }
  throw new Error('literal sin cerrar: ' + name);
}

let pass = 0; const errors = [];
function eq(a, b, name) {
  if (JSON.stringify(a) === JSON.stringify(b)) pass++;
  else errors.push(name + '\n  modelo: ' + JSON.stringify(b) + '\n  demo:   ' + JSON.stringify(a));
}

const THEORY = extractArray('THEORY'), QUIZ = extractArray('QUIZ'), COMPS = extractArray('COMPS');
const preguntas = [...modelo.evaluacion.preguntasOriginales, ...modelo.evaluacion.preguntasAutonomas];

eq(QUIZ.length, preguntas.length, 'número de preguntas');
QUIZ.forEach((q, i) => {
  const m = preguntas[i]; if (!m) return;
  eq(q.q, m.q, 'pregunta ' + m.id + ' texto');
  eq(q.o, m.options, 'pregunta ' + m.id + ' opciones');
  eq(q.c, m.correct, 'pregunta ' + m.id + ' correct');
  eq(q.e, m.explanation, 'pregunta ' + m.id + ' explicación');
  eq(q.comp, m.competencia, 'pregunta ' + m.id + ' competencia');
});

eq(COMPS.length, modelo.evaluacion.competencias.length, 'número de competencias');
COMPS.forEach((c, i) => {
  const m = modelo.evaluacion.competencias[i]; if (!m) return;
  eq(c.id, m.id, 'competencia[' + i + '] id');
  eq(c.n, m.nombre, 'competencia ' + m.id + ' nombre');
});

const teoria = modelo.contenido.teoriaProgresiva;
eq(THEORY.length, teoria.length, 'número de secciones de teoría');
THEORY.forEach((s, i) => { if (teoria[i]) eq(s.h, teoria[i].title, 'teoría ' + teoria[i].id + ' título'); });

/* Pesos de rúbrica: modelo vs motor de evaluación de la demo. */
const evPath = path.join(path.dirname(path.resolve(appPath)), 'evaluacion.js');
const Ev = require(fs.existsSync(evPath) ? evPath : path.join(__dirname, '..', 'demo', 'evaluacion.js'));
const at = Ev.createAttempt('HEALTHY', 'ticket');
const weights = Ev.evaluateTicket(at, {}).checks.map(c => ({ id: c.id, peso: c.w }));
eq(weights, modelo.evaluacion.rubricaTicket.map(r => ({ id: r.id, peso: r.peso })), 'pesos rúbrica ticket');

/* Etapa 1.2: tabla causal y catálogos estructurados modelo <-> motor/demo. */
const hib = modelo.evaluacion.hibridaEtapa12;
eq(Ev.CAUSAL, hib.tablaCausal, 'tabla causal completa (requerido/verificación/predicciones/acciones/síntomas)');
const ACCIONES_UI = extractArray('ACCIONES_UI'), SINTOMAS_UI = extractArray('SINTOMAS_UI');
eq(ACCIONES_UI.map(a => a.id), hib.acciones.map(a => a.id), 'ids de acciones estructuradas');
ACCIONES_UI.forEach((a, i) => eq(a.n, hib.acciones[i].nombre, 'acción ' + a.id + ' etiqueta ES/PT'));
eq(SINTOMAS_UI.map(a => a.id), hib.sintomas.map(a => a.id), 'ids de síntomas estructurados');
SINTOMAS_UI.forEach((a, i) => eq(a.n, hib.sintomas[i].nombre, 'síntoma ' + a.id + ' etiqueta ES/PT'));
eq(Ev.ACCIONES, hib.acciones.map(a => a.id), 'catálogo de acciones del motor');
eq(Ev.SINTOMAS, hib.sintomas.map(a => a.id), 'catálogo de síntomas del motor');

/* Valores del simulador vs estado inicial del modelo. */
const ini = modelo.simulacion.estadoInicial, d = Sim.DEFAULTS;
eq([d.leaseDuration, d.clientIp, d.mask, d.gateway, d.dns, d.lanPeer, d.apipaIp],
   [ini.leaseDurationSegSim, ini.clientIp, ini.mask, ini.gateway, ini.dns, ini.lanPeer, ini.apipaIp],
   'valores simulador (lease/IP/máscara/gateway/DNS/LAN/APIPA)');

if (errors.length) {
  console.error('PARIDAD MODELO<->DEMO: FALLO (' + errors.length + ' divergencias)');
  errors.forEach(e => console.error('- ' + e));
  process.exit(1);
}
console.log('PARIDAD MODELO<->DEMO: OK (' + pass + ' comparaciones exactas)');
