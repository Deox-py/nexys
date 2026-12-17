/* NExys V14 Etapa 1 — demo autónoma (sin servidor/CDN). Lógica en sim.js (sin DOM).
   El modelo canónico vive en ../modelo/leccion-modelo.json; aquí se incrusta el
   contenido visible porque file:// no permite fetch del JSON. */
'use strict';
var Sim = window.NexysSim;
var Ev = window.NexysEval;
var lang = 'es';
function t(o) { return o[lang]; }
function T(es, pt) { return { es: es, pt: pt }; }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

var UI = {
  title: T('Desde cero: IP, máscara, gateway, DHCP y DNS', 'Do zero: IP, máscara, gateway, DHCP e DNS'),
  tagline: T('Lección modelo V14 sobre la lección original «cero-internet». Teoría progresiva, diagrama, simulador con reloj acelerado, práctica guiada y autónoma, ticket documentado y evaluación por competencias (sin XP).',
             'Lição modelo V14 sobre a lição original «cero-internet». Teoria progressiva, diagrama, simulador com relógio acelerado, prática guiada e autônoma, ticket documentado e avaliação por competências (sem XP).'),
  stages: [T('Comprender', 'Compreender'), T('Visualizar', 'Visualizar'), T('Experimentar', 'Experimentar'),
           T('Resolver', 'Resolver'), T('Documentar', 'Documentar'), T('Dominar', 'Dominar')],
  stagesNote: T('Son objetivos de aprendizaje, no una plantilla rígida.', 'São objetivos de aprendizagem, não um modelo rígido.'),
  foot: T('Demo autónoma sin servidor ni CDN. Simplificaciones: lease de 120 s simulados, un cliente/servidor, sin relay ni caché DNS detallada. Ver docs/DECISIONES-LIMITACIONES.md.',
          'Demo autônoma sem servidor nem CDN. Simplificações: lease de 120 s simulados, um cliente/servidor, sem relay nem cache DNS detalhado. Ver docs/DECISIONES-LIMITACIONES.md.')
};

var THEORY = [
  { h: T('3 · IP y máscara: tu dirección y tu barrio', '3 · IP e máscara: seu endereço e seu bairro'),
    p: [T('La IP (192.168.1.50) es tu número de casa. La máscara 255.255.255.0 (/24) dice qué parte es la red (192.168.1) y qué parte el equipo (.50): caben 254 equipos útiles; .0 nombra la red y .255 es broadcast.',
          'O IP (192.168.1.50) é seu número de casa. A máscara 255.255.255.0 (/24) diz qual parte é a rede (192.168.1) e qual o equipamento (.50): cabem 254 equipamentos úteis; .0 nomeia a rede e .255 é broadcast.'),
        T('Si el destino está en tu red (impresora .10) hablas directo; si está fuera, entregas el paquete al gateway. Por eso con el gateway caído la LAN vive pero internet no.',
          'Se o destino está na sua rede (impressora .10) você fala direto; se está fora, entrega o pacote ao gateway. Por isso com o gateway caído a LAN vive mas a internet não.')] },
  { h: T('4 · Gateway: la puerta de salida de la LAN', '4 · Gateway: a porta de saída da LAN'),
    p: [T('El gateway (router, 192.168.1.1) es la única puerta entre tu LAN e internet. Síntoma de caída: ping a la impresora ok, ping al gateway y a 8.8.8.8 fallan — «hay Wi-Fi pero no hay internet».',
          'O gateway (roteador, 192.168.1.1) é a única porta entre sua LAN e a internet. Sintoma de queda: ping para a impressora ok, ping para o gateway e 8.8.8.8 falham — «tem Wi-Fi mas não tem internet».')] },
  { h: T('5 · DHCP y DORA: cómo consigues IP sin configurar nada', '5 · DHCP e DORA: como você consegue IP sem configurar nada'),
    p: [T('Discover (broadcast: «¿alguien me configura?») → Offer (IP + máscara + gateway + DNS + tiempo de concesión) → Request (acepto) → Ack (confirmado).',
          'Discover (broadcast: «alguém me configura?») → Offer (IP + máscara + gateway + DNS + tempo de concessão) → Request (aceito) → Ack (confirmado).'),
        T('La concesión expira. En T1 = 50% renuevas por unicast con tu servidor; en T2 = 87.5% haces rebind por broadcast a cualquiera; si nadie responde y expira, caes a APIPA 169.254.x.x sin gateway ni DNS.',
          'A concessão expira. Em T1 = 50% você renova por unicast com seu servidor; em T2 = 87,5% faz rebind por broadcast para qualquer um; se ninguém responde e expira, cai para APIPA 169.254.x.x sem gateway nem DNS.'),
        T('Clave: apagar el DHCP no quita una concesión vigente. Solo sufren los equipos nuevos y los que llegan a renovar/expirar.',
          'Chave: desligar o DHCP não tira uma concessão vigente. Só sofrem equipamentos novos e os que chegam a renovar/expirar.')] },
  { h: T('6 · DNS: la agenda de nombres (no es internet)', '6 · DNS: a agenda de nomes (não é a internet)'),
    p: [T('El DNS traduce google.com → IP antes de conectar. Caído: ping 8.8.8.8 ok, ping google.com «no se pudo encontrar el host», nslookup agota el tiempo. Hay internet por número; fallan los nombres.',
          'O DNS traduz google.com → IP antes de conectar. Caído: ping 8.8.8.8 ok, ping google.com «não foi possível encontrar o host», nslookup esgota o tempo. Há internet por número; falham os nomes.')] },
  { h: T('7 · Diagnóstico ordenado N1: el primer paso que falla es el culpable', '7 · Diagnóstico ordenado N1: o primeiro passo que falha é o culpado'),
    p: [T('ipconfig (¿IP válida o 169.254.x.x?) → ping gateway → ping 8.8.8.8 → nslookup. El primer paso que falla es el culpable. Documenta cada evidencia: eso es un ticket útil.',
          'ipconfig (IP válido ou 169.254.x.x?) → ping gateway → ping 8.8.8.8 → nslookup. O primeiro passo que falha é o culpado. Documente cada evidência: isso é um ticket útil.')] }
];

