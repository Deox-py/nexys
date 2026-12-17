/* NExys V14 Etapa 1.2 — Evaluación híbrida determinista.
   JS puro, sin DOM. Exportable para Node (tests) y navegador (window.NexysEval).
   Sin APIs externas ni IA: la decisión sale de datos estructurados.

   Arquitectura (auditoría Violet 426cf1b, P0-01..P0-05 / P1-01):
   1) Evidencias registradas del simulador, vinculadas a intento+escenario+modo
      y al estado del simulador al registrarse. Evidencia de otro intento,
      otro modo u otro estado no cuenta.
   2) Selección estructurada de hipótesis / síntoma / acción correctiva.
   3) Tabla causal por avería (CAUSAL, espejo del modelo canónico):
      resultados que cada hipótesis predice vs resultados observados.
   4) Acción correctiva seleccionada y ejecutada en el simulador.
   5) Verificación posterior registrada.
   6) Redacción libre solo complementaria: puede restar (irrelevante,
      duplicada, contradictoria con la evidencia/diagnóstico), nunca
      aprobar por sí sola. El análisis de texto usa léxicos finitos de
      conceptos/marcadores (tablas), no una acumulación de regex. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.NexysEval = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var KINDS = ['DNS_DOWN', 'GATEWAY_DOWN', 'DHCP_OR_LINK', 'HEALTHY'];
  var FAULT_KINDS = ['DNS_DOWN', 'GATEWAY_DOWN', 'DHCP_OR_LINK'];
  var seq = 0;

  /* ---------- Tabla causal (modelo canónico: evaluacion.hibridaEtapa12) ----------
     requerido: grupos de hechos; basta un hecho por grupo (patrón, no comando
     suelto). predicciones: hecho -> resultado esperado si la hipótesis es
     cierta; se contrasta con lo observado. */
  var CAUSAL = {
    DNS_DOWN: {
      componente: 'dns', competencia: 'comp-dns-vs-ip',
      requerido: [['ip-valida', 'ping-ext-ok'], ['ping-ext-ok'], ['nslookup-fail', 'ping-nombre-fail']],
      verificacion: ['nslookup-ok', 'ping-nombre-ok'],
      predicciones: { 'ip-valida': true, 'ping-ext-ok': true, 'ping-gateway-ok': true,
                      'nslookup-ok': false, 'ping-nombre-ok': false },
      acciones: ['reiniciar-servicio-dns', 'escalar-dns-n2'],
      sintomas: ['no-abre-paginas', 'hay-wifi-sin-internet']
    },
    GATEWAY_DOWN: {
      componente: 'gateway', competencia: 'comp-gateway-lan',
      requerido: [['ip-valida', 'ping-lan-ok'], ['ping-lan-ok'], ['ping-gateway-fail', 'ping-ext-fail']],
      verificacion: ['ping-ext-ok', 'ping-gateway-ok'],
      predicciones: { 'ip-valida': true, 'ping-lan-ok': true, 'nslookup-ok': true,
                      'ping-gateway-ok': false, 'ping-ext-ok': false },
      acciones: ['reiniciar-gateway', 'escalar-salida-proveedor'],
      sintomas: ['no-abre-paginas', 'hay-wifi-sin-internet']
    },
    DHCP_OR_LINK: {
      componente: 'dhcp', competencia: 'comp-dhcp-concesion',
      requerido: [['apipa'], ['ping-gateway-fail', 'ping-ext-fail', 'nslookup-fail', 'ping-nombre-fail']],
      verificacion: ['ip-valida', 'renew-ok'],
      predicciones: { 'apipa': true, 'ip-valida': false, 'ping-ext-ok': false, 'nslookup-ok': false },
      acciones: ['renovar-concesion-dhcp', 'revisar-enlace-dhcp'],
      sintomas: ['no-abre-paginas', 'sin-conexion-ip-rara']
    },
    HEALTHY: {
      componente: 'ninguno', competencia: 'comp-diagnostico-ordenado',
      requerido: [['ip-valida'], ['ping-ext-ok'], ['nslookup-ok']],
      verificacion: [],
      predicciones: { 'ip-valida': true, 'ping-ext-ok': true, 'ping-gateway-ok': true, 'nslookup-ok': true },
      acciones: ['no-tocar-documentar'],
      sintomas: ['todo-funciona']
    }
  };
  var ACCIONES = ['reiniciar-servicio-dns', 'escalar-dns-n2', 'reiniciar-gateway',
    'escalar-salida-proveedor', 'renovar-concesion-dhcp', 'revisar-enlace-dhcp',
    'no-tocar-documentar', 'reinstalar-windows', 'cambiar-impresora'];
  var SINTOMAS = ['no-abre-paginas', 'hay-wifi-sin-internet', 'sin-conexion-ip-rara',
    'todo-funciona', 'impresora-no-imprime'];

  function actionCompatible(kind, accionId) {
    return !!CAUSAL[kind] && CAUSAL[kind].acciones.indexOf(accionId) >= 0;
  }
  function symptomCompatible(kind, sintomaId) {
    return !!CAUSAL[kind] && CAUSAL[kind].sintomas.indexOf(sintomaId) >= 0;
  }

  /* ---------- Intento: unidad de evidencia vinculada ---------- */
  function createAttempt(kind, mode, scenarioId) {
    if (KINDS.indexOf(kind) < 0) throw new Error('incidente desconocido: ' + kind);
    var n = ++seq;
    return {
      id: 'intento-' + n, scenarioId: scenarioId || ('escenario-' + n),
      kind: kind, mode: mode || 'autonomous',
      commands: [],
      actionAttempts: [],
      hintsUsed: 0, assisted: false, fixApplied: false, fixActionId: null,
      submitted: false, closed: false, accredited: false,
      invalidated: false, invalidateReason: null
    };
  }

  /* Reiniciar el simulador o cargar otro escenario invalida el intento
     abierto (P0-05): sus evidencias ya no describen el estado actual. */
  function invalidateAttempt(attempt, reason) {
    if (attempt && !attempt.closed) {
      attempt.invalidated = true;
      attempt.invalidateReason = reason || 'reinicio';
    }
    return attempt;
  }

  function classify(raw, result) {
    var parts = String(raw || '').trim().toLowerCase().split(/\s+/);
    var lines = (result && result.lines ? result.lines.join('\n') : '');
    if (parts[0] === 'ipconfig' && parts[1] === '/renew')
      return { type: 'renew', target: null, ok: !!result.ok, reason: result.reason || (result.ok ? 'OK' : 'RENEW_FAIL') };
    if (parts[0] === 'ipconfig') {
      var apipa = /169\.254\./.test(lines);
      return { type: 'ipconfig', target: null, ok: !!result.ok && !apipa,
               reason: apipa ? 'APIPA' : (result.ok ? 'IP_VALIDA' : 'SIN_CONFIG') };
    }
    if (parts[0] === 'ping' && parts[1]) {
      var t = parts[1], type = 'ping-nombre';
      if (/^\d+\.\d+\.\d+\.\d+$/.test(t))
        type = t === '192.168.1.10' ? 'ping-lan' : t === '192.168.1.1' ? 'ping-gateway' : 'ping-ext';
      return { type: type, target: t, ok: !!result.ok, reason: result.reason || (result.ok ? 'OK' : 'FAIL') };
    }
    if (parts[0] === 'nslookup' && parts[1])
      return { type: 'nslookup', target: parts[1], ok: !!result.ok, reason: result.reason || (result.ok ? 'OK' : 'FAIL') };
    return { type: 'otro', target: null, ok: false, reason: 'NO_RECONOCIDO' };
  }

  /* ¿El estado del simulador al ejecutar el comando corresponde al
     incidente del intento? Evidencia reunida con la red ya sana (tras un
     reinicio) no prueba el incidente DNS_DOWN y no cuenta. */
  function stateMatchesKind(kind, st) {
    if (!st) return true; // llamadas legadas sin contexto (tests 1.1)
    if (kind === 'DNS_DOWN') return st.dnsUp === false;
    if (kind === 'GATEWAY_DOWN') return st.gatewayUp === false;
    if (kind === 'DHCP_OR_LINK') return st.configKind === 'apipa';
    if (kind === 'HEALTHY') return st.dhcpUp && st.dnsUp && st.gatewayUp && st.configKind === 'dhcp';
    return false;
  }

  /* Registra un comando SOLO si se ejecutó en este intento, este escenario
     y este modo. ctx: {scenarioId, mode, simState} */
  function recordCommand(attempt, raw, result, ctx) {
    if (!attempt || attempt.closed || attempt.invalidated) return null;
    ctx = ctx || {};
    if (ctx.scenarioId && ctx.scenarioId !== attempt.scenarioId) return null;
    if (ctx.mode && ctx.mode !== attempt.mode) return null;
    var c = classify(raw, result || {});
    c.raw = String(raw || '').trim();
    c.attemptId = attempt.id;
    c.scenarioId = attempt.scenarioId;
    c.mode = attempt.mode;
    c.phase = attempt.fixApplied ? 'post' : 'pre';
    c.estadoCoherente = c.phase === 'post' ? true : stateMatchesKind(attempt.kind, ctx.simState);
    attempt.commands.push(c);
    return c;
  }

  /* Acción correctiva seleccionada y ejecutada. Solo una acción compatible
     con la avería cuenta como corrección aplicada; las demás quedan
     registradas como intentos (la verificación posterior lo demostrará). */
  function applyFix(attempt, accionId) {
    if (!attempt || attempt.closed || attempt.invalidated)
      return { ok: false, reason: 'intento-no-abierto' };
    if (accionId) {
      var compatible = actionCompatible(attempt.kind, accionId);
      attempt.actionAttempts.push({ accionId: accionId, compatible: compatible });
      if (!compatible) return { ok: false, reason: 'accion-no-corresponde' };
      attempt.fixActionId = accionId;
    }
    attempt.fixApplied = true;
    return { ok: true };
  }
  function requestHint(attempt) { attempt.hintsUsed++; attempt.assisted = true; return attempt; }

  /* Hechos observados derivados del registro válido del intento. */
  function facts(attempt, phase) {
    var f = {};
    attempt.commands.forEach(function (c) {
      if (c.attemptId !== attempt.id || c.scenarioId !== attempt.scenarioId) return;
      if (phase && c.phase !== phase) return;
      if (c.phase === 'pre' && c.estadoCoherente === false) return;
      if (c.type === 'ipconfig' && c.reason === 'IP_VALIDA') f['ip-valida'] = true;
      if (c.type === 'ipconfig' && c.reason === 'APIPA') f['apipa'] = true;
      if (c.type === 'renew' && c.ok) f['renew-ok'] = true;
      if (c.type.indexOf('ping-') === 0 || c.type === 'nslookup')
        f[c.type + (c.ok ? '-ok' : '-fail')] = true;
    });
    return f;
  }

  function missingEvidence(attempt) {
    var f = facts(attempt, 'pre');
    return CAUSAL[attempt.kind].requerido.filter(function (group) {
      return !group.some(function (x) { return f[x]; });
    }).map(function (group) { return group.join('|'); });
  }
  function hasRequiredEvidence(attempt) {
    return !attempt.invalidated && missingEvidence(attempt).length === 0;
  }

  function hasVerification(attempt) {
    if (attempt.invalidated) return false;
    if (attempt.kind === 'HEALTHY') return true;
    if (!attempt.fixApplied) return false;
    var f = facts(attempt, 'post');
    return CAUSAL[attempt.kind].verificacion.some(function (x) { return f[x]; });
  }

  /* Esperado vs observado: predicciones de la hipótesis elegida contra los
     hechos registrados. Una hipótesis cuyas predicciones contradice la
     evidencia no puede acreditar, aunque coincida con la avería oculta. */
  function predictionsCheck(attempt, chosen) {
    var pred = (CAUSAL[chosen] || {}).predicciones || {};
    var f = facts(attempt, 'pre'), matched = [], contradicted = [];
    Object.keys(pred).forEach(function (fact) {
      var observed = !!f[fact];
      var failFact = fact.replace(/-ok$/, '-fail');
      var observedFail = !!f[failFact];
      if (pred[fact] && observed) matched.push(fact);
      else if (pred[fact] && observedFail) contradicted.push(fact);
      else if (!pred[fact] && observed) contradicted.push(fact);
      else if (!pred[fact] && observedFail) matched.push(failFact);
    });
    return { matched: matched, contradicted: contradicted };
  }

  /* Declaración estructurada de lo observado: el estudiante declara qué
     respondió cada sonda; se contrasta con el registro real. Declarar un
     resultado distinto del registrado bloquea el envío (sin revelar nada). */
  var PROBES = {
    'ipconfig': ['ip-valida', 'apipa'],
    'ping-lan': ['ping-lan-ok', 'ping-lan-fail'],
    'ping-gateway': ['ping-gateway-ok', 'ping-gateway-fail'],
    'ping-ext': ['ping-ext-ok', 'ping-ext-fail'],
    'nslookup': ['nslookup-ok', 'nslookup-fail']
  };
  function observationsCheck(attempt, observados) {
    if (!observados) return { ok: true, declared: 0, mismatches: [] };
    var f = facts(attempt, 'pre'), mismatches = [], declared = 0;
    Object.keys(PROBES).forEach(function (probe) {
      var v = observados[probe];
      if (!v || v === 'sin-probar') return;
      declared++;
      var okFact = PROBES[probe][0], failFact = PROBES[probe][1];
      if (probe === 'ipconfig') {
        if (v === 'valida' && !f['ip-valida']) mismatches.push(probe);
        if (v === 'apipa' && !f['apipa']) mismatches.push(probe);
        return;
      }
      if (v === 'ok' && !f[okFact]) mismatches.push(probe);
      if (v === 'fail' && !f[failFact]) mismatches.push(probe);
    });
    return { ok: mismatches.length === 0, declared: declared, mismatches: mismatches };
  }

  /* ---------- Texto complementario: calidad, relevancia, contradicción ----------
     Léxicos finitos ES/PT. No se busca «comprender» el texto: solo detectar
     irrelevancia total, duplicación entre campos y contradicciones
     explícitas contra el diagnóstico/evidencia. */
  var STOP = ('el la los las un una unos unas de del al en y o que es se no si con por para como ' +
    'o a os as um uma uns umas do da dos das em e ou que se nao sim com por para como').split(' ');
  function normalize(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  }
  function tokens(s) { return normalize(s).match(/[a-z0-9.]+/g) || []; }

  function textQuality(text) {
    var tk = tokens(text), reasons = [];
    var content = tk.filter(function (w) { return w.length > 2 && STOP.indexOf(w) < 0; });
    var uniq = {}; content.forEach(function (w) { uniq[w] = true; });
    var uniqCount = Object.keys(uniq).length;
    if (tk.length < 5 || uniqCount < 4) reasons.push('demasiado-corto-o-vacio');
    if (content.length >= 8 && uniqCount / content.length < 0.45) reasons.push('repetitivo');
    var freq = {}; content.forEach(function (w) { freq[w] = (freq[w] || 0) + 1; });
    var maxFreq = Math.max.apply(null, [0].concat(Object.keys(freq).map(function (k) { return freq[k]; })));
    if (content.length >= 8 && maxFreq / content.length > 0.3) reasons.push('palabra-dominante');
    var bigrams = {}, repeated = 0;
    for (var i = 0; i + 1 < tk.length; i++) {
      var b = tk[i] + ' ' + tk[i + 1];
      if (bigrams[b]) repeated++; bigrams[b] = true;
    }
    if (tk.length >= 10 && repeated / (tk.length - 1) > 0.35) reasons.push('frases-repetidas');
    if (/lorem|ipsum|asdf|qwerty|xxxx|bla bla/.test(normalize(text))) reasons.push('relleno-conocido');
    return { ok: reasons.length === 0, reasons: reasons, tokens: tk.length, uniqueContent: uniqCount };
  }

  var COMPONENT_WORDS = {
    dns: ['dns', 'nslookup', 'resolucion', 'resolucao', 'agenda'],
    gateway: ['gateway', 'router', 'roteador', 'salida', 'saida'],
    dhcp: ['dhcp', 'apipa', 'concesion', 'concessao', '169.254'],
    impresora: ['impresora', 'impressora', 'printer'],
    cable: ['cable', 'cabo'],
    wifi: ['wifi', 'wi-fi']
  };
  /* Conceptos del dominio: un campo sin ninguno es irrelevante (bicicleta). */
  var DOMAIN = ('dns dhcp gateway router roteador ip ping nslookup internet pagina paginas web ' +
    'navegador conexion conexao red rede wifi nombre nombres nome nomes resolucion resolucao ' +
    'usuario usuaria cliente servicio servico servidor enlace proveedor provedor cable cabo ' +
    'concesion concessao apipa 169.254 192.168 8.8.8.8 google.com impresora impressora ' +
    'reinicie reiniciar reiniciei escalar escale escalonamento renovar renove correccion correcao ' +
    'comprobe verifique comprovar verificar carga carrega responde resuelve resolve funciona ' +
    'abre abrem abrir manana manha temprano cedo salida saida lan equipo equipamento computadora computador').split(' ');
  function relevanceCheck(text) {
    var tk = tokens(text);
    var hits = tk.filter(function (w) { return DOMAIN.indexOf(w) >= 0; });
    return { ok: hits.length > 0, hits: hits };
  }
  function fieldSimilarity(a, b) {
    var sa = {}, sb = {};
    tokens(a).forEach(function (w) { if (w.length > 2) sa[w] = true; });
    tokens(b).forEach(function (w) { if (w.length > 2) sb[w] = true; });
    var ka = Object.keys(sa), kb = Object.keys(sb);
    if (!ka.length || !kb.length) return 0;
    var inter = ka.filter(function (w) { return sb[w]; }).length;
    return inter / Math.max(ka.length, kb.length);
  }

  function componentOf(word) {
    var found = null;
    Object.keys(COMPONENT_WORDS).forEach(function (comp) {
      if (COMPONENT_WORDS[comp].indexOf(word) >= 0) found = comp;
    });
    return found;
  }
  function componentsAfter(tk, markers, windowSize) {
    var out = [];
    for (var i = 0; i < tk.length; i++) {
      markers.forEach(function (marker) {
        var mw = marker.split(' ');
        var match = mw.every(function (w, j) { return tk[i + j] === w; });
        if (!match) return;
        for (var k = i + mw.length; k < Math.min(tk.length, i + mw.length + windowSize); k++) {
          var comp = componentOf(tk[k]);
          if (comp && out.indexOf(comp) < 0) out.push(comp);
        }
      });
    }
    return out;
  }
  var CONCLUSION_MARKERS = ['el problema es', 'la causa es', 'por tanto', 'por lo tanto',
    'concluyo que', 'conclusion', 'falla el', 'falla la', 'es el', 'es la',
    'o problema e', 'a causa e', 'portanto', 'concluo que', 'falha o', 'falha a', 'e o', 'e a'];
  var DISCARD_MARKERS = ['descarto', 'descarta', 'descartado', 'descartada', 'excluyo', 'excluido',
    'no es el', 'no es la', 'no es', 'nao e o', 'nao e a', 'nao e', 'descarto o', 'descarto a'];
  var HEALTHY_PHRASES = ['funciona perfectamente', 'funciona perfeitamente', 'funciona bien',
    'funciona bem', 'esta sano', 'esta sana', 'esta saudavel', 'sin fallo', 'sem falha',
    'funciona correctamente', 'funciona corretamente', 'perfectamente', 'perfeitamente'];

  function textContradictions(text, kind) {
    var tk = tokens(text);
    var reasons = [];
    var expected = CAUSAL[kind] ? CAUSAL[kind].componente : null;
    var concluded = componentsAfter(tk, CONCLUSION_MARKERS, 6);
    var discarded = componentsAfter(tk, DISCARD_MARKERS, 5);
    if (expected && expected !== 'ninguno') {
      if (discarded.indexOf(expected) >= 0) reasons.push('descarta-la-causa-seleccionada');
      if (concluded.length && concluded.indexOf(expected) < 0)
        reasons.push('concluye-otra-causa:' + concluded.join(','));
      COMPONENT_WORDS[expected].forEach(function (w) {
        var idx = tk.indexOf(w);
        if (idx < 0) return;
        var windowText = ' ' + tk.slice(Math.max(0, idx - 3), idx + 7).join(' ') + ' ';
        HEALTHY_PHRASES.forEach(function (p) {
          if (windowText.indexOf(' ' + p) >= 0 &&
              reasons.indexOf('afirma-sano-el-componente-caido') < 0)
            reasons.push('afirma-sano-el-componente-caido');
        });
      });
    }
    if (kind === 'HEALTHY' && concluded.length)
      reasons.push('concluye-averia-en-red-sana:' + concluded.join(','));
    return { ok: reasons.length === 0, reasons: reasons, concluded: concluded, discarded: discarded };
  }

  var CAUSE_WORDS = {
    DNS_DOWN: /\b(dns|nombre|nombres|resolucion|resolucao|agenda|nslookup)\b/,
    GATEWAY_DOWN: /\b(gateway|salida|saida|router|roteador|puerta de enlace)\b/,
    DHCP_OR_LINK: /\b(dhcp|apipa|169\.254|concesion|concessao|enlace)\b/,
    HEALTHY: /\b(sana|saudavel|sin fallo|sem falha|funciona|correcto|correto)\b/
  };
  function causeMatches(text, kind) {
    var n = normalize(text);
    if (!CAUSE_WORDS[kind].test(n)) return false;
    return textContradictions(text, kind).ok;
  }

  /* Conceptos de evidencia citables; cada uno exige el hecho en el registro. */
  var CONCEPTS = [
    { fact: 'ping-ext-ok',      re: /(ping[^.]{0,40}(ip|numero|8\.8\.8\.8)[^.]{0,40}(ok|responde|funciona))|((ip|numero|8\.8\.8\.8)[^.]{0,30}(responde|funciona))/,
      notRe: /\b(no|nao)\s+(responde|funciona)/ },
    { fact: 'nslookup-fail',    re: /nslookup[^.]{0,50}(falla|falha|agota|esgota|tiempo|tempo|no responde|nao responde)/ },
    { fact: 'ping-nombre-fail', re: /(nombre|nome|google\.com)[^.]{0,50}(falla|falha|no resuelve|nao resolve|no abre|nao abre|no responde|nao responde)/ },
    { fact: 'apipa',            re: /(169\.254|apipa|autoconfigurada)/ },
    { fact: 'ping-lan-ok',      re: /(impresora|impressora|lan|red local|rede local)[^.]{0,50}(ok|responde|funciona|viva)/ },
    { fact: 'ping-gateway-fail',re: /gateway[^.]{0,50}(falla|falha|no responde|nao responde|caido|agota|esgota)/ },
    { fact: 'ip-valida',        re: /ipconfig[^.]{0,60}(192\.168|valida|valido|correcta|correta)/ },
    { fact: 'nslookup-ok',      re: /nslookup[^.]{0,50}(ok|resuelve|resolve|responde)/,
      notRe: /nslookup[^.]{0,60}\b(no|nao)\s+(resuelve|resolve|responde)/ }
  ];
  function justificationCheck(text, attempt, chosenKind) {
    var q = textQuality(text);
    if (!q.ok) return { ok: false, reasons: q.reasons };
    if (!relevanceCheck(text).ok) return { ok: false, reasons: ['irrelevante'] };
    var contra = textContradictions(text, chosenKind || attempt.kind);
    if (!contra.ok) return { ok: false, reasons: contra.reasons };
    var n = normalize(text), f = facts(attempt, 'pre');
    var cited = CONCEPTS.filter(function (c) { return c.re.test(n) && !(c.notRe && c.notRe.test(n)); });
    if (!cited.length) return { ok: false, reasons: ['sin-referencia-a-evidencia'] };
    var invented = cited.filter(function (c) { return !f[c.fact]; });
    if (invented.length) return { ok: false, reasons: ['evidencia-no-registrada:' + invented.map(function (c) { return c.fact; }).join(',')] };
    return { ok: true, reasons: [], cited: cited.map(function (c) { return c.fact; }) };
  }

  /* ---------- Generadores de incidentes ---------- */
  function controlsVisible(attempt) {
    return !(attempt && (attempt.mode === 'autonomous' || attempt.mode === 'ticket') && !attempt.closed);
  }
  function nextIncident(prevKind, rng) {
    var pool = KINDS.filter(function (k) { return k !== prevKind; });
    return pool[Math.floor((rng || Math.random)() * pool.length)];
  }
  /* P1-01: un ticket exige avería y corrección verificable; HEALTHY queda
     fuera del generador de tickets (sin falso positivo encubierto). */
  function nextTicketIncident(prevKind, rng) {
    var pool = FAULT_KINDS.filter(function (k) { return k !== prevKind; });
    return pool[Math.floor((rng || Math.random)() * pool.length)];
  }

  /* ---------- Práctica autónoma: un envío, sin descarte ---------- */
  function submitAutonomous(attempt, chosen, justification, structured) {
    if (attempt.invalidated)
      return { status: 'invalidated', accredited: false, reveal: false, reason: attempt.invalidateReason };
    if (attempt.closed) return { status: 'closed', accredited: attempt.accredited, reveal: false };
    var missing = missingEvidence(attempt);
    if (missing.length)
      return { status: 'blocked-evidence', accredited: false, reveal: false, missing: missing };
    var obs = observationsCheck(attempt, structured && structured.observados);
    if (!obs.ok)
      return { status: 'blocked-observation', accredited: false, reveal: false, mismatches: obs.mismatches };
    var just = justificationCheck(justification, attempt, chosen);
    /* Concluir otra avería del catálogo (gateway/dhcp/dns) es un diagnóstico
       erróneo: cierra el intento como fallo, sin dar pie a cambiar la
       elección por descarte. Concluir un componente ajeno (impresora),
       descartar la causa elegida o afirmar sano lo caído bloquea el envío
       sin acreditar: la justificación debe reescribirse coherente. */
    var faultConclusionMismatch = !just.ok && just.reasons.length > 0 &&
      just.reasons.every(function (r) {
        return /^concluye-otra-causa:(dns|gateway|dhcp)(,(dns|gateway|dhcp))*$/.test(r);
      });
    if (!just.ok && !faultConclusionMismatch)
      return { status: 'blocked-justification', accredited: false, reveal: false, reasons: just.reasons };
    attempt.submitted = true; attempt.closed = true;
    var pred = predictionsCheck(attempt, chosen);
    var correct = chosen === attempt.kind && pred.contradicted.length === 0 &&
      !faultConclusionMismatch;
    attempt.accredited = correct && !attempt.assisted;
    return {
      status: attempt.assisted ? 'assisted' : (correct ? 'accredited' : 'failed'),
      accredited: attempt.accredited, correct: correct,
      reveal: correct,
      predictions: pred,
      nextKind: nextIncident(attempt.kind)
    };
  }

  /* ---------- Ticket: puertas duras + rúbrica /7 ---------- */
  function evaluateTicket(attempt, fields) {
    fields = fields || {};
    var gates = [], checks = [];
    var evOk = hasRequiredEvidence(attempt);
    var verOk = hasVerification(attempt);
    var names = ['sintoma', 'causa', 'accion', 'verificacion'];
    var q = {}, rel = {};
    names.forEach(function (name) {
      q[name] = textQuality(fields[name]);
      rel[name] = relevanceCheck(fields[name]);
      if (!q[name].ok) gates.push('texto-' + name + ':' + q[name].reasons.join('+'));
      else if (!rel[name].ok) gates.push('campo-irrelevante:' + name);
    });
    for (var i = 0; i < names.length; i++)
      for (var j = i + 1; j < names.length; j++)
        if (fieldSimilarity(fields[names[i]], fields[names[j]]) >= 0.8)
          gates.push('campos-duplicados:' + names[i] + '=' + names[j]);

    var causaOk = q.causa.ok && causeMatches(fields.causa, attempt.kind);
    var just = justificationCheck(fields.causa, attempt, attempt.kind);
    var contra = textContradictions(fields.causa, attempt.kind);
    var sintomaContra = textContradictions(fields.sintoma, attempt.kind);

    if (attempt.invalidated) gates.push('intento-invalidado');
    if (!attempt.commands.length) gates.push('sin-evidencias-registradas');
    else if (!evOk) gates.push('evidencia-incompleta-o-incoherente');
    if (!causaOk) gates.push('causa-no-coherente');
    if (!contra.ok) gates.push('causa-contradictoria:' + contra.reasons.join('+'));
    if (!sintomaContra.ok) gates.push('sintoma-contradictorio:' + sintomaContra.reasons.join('+'));
    if (q.causa.ok && !just.ok) gates.push('causa-sin-evidencia-citada');
    if (fields.hipotesis && fields.hipotesis !== attempt.kind)
      gates.push('hipotesis-no-coherente');
    if (fields.sintomaId && !symptomCompatible(attempt.kind, fields.sintomaId))
      gates.push('sintoma-estructurado-incoherente');
    if (fields.accionId && !actionCompatible(attempt.kind, fields.accionId))
      gates.push('accion-estructurada-incoherente');
    if (attempt.fixActionId && fields.accionId && attempt.fixActionId !== fields.accionId)
      gates.push('accion-declarada-distinta-de-la-ejecutada');
    if (!verOk) gates.push('sin-verificacion-posterior');

    var accionOk = q.accion.ok && rel.accion.ok &&
      (!fields.accionId || actionCompatible(attempt.kind, fields.accionId)) &&
      !(attempt.actionAttempts.length && !attempt.actionAttempts[0].compatible);
    checks.push({ id: 'rub-sintoma', ok: q.sintoma.ok && rel.sintoma.ok && sintomaContra.ok, w: 1 });
    checks.push({ id: 'rub-evidencias', ok: evOk, w: 2 });
    checks.push({ id: 'rub-causa', ok: causaOk && just.ok && contra.ok, w: 2 });
    checks.push({ id: 'rub-accion', ok: accionOk, w: 1 });
    checks.push({ id: 'rub-verificacion', ok: verOk && q.verificacion.ok && rel.verificacion.ok, w: 1 });
    var score = checks.reduce(function (a, c) { return a + (c.ok ? c.w : 0); }, 0);
    return { score: score, max: 7, pass: gates.length === 0 && score >= 5,
             gates: gates, checks: checks,
             evidence: attempt.commands.map(function (c) {
               return { raw: c.raw, type: c.type, ok: c.ok, phase: c.phase,
                        attemptId: c.attemptId, scenarioId: c.scenarioId };
             }) };
  }

  /* ---------- Historial y competencias (P0-04) ----------
     Las competencias se calculan SOLO desde intentos completados y
     registrados con su escenario. Generar/abrir un escenario nuevo no
     acredita nada; el tipo del escenario abierto nunca se usa. */
  function createHistory() { return { outcomes: [] }; }
  function recordOutcome(history, attempt, outcome) {
    if (!history || !attempt || attempt.invalidated) return null;
    if (history.outcomes.some(function (o) { return o.attemptId === attempt.id; })) return null;
    var entry = {
      attemptId: attempt.id, scenarioId: attempt.scenarioId,
      kind: attempt.kind, mode: attempt.mode,
      accredited: !!(outcome && outcome.accredited),
      pass: !!(outcome && outcome.pass),
      assisted: !!attempt.assisted
    };
    history.outcomes.push(entry);
    return entry;
  }
  function competencyEvidence(history) {
    var ev = {};
    function push(comp, label) {
      ev[comp] = ev[comp] || [];
      if (ev[comp].indexOf(label) < 0) ev[comp].push(label);
    }
    (history ? history.outcomes : []).forEach(function (o) {
      var comp = CAUSAL[o.kind] ? CAUSAL[o.kind].competencia : null;
      if (o.mode === 'autonomous' && o.accredited) {
        if (comp) push(comp, 'autonoma:' + o.kind + ':' + o.attemptId);
        push('comp-diagnostico-ordenado', 'autonoma:' + o.kind + ':' + o.attemptId);
      } else if (o.mode === 'ticket' && o.pass) {
        if (comp) push(comp, 'ticket:' + o.kind + ':' + o.attemptId);
        push('comp-diagnostico-ordenado', 'ticket:' + o.kind + ':' + o.attemptId);
      } else if (o.mode === 'guided' && o.accredited) {
        if (comp) push(comp, 'guiada:' + o.kind + ':' + o.attemptId);
      }
    });
    return ev;
  }

  return { KINDS: KINDS, FAULT_KINDS: FAULT_KINDS, CAUSAL: CAUSAL,
           ACCIONES: ACCIONES, SINTOMAS: SINTOMAS,
           actionCompatible: actionCompatible, symptomCompatible: symptomCompatible,
           createAttempt: createAttempt, invalidateAttempt: invalidateAttempt,
           recordCommand: recordCommand, applyFix: applyFix, requestHint: requestHint,
           facts: facts, missingEvidence: missingEvidence,
           hasRequiredEvidence: hasRequiredEvidence, hasVerification: hasVerification,
           predictionsCheck: predictionsCheck, observationsCheck: observationsCheck,
           textQuality: textQuality, relevanceCheck: relevanceCheck,
           fieldSimilarity: fieldSimilarity, textContradictions: textContradictions,
           causeMatches: causeMatches, justificationCheck: justificationCheck,
           controlsVisible: controlsVisible, nextIncident: nextIncident,
           nextTicketIncident: nextTicketIncident,
           submitAutonomous: submitAutonomous, evaluateTicket: evaluateTicket,
           createHistory: createHistory, recordOutcome: recordOutcome,
           competencyEvidence: competencyEvidence };
});
