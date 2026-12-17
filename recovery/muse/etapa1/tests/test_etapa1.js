/* NExys V14 Etapa 1 — tests Node sin dependencias.
   Ejecutar: node tests/test_etapa1.js  (desde la raíz de la etapa o cualquier cwd) */
'use strict';
const fs = require('fs');
const path = require('path');
const Sim = require(path.join(__dirname, '..', 'demo', 'sim.js'));
const modelo = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'modelo', 'leccion-modelo.json'), 'utf8'));
const registro = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'modelo', 'registro-ids.json'), 'utf8'));

let pass = 0, fail = 0; const failures = [];
function ok(cond, name) { if (cond) { pass++; } else { fail++; failures.push(name); console.error('FAIL:', name); } }
function codes(s) { return s.log.map(e => e.code); }
function has(s, code) { return codes(s).includes(code); }

/* ---------- DHCP / DORA ---------- */
let s = Sim.createSim();
Sim.connect(s);
ok(has(s, 'DHCP_DISCOVER') && has(s, 'DHCP_OFFER') && has(s, 'DHCP_REQUEST') && has(s, 'DHCP_ACK'), 'DORA completo');
ok(codes(s).indexOf('DHCP_DISCOVER') < codes(s).indexOf('DHCP_OFFER') &&
   codes(s).indexOf('DHCP_OFFER') < codes(s).indexOf('DHCP_REQUEST') &&
   codes(s).indexOf('DHCP_REQUEST') < codes(s).indexOf('DHCP_ACK'), 'DORA en orden');
ok(s.config.ip === '192.168.1.50' && s.config.gateway === '192.168.1.1' && s.config.dns === '192.168.1.1', 'concesión IP/gw/DNS');
ok(s.config.t1At === 60 && s.config.t2At === 105 && s.config.expiresAt === 120, 'T1=50% T2=87.5% expiración (lease 120)');

/* Apagar DHCP NO quita concesión válida */
Sim.setService(s, 'dhcp', false);
Sim.advance(s, 30); // t=30 < T1
ok(Sim.hasValidLease(s) && s.config.ip === '192.168.1.50', 'concesión sobrevive a caída DHCP');
ok(Sim.ping(s, '8.8.8.8').ok, 'con DHCP caído y lease vivo, internet por IP sigue');

/* T1 sin servidor: conserva IP; T2 broadcast; expiración -> APIPA */
Sim.advance(s, 30); // t=60 = T1
ok(has(s, 'T1_RENEW_UNICAST') && has(s, 'T1_NO_ACK'), 'T1 unicast sin ACK');
ok(s.config.kind === 'dhcp' && s.config.ip === '192.168.1.50', 'tras T1 fallido conserva IP');
Sim.advance(s, 45); // t=105 = T2
ok(has(s, 'T2_REBIND_BROADCAST') && has(s, 'T2_NO_ACK'), 'T2 rebind broadcast sin ACK');
ok(s.config.kind === 'dhcp', 'tras T2 fallido conserva IP hasta expirar');
Sim.advance(s, 15); // t=120 = expiración
ok(has(s, 'LEASE_EXPIRED') && s.config.kind === 'apipa', 'expiración -> APIPA');
ok(/^169\.254\./.test(s.config.ip) && s.config.gateway === null && s.config.dns === null, 'APIPA 169.254.x.x sin gateway/DNS');
ok(!Sim.ping(s, '192.168.1.1').ok && !Sim.ping(s, '8.8.8.8').ok && !Sim.nslookup(s, 'google.com').ok, 'APIPA aislado: gateway/internet/DNS fallan');

/* Renovación T1 exitosa extiende el lease */
s = Sim.createSim(); Sim.connect(s); Sim.advance(s, 60);
ok(has(s, 'T1_RENEW_UNICAST') && s.config.obtainedAt === 60 && s.config.expiresAt === 180, 'T1 con servidor renueva lease');
ok(s.config.phase === 'bound', 'tras renovar vuelve a bound');

/* T2 exitoso si DHCP vuelve entre T1 y T2 */
s = Sim.createSim(); Sim.connect(s);
Sim.setService(s, 'dhcp', false); Sim.advance(s, 60);      // T1 falla
Sim.setService(s, 'dhcp', true); Sim.advance(s, 45);      // T2 rebind ok
ok(has(s, 'T2_REBIND_BROADCAST') && s.config.obtainedAt === 105 && s.config.expiresAt === 225, 'T2 rebind con servidor renueva');

/* Conectar sin DHCP -> APIPA; al volver DHCP, reintento recupera lease */
s = Sim.createSim(); Sim.setService(s, 'dhcp', false); Sim.connect(s);
ok(s.config.kind === 'apipa' && has(s, 'DHCP_NO_OFFER'), 'conectar sin DHCP -> APIPA');
Sim.setService(s, 'dhcp', true); Sim.advance(s, 30);
ok(s.config.kind === 'dhcp' && s.config.ip === '192.168.1.50', 'reintento desde APIPA recupera concesión');

/* ---------- DNS != IP ---------- */
s = Sim.createSim(); Sim.connect(s); Sim.setService(s, 'dns', false);
ok(Sim.ping(s, '8.8.8.8').ok, 'DNS caído: ping IP ok');
const pName = Sim.ping(s, 'google.com');
ok(!pName.ok && pName.reason === 'DNS_DOWN', 'DNS caído: ping por nombre falla (DNS_DOWN)');
ok(!Sim.nslookup(s, 'google.com').ok, 'DNS caído: nslookup falla');
ok(Sim.ping(s, '192.168.1.1').ok, 'DNS caído: gateway sigue ok');