var QUIZ = [ // 4 originales (cero-internet) + 4 autónomas V14 — sincronizado con modelo/leccion-modelo.json (tests/verificar_paridad.js)
  { q: T('«Hay Wi-Fi pero no hay internet». ¿Qué significa?', '«Tem Wi-Fi mas não tem internet». O que significa?'),
    o: [T('El Wi-Fi está roto', 'O Wi-Fi está quebrado'), T('La LAN vive pero la salida (proveedor/router) cayó', 'A LAN vive mas a saída (provedor/roteador) caiu'), T('El PC no tiene RAM', 'O PC não tem RAM'), T('El DNS borró la web', 'O DNS apagou o site')], c: 1,
    e: T('Conectado a la red local ≠ conectado al mundo: falta la salida.', 'Conectado à rede local ≠ conectado ao mundo: falta a saída.'), comp: 'comp-diagnostico-ordenado' },
  { q: T('¿Quién te entrega IP, gateway y DNS al conectarte?', 'Quem entrega IP, gateway e DNS ao conectar?'),
    o: [T('El DNS', 'O DNS'), T('El DHCP', 'O DHCP'), T('El navegador', 'O navegador'), T('El switch', 'O switch')], c: 1,
    e: T('DHCP es el recepcionista de la red.', 'DHCP é o recepcionista da rede.'), comp: 'comp-diagnostico-ordenado' },
  { q: T('ping 8.8.8.8 funciona pero google.com no abre. ¿Culpable?', 'ping 8.8.8.8 funciona mas google.com não abre. Culpado?'),
    o: [T('El cable', 'O cabo'), T('El gateway', 'O gateway'), T('El DNS', 'O DNS'), T('La RAM', 'A RAM')], c: 2,
    e: T('Hay conectividad por número; falla la agenda de nombres.', 'Há conectividade por número; falha a agenda de nomes.'), comp: 'comp-diagnostico-ordenado' },
  { q: T('¿Cuál es el primer paso del diagnóstico de red N1?', 'Qual é o primeiro passo do diagnóstico de rede N1?'),
    o: [T('Reinstalar Windows', 'Reinstalar o Windows'), T('Verificar si el equipo tiene IP válida (ipconfig)', 'Verificar se o equipamento tem IP válido (ipconfig)'), T('Llamar al proveedor', 'Ligar para o provedor'), T('Cambiar el router', 'Trocar o roteador')], c: 1,
    e: T('Sin IP válida no hay nada más que probar: empieza por ipconfig.', 'Sem IP válido não há mais nada para testar: comece pelo ipconfig.'), comp: 'comp-diagnostico-ordenado' },
  { q: T('El servidor DHCP se apaga a las 10:00. Tu PC obtuvo concesión a las 09:00 por 4 horas. A las 10:05, ¿qué pasa con tu IP?', 'O servidor DHCP desliga às 10:00. Seu PC obteve concessão às 09:00 por 4 horas. Às 10:05, o que acontece com seu IP?'),
    o: [T('La pierdes al instante y caes a APIPA', 'Você perde na hora e cai para APIPA'), T('La conservas: la concesión sigue válida hasta renovar/expirar', 'Você conserva: a concessão segue válida até renovar/expirar'), T('Se convierte en IP pública', 'Vira IP público'), T('El DNS te asigna otra', 'O DNS atribui outro')], c: 1,
    e: T('Apagar el DHCP no revoca concesiones vigentes; el riesgo llega en T1 (50%), T2 (87.5%) y la expiración.', 'Desligar o DHCP não revoga concessões vigentes; o risco chega em T1 (50%), T2 (87,5%) e na expiração.'), comp: 'comp-dhcp-concesion' },
  { q: T('En T1 (50% del lease) el cliente renueva… ¿cómo?', 'Em T1 (50% do lease) o cliente renova… como?'),
    o: [T('Broadcast a toda la red', 'Broadcast para toda a rede'), T('Unicast directo a su servidor DHCP', 'Unicast direto ao seu servidor DHCP'), T('Preguntando al DNS', 'Perguntando ao DNS'), T('No renueva hasta expirar', 'Não renova até expirar')], c: 1,
    e: T('T1 = unicast al servidor conocido; el broadcast (rebind) llega en T2 = 87.5%.', 'T1 = unicast ao servidor conhecido; o broadcast (rebind) chega em T2 = 87,5%.'), comp: 'comp-dhcp-concesion' },
  { q: T('ipconfig: 192.168.1.50/24, gw 192.168.1.1. ping gateway ok, ping 8.8.8.8 ok, nslookup agota el tiempo. ¿Culpable?', 'ipconfig: 192.168.1.50/24, gw 192.168.1.1. ping gateway ok, ping 8.8.8.8 ok, nslookup esgota o tempo. Culpado?'),
    o: [T('DHCP', 'DHCP'), T('Gateway', 'Gateway'), T('DNS', 'DNS'), T('La máscara', 'A máscara')], c: 2,
    e: T('Hay IP válida y salida por número; solo falla la resolución de nombres: DNS.', 'Há IP válido e saída por número; só falha a resolução de nomes: DNS.'), comp: 'comp-dns-vs-ip' },
  { q: T('ping a la impresora 192.168.1.10 funciona, ping al gateway 192.168.1.1 y a 8.8.8.8 fallan. ¿Qué concluyes?', 'ping para a impressora 192.168.1.10 funciona, ping para o gateway 192.168.1.1 e para 8.8.8.8 falham. O que você conclui?'),
    o: [T('Falla el DNS', 'Falha o DNS'), T('La LAN vive pero la salida (gateway) está caída', 'A LAN vive mas a saída (gateway) está caída'), T('Falta concesión DHCP', 'Falta concessão DHCP'), T('La impresora bloquea internet', 'A impressora bloqueia a internet')], c: 1,
    e: T('Misma red = directo sin gateway; todo lo que necesita salida falla: gateway.', 'Mesma rede = direto sem gateway; tudo que precisa de saída falha: gateway.'), comp: 'comp-gateway-lan' }
];

var COMPS = [
  { id: 'comp-ip-mascara-gateway', n: T('Interpretar IP, máscara y gateway', 'Interpretar IP, máscara e gateway') },
  { id: 'comp-dhcp-concesion', n: T('Explicar DHCP/DORA y el ciclo de concesión', 'Explicar DHCP/DORA e o ciclo de concessão') },
  { id: 'comp-dns-vs-ip', n: T('Distinguir fallo DNS de fallo de conectividad IP', 'Distinguir falha DNS de falha de conectividade IP') },
  { id: 'comp-gateway-lan', n: T('Distinguir LAN viva de salida caída', 'Distinguir LAN viva de saída caída') },
  { id: 'comp-diagnostico-ordenado', n: T('Diagnosticar en orden y documentar un ticket', 'Diagnosticar em ordem e documentar um ticket') }
];

var DIAG_OPTS = [
  { id: 'DNS_DOWN', n: T('Falla el DNS (nombres)', 'Falha o DNS (nomes)') },
  { id: 'GATEWAY_DOWN', n: T('Falla el gateway / salida', 'Falha o gateway / saída') },
  { id: 'DHCP_OR_LINK', n: T('Sin concesión DHCP (APIPA) / enlace', 'Sem concessão DHCP (APIPA) / enlace') },
  { id: 'HEALTHY', n: T('Red sana, sin fallo', 'Rede saudável, sem falha') }
];
var REASON = {
  DNS_DOWN: T('Evidencia clave: ping por IP responde y por nombre no; nslookup agota el tiempo. La conectividad IP está sana, falla la agenda.',
              'Evidência-chave: ping por IP responde e por nome não; nslookup esgota o tempo. A conectividade IP está saudável, falha a agenda.'),
  GATEWAY_DOWN: T('Evidencia clave: la LAN responde (impresora/DNS local) pero el gateway y la IP externa no. Hay red local, no hay salida.',
                  'Evidência-chave: a LAN responde (impressora/DNS local) mas o gateway e o IP externo não. Há rede local, não há saída.'),
  DHCP_OR_LINK: T('Evidencia clave: ipconfig muestra 169.254.x.x sin gateway ni DNS. Nunca hubo concesión válida o ya expiró: DHCP/enlace, no «internet».',
                  'Evidência-chave: ipconfig mostra 169.254.x.x sem gateway nem DNS. Nunca houve concessão válida ou já expirou: DHCP/enlace, não «internet».'),
  HEALTHY: T('Evidencia clave: ipconfig válido y ping gateway, ping 8.8.8.8 y nslookup responden. No hay fallo que reparar.',
             'Evidência-chave: ipconfig válido e ping gateway, ping 8.8.8.8 e nslookup respondem. Não há falha para reparar.')
};

/* Selección estructurada Etapa 1.2 (espejo del modelo canónico;
   tests/verificar_paridad.js compara ids y etiquetas ES/PT). */
