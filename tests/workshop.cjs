const fs = require('fs'), path = require('path'), vm = require('vm');

function makeEl(id) {
  const el = { id: id || '', children: [], style: {}, dataset: {}, value: '',
    textContent: '', className: '', scrollTop: 0, scrollHeight: 0,
    classList: { _s: new Set(),
      add(c) { this._s.add(c); }, remove(c) { this._s.delete(c); },
      toggle(c, on) { on ? this._s.add(c) : this._s.delete(c); },
      contains(c) { return this._s.has(c); } },
    scrollIntoView() {}, querySelectorAll() { return []; } };
  let html = '';
  Object.defineProperty(el, 'innerHTML', {
    get() { return html; },
    set(v) { html = v; registerFromHtml(v); } });
  return el;
}
const byId = {}, dataEls = { diag: [], quiz: [], cmd: [], adv: [] };
function registerFromHtml(html) {
  for (const m of html.matchAll(/ id="([^"]+)"/g))
    if (!byId[m[1]]) byId[m[1]] = makeEl(m[1]);
  const scan = (attr, key) => {
    dataEls[key] = [...html.matchAll(new RegExp('data-' + attr + '="([^"]+)"', 'g'))]
      .map(m => { const e = makeEl(); e.dataset[attr] = m[1]; return e; });
  };
  if (html.includes('data-diag=')) scan('diag', 'diag');
  if (html.includes('data-quiz=')) scan('quiz', 'quiz');
  if (html.includes('data-cmd=')) scan('cmd', 'cmd');
  if (html.includes('data-adv=')) scan('adv', 'adv');
}
const documentStub = {
  documentElement: {},
  getElementById(id) { if (!byId[id]) byId[id] = makeEl(id); return byId[id]; },
  querySelectorAll(sel) {
    if (sel === '.node') return ['node-pc', 'node-svc', 'node-gw', 'node-net'].map(id => documentStub.getElementById(id));
    if (sel.startsWith('[data-diag^=')) return dataEls.diag.filter(e => e.dataset.diag.startsWith('auto:'));
    if (sel === '[data-diag]') return dataEls.diag;
    if (sel === '[data-quiz]') return dataEls.quiz;
    if (sel === '[data-cmd]') return dataEls.cmd;
    if (sel === '[data-adv]') return dataEls.adv;
    return [];
  }
};
const assert = require('node:assert/strict');
let Workshop, persisted, writes=0;
const sandbox={console,setInterval,clearInterval,HTMLElement:class {
  attachShadow(){return documentStub}
},customElements:{define(name,ctor){Workshop=ctor}},
s:{lang:'es'},save(){persisted=JSON.stringify(sandbox.s);writes++}};
documentStub.addEventListener=()=>{};
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(__dirname,'../frontend/network-workshop.js'),'utf8'),sandbox);
const widget=new Workshop();
widget.connectedCallback();
assert.equal(writes,0);
let pass = 0, fail = 0;
const ok = (c, n) => { if (c) pass++; else { fail++; console.error('FAIL:', n); } };
const $ = id => documentStub.getElementById(id);
const click = el => el.onclick && el.onclick.call(el, { preventDefault() {} });
function runCmd(cmd) { $('term-in').value = cmd; $('term-form').onsubmit({ preventDefault() {} }); }

/* Render + idioma */
ok($('app').innerHTML.includes('id="resolver"') && $('app').innerHTML.includes('id="documentar"'), 'render con secciones');
click($('lang-pt')); ok($('h-title').textContent.includes('Do zero'), 'render PT');
click($('lang-es')); ok($('h-title').textContent.includes('Desde cero'), 'render ES de vuelta');

/* Autónoma: sin evidencia no envía; controles ocultos */
click($('btn-auto'));
ok($('svc-dns').style.display === 'none', 'interruptores de avería ocultos en autónoma');
ok(!$('term').innerHTML.includes('SERVICE_DOWN'), 'P0-01: la terminal no filtra SERVICE_DOWN en autónoma');
const diagBtn = k => dataEls.diag.find(e => e.dataset.diag === 'auto:' + k);
click(diagBtn('DNS_DOWN'));
$('auto-just').value = 'Falla el DNS: el ping por ip responde pero nslookup agota el tiempo de espera';
click($('btn-auto-submit'));
ok($('auto-feedback').innerHTML.includes('Investigación insuficiente'), 'autónoma sin comandos bloqueada en la demo');

/* Investigar de verdad y enviar (el incidente es aleatorio: se diagnostica
   por la evidencia de la terminal, como haría el alumno) */
runCmd('ipconfig'); runCmd('ping 192.168.1.10'); runCmd('ping 192.168.1.1');
runCmd('ping 8.8.8.8'); runCmd('nslookup google.com');
const term = $('term').innerHTML;
let kind, just;
if (term.includes('169.254')) { kind = 'DHCP_OR_LINK';
  just = 'Sin concesion DHCP: ipconfig muestra 169.254 apipa autoconfigurada y el ping falla sin ruta'; }
else if (term.includes('agotó')) { kind = 'DNS_DOWN';
  just = 'Falla el DNS: el ping por ip responde pero nslookup agota el tiempo, no resuelve nombres'; }
else if (term.includes('Tiempo de espera agotado')) { kind = 'GATEWAY_DOWN';
  just = 'Falla el gateway: la impresora responde en la lan pero el gateway no responde y no hay salida'; }
else { kind = 'HEALTHY';
  just = 'Red sana: ipconfig muestra ip valida, el ping por ip responde y nslookup resuelve el nombre'; }
