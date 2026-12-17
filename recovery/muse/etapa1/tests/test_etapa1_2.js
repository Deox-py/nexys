/* NExys V14 Etapa 1.2 — pruebas negativas de la auditoría de Violet (426cf1b).
   Ejecutar: node tests/test_etapa1_2.js
   Incluye la lógica ANTERIOR simplificada para demostrar antes/después:
   si se revierte la corrección, esta suite falla. */
'use strict';
const path = require('path');
const Sim = require(path.join(__dirname, '..', 'demo', 'sim.js'));
const Ev = require(path.join(__dirname, '..', 'demo', 'evaluacion.js'));

let pass = 0, fail = 0; const failures = [];
function ok(cond, name) { if (cond) pass++; else { fail++; failures.push(name); console.error('FAIL:', name); } }

/* ---- Antes (426cf1b): rúbrica por calidad de texto y compEvidence ---- */
function legacyTicketPass(f) { // campos con longitud/diversidad bastaban
  return ['sintoma', 'causa', 'accion', 'verificacion']
    .every(k => (f[k] || '').trim().length >= 10);
}
function legacyCompGateway(progressAutonomous, autoScenario) {
  return !!(progressAutonomous && autoScenario === 'GATEWAY_DOWN');
}

/* ---- Escenarios deterministas con contexto vinculado ---- */
let scenSeq = 0;
function scenario(kind, mode) {
  const sim = Sim.createSim();
  if (kind === 'DNS_DOWN') { Sim.connect(sim); Sim.setService(sim, 'dns', false); }
  else if (kind === 'GATEWAY_DOWN') { Sim.connect(sim); Sim.setService(sim, 'gateway', false); }
  else if (kind === 'DHCP_OR_LINK') { Sim.setService(sim, 'dhcp', false); Sim.connect(sim); }
  else Sim.connect(sim);
  const at = Ev.createAttempt(kind, mode || 'autonomous', 'escenario-test-' + (++scenSeq));
  const snapshot = () => ({ dhcpUp: sim.dhcpUp, dnsUp: sim.dnsUp, gatewayUp: sim.gatewayUp,
                            configKind: sim.config ? sim.config.kind : null });
  const run = cmd => {
    const p = cmd.split(/\s+/);
    const obs = { observable: at.mode !== 'guided' };
    const res = p[0] === 'ipconfig' ? Sim.ipconfig(sim, 'es', obs)
      : p[0] === 'ping' ? Sim.ping(sim, p[1], 'es', obs) : Sim.nslookup(sim, p[1], 'es', obs);
    Ev.recordCommand(at, cmd, res, { scenarioId: at.scenarioId, mode: at.mode, simState: snapshot() });
    return res;
  };
  const fix = accionId => {
    const r = Ev.applyFix(at, accionId);
    if (r.ok) {
      Sim.setService(sim, 'dhcp', true); Sim.setService(sim, 'dns', true); Sim.setService(sim, 'gateway', true);
      if (!Sim.hasValidLease(sim)) Sim.renew(sim);
    }
    return r;
  };
  return { sim, at, run, fix, snapshot };
}
function investigate(x) {
  x.run('ipconfig'); x.run('ping 192.168.1.10'); x.run('ping 192.168.1.1');
  x.run('ping 8.8.8.8'); x.run('nslookup google.com');
}
const JUST = {
  DNS_DOWN: 'Falla el DNS: el ping por ip responde pero nslookup agota el tiempo, la resolucion de nombres esta caida',
  GATEWAY_DOWN: 'Falla el gateway: la impresora responde en la lan pero el gateway no responde y no hay salida',
  DHCP_OR_LINK: 'Sin concesion DHCP: ipconfig muestra 169.254 apipa autoconfigurada y el ping falla sin ruta alguna',
  HEALTHY: 'Red sana: ipconfig muestra ip valida, el ping por ip responde y nslookup resuelve el nombre'
};
const OBS = {
  DNS_DOWN: { ipconfig: 'valida', 'ping-gateway': 'ok', 'ping-ext': 'ok', nslookup: 'fail' },
  GATEWAY_DOWN: { ipconfig: 'valida', 'ping-gateway': 'fail', 'ping-ext': 'fail', nslookup: 'ok' },
  DHCP_OR_LINK: { ipconfig: 'apipa', 'ping-gateway': 'fail', 'ping-ext': 'fail', nslookup: 'fail' },
  HEALTHY: { ipconfig: 'valida', 'ping-gateway': 'ok', 'ping-ext': 'ok', nslookup: 'ok' }
};
const TICKET = {
  DNS_DOWN: { sintomaId: 'no-abre-paginas', hipotesis: 'DNS_DOWN', accionId: 'reiniciar-servicio-dns',
    sintoma: 'La usuaria dice que no abre ninguna pagina web desde esta manana temprano',
    causa: JUST.DNS_DOWN,
    accion: 'Reinicie el servicio DNS del router y deje nota para escalar a N2 si recae',
    verificacion: 'Tras la correccion nslookup resuelve y la pagina carga en el navegador' },
  GATEWAY_DOWN: { sintomaId: 'hay-wifi-sin-internet', hipotesis: 'GATEWAY_DOWN', accionId: 'reiniciar-gateway',
    sintoma: 'El usuario dice que hay wifi pero no hay internet en ningun equipo de la oficina',
    causa: JUST.GATEWAY_DOWN,
    accion: 'Reinicie el gateway del router y deje nota para escalar al proveedor si recae',
    verificacion: 'Tras la correccion el ping por ip responde y la pagina carga en el navegador' },
  DHCP_OR_LINK: { sintomaId: 'sin-conexion-ip-rara', hipotesis: 'DHCP_OR_LINK', accionId: 'revisar-enlace-dhcp',
    sintoma: 'La usuaria dice que el equipo quedo sin conexion y la ip se ve rara esta manana',
    causa: JUST.DHCP_OR_LINK,
    accion: 'Revise el enlace y el servidor DHCP del router y renove la concesion del equipo',
    verificacion: 'Tras la correccion ipconfig muestra ip valida y la pagina carga en el navegador' }
};