var ACCIONES_UI = [
  { id: 'reiniciar-servicio-dns', n: T('Reiniciar el servicio DNS', 'Reiniciar o serviço DNS') },
  { id: 'escalar-dns-n2', n: T('Escalar el DNS a N2', 'Escalonar o DNS para N2') },
  { id: 'reiniciar-gateway', n: T('Reiniciar el gateway/router', 'Reiniciar o gateway/roteador') },
  { id: 'escalar-salida-proveedor', n: T('Escalar la salida al proveedor', 'Escalonar a saída ao provedor') },
  { id: 'renovar-concesion-dhcp', n: T('Renovar la concesión DHCP', 'Renovar a concessão DHCP') },
  { id: 'revisar-enlace-dhcp', n: T('Revisar enlace y servidor DHCP', 'Revisar enlace e servidor DHCP') },
  { id: 'no-tocar-documentar', n: T('No tocar nada y documentar (sin avería)', 'Não tocar em nada e documentar (sem falha)') },
  { id: 'reinstalar-windows', n: T('Reinstalar Windows', 'Reinstalar o Windows') },
  { id: 'cambiar-impresora', n: T('Cambiar la impresora', 'Trocar a impressora') }
];
var SINTOMAS_UI = [
  { id: 'no-abre-paginas', n: T('No abre ninguna página web', 'Não abre nenhuma página web') },
  { id: 'hay-wifi-sin-internet', n: T('Hay Wi-Fi pero no hay internet', 'Tem Wi-Fi mas não tem internet') },
  { id: 'sin-conexion-ip-rara', n: T('Sin conexión, IP rara 169.254.x.x', 'Sem conexão, IP estranho 169.254.x.x') },
  { id: 'todo-funciona', n: T('Todo funciona, solo era una duda', 'Tudo funciona, era só uma dúvida') },
  { id: 'impresora-no-imprime', n: T('La impresora no imprime', 'A impressora não imprime') }
];
function optionsHtml(list, placeholder) {
  return '<option value="">' + esc(placeholder) + '</option>' + list.map(function (o) {
    return '<option value="' + o.id + '">' + esc(t(o.n)) + '</option>'; }).join('');
}

/* Estado de la demo (progreso en memoria, sin datos personales) */
var sim = Sim.createSim();
var termLines = [], logShown = 0, playing = false, speed = 5, timer = null;
var progress = { guided: null, quiz: {} };
var history = Ev.createHistory(), scenarioSeq = 0;
var guidedHints = 0, diagramStep = -1;
var attempts = { guided: null, auto: null, ticket: null }, activeAttempt = null, autoChosen = null;

function evalOpen() {
  return !!(activeAttempt && !activeAttempt.closed &&
    (activeAttempt.mode === 'autonomous' || activeAttempt.mode === 'ticket'));
}
function flushLog() {
  /* P0-01: el registro interno nombra la causa (SERVICE_DOWN — dns).
     En evaluación se consume sin mostrar; en guiada se muestra como
     apoyo didáctico, etiquetado como registro interno. */
  var visible = Sim.observableLog(sim, evalOpen() ? activeAttempt.mode : 'guided');
  while (logShown < sim.log.length) {
    var e = sim.log[logShown++];
    if (visible.indexOf(e) >= 0)
      termLines.push({ cls: 'ev', txt: '[registro interno t=' + Sim.fmtClock(e.t) + '] ' + e.code + (e.detail ? ' — ' + e.detail : '') });
  }
}
function simSnapshot() {
  return { dhcpUp: sim.dhcpUp, dnsUp: sim.dnsUp, gatewayUp: sim.gatewayUp,
           configKind: sim.config ? sim.config.kind : null };
}
function say(txt, cls) { termLines.push({ cls: cls || '', txt: txt }); }

function runCommand(raw) {
  var cmd = raw.trim(); if (!cmd) return;
  say('C:\\> ' + cmd, 'in');
  var parts = cmd.toLowerCase().split(/\s+/), res = null;
  var obs = evalOpen() ? { observable: true } : null;
  if (parts[0] === 'ipconfig' && parts[1] === '/renew') {
    say(Sim.renew(sim) ? t(T('Concesión renovada.', 'Concessão renovada.')) : t(T('No se pudo contactar el servidor DHCP.', 'Não foi possível contatar o servidor DHCP.')), Sim.hasValidLease(sim) ? 'good' : 'bad');
    res = Sim.ipconfig(sim, lang, obs);
  } else if (parts[0] === 'ipconfig' && parts[1] === '/release') { Sim.release(sim); res = Sim.ipconfig(sim, lang, obs); }
  else if (parts[0] === 'ipconfig') res = Sim.ipconfig(sim, lang, obs);
  else if (parts[0] === 'ping' && parts[1]) res = Sim.ping(sim, parts[1], lang, obs);
  else if (parts[0] === 'nslookup' && parts[1]) res = Sim.nslookup(sim, parts[1], lang, obs);
  else if (parts[0] === 'help' || parts[0] === 'ayuda' || parts[0] === 'ajuda')
    res = { ok: true, lines: ['ipconfig · ipconfig /renew · ipconfig /release · ping <ip|nombre> · nslookup <nombre>'] };
  else res = { ok: false, lines: [t(T('Comando no reconocido. Prueba: ipconfig, ping 8.8.8.8, ping google.com, nslookup google.com', 'Comando não reconhecido. Tente: ipconfig, ping 8.8.8.8, ping google.com, nslookup google.com'))] };
  if (res) res.lines.forEach(function (l) { say(l, res.ok ? 'good' : 'bad'); });
  if (activeAttempt && res) {
    Ev.recordCommand(activeAttempt, cmd, res,
      { scenarioId: activeAttempt.scenarioId, mode: activeAttempt.mode, simState: simSnapshot() });
    renderEvidence();
  }
  flushLog(); renderSim();
}

function leasePct() {
  var c = sim.config;
  if (!c || c.kind !== 'dhcp') return 0;
  return Math.min(100, Math.max(0, (sim.t - c.obtainedAt) / (c.expiresAt - c.obtainedAt) * 100));
}

function renderSim() {
  var c = sim.config;
  var el = document.getElementById('sim-state'); if (!el) return;
  var estado = !c ? t(T('sin configuración', 'sem configuração'))
    : c.kind === 'apipa' ? 'APIPA ' + c.ip : c.ip + ' / ' + c.mask + ' · ' + c.phase;
  el.innerHTML =
    '<div class="kv"><b>' + t(T('Reloj simulado', 'Relógio simulado')) + '</b><span>t=' + Sim.fmtClock(sim.t) + '</span>' +
    '<b>PC</b><span>' + esc(estado) + '</span>' +
    '<b>Gateway</b><span>' + (c && c.gateway ? c.gateway : '—') + '</span>' +
    '<b>DNS</b><span>' + (c && c.dns ? c.dns : '—') + '</span>' +
    (c && c.kind === 'dhcp' ? '<b>Lease</b><span>' + t(T('obtenida', 'obtida')) + ' t=' + Sim.fmtClock(c.obtainedAt) +
      ' · T1 t=' + Sim.fmtClock(c.t1At) + ' · T2 t=' + Sim.fmtClock(c.t2At) + ' · ' + t(T('expira', 'expira')) + ' t=' + Sim.fmtClock(c.expiresAt) + '</span>' : '') +
    '</div>' +
    '<div class="bar" title="lease"><i style="width:' + leasePct() + '%"></i>' +
    '<span class="mark" style="left:50%"></span><span class="mark" style="left:87.5%"></span></div>' +
    '<small class="note">' + t(T('Barra de concesión: marcas en T1 (50%) y T2 (87.5%).', 'Barra de concessão: marcas em T1 (50%) e T2 (87,5%).')) + '</small>';
  var hideControls = activeAttempt && !Ev.controlsVisible(activeAttempt);
  ['dhcp', 'dns', 'gateway'].forEach(function (name) {
    var bb = document.getElementById('svc-' + name); if (bb) bb.style.display = hideControls ? 'none' : '';
    var b = document.getElementById('svc-' + name); if (!b) return;
    var up = name === 'dhcp' ? sim.dhcpUp : name === 'dns' ? sim.dnsUp : sim.gatewayUp;
    b.className = up ? 'on' : 'off';
    b.textContent = name.toUpperCase() + ': ' + (up ? t(T('encendido', 'ligado')) : t(T('apagado', 'desligado')));
  });
  var term = document.getElementById('term');
  if (term) { term.innerHTML = termLines.map(function (l) { return '<div class="' + l.cls + '">' + esc(l.txt) + '</div>'; }).join(''); term.scrollTop = term.scrollHeight; }
  renderDiagram();
}

