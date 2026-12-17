/* NExys V14 Etapa 1.1 — pruebas negativas de los dos P0 de Violet.
   Ejecutar: node tests/test_etapa1_1.js
   Incluye la lógica ANTERIOR (72488e2) para demostrar que estos casos
   aprobaban antes y ahora no: si se revierte la corrección, esto falla. */
'use strict';
const path = require('path');
const Sim = require(path.join(__dirname, '..', 'demo', 'sim.js'));
const Ev = require(path.join(__dirname, '..', 'demo', 'evaluacion.js'));

let pass = 0, fail = 0; const failures = [];
function ok(cond, name) { if (cond) pass++; else { fail++; failures.push(name); console.error('FAIL:', name); } }

/* ---- Lógica anterior (copia fiel de la rúbrica y checkDiag de 72488e2) ---- */
function legacyTicket(f) {
  const ev = (f.evidencia || '').toLowerCase();
  const checks = [
    { ok: (f.sintoma || '').trim().length >= 10, w: 1 },
    { ok: /(ipconfig|ping|nslookup)/.test(ev) && ev.trim().length >= 30, w: 2 },
    { ok: /(dns|dhcp|gateway|apipa|169\.254|concesi|concess)/.test((f.causa || '').toLowerCase()) && (f.causa || '').trim().length >= 10, w: 2 },
    { ok: (f.accion || '').trim().length >= 10, w: 1 },
    { ok: (f.verificacion || '').trim().length >= 10, w: 1 }];
  return checks.reduce((a, c) => a + (c.ok ? c.w : 0), 0);
}
function legacyAutonomous(chosenList, expected) { // reintentos ilimitados, sin evidencia
  return chosenList.some(c => c === expected);
}

/* ---- Escenarios reales con registro de comandos ---- */
function scenario(kind, mode) {
  const sim = Sim.createSim();
  if (kind === 'DNS_DOWN') { Sim.connect(sim); Sim.setService(sim, 'dns', false); }
  else if (kind === 'GATEWAY_DOWN') { Sim.connect(sim); Sim.setService(sim, 'gateway', false); }
  else if (kind === 'DHCP_OR_LINK') { Sim.setService(sim, 'dhcp', false); Sim.connect(sim); }
  else Sim.connect(sim);
  const at = Ev.createAttempt(kind, mode || 'autonomous');
  const run = cmd => {
    const p = cmd.split(/\s+/);
    const res = p[0] === 'ipconfig' ? Sim.ipconfig(sim) : p[0] === 'ping' ? Sim.ping(sim, p[1]) : Sim.nslookup(sim, p[1]);
    Ev.recordCommand(at, cmd, res); return res;
  };
  return { sim, at, run };
}
function investigateDNS(x) { x.run('ipconfig'); x.run('ping 8.8.8.8'); x.run('nslookup google.com'); }

const FILLER = {
  sintoma: 'ping dns ping dns ping dns ping dns ping dns ping dns',
  evidencia: 'ping dns ping dns ping dns ping dns ping dns ping dns',
  causa: 'dns ping dns ping dns ping dns ping dns ping dns ping',
  accion: 'ping dns ping dns ping dns ping dns ping dns ping dns',
  verificacion: 'ping dns ping dns ping dns ping dns ping dns ping dns'
};
const GOOD = {
  sintoma: 'La usuaria dice que no abre ninguna pagina web desde esta manana',
  causa: 'Falla el DNS: el ping por ip responde pero nslookup agota el tiempo, la resolucion de nombres esta caida',
  accion: 'Reinicie el servicio DNS del router y escale a N2 si vuelve a caer',
  verificacion: 'Tras reiniciar, nslookup resuelve y la pagina carga en el navegador'
};

/* P0-1a: relleno + ping/dns. Antes 7/7; ahora no aprueba ni con evidencia real. */
ok(legacyTicket(FILLER) === 7, 'ANTES: relleno+ping+dns obtenia 7/7 (defecto Violet)');
let x = scenario('DNS_DOWN', 'ticket'); investigateDNS(x);
let r = Ev.evaluateTicket(x.at, FILLER);
ok(!r.pass && r.gates.length > 0, 'AHORA: relleno+ping+dns no aprueba aunque haya evidencia registrada');