/* ================= P0-01 filtración de la respuesta ================= */
let x = scenario('DNS_DOWN');
ok(x.sim.log.some(e => e.code === 'SERVICE_DOWN'), 'ANTES: el registro interno contiene SERVICE_DOWN — dns');
ok(Sim.observableLog(x.sim, 'autonomous').length === 0, 'AHORA: en autónoma ningún evento interno es observable');
ok(Sim.observableLog(x.sim, 'ticket').length === 0, 'AHORA: en ticket ningún evento interno es observable');
ok(Sim.observableLog(x.sim, 'guided').length === x.sim.log.length, 'en guiada el registro interno sí se muestra (didáctico)');
const obsLines = [
  ...Sim.ping(x.sim, 'google.com', 'es', { observable: true }).lines,
  ...Sim.nslookup(x.sim, 'google.com', 'es', { observable: true }).lines,
  ...Sim.nslookup(x.sim, 'google.com', 'pt', { observable: true }).lines
].join('\n');
ok(!/SERVICE_DOWN|DNS caído|DNS caído|falla DNS|gateway caído/.test(obsLines),
   'salidas observables ES/PT sin anotaciones que nombren la causa');
x = scenario('DHCP_OR_LINK');
const obsIp = Sim.ipconfig(x.sim, 'es', { observable: true }).lines.join('\n');
ok(obsIp.includes('169.254') && !obsIp.includes('APIPA'),
   'ipconfig observable muestra la IP cruda 169.254 sin interpretar «APIPA»');
x = scenario('GATEWAY_DOWN');
const obsGw = Sim.ping(x.sim, '8.8.8.8', 'pt', { observable: true }).lines.join('\n');
ok(!/gateway caído|sem saída/.test(obsGw), 'ping observable PT sin nombrar el gateway caído');

/* ================= P0-02 ticket incoherente (bicicleta) ================= */
const BICI_ES = 'La bicicleta de mi vecino tiene dos ruedas doradas y un asiento de cuero marrón.';
const BICI_PT = 'A bicicleta do meu vizinho tem duas rodas douradas e um assento de couro marrom.';
ok(legacyTicketPass({ sintoma: BICI_ES, causa: BICI_ES, accion: BICI_ES, verificacion: BICI_ES }),
   'ANTES: campos bicicleta superaban la rúbrica de texto (7/7 Violet)');