function renderDiagram() {
  if (activeAttempt && !Ev.controlsVisible(activeAttempt)) {
    ['pc','svc','gw','net'].forEach(function (k) { var n = document.getElementById('node-' + k);
      if (n) n.classList.remove('ok', 'down'); });
    var sub0 = document.getElementById('node-pc-sub'); if (sub0) sub0.textContent = '—';
    return;
  }
  var nodes = { pc: !!sim.config && sim.config.kind === 'dhcp', svc: sim.dhcpUp && sim.dnsUp, gw: sim.gatewayUp, net: sim.gatewayUp && !!sim.config && sim.config.kind === 'dhcp' };
  Object.keys(nodes).forEach(function (k) {
    var n = document.getElementById('node-' + k); if (!n) return;
    n.classList.toggle('ok', nodes[k]); n.classList.toggle('down', !nodes[k]);
  });
  var sub = document.getElementById('node-pc-sub');
  if (sub) sub.textContent = sim.config ? sim.config.ip : t(T('sin IP', 'sem IP'));
}

function diagButtons(prefix) {
  return DIAG_OPTS.map(function (o) {
    return '<button class="opt" data-diag="' + prefix + ':' + o.id + '">' + esc(t(o.n)) + '</button>';
  }).join('');
}

function checkDiag(prefix, chosen) {
  if (prefix === 'auto') { autoChosen = chosen;
    document.querySelectorAll('[data-diag^="auto:"]').forEach(function (b) {
      b.classList.toggle('sel', b.dataset.diag === 'auto:' + chosen); });
    return; }
  var expected = 'DNS_DOWN';
  var fb = document.getElementById(prefix + '-feedback');
  var correct = chosen === expected;
  progress.guided = correct;
  if (correct && attempts.guided)
    Ev.recordOutcome(history, attempts.guided, { accredited: true });
  fb.className = 'feedback ' + (correct ? 'good' : 'bad');
  fb.innerHTML = '<b>' + (correct ? t(T('Diagnóstico correcto.', 'Diagnóstico correto.')) : t(T('No es ese. Revisa la evidencia en orden: ipconfig → ping gateway → ping 8.8.8.8 → nslookup.', 'Não é esse. Revise a evidência em ordem: ipconfig → ping gateway → ping 8.8.8.8 → nslookup.'))) +
    '</b><br>' + esc(t(REASON[expected])) +
    (correct ? '' : '<br>' + t(T('Puedes reintentarlo: el fallo sigue activo en el simulador.', 'Você pode tentar de novo: a falha continua ativa no simulador.')));
  renderComps();
}

function invalidateOpenAttempts(reason) {
  ['guided', 'auto', 'ticket'].forEach(function (k) {
    if (attempts[k]) Ev.invalidateAttempt(attempts[k], reason);
  });
}
function setupScenario(kind, mode) {
  /* Cambiar de escenario invalida cualquier intento abierto: su evidencia
     ya no describe el simulador actual (P0-05). */
  invalidateOpenAttempts('nuevo-escenario');
  sim = Sim.createSim(); termLines = []; logShown = 0; stopClock();
  activeAttempt = Ev.createAttempt(kind, mode || 'guided', 'escenario-' + (++scenarioSeq));
  attempts[mode === 'autonomous' ? 'auto' : mode === 'ticket' ? 'ticket' : 'guided'] = activeAttempt;
  if (kind === 'DNS_DOWN') { Sim.connect(sim); Sim.setService(sim, 'dns', false); }
  else if (kind === 'GATEWAY_DOWN') { Sim.connect(sim); Sim.setService(sim, 'gateway', false); }
  else if (kind === 'DHCP_OR_LINK') { Sim.setService(sim, 'dhcp', false); Sim.connect(sim); }
  else if (kind === 'HEALTHY') { Sim.connect(sim); }
  say(t(T('— Escenario cargado en el simulador. Usa la terminal para reunir evidencia. —',
          '— Cenário carregado no simulador. Use o terminal para reunir evidência. —')), 'ev');
  flushLog(); renderSim();
  document.getElementById('experimentar').scrollIntoView({ behavior: 'smooth' });
}

function stopClock() { playing = false; if (timer) { clearInterval(timer); timer = null; }
  var b = document.getElementById('btn-play'); if (b) b.textContent = t(T('▶ Reloj acelerado', '▶ Relógio acelerado')); }

function compEvidence() {
  /* P0-04: solo intentos completados y registrados en el historial.
     Generar un escenario nuevo no acredita nada y el tipo del escenario
     abierto nunca se consulta aquí. */
  var ev = {};
  COMPS.forEach(function (c) { ev[c.id] = []; });
  QUIZ.forEach(function (q, i) { if (progress.quiz[i] === true) ev[q.comp].push('q-' + (i + 1)); });
  var fromHistory = Ev.competencyEvidence(history);
  Object.keys(fromHistory).forEach(function (comp) {
    if (ev[comp]) ev[comp] = ev[comp].concat(fromHistory[comp]);
  });
  if (progress.quiz[4] && progress.quiz[5]) ev['comp-ip-mascara-gateway'].push(t(T('preguntas IP/gateway', 'perguntas IP/gateway')));
  return ev;
}
function renderComps() {
  var el = document.getElementById('comps'); if (!el) return;
  var ev = compEvidence();
  el.innerHTML = COMPS.map(function (c) {
    var list = ev[c.id], done = list.length > 0;
    return '<div class="card"><b>' + esc(t(c.n)) + '</b> <span class="chip' + (done ? ' done' : '') + '">' +
      (done ? t(T('evidenciada', 'evidenciada')) : t(T('sin evidencia aún', 'sem evidência ainda'))) + '</span>' +
      (done ? '<br><small class="note">' + t(T('Evidencia: ', 'Evidência: ')) + esc(list.join(' · ')) + '</small>' : '') + '</div>';
  }).join('') + '<p><small class="note">' + t(T('Dominio = competencias evidenciadas, nunca XP ni tiempo en pantalla.', 'Domínio = competências evidenciadas, nunca XP nem tempo em tela.')) + '</small></p>';
}