/* P0-1b: evidencias vacias. Antes 5/7; ahora puerta dura. */
ok(legacyTicket({ ...GOOD, evidencia: '' }) === 5, 'ANTES: evidencias vacias obtenia 5/7 (defecto Violet)');
x = scenario('DNS_DOWN', 'ticket'); // sin ejecutar ningun comando
r = Ev.evaluateTicket(x.at, GOOD);
ok(!r.pass && r.gates.includes('sin-evidencias-registradas'), 'AHORA: sin comandos registrados no aprueba aunque el texto sea perfecto');

/* P0-1c: texto repetitivo / absurdo rechazado por calidad. */
ok(!Ev.textQuality('dns dns dns dns dns dns dns dns dns dns').ok, 'texto repetitivo rechazado');
ok(!Ev.textQuality('lorem ipsum dolor sit amet consectetur adipiscing elit sed').ok, 'lorem ipsum rechazado');
ok(Ev.textQuality(GOOD.causa).ok, 'texto legitimo aceptado');

/* P0-1d: diagnostico incoherente con la evidencia registrada. */
x = scenario('DNS_DOWN', 'ticket'); investigateDNS(x);
Ev.applyFix(x.at); Sim.setService(x.sim, 'dns', true); x.run('nslookup google.com');
r = Ev.evaluateTicket(x.at, { ...GOOD, causa: 'Falla el gateway: el ping al gateway no responde y la salida esta caida por completo' });
ok(!r.pass && r.gates.some(g => g.startsWith('causa')), 'causa gateway con evidencia DNS rechazada');
r = Ev.evaluateTicket(x.at, { ...GOOD, causa: 'Es el DNS porque la impresora responde en la lan y todo lo demas parece estar bien aqui' });
ok(!r.pass, 'justificacion que cita evidencia no registrada (impresora) rechazada');

/* P0-1e: sin verificacion posterior no aprueba; con ella, ticket bueno aprueba. */
x = scenario('DNS_DOWN', 'ticket'); investigateDNS(x);
r = Ev.evaluateTicket(x.at, GOOD);
ok(!r.pass && r.gates.includes('sin-verificacion-posterior'), 'sin verificacion posterior no aprueba');
Ev.applyFix(x.at); Sim.setService(x.sim, 'dns', true); x.run('nslookup google.com');
r = Ev.evaluateTicket(x.at, GOOD);
ok(r.pass && r.score === 7, 'ticket legitimo con evidencia+verificacion aprueba 7/7');

/* Evidencia incompleta: solo ipconfig no basta para DNS. */
x = scenario('DNS_DOWN', 'ticket'); x.run('ipconfig');
ok(!Ev.hasRequiredEvidence(x.at) && Ev.missingEvidence(x.at).length >= 2, 'evidencia incompleta detectada (solo ipconfig)');

/* P0-2a: autonoma sin comandos no acredita. Antes: probar opciones acreditaba. */
ok(legacyAutonomous(['GATEWAY_DOWN', 'DHCP_OR_LINK', 'DNS_DOWN'], 'DNS_DOWN'), 'ANTES: probar opciones sucesivamente acreditaba (defecto Violet)');
x = scenario('DNS_DOWN');
let s = Ev.submitAutonomous(x.at, 'DNS_DOWN', GOOD.causa);
ok(s.status === 'blocked-evidence' && !s.accredited && !x.at.closed, 'AHORA: sin investigacion previa no se puede enviar ni acreditar');

/* P0-2b: un solo envio; fallar cierra sin revelar y el siguiente es distinto. */
x = scenario('DNS_DOWN'); investigateDNS(x);
s = Ev.submitAutonomous(x.at, 'GATEWAY_DOWN', 'El gateway no responde segun el ping al gateway que ejecute en la terminal');
ok(s.status === 'blocked-justification' && !x.at.closed, 'justificacion incoherente con evidencia bloquea sin revelar');
s = Ev.submitAutonomous(x.at, 'GATEWAY_DOWN', GOOD.causa);
ok(s.status === 'failed' && !s.accredited && s.reveal === false && x.at.closed, 'fallo cierra el intento sin desvelar la causa');
ok(s.nextKind !== 'DNS_DOWN', 'el siguiente incidente es distinto (no reintentar conociendo la respuesta)');
s = Ev.submitAutonomous(x.at, 'DNS_DOWN', GOOD.causa);
ok(s.status === 'closed' && !s.accredited, 'segundo envio sobre el mismo intento no acredita (anti-descarte)');