for (const [lang, bici, causa] of [
  ['ES', BICI_ES, 'El DNS funciona perfectamente y el ping por IP responde desde la computadora del usuario.'],
  ['PT', BICI_PT, 'O DNS funciona perfeitamente e o ping por IP responde desde o computador do usuário.']
]) {
  x = scenario('DNS_DOWN', 'ticket'); investigate(x); x.fix('reiniciar-servicio-dns'); x.run('nslookup google.com');
  const r = Ev.evaluateTicket(x.at, { ...TICKET.DNS_DOWN, sintoma: bici, accion: bici, verificacion: bici, causa });
  ok(!r.pass, 'AHORA ' + lang + ': ticket bicicleta + «DNS funciona perfectamente» no aprueba');
  ok(r.gates.some(g => g.startsWith('campo-irrelevante')), 'AHORA ' + lang + ': campos irrelevantes detectados');
  ok(r.gates.some(g => g.startsWith('campos-duplicados')), 'AHORA ' + lang + ': campos duplicados detectados');
  ok(r.gates.some(g => g.startsWith('causa-contradictoria')), 'AHORA ' + lang + ': causa contradictoria detectada');
}
/* Estructurado incoherente aunque el texto sea bueno */
x = scenario('DNS_DOWN', 'ticket'); investigate(x); x.fix('reiniciar-servicio-dns'); x.run('nslookup google.com');
let r = Ev.evaluateTicket(x.at, { ...TICKET.DNS_DOWN, hipotesis: 'GATEWAY_DOWN' });
ok(!r.pass && r.gates.includes('hipotesis-no-coherente'), 'hipótesis estructurada distinta de la evidencia no aprueba');
r = Ev.evaluateTicket(x.at, { ...TICKET.DNS_DOWN, sintomaId: 'impresora-no-imprime' });
ok(!r.pass && r.gates.includes('sintoma-estructurado-incoherente'), 'síntoma estructurado incoherente no aprueba');
r = Ev.evaluateTicket(x.at, { ...TICKET.DNS_DOWN, accionId: 'cambiar-impresora' });
ok(!r.pass && r.gates.includes('accion-estructurada-incoherente'), 'acción estructurada incoherente no aprueba');
/* Acción equivocada ejecutada no restablece ni verifica */
x = scenario('DNS_DOWN', 'ticket'); investigate(x);
ok(x.fix('cambiar-impresora').ok === false && !x.at.fixApplied, 'acción equivocada no cuenta como corrección aplicada');
x.run('nslookup google.com');
r = Ev.evaluateTicket(x.at, TICKET.DNS_DOWN);
ok(!r.pass && r.gates.includes('sin-verificacion-posterior'), 'sin corrección real no hay verificación que valga');

/* ================= P0-03 justificación contradictoria ================= */
for (const [lang, just] of [
  ['ES', 'El ping por IP responde y nslookup agota el tiempo, por tanto el problema es la impresora y descarto el DNS.'],
  ['PT', 'O ping por IP responde e nslookup esgota o tempo, portanto o problema é a impressora e descarto o DNS.']
]) {
  x = scenario('DNS_DOWN'); investigate(x);
  const s = Ev.submitAutonomous(x.at, 'DNS_DOWN', just, { observados: OBS.DNS_DOWN });
  ok(s.status === 'blocked-justification' && !s.accredited && !x.at.closed,
     'AHORA ' + lang + ': concluir impresora y descartar DNS no acredita');
}
/* Declaración de observados falsa bloquea sin revelar */
x = scenario('DNS_DOWN'); investigate(x);
let s = Ev.submitAutonomous(x.at, 'DNS_DOWN', JUST.DNS_DOWN,
  { observados: { ...OBS.DNS_DOWN, nslookup: 'ok' } });
ok(s.status === 'blocked-observation' && !s.accredited && !x.at.closed,
   'declarar nslookup OK cuando el registro dice falla bloquea el envío');
/* Predicciones: hipótesis contradicha por lo observado no acredita */
x = scenario('DNS_DOWN'); investigate(x);
const pred = Ev.predictionsCheck(x.at, 'HEALTHY');
ok(pred.contradicted.includes('nslookup-ok'), 'esperado vs observado: HEALTHY contradicha por nslookup-fail');

/* ================= P0-04 transferencia de competencias ================= */
ok(legacyCompGateway(true, 'GATEWAY_DOWN'), 'ANTES: generar GATEWAY acreditaba gateway sin resolverlo');
const history = Ev.createHistory();
x = scenario('DNS_DOWN'); investigate(x);
s = Ev.submitAutonomous(x.at, 'DNS_DOWN', JUST.DNS_DOWN, { observados: OBS.DNS_DOWN });
ok(s.accredited, 'autónoma DNS legítima acredita');
Ev.recordOutcome(history, x.at, s);
let ev = Ev.competencyEvidence(history);
ok((ev['comp-dns-vs-ip'] || []).length === 1, 'competencia DNS evidenciada por el intento completado');
const gwAttempt = Ev.createAttempt('GATEWAY_DOWN', 'autonomous', 'escenario-generado');
ev = Ev.competencyEvidence(history);
ok(!ev['comp-gateway-lan'], 'AHORA: generar/abrir GATEWAY_DOWN no acredita gateway');
x = scenario('GATEWAY_DOWN'); investigate(x);
s = Ev.submitAutonomous(x.at, 'GATEWAY_DOWN', JUST.GATEWAY_DOWN, { observados: OBS.GATEWAY_DOWN });
Ev.recordOutcome(history, x.at, s);
ev = Ev.competencyEvidence(history);
ok((ev['comp-gateway-lan'] || []).some(l => l.includes(x.at.id)),
   'gateway solo se evidencia tras resolver su propio intento');