function render() {
  document.documentElement.lang = lang;
  document.getElementById('h-title').textContent = t(UI.title);
  document.getElementById('h-tagline').textContent = t(UI.tagline);
  document.getElementById('foot').textContent = t(UI.foot);
  document.getElementById('lang-es').className = lang === 'es' ? 'primary' : '';
  document.getElementById('lang-pt').className = lang === 'pt' ? 'primary' : '';
  var ids = ['comprender', 'visualizar', 'experimentar', 'resolver', 'documentar', 'dominar'];
  document.getElementById('stages').innerHTML = UI.stages.map(function (s, i) {
    return '<a href="#' + ids[i] + '">' + esc(t(s)) + '</a>'; }).join('') +
    '<span class="chip">' + esc(t(UI.stagesNote)) + '</span>';

  var theory = THEORY.map(function (s) {
    return '<article class="card"><h3>' + esc(t(s.h)) + '</h3>' + s.p.map(function (p) { return '<p>' + esc(t(p)) + '</p>'; }).join('') + '</article>';
  }).join('');

  var quiz = QUIZ.map(function (q, i) {
    return '<div class="card"><p><b>' + (i + 1) + '.</b> ' + esc(t(q.q)) + (i < 4 ? ' <span class="chip">' + t(T('original cero-internet', 'original cero-internet')) + '</span>' : ' <span class="chip">V14</span>') + '</p>' +
      q.o.map(function (o, j) { return '<button class="opt" data-quiz="' + i + ':' + j + '">' + esc(t(o)) + '</button>'; }).join('') +
      '<div id="quiz-fb-' + i + '"></div></div>';
  }).join('');

  document.getElementById('app').innerHTML =
  '<section id="comprender"><div class="mono">' + esc(t(UI.stages[0])) + '</div><h2>' +
    t(T('Teoría progresiva desde cero', 'Teoria progressiva do zero')) + '</h2>' + theory + '</section>' +

  '<section id="visualizar"><div class="mono">' + esc(t(UI.stages[1])) + '</div><h2>' +
    t(T('Diagrama: PC — DHCP/DNS — Gateway — Internet', 'Diagrama: PC — DHCP/DNS — Gateway — Internet')) + '</h2>' +
    '<div class="card"><div class="diagram">' +
    '<div class="node" id="node-pc"><div class="ic">💻</div><b>' + t(T('Tu PC', 'Seu PC')) + '</b><small id="node-pc-sub"></small></div><div class="arrow">→</div>' +
    '<div class="node" id="node-svc"><div class="ic">🗂️</div><b>DHCP / DNS</b><small>192.168.1.1 · LAN</small></div><div class="arrow">→</div>' +
    '<div class="node" id="node-gw"><div class="ic">🚪</div><b>Gateway</b><small>192.168.1.1</small></div><div class="arrow">→</div>' +
    '<div class="node" id="node-net"><div class="ic">🌐</div><b>Internet</b><small>8.8.8.8 · google.com</small></div>' +
    '</div><div class="row"><button id="btn-step" class="primary">' + t(T('▶ Viaje de un clic, paso a paso', '▶ Viagem de um clique, passo a passo')) + '</button>' +
    '<span id="step-txt"></span></div>' +
    '<small class="note">' + t(T('Verde = sano, rojo = caído/sin IP. El estado refleja el simulador de abajo.', 'Verde = saudável, vermelho = caído/sem IP. O estado reflete o simulador abaixo.')) + '</small></div></section>' +

  '<section id="experimentar"><div class="mono">' + esc(t(UI.stages[2])) + '</div><h2>' +
    t(T('Simulador DHCP/DNS/Gateway con reloj acelerado', 'Simulador DHCP/DNS/Gateway com relógio acelerado')) + '</h2>' +
    '<div class="card"><div class="row">' +
    '<button id="btn-connect" class="primary">' + t(T('Conectar (DORA)', 'Conectar (DORA)')) + '</button>' +
    '<button id="svc-dhcp"></button><button id="svc-dns"></button><button id="svc-gateway"></button></div>' +
    '<div class="row"><button id="btn-play"></button>' +
    '<button data-adv="10">+10 s</button><button data-adv="30">+30 s</button><button data-adv="60">+60 s</button>' +
    '<label style="margin:0">' + t(T('Velocidad', 'Velocidade')) + ' <select id="speed" style="width:auto">' +
    '<option value="1">1×</option><option value="5" selected>5×</option><option value="20">20×</option></select></label>' +
    '<button id="btn-reset">' + t(T('Reiniciar simulador', 'Reiniciar simulador')) + '</button></div>' +
    '<div id="sim-state"></div>' +
    '<p><small class="note">' + t(T('Experimento clave: conecta, apaga el DHCP y avanza el reloj. La IP sobrevive hasta T1/T2; solo al expirar caes a APIPA.',
      'Experimento-chave: conecte, desligue o DHCP e avance o relógio. O IP sobrevive até T1/T2; só ao expirar você cai para APIPA.')) + '</small></p>' +
    '<div class="term" id="term" aria-live="polite"></div>' +
    '<form id="term-form" class="row"><input type="text" id="term-in" autocomplete="off" style="flex:1" placeholder="ipconfig · ping 8.8.8.8 · ping google.com · nslookup google.com">' +
    '<button class="primary" type="submit">' + t(T('Ejecutar', 'Executar')) + '</button></form>' +
    '<div class="row">' + ['ipconfig', 'ping 192.168.1.10', 'ping 192.168.1.1', 'ping 8.8.8.8', 'ping google.com', 'nslookup google.com']
      .map(function (c) { return '<button data-cmd="' + c + '">' + c + '</button>'; }).join('') + '</div></div></section>' +

  '<section id="resolver"><div class="mono">' + esc(t(UI.stages[3])) + '</div><h2>' +
    t(T('Práctica guiada y autónoma', 'Prática guiada e autônoma')) + '</h2>' +
    '<div class="card"><h3>' + t(T('Guiada: «no abre ninguna página»', 'Guiada: «não abre nenhuma página»')) + '</h3>' +
    '<p>' + t(T('Carga el escenario, reúne evidencia en la terminal y diagnostica. Pistas progresivas disponibles.',
               'Carregue o cenário, reúna evidência no terminal e diagnostique. Dicas progressivas disponíveis.')) + '</p>' +
    '<div class="row"><button id="btn-guided" class="primary">' + t(T('Cargar escenario guiado', 'Carregar cenário guiado')) + '</button>' +
    '<button id="btn-hint">' + t(T('Pista', 'Dica')) + ' (<span id="hint-n">0</span>/3)</button></div>' +
    '<div id="hint-box"></div>' + diagButtons('guided') + '<div id="guided-feedback"></div></div>' +
    '<div class="card"><h3>' + t(T('Autónoma: variante aleatoria, sin pistas', 'Autônoma: variante aleatória, sem dicas')) + '</h3>' +
    '<p>' + t(T('Puede ser DNS, gateway, APIPA o red sana. Diagnostica solo con evidencia de la terminal.',
               'Pode ser DNS, gateway, APIPA ou rede saudável. Diagnostique só com evidência do terminal.')) + '</p>' +
    '<div class="row"><button id="btn-auto" class="primary">' + t(T('Nueva variante aleatoria', 'Nova variante aleatória')) + '</button>' +
    '<button id="btn-auto-hint">' + t(T('Pedir pista (queda como práctica asistida)', 'Pedir dica (fica como prática assistida)')) + '</button></div>' +
    '<p><small class="note">' + t(T('Reglas: investiga primero en la terminal (ipconfig → ping gateway → ping 8.8.8.8 → nslookup); los interruptores de avería están ocultos; un solo envío cierra el intento y si fallas no se revela la causa: tocará otro incidente.',
      'Regras: investigue primeiro no terminal (ipconfig → ping gateway → ping 8.8.8.8 → nslookup); os interruptores de falha estão ocultos; um único envio fecha a tentativa e se errar a causa não é revelada: virá outro incidente.')) + '</small></p>' +
    diagButtons('auto') +
    '<label>' + t(T('Declara lo que observaste en la terminal (se contrasta con el registro real)', 'Declare o que observou no terminal (é contrastado com o registro real)')) + '</label>' +
    '<div class="row">' +
    '<label style="flex:1">ipconfig <select id="obs-ipconfig">' +
      '<option value="sin-probar">' + t(T('sin probar', 'sem testar')) + '</option>' +
      '<option value="valida">' + t(T('IP válida 192.168.1.x', 'IP válido 192.168.1.x')) + '</option>' +
      '<option value="apipa">169.254.x.x</option></select></label>' +
    '<label style="flex:1">ping gateway <select id="obs-ping-gateway">' +
      '<option value="sin-probar">' + t(T('sin probar', 'sem testar')) + '</option>' +
      '<option value="ok">OK</option><option value="fail">' + t(T('falla', 'falha')) + '</option></select></label>' +
    '<label style="flex:1">ping 8.8.8.8 <select id="obs-ping-ext">' +
      '<option value="sin-probar">' + t(T('sin probar', 'sem testar')) + '</option>' +
      '<option value="ok">OK</option><option value="fail">' + t(T('falla', 'falha')) + '</option></select></label>' +
    '<label style="flex:1">nslookup <select id="obs-nslookup">' +
      '<option value="sin-probar">' + t(T('sin probar', 'sem testar')) + '</option>' +
      '<option value="ok">OK</option><option value="fail">' + t(T('falla', 'falha')) + '</option></select></label>' +
    '</div>' +
    '<label>' + t(T('Justificación con tu evidencia (qué comandos ejecutaste y qué respondieron)', 'Justificativa com sua evidência (quais comandos executou e o que responderam)')) + '</label>' +
    '<textarea id="auto-just" rows="3"></textarea>' +
    '<div class="row"><button id="btn-auto-submit" class="primary">' + t(T('Enviar diagnóstico (único envío)', 'Enviar diagnóstico (envio único)')) + '</button></div>' +
    '<div id="auto-feedback"></div></div></section>' +

  '<section id="documentar"><div class="mono">' + esc(t(UI.stages[4])) + '</div><h2>' +
    t(T('Ticket documentado con rúbrica', 'Ticket documentado com rubrica')) + '</h2>' +
    '<div class="card">' +
    '<p>' + t(T('Carga el incidente, investiga en la terminal, aplica la corrección y verifica con otro comando. Las evidencias se registran solas desde tus comandos: no se pueden inventar escribiendo.',
      'Carregue o incidente, investigue no terminal, aplique a correção e verifique com outro comando. As evidências são registradas dos seus comandos: não dá para inventar escrevendo.')) + '</p>' +
    '<div class="row"><button id="btn-ticket-load" class="primary">' + t(T('Cargar incidente del ticket', 'Carregar incidente do ticket')) + '</button>' +
    '<button id="btn-ticket-fix">' + t(T('Aplicar corrección / escalar', 'Aplicar correção / escalonar')) + '</button></div>' +
    '<label>' + t(T('Síntoma reportado (selección estructurada)', 'Sintoma relatado (seleção estruturada)')) + '</label>' +
    '<select id="tk-sintoma-id">' + optionsHtml(SINTOMAS_UI, t(T('— elige el síntoma —', '— escolha o sintoma —'))) + '</select>' +
    '<label>' + t(T('Síntoma (palabras del usuario)', 'Sintoma (palavras do usuário)')) + '</label><textarea id="tk-sintoma" rows="2"></textarea>' +
    '<label>' + t(T('Evidencias registradas del simulador (automáticas)', 'Evidências registradas do simulador (automáticas)')) + '</label><textarea id="tk-evidencia" rows="3" readonly></textarea>' +
    '<label>' + t(T('Hipótesis / diagnóstico (selección estructurada)', 'Hipótese / diagnóstico (seleção estruturada)')) + '</label>' +
    '<select id="tk-hipotesis">' + optionsHtml(DIAG_OPTS.map(function (o) { return { id: o.id, n: o.n }; }), t(T('— elige tu diagnóstico —', '— escolha seu diagnóstico —'))) + '</select>' +
    '<label>' + t(T('Causa raíz', 'Causa raiz')) + '</label><textarea id="tk-causa" rows="2"></textarea>' +
    '<label>' + t(T('Acción correctiva (selección estructurada; se ejecuta con «Aplicar corrección»)', 'Ação corretiva (seleção estruturada; executa com «Aplicar correção»)')) + '</label>' +
    '<select id="tk-accion-id">' + optionsHtml(ACCIONES_UI, t(T('— elige la acción —', '— escolha a ação —'))) + '</select>' +
    '<label>' + t(T('Acción tomada o escalado', 'Ação tomada ou escalonamento')) + '</label><textarea id="tk-accion" rows="2"></textarea>' +
    '<label>' + t(T('Verificación posterior', 'Verificação posterior')) + '</label><textarea id="tk-verificacion" rows="2"></textarea>' +
    '<div class="row"><button id="btn-ticket" class="primary">' + t(T('Evaluar con rúbrica', 'Avaliar com rubrica')) + '</button></div>' +
    '<div id="ticket-feedback"></div></div></section>' +

  '<section id="dominar"><div class="mono">' + esc(t(UI.stages[5])) + '</div><h2>' +
    t(T('Evaluación por competencias', 'Avaliação por competências')) + '</h2>' + quiz +
    '<h3>' + t(T('Competencias y evidencia', 'Competências e evidência')) + '</h3><div id="comps"></div></section>';

  bind(); renderSim(); renderComps(); stopClock();
}