/* P0-2c: camino legitimo acredita; con pista = asistida, sin credito. */
x = scenario('DNS_DOWN'); investigateDNS(x);
s = Ev.submitAutonomous(x.at, 'DNS_DOWN', GOOD.causa);
ok(s.status === 'accredited' && s.accredited && s.reveal === true, 'autonoma legitima con evidencia+justificacion acredita');
x = scenario('DNS_DOWN'); investigateDNS(x); Ev.requestHint(x.at);
s = Ev.submitAutonomous(x.at, 'DNS_DOWN', GOOD.causa);
ok(s.status === 'assisted' && !s.accredited && s.nextKind !== 'DNS_DOWN', 'con pista se registra asistida y toca otro incidente');

/* P0-2d: controles de averia ocultos en evaluacion autonoma abierta. */
x = scenario('GATEWAY_DOWN');
ok(Ev.controlsVisible(x.at) === false, 'interruptores de fallo ocultos durante autonoma');
x.at.closed = true;
ok(Ev.controlsVisible(x.at) === true, 'controles visibles al cerrar el intento');
ok(Ev.controlsVisible(Ev.createAttempt('DNS_DOWN', 'guided')) === true, 'en guiada los controles siguen visibles');

/* Otros incidentes: evidencia coherente por tipo. */
x = scenario('GATEWAY_DOWN'); x.run('ipconfig'); x.run('ping 192.168.1.10'); x.run('ping 192.168.1.1');
ok(Ev.hasRequiredEvidence(x.at), 'gateway: ip valida + LAN ok + gateway fail es evidencia suficiente');
x = scenario('DHCP_OR_LINK'); x.run('ipconfig'); x.run('ping 8.8.8.8');
ok(Ev.hasRequiredEvidence(x.at), 'APIPA: ipconfig 169.254 + ping fallando es evidencia suficiente');
x = scenario('HEALTHY'); x.run('ipconfig'); x.run('ping 8.8.8.8'); x.run('nslookup google.com');
s = Ev.submitAutonomous(x.at, 'HEALTHY', 'La red esta sana: ipconfig muestra ip valida y nslookup resuelve el nombre sin problema');
ok(s.accredited, 'red sana acreditable con evidencia completa');

x = scenario('DNS_DOWN'); investigateDNS(x);
ok(Ev.justificationCheck('Falla el DNS: el ping por ip responde pero nslookup agota el tiempo, no resuelve nombres', x.at).ok,
   'negacion no se lee como evidencia OK (no resuelve)');
ok(Ev.controlsVisible(Ev.createAttempt('DNS_DOWN', 'ticket')) === false, 'interruptores ocultos tambien en ticket');

/* P1: terminal ES/PT paridad de claves y salidas reales en PT. */
const esK = Object.keys(Sim.STR.es).sort(), ptK = Object.keys(Sim.STR.pt).sort();
ok(JSON.stringify(esK) === JSON.stringify(ptK) && esK.length >= 30, 'paridad claves terminal ES/PT (' + esK.length + ')');
let sim = Sim.createSim(); Sim.connect(sim); Sim.setService(sim, 'dns', false);
ok(Sim.nslookup(sim, 'google.com', 'pt').lines.join(' ').includes('esgotou'), 'nslookup PT real');
ok(Sim.ping(sim, 'google.com', 'pt').lines.join(' ').includes('Não foi possível'), 'ping nombre PT real');
ok(Sim.ipconfig(sim, 'pt').lines.join(' ').includes('Endereço IPv4'), 'ipconfig PT real');
ok(Sim.ipconfig(sim, 'es').lines.join(' ').includes('Dirección IPv4'), 'ipconfig ES intacto');

console.log('\nResultado Etapa 1.1: ' + pass + ' pasan, ' + fail + ' fallan (' + (pass + fail) + ' aserciones)');
if (fail) { console.error('Fallos:', failures.join(' | ')); process.exit(1); }