/* ================= P0-05 reinicio / interferencias ================= */
x = scenario('DNS_DOWN'); investigate(x);
Ev.invalidateAttempt(x.at, 'reinicio-simulador');
s = Ev.submitAutonomous(x.at, 'DNS_DOWN', JUST.DNS_DOWN, { observados: OBS.DNS_DOWN });
ok(s.status === 'invalidated' && !s.accredited, 'AHORA: reiniciar invalida el intento y sus evidencias');
ok(Ev.recordCommand(x.at, 'ipconfig', Sim.ipconfig(x.sim), {}) === null,
   'no se registran comandos en un intento invalidado');
/* Evidencia reunida con estado sano no prueba el incidente */
x = scenario('DNS_DOWN');
const healthySim = Sim.createSim(); Sim.connect(healthySim);
for (const cmd of ['ipconfig', 'ping 8.8.8.8', 'nslookup google.com']) {
  const p = cmd.split(/\s+/);
  const res = p[0] === 'ipconfig' ? Sim.ipconfig(healthySim)
    : p[0] === 'ping' ? Sim.ping(healthySim, p[1]) : Sim.nslookup(healthySim, p[1]);
  Ev.recordCommand(x.at, cmd, res, { scenarioId: x.at.scenarioId, mode: x.at.mode,
    simState: { dhcpUp: true, dnsUp: true, gatewayUp: true, configKind: 'dhcp' } });
}
ok(!Ev.hasRequiredEvidence(x.at), 'evidencia de red sana no cuenta para el incidente DNS_DOWN');
s = Ev.submitAutonomous(x.at, 'DNS_DOWN', JUST.DNS_DOWN, { observados: OBS.DNS_DOWN });
ok(s.status === 'blocked-evidence' && !s.accredited, 'con evidencia de otro estado no se puede acreditar');
/* Interferencia entre modos y escenarios */
x = scenario('DNS_DOWN', 'autonomous');
ok(Ev.recordCommand(x.at, 'ipconfig', Sim.ipconfig(x.sim),
  { scenarioId: x.at.scenarioId, mode: 'guided', simState: x.snapshot() }) === null,
  'comando de modo guiado no entra en el intento autónomo');
ok(Ev.recordCommand(x.at, 'ipconfig', Sim.ipconfig(x.sim),
  { scenarioId: 'otro-escenario', mode: 'autonomous', simState: x.snapshot() }) === null,
  'comando de otro escenario no entra en el intento');
ok(x.at.commands.length === 0, 'el intento sigue sin evidencias ajenas');

/* ================= P1-01 generador de tickets ================= */
let ticketKinds = new Set();
for (const prev of [null, 'DNS_DOWN', 'GATEWAY_DOWN', 'DHCP_OR_LINK', 'HEALTHY'])
  for (let i = 0; i < 50; i++) ticketKinds.add(Ev.nextTicketIncident(prev, () => i / 50));
ok(!ticketKinds.has('HEALTHY') && ticketKinds.size === 3,
   'AHORA: nextTicketIncident nunca genera HEALTHY (solo las 3 averías)');
ok(Ev.nextTicketIncident('DNS_DOWN', () => 0) !== 'DNS_DOWN', 'el ticket siguiente es distinto del anterior');

/* ================= Caminos legítimos deterministas ================= */
for (const kind of Ev.KINDS) {
  x = scenario(kind); investigate(x);
  s = Ev.submitAutonomous(x.at, kind, JUST[kind], { observados: OBS[kind] });
  ok(s.accredited, 'autónoma legítima ' + kind + ' acredita con evidencia+declaración+justificación');
}
for (const kind of Ev.FAULT_KINDS) {
  x = scenario(kind, 'ticket'); investigate(x);
  ok(x.fix(TICKET[kind].accionId).ok, 'acción correctiva estructurada ' + kind + ' se ejecuta');
  x.run('nslookup google.com'); x.run('ping 8.8.8.8'); x.run('ipconfig');
  r = Ev.evaluateTicket(x.at, TICKET[kind]);
  ok(r.pass && r.score === 7, 'ticket legítimo ' + kind + ' aprueba 7/7 (gates: ' + r.gates.join(',') + ')');
}
/* Justificación PT legítima acredita */
x = scenario('DNS_DOWN'); investigate(x);
s = Ev.submitAutonomous(x.at, 'DNS_DOWN',
  'Falha o DNS: o ping por IP responde mas nslookup esgota o tempo, a resolução de nomes está caída',
  { observados: OBS.DNS_DOWN });
ok(s.accredited, 'autónoma legítima en PT acredita');

console.log('\nResultado Etapa 1.2: ' + pass + ' pasan, ' + fail + ' fallan (' + (pass + fail) + ' aserciones)');
if (fail) { console.error('Fallos:', failures.join(' | ')); process.exit(1); }