var HINTS = [
  T('Pista 1: empieza por ipconfig. ¿La IP es 192.168.1.x válida o 169.254.x.x (APIPA)?', 'Dica 1: comece pelo ipconfig. O IP é 192.168.1.x válido ou 169.254.x.x (APIPA)?'),
  T('Pista 2: compara ping 8.8.8.8 (número) con ping google.com (nombre). ¿Cuál de los dos falla?', 'Dica 2: compare ping 8.8.8.8 (número) com ping google.com (nome). Qual dos dois falha?'),
  T('Pista 3: si el número responde y el nombre no, la agenda DNS es la culpable. Confírmalo con nslookup google.com.', 'Dica 3: se o número responde e o nome não, a agenda DNS é a culpada. Confirme com nslookup google.com.')
];
var STEPS = [
  { node: 'node-pc', txt: T('1) Tu PC ya tiene IP/gateway/DNS gracias al DHCP (DORA).', '1) Seu PC já tem IP/gateway/DNS graças ao DHCP (DORA).') },
  { node: 'node-svc', txt: T('2) Pregunta al DNS: «¿qué IP es google.com?».', '2) Pergunta ao DNS: «qual IP é google.com?».') },
  { node: 'node-pc', txt: T('3) El DNS responde la IP; recién ahí empieza la conexión.', '3) O DNS responde o IP; só aí começa a conexão.') },
  { node: 'node-gw', txt: T('4) Todo destino fuera de la LAN sale por el gateway.', '4) Todo destino fora da LAN sai pelo gateway.') },
  { node: 'node-net', txt: T('5) El servidor responde y el navegador dibuja. Cinco pasos, menos de un segundo.', '5) O servidor responde e o navegador desenha. Cinco passos, menos de um segundo.') }
];


var GATE_MSG = {
  'sin-evidencias-registradas': T('Sin evidencias: no ejecutaste comandos en este incidente.', 'Sem evidências: você não executou comandos neste incidente.'),
  'evidencia-incompleta-o-incoherente': T('Evidencia incompleta: falta parte del diagnóstico ordenado (ipconfig/ping/nslookup según el fallo).', 'Evidência incompleta: falta parte do diagnóstico ordenado (ipconfig/ping/nslookup conforme a falha).'),
  'causa-no-coherente': T('La causa escrita no coincide con la evidencia registrada.', 'A causa escrita não coincide com a evidência registrada.'),
  'causa-sin-evidencia-citada': T('La causa no cita resultados reales de tus comandos.', 'A causa não cita resultados reais dos seus comandos.'),
  'sin-verificacion-posterior': T('Sin verificación posterior: aplica la corrección y comprueba con un comando que responda OK.', 'Sem verificação posterior: aplique a correção e comprove com um comando que responda OK.'),
  'intento-invalidado': T('Intento invalidado: el simulador se reinició o cambió el escenario. Carga un incidente nuevo e investiga de nuevo.', 'Tentativa invalidada: o simulador reiniciou ou o cenário mudou. Carregue um incidente novo e investigue de novo.'),
  'hipotesis-no-coherente': T('La hipótesis estructurada no coincide con la evidencia registrada.', 'A hipótese estruturada não coincide com a evidência registrada.'),
  'sintoma-estructurado-incoherente': T('El síntoma estructurado no corresponde a este incidente.', 'O sintoma estruturado não corresponde a este incidente.'),
  'accion-estructurada-incoherente': T('La acción correctiva seleccionada no corresponde a la causa.', 'A ação corretiva selecionada não corresponde à causa.'),
  'accion-declarada-distinta-de-la-ejecutada': T('La acción declarada no es la que ejecutaste en el simulador.', 'A ação declarada não é a que você executou no simulador.')
};
function gateText(g) {
  if (GATE_MSG[g]) return t(GATE_MSG[g]);
  if (g.indexOf('texto-') === 0) return t(T('Texto rechazado por relleno/repetición en: ', 'Texto rejeitado por enchimento/repetição em: ')) + g.slice(6);
  if (g.indexOf('campo-irrelevante:') === 0) return t(T('Campo irrelevante, no describe el incidente: ', 'Campo irrelevante, não descreve o incidente: ')) + g.split(':')[1];
  if (g.indexOf('campos-duplicados:') === 0) return t(T('Campos duplicados entre sí: ', 'Campos duplicados entre si: ')) + g.split(':')[1];
  if (g.indexOf('causa-contradictoria') === 0 || g.indexOf('sintoma-contradictorio') === 0)
    return t(T('El texto contradice tu diagnóstico o la evidencia registrada.', 'O texto contradiz seu diagnóstico ou a evidência registrada.'));
  return g;
}
function renderEvidence() {
  var el = document.getElementById('tk-evidencia'); if (!el || !attempts.ticket) return;
  el.value = attempts.ticket.commands.map(function (c) {
    return (c.phase === 'post' ? '[verificación] ' : '') + c.raw + ' -> ' + (c.ok ? 'OK' : 'FALLA');
  }).join('\n');
}