const OBS = {
  DNS_DOWN: ['valida', 'ok', 'ok', 'fail'], GATEWAY_DOWN: ['valida', 'fail', 'fail', 'ok'],
  DHCP_OR_LINK: ['apipa', 'fail', 'fail', 'fail'], HEALTHY: ['valida', 'ok', 'ok', 'ok'] }[kind];
$('obs-ipconfig').value = OBS[0]; $('obs-ping-gateway').value = OBS[1];
$('obs-ping-ext').value = OBS[2]; $('obs-nslookup').value = OBS[3];
click(diagBtn(kind)); $('auto-just').value = just;
click($('btn-auto-submit'));
ok($('auto-feedback').innerHTML.includes('acreditada'), 'autónoma legítima acredita en la demo (' + kind + ')');
ok($('svc-dns').style.display !== 'none', 'controles visibles tras cerrar el intento');

/* Ticket: relleno rechazado; legítimo aprobado */
click($('btn-ticket-load'));
ok(!$('term').innerHTML.includes('SERVICE_DOWN'), 'P0-01: la terminal no filtra SERVICE_DOWN en ticket');
runCmd('ipconfig'); runCmd('ping 192.168.1.10'); runCmd('ping 192.168.1.1');
runCmd('ping 8.8.8.8'); runCmd('nslookup google.com');
ok($('tk-evidencia').value.includes('ipconfig'), 'evidencias del ticket se registran solas');
ok(!/DNS_DOWN|GATEWAY_DOWN|DHCP_OR_LINK/.test($('tk-evidencia').value),
   'P0-01: las evidencias no muestran códigos internos de avería');
$('tk-sintoma-id').value = 'no-abre-paginas'; $('tk-hipotesis').value = 'DNS_DOWN';
$('tk-accion-id').value = 'reiniciar-servicio-dns';
$('tk-sintoma').value = 'ping dns ping dns ping dns ping dns ping dns ping dns';
$('tk-causa').value = 'dns ping dns ping dns ping dns ping dns ping dns ping';
$('tk-accion').value = 'ping dns ping dns ping dns ping dns ping dns ping dns';
$('tk-verificacion').value = 'ping dns ping dns ping dns ping dns ping dns ping dns';
click($('btn-ticket'));
ok($('ticket-feedback').innerHTML.includes('NO APROBADO'), 'ticket de relleno rechazado en la demo');
const t2 = $('term').innerHTML;
let causa, tkKind;
if (t2.includes('169.254')) { tkKind = 'DHCP_OR_LINK';
  causa = 'Sin concesion DHCP: ipconfig muestra 169.254 apipa autoconfigurada y el ping falla sin ruta alguna'; }
else if (t2.includes('agotó')) { tkKind = 'DNS_DOWN';
  causa = 'Falla el DNS: el ping por ip responde pero nslookup agota el tiempo, la resolucion de nombres esta caida'; }
else { tkKind = 'GATEWAY_DOWN';
  causa = 'Falla el gateway: la impresora responde en la lan pero el gateway no responde y no hay salida a internet'; }
const TK = {
  DNS_DOWN: ['no-abre-paginas', 'reiniciar-servicio-dns', 'Reinicie el servicio DNS del router y deje nota para escalar a N2 si recae'],
  GATEWAY_DOWN: ['hay-wifi-sin-internet', 'reiniciar-gateway', 'Reinicie el gateway del router y deje nota para escalar al proveedor si recae'],
  DHCP_OR_LINK: ['sin-conexion-ip-rara', 'revisar-enlace-dhcp', 'Revise el enlace y el servidor DHCP del router y renove la concesion del equipo']
}[tkKind];
$('tk-sintoma-id').value = TK[0]; $('tk-hipotesis').value = tkKind; $('tk-accion-id').value = TK[1];
$('tk-sintoma').value = 'La usuaria dice que no abre ninguna pagina web desde esta manana temprano';
$('tk-causa').value = causa;
$('tk-accion').value = TK[2];
$('tk-verificacion').value = 'Tras la correccion comprobe con comandos y la pagina ya carga en el navegador';
click($('btn-ticket'));
ok($('ticket-feedback').innerHTML.includes('sin verificación') || $('ticket-feedback').innerHTML.includes('Sin verificación'),
   'ticket sin verificación posterior no aprueba en la demo');
click($('btn-ticket-fix'));
runCmd('nslookup google.com'); runCmd('ping 8.8.8.8'); runCmd('ipconfig');
click($('btn-ticket'));
ok($('ticket-feedback').innerHTML.includes('APROBADO') && !$('ticket-feedback').innerHTML.includes('NO APROBADO'),
   'ticket legítimo con verificación aprueba en la demo');

/* P0-05: reiniciar invalida el intento autónomo abierto */
click($('btn-auto'));
runCmd('ipconfig'); runCmd('ping 8.8.8.8'); runCmd('nslookup google.com');
click(diagBtn('DNS_DOWN'));
$('auto-just').value = 'Falla el DNS: el ping por ip responde pero nslookup agota el tiempo de espera';
click($('btn-reset'));
click($('btn-auto-submit'));
ok($('auto-feedback').innerHTML.includes('invalidado'),
   'P0-05: tras reiniciar, el intento anterior no puede acreditar');

console.log('\nSmoke demo: ' + pass + ' pasan, ' + fail + ' fallan');
if (fail) process.exit(1);
assert.ok(writes>0);
const state=JSON.parse(persisted);
assert.ok(state.networkWorkshop.outcomes.some(o=>o.mode==='ticket'&&o.pass));
widget.disconnectedCallback();
sandbox.s={...state,lang:'pt'};
const reopened=new Workshop();
reopened.connectedCallback();
assert.equal(reopened.lang,'pt');
assert.match($('comps').innerHTML,/ticket:/);
reopened.disconnectedCallback();