/* ---------- Gateway caído: LAN ok, internet no ---------- */
s = Sim.createSim(); Sim.connect(s); Sim.setService(s, 'gateway', false);
ok(Sim.ping(s, '192.168.1.10').ok, 'gateway caído: LAN (impresora) ok');
ok(!Sim.ping(s, '192.168.1.1').ok, 'gateway caído: ping gateway falla');
ok(!Sim.ping(s, '8.8.8.8').ok, 'gateway caído: internet por IP falla');
const pGw = Sim.ping(s, 'google.com');
ok(!pGw.ok && pGw.reason === 'GATEWAY_DOWN', 'gateway caído: nombre resuelve pero sin salida');
ok(Sim.nslookup(s, 'google.com').ok, 'gateway caído: DNS local sigue resolviendo');

/* ---------- Sano + ipconfig ---------- */
s = Sim.createSim(); Sim.connect(s);
ok(Sim.ping(s, 'google.com').ok && Sim.nslookup(s, 'google.com').ok && Sim.diagnose(s) === 'HEALTHY', 'red sana');
ok(Sim.ipconfig(s).lines.join('\n').includes('192.168.1.50'), 'ipconfig muestra la IP');
Sim.setService(s, 'dns', false);
ok(Sim.diagnose(s) === 'DNS_DOWN', 'diagnose DNS_DOWN');

/* ---------- Modelo: paridad ES/PT total ---------- */
let pares = 0, incompletos = [];
(function walk(o, ruta) {
  if (Array.isArray(o)) return o.forEach((v, i) => walk(v, ruta + '[' + i + ']'));
  if (o && typeof o === 'object') {
    const hasEs = 'es' in o, hasPt = 'pt' in o;
    if (hasEs || hasPt) {
      pares++;
      if (!(typeof o.es === 'string' && o.es.trim() && typeof o.pt === 'string' && o.pt.trim()))
        incompletos.push(ruta);
    }
    Object.keys(o).forEach(k => walk(o[k], ruta + '.' + k));
  }
})(modelo, 'modelo');
ok(incompletos.length === 0, 'paridad ES/PT: todo {es,pt} completo (' + pares + ' pares)' + (incompletos.length ? ' incompletos: ' + incompletos.join(',') : ''));
ok(pares >= 120, 'cobertura bilingüe amplia: ' + pares + ' pares es/pt');

/* ---------- IDs únicos y estables ---------- */
const ids = registro.entidades.map(e => e.id);
ok(new Set(ids).size === ids.length, 'IDs únicos en registro (' + ids.length + ')');
ok(modelo.meta.id === 'cero-internet' && modelo.meta.sourceLessonId === 'cero-internet', 'ID lección conservado: cero-internet');
ok(modelo.simulacion.id === 'sim-dhcp-dns-gateway', 'ID simulador sim-dhcp-dns-gateway');
const secIds = [...modelo.contenido.seccionesOriginales, ...modelo.contenido.teoriaProgresiva].map(x => x.id);
ok(secIds.every((id, i) => id === 'sec-cero-internet-' + String(i + 1).padStart(2, '0')), 'IDs secciones sec-cero-internet-01..');
const qIds = [...modelo.evaluacion.preguntasOriginales, ...modelo.evaluacion.preguntasAutonomas].map(x => x.id);
ok(qIds.every((id, i) => id === 'q-cero-internet-' + String(i + 1).padStart(2, '0')), 'IDs preguntas q-cero-internet-01..');
ok(ids.every(id => /^[a-z0-9-]+$/.test(id)), 'IDs minúsculas ASCII con guiones');
ok(secIds.concat(qIds).every(id => ids.includes(id)), 'toda sección/pregunta del modelo está en el registro');

/* ---------- Evaluación ---------- */
const preguntas = [...modelo.evaluacion.preguntasOriginales, ...modelo.evaluacion.preguntasAutonomas];
ok(modelo.evaluacion.preguntasOriginales.length === 4, '4 preguntas originales conservadas');
ok(preguntas.every(q => Number.isInteger(q.correct) && q.correct >= 0 && q.correct < q.options.length), 'correct en rango en todas');
ok(preguntas.every(q => q.options.length >= 3 && q.explanation.es && q.explanation.pt), 'opciones y explicación ES/PT');
const comps = modelo.evaluacion.competencias;
ok(comps.length >= 4 && comps.every(c => c.id.startsWith('comp-') && c.criterios.length >= 1 && c.evidencias.length >= 1),
   'competencias comp-* con criterios y evidencias (' + comps.length + ')');
ok(preguntas.every(q => comps.some(c => c.id === q.competencia)), 'cada pregunta mapea a una competencia');
ok(modelo.evaluacion.rubricaTicket.length >= 4, 'rúbrica de ticket presente');
ok(modelo.progreso.esquema.sinDatosPersonales === true, 'progreso sin datos personales');
ok(modelo.contenido.seccionesOriginales.length === 2 &&
   modelo.contenido.seccionesOriginales.every(x => x.sourceLessonId === 'cero-internet'), '2 secciones originales citadas');
ok(modelo.meta.fuente.sha256 === '2c6b354de75b73611b09ccb2ff07d0980a42536d24fff3a678ab65f41eaef210', 'SHA fuente registrado');

console.log('\nResultado: ' + pass + ' pasan, ' + fail + ' fallan (' + (pass + fail) + ' aserciones)');
if (fail) { console.error('Fallos:', failures.join(' | ')); process.exit(1); }