function bind() {
  document.getElementById('btn-connect').onclick = function () { Sim.connect(sim); flushLog(); renderSim(); };
  var hideControls = activeAttempt && !Ev.controlsVisible(activeAttempt);
  ['dhcp', 'dns', 'gateway'].forEach(function (name) {
    var bb = document.getElementById('svc-' + name); if (bb) bb.style.display = hideControls ? 'none' : '';
    document.getElementById('svc-' + name).onclick = function () {
      var up = name === 'dhcp' ? sim.dhcpUp : name === 'dns' ? sim.dnsUp : sim.gatewayUp;
      Sim.setService(sim, name, !up); flushLog(); renderSim();
    };
  });
  document.querySelectorAll('[data-adv]').forEach(function (b) {
    b.onclick = function () { Sim.advance(sim, +b.dataset.adv); flushLog(); renderSim(); };
  });
  document.querySelectorAll('[data-cmd]').forEach(function (b) {
    b.onclick = function () { runCommand(b.dataset.cmd); };
  });
  document.getElementById('speed').onchange = function (e) { speed = +e.target.value; };
  document.getElementById('btn-play').onclick = function () {
    if (playing) { stopClock(); return; }
    playing = true; this.textContent = t(T('⏸ Pausar reloj', '⏸ Pausar relógio'));
    timer = setInterval(function () { Sim.advance(sim, speed); flushLog(); renderSim(); }, 1000);
  };
  document.getElementById('btn-reset').onclick = function () {
    /* P0-05: reiniciar invalida el intento abierto; su evidencia ya no
       describe el estado actual y no puede acreditar nada. */
    invalidateOpenAttempts('reinicio-simulador');
    activeAttempt = null;
    sim = Sim.createSim(); termLines = []; logShown = 0; stopClock();
    say(t(T('— Simulador reiniciado. Todo intento abierto quedó invalidado: carga un escenario nuevo. —',
            '— Simulador reiniciado. Toda tentativa aberta foi invalidada: carregue um cenário novo. —')), 'ev');
    renderSim(); renderComps();
  };
  document.getElementById('term-form').onsubmit = function (e) {
    e.preventDefault(); var inp = document.getElementById('term-in');
    runCommand(inp.value); inp.value = '';
  };
  document.getElementById('btn-step').onclick = function () {
    diagramStep = (diagramStep + 1) % STEPS.length;
    document.querySelectorAll('.node').forEach(function (n) { n.classList.remove('pulse'); });
    document.getElementById(STEPS[diagramStep].node).classList.add('pulse');
    document.getElementById('step-txt').textContent = t(STEPS[diagramStep].txt);
  };
  document.getElementById('btn-guided').onclick = function () {
    guidedHints = 0; document.getElementById('hint-n').textContent = '0';
    document.getElementById('hint-box').innerHTML = '';
    setupScenario('DNS_DOWN', 'guided');
  };
  document.getElementById('btn-hint').onclick = function () {
    if (guidedHints >= HINTS.length) return;
    document.getElementById('hint-box').innerHTML += '<div class="feedback">' + esc(t(HINTS[guidedHints])) + '</div>';
    guidedHints++; document.getElementById('hint-n').textContent = guidedHints;
  };
  document.getElementById('btn-auto').onclick = function () {
    var prev = attempts.auto ? attempts.auto.kind : null;
    var kind = prev ? Ev.nextIncident(prev) : Ev.KINDS[Math.floor(Math.random() * Ev.KINDS.length)];
    autoChosen = null;
    document.getElementById('auto-feedback').innerHTML = '';
    document.getElementById('auto-just').value = '';
    ['obs-ipconfig', 'obs-ping-gateway', 'obs-ping-ext', 'obs-nslookup'].forEach(function (id) {
      document.getElementById(id).value = 'sin-probar'; });
    setupScenario(kind, 'autonomous');
    renderComps(); // generar el escenario no acredita nada (P0-04)
  };
  document.getElementById('btn-auto-hint').onclick = function () {
    if (!attempts.auto || attempts.auto.closed) return;
    Ev.requestHint(attempts.auto);
    document.getElementById('auto-feedback').innerHTML = '<div class="feedback">' +
      esc(t(T('Pista: sigue el orden ipconfig → ping gateway → ping 8.8.8.8 → nslookup y mira el primer paso que falla. Este intento queda como práctica asistida: no acredita competencia y después tocará otro incidente.',
              'Dica: siga a ordem ipconfig → ping gateway → ping 8.8.8.8 → nslookup e veja o primeiro passo que falha. Esta tentativa fica como prática assistida: não credita competência e depois virá outro incidente.'))) + '</div>';
  };
  document.getElementById('btn-auto-submit').onclick = function () {
    var fb = document.getElementById('auto-feedback');
    if (!attempts.auto) { fb.innerHTML = '<div class="feedback bad">' + esc(t(T('Carga primero una variante.', 'Carregue primeiro uma variante.'))) + '</div>'; return; }
    if (!autoChosen) { fb.innerHTML = '<div class="feedback bad">' + esc(t(T('Elige un diagnóstico antes de enviar.', 'Escolha um diagnóstico antes de enviar.'))) + '</div>'; return; }
    var res = Ev.submitAutonomous(attempts.auto, autoChosen, document.getElementById('auto-just').value,
      { observados: {
          'ipconfig': document.getElementById('obs-ipconfig').value,
          'ping-gateway': document.getElementById('obs-ping-gateway').value,
          'ping-ext': document.getElementById('obs-ping-ext').value,
          'nslookup': document.getElementById('obs-nslookup').value } });
    if (res.status === 'blocked-evidence') {
      fb.innerHTML = '<div class="feedback bad"><b>' + esc(t(T('Investigación insuficiente: no se envió nada.', 'Investigação insuficiente: nada foi enviado.'))) + '</b><br>' +
        esc(t(T('Ejecuta en la terminal el diagnóstico ordenado completo (ipconfig, ping a la LAN/gateway, ping 8.8.8.8 y nslookup) y vuelve a enviar. Tu intento sigue abierto.',
                'Execute no terminal o diagnóstico ordenado completo (ipconfig, ping para LAN/gateway, ping 8.8.8.8 e nslookup) e envie de novo. Sua tentativa segue aberta.'))) + '</div>';
      return;
    }
    if (res.status === 'invalidated') {
      fb.innerHTML = '<div class="feedback bad"><b>' + esc(t(T('Intento invalidado.', 'Tentativa invalidada.'))) + '</b><br>' +
        esc(t(T('El simulador se reinició o cambió el escenario: carga una variante nueva e investiga de nuevo.', 'O simulador reiniciou ou o cenário mudou: carregue uma variante nova e investigue de novo.'))) + '</div>';
      return;
    }
    if (res.status === 'blocked-observation') {
      fb.innerHTML = '<div class="feedback bad"><b>' + esc(t(T('Tu declaración no coincide con el registro.', 'Sua declaração não coincide com o registro.'))) + '</b><br>' +
        esc(t(T('Revisa en la terminal qué respondió cada comando y declara eso. Tu intento sigue abierto.', 'Revise no terminal o que respondeu cada comando e declare isso. Sua tentativa segue aberta.'))) + '</div>';
      return;
    }
    if (res.status === 'blocked-justification') {
      fb.innerHTML = '<div class="feedback bad"><b>' + esc(t(T('Justificación no válida: no se envió nada.', 'Justificativa inválida: nada foi enviado.'))) + '</b><br>' +
        esc(t(T('Cita resultados reales de tus comandos (p. ej. qué respondió el ping por IP y qué hizo nslookup). Sin relleno y sin inventar evidencia.',
                'Cite resultados reais dos seus comandos (ex.: o que respondeu o ping por IP e o que fez o nslookup). Sem enchimento e sem inventar evidência.'))) + '</div>';
      return;
    }
    Ev.recordOutcome(history, attempts.auto, res);
    renderSim(); renderComps();
    if (res.status === 'accredited')
      fb.innerHTML = '<div class="feedback good"><b>' + esc(t(T('Competencia acreditada con evidencia propia.', 'Competência creditada com evidência própria.'))) + '</b><br>' + esc(t(REASON[attempts.auto.kind])) + '</div>';
    else if (res.status === 'assisted')
      fb.innerHTML = '<div class="feedback"><b>' + esc(t(T('Práctica asistida registrada: no acredita competencia.', 'Prática assistida registrada: não credita competência.'))) + '</b><br>' +
        esc(t(T('Carga una nueva variante y demuéstralo sin ayuda.', 'Carregue uma nova variante e demonstre sem ajuda.'))) + '</div>';
    else
      fb.innerHTML = '<div class="feedback bad"><b>' + esc(t(T('Diagnóstico no acreditado. Intento cerrado.', 'Diagnóstico não creditado. Tentativa fechada.'))) + '</b><br>' +
        esc(t(T('No se revela la causa: revisa el orden ipconfig → ping gateway → ping 8.8.8.8 → nslookup y carga una nueva variante (será otro incidente).',
                'A causa não é revelada: revise a ordem ipconfig → ping gateway → ping 8.8.8.8 → nslookup e carregue uma nova variante (será outro incidente).'))) + '</div>';
  };
  document.querySelectorAll('[data-diag]').forEach(function (b) {
    b.onclick = function () { var p = b.dataset.diag.split(':'); checkDiag(p[0], p[1]); };
  });
  document.querySelectorAll('[data-quiz]').forEach(function (b) {
    b.onclick = function () {
      var p = b.dataset.quiz.split(':'), i = +p[0], j = +p[1], q = QUIZ[i];
      var card = b.parentElement;
      card.querySelectorAll('[data-quiz]').forEach(function (x) { x.classList.remove('sel', 'right', 'wrong'); });
      b.classList.add(j === q.c ? 'right' : 'wrong');
      progress.quiz[i] = j === q.c;
      document.getElementById('quiz-fb-' + i).innerHTML =
        '<div class="feedback ' + (j === q.c ? 'good' : 'bad') + '"><b>' +
        (j === q.c ? t(T('Correcto. ', 'Correto. ')) : t(T('No. ', 'Não. '))) + '</b>' + esc(t(q.e)) + '</div>';
      renderComps();
    };
  });
  document.getElementById('btn-ticket-load').onclick = function () {
    var prev = attempts.ticket ? attempts.ticket.kind : null;
    /* P1-01: el ticket exige avería y corrección verificable; el generador
       de tickets nunca produce HEALTHY. */
    var kind = Ev.nextTicketIncident(prev);
    setupScenario(kind, 'ticket'); renderEvidence(); renderComps();
    document.getElementById('ticket-feedback').innerHTML = '';
    ['tk-sintoma-id', 'tk-hipotesis', 'tk-accion-id'].forEach(function (id) {
      document.getElementById(id).value = ''; });
  };
  document.getElementById('btn-ticket-fix').onclick = function () {
    if (!attempts.ticket) return;
    var accionId = document.getElementById('tk-accion-id').value;
    if (!accionId) {
      document.getElementById('ticket-feedback').innerHTML = '<div class="feedback bad">' +
        esc(t(T('Elige primero la acción correctiva estructurada.', 'Escolha primeiro a ação corretiva estruturada.'))) + '</div>';
      return;
    }
    var applied = Ev.applyFix(attempts.ticket, accionId);
    if (!applied.ok) {
      /* La acción no restablece el servicio: resultado observable, sin
         revelar la causa. Queda registrada como intento. */
      say(t(T('— La acción ejecutada no restableció el servicio. Verifica con un comando y reconsidera. —',
              '— A ação executada não restabeleceu o serviço. Verifique com um comando e reconsidere. —')), 'ev');
      flushLog(); renderSim();
      return;
    }
    Sim.setService(sim, 'dhcp', true); Sim.setService(sim, 'dns', true); Sim.setService(sim, 'gateway', true);
    if (!Sim.hasValidLease(sim)) Sim.renew(sim);
    say(t(T('— Corrección aplicada/escalada. Verifica ahora con un comando (nslookup / ping). —',
            '— Correção aplicada/escalonada. Verifique agora com um comando (nslookup / ping). —')), 'ev');
    flushLog(); renderSim();
  };
  document.getElementById('btn-ticket').onclick = function () {
    var fb = document.getElementById('ticket-feedback');
    if (!attempts.ticket) {
      fb.innerHTML = '<div class="feedback bad">' + esc(t(T('Carga primero el incidente del ticket e investiga en la terminal.',
        'Carregue primeiro o incidente do ticket e investigue no terminal.'))) + '</div>'; return;
    }
    var v = function (id) { return document.getElementById(id).value.trim(); };
    if (!v('tk-sintoma-id') || !v('tk-hipotesis') || !v('tk-accion-id')) {
      fb.innerHTML = '<div class="feedback bad">' +
        esc(t(T('Completa la selección estructurada: síntoma, hipótesis y acción correctiva.', 'Complete a seleção estruturada: sintoma, hipótese e ação corretiva.'))) + '</div>';
      return;
    }
    var res = Ev.evaluateTicket(attempts.ticket, {
      sintoma: v('tk-sintoma'), causa: v('tk-causa'),
      accion: v('tk-accion'), verificacion: v('tk-verificacion'),
      sintomaId: v('tk-sintoma-id'), hipotesis: v('tk-hipotesis'), accionId: v('tk-accion-id') });
    if (res.pass) {
      attempts.ticket.closed = true;
      Ev.recordOutcome(history, attempts.ticket, res);
    }
    var names = { 'rub-sintoma': T('Síntoma descrito', 'Sintoma descrito'),
      'rub-evidencias': T('Evidencias reales registradas y coherentes', 'Evidências reais registradas e coerentes'),
      'rub-causa': T('Causa raíz coherente con la evidencia', 'Causa raiz coerente com a evidência'),
      'rub-accion': T('Acción o escalado', 'Ação ou escalonamento'),
      'rub-verificacion': T('Verificación posterior registrada OK', 'Verificação posterior registrada OK') };
    fb.innerHTML = '<div class="feedback ' + (res.pass ? 'good' : 'bad') + '"><b>' +
      t(T('Rúbrica: ', 'Rubrica: ')) + res.score + '/7 — ' +
      (res.pass ? t(T('APROBADO', 'APROVADO')) : t(T('NO APROBADO (las puertas duras no se compensan con puntos)', 'NÃO APROVADO (as portas duras não se compensam com pontos)'))) + '</b><ul>' +
      res.checks.map(function (c) { return '<li>' + (c.ok ? '✓' : '✗') + ' ' + esc(t(names[c.id])) + ' (' + c.w + ')</li>'; }).join('') + '</ul>' +
      (res.gates.length ? '<ul>' + res.gates.map(function (g) { return '<li>⛔ ' + esc(gateText(g)) + '</li>'; }).join('') + '</ul>' : '') +
      '</div>';
    renderSim(); renderComps();
  };
}

document.getElementById('lang-es').onclick = function () { lang = 'es'; render(); };
document.getElementById('lang-pt').onclick = function () { lang = 'pt'; render(); };
render();
