/* NExys V14 Etapa 1.1 — Evaluación con evidencias reales del simulador.
   JS puro, sin DOM. Exportable para Node (tests) y navegador (window.NexysEval).
   Corrige los dos P0 de la auditoría de Violet sobre 72488e2:
   (1) rúbrica de ticket aprobable con relleno / sin evidencias;
   (2) práctica autónoma acreditable probando opciones sin investigar.
   Principio: la evidencia es el registro de comandos ejecutados en el
   intento actual y sus resultados, nunca texto libre autodeclarado. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.NexysEval = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var KINDS = ['DNS_DOWN', 'GATEWAY_DOWN', 'DHCP_OR_LINK', 'HEALTHY'];
  var seq = 0;

  /* ---------- Intento: unidad de evidencia vinculada ---------- */
  function createAttempt(kind, mode) {
    if (KINDS.indexOf(kind) < 0) throw new Error('incidente desconocido: ' + kind);
    return {
      id: 'intento-' + (++seq), kind: kind, mode: mode || 'autonomous',
      commands: [],          // {raw, type, target, ok, reason, phase:'pre'|'post'}
      hintsUsed: 0, assisted: false, fixApplied: false,
      submitted: false, closed: false, accredited: false
    };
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

  /* Registra un comando SOLO si se ejecutó de verdad en este intento.
     La fase 'post' marca la verificación posterior a la corrección. */
  function recordCommand(attempt, raw, result) {
    if (attempt.closed) return null;
    var c = classify(raw, result || {});
    c.raw = String(raw || '').trim();
    c.phase = attempt.fixApplied ? 'post' : 'pre';
    attempt.commands.push(c);
    return c;
  }

  function applyFix(attempt) { attempt.fixApplied = true; return attempt; }
  function requestHint(attempt) { attempt.hintsUsed++; attempt.assisted = true; return attempt; }

  /* Hechos observados (pre-corrección) derivados del registro, no del texto. */
  function facts(attempt, phase) {
    var f = {};
    attempt.commands.forEach(function (c) {
      if (phase && c.phase !== phase) return;
      if (c.type === 'ipconfig' && c.reason === 'IP_VALIDA') f['ip-valida'] = true;
      if (c.type === 'ipconfig' && c.reason === 'APIPA') f['apipa'] = true;
      if (c.type === 'renew' && c.ok) f['renew-ok'] = true;
      if (c.type.indexOf('ping-') === 0 || c.type === 'nslookup')
        f[c.type + (c.ok ? '-ok' : '-fail')] = true;
    });
    return f;
  }

  /* Evidencia mínima coherente por incidente: patrones de resultados,
     no comandos sueltos. Ej. DNS exige IP sana + nombre fallando. */
  var REQUIRED = {
    DNS_DOWN:      [['ip-valida', 'ping-ext-ok'], ['ping-ext-ok'], ['nslookup-fail', 'ping-nombre-fail']],
    GATEWAY_DOWN:  [['ip-valida', 'ping-lan-ok'], ['ping-lan-ok'], ['ping-gateway-fail', 'ping-ext-fail']],
    DHCP_OR_LINK:  [['apipa'], ['ping-gateway-fail', 'ping-ext-fail', 'nslookup-fail', 'ping-nombre-fail']],
    HEALTHY:       [['ip-valida'], ['ping-ext-ok'], ['nslookup-ok']]
  };
  function missingEvidence(attempt) {
    var f = facts(attempt, 'pre');
    return REQUIRED[attempt.kind].filter(function (group) {
      return !group.some(function (x) { return f[x]; });
    }).map(function (group) { return group.join('|'); });
  }
  function hasRequiredEvidence(attempt) { return missingEvidence(attempt).length === 0; }

  /* Verificación posterior: comando OK tras la corrección, pertinente
     al incidente. En red sana no hay corrección que verificar. */
  var VERIFY = {
    DNS_DOWN: ['nslookup-ok', 'ping-nombre-ok'],
    GATEWAY_DOWN: ['ping-ext-ok', 'ping-gateway-ok'],
    DHCP_OR_LINK: ['ip-valida', 'renew-ok'],
    HEALTHY: []
  };
  function hasVerification(attempt) {
    if (attempt.kind === 'HEALTHY') return true;
    if (!attempt.fixApplied) return false;
    var f = facts(attempt, 'post');
    return VERIFY[attempt.kind].some(function (x) { return f[x]; });
  }

  /* ---------- Calidad de texto: anti-relleno ---------- */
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

  /* ---------- Coherencia causa/justificación <-> evidencia ---------- */
  var CAUSE_WORDS = {
    DNS_DOWN: /\b(dns|nombre|nombres|resolucion|resolucao|agenda|nslookup)\b/,
    GATEWAY_DOWN: /\b(gateway|salida|saida|router|roteador|puerta de enlace)\b/,
    DHCP_OR_LINK: /\b(dhcp|apipa|169\.254|concesion|concessao|enlace)\b/,
    HEALTHY: /\b(sana|saudavel|sin fallo|sem falha|funciona|correcto|correto)\b/
  };
  function causeMatches(text, kind) {
    var n = normalize(text);
    if (!CAUSE_WORDS[kind].test(n)) return false;
    /* Contradicción explícita: atribuirlo a otro componente como causa. */
    var claims = KINDS.filter(function (k) { return k !== kind && k !== 'HEALTHY'; })
      .filter(function (k) { return CAUSE_WORDS[k].test(n); });
    /* Mencionar otro componente es normal al descartarlo («no es el DNS»);
       solo es contradicción si no hay negación cerca. Aproximación didáctica. */
    var contradiction = claims.some(function (k) {
      var m = n.match(CAUSE_WORDS[k]);
      var before = n.slice(Math.max(0, m.index - 14), m.index);
      return !/\b(no|nao|sin|sem|descart|exclu)/.test(before);
    });
    return !contradiction;
  }

  /* Conceptos de evidencia que una justificación puede citar; cada uno
     exige el hecho correspondiente en el registro del intento. */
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
  function justificationCheck(text, attempt) {
    var q = textQuality(text);
    if (!q.ok) return { ok: false, reasons: q.reasons };
    var n = normalize(text), f = facts(attempt, 'pre');
    var cited = CONCEPTS.filter(function (c) { return c.re.test(n) && !(c.notRe && c.notRe.test(n)); });
    if (!cited.length) return { ok: false, reasons: ['sin-referencia-a-evidencia'] };
    var invented = cited.filter(function (c) { return !f[c.fact]; });
    if (invented.length) return { ok: false, reasons: ['evidencia-no-registrada:' + invented.map(function (c) { return c.fact; }).join(',')] };
    return { ok: true, reasons: [], cited: cited.map(function (c) { return c.fact; }) };
  }

  /* ---------- Práctica autónoma: un envío, sin descarte ---------- */
  function controlsVisible(attempt) {
    /* Durante la evaluación autónoma se ocultan los interruptores de
       avería (y el estado del diagrama): revelan la respuesta. */
    return !(attempt && (attempt.mode === 'autonomous' || attempt.mode === 'ticket') && !attempt.closed);
  }
  function nextIncident(prevKind, rng) {
    var pool = KINDS.filter(function (k) { return k !== prevKind; });
    return pool[Math.floor((rng || Math.random)() * pool.length)];
  }

  function submitAutonomous(attempt, chosen, justification) {
    if (attempt.closed) return { status: 'closed', accredited: attempt.accredited, reveal: false };
    var missing = missingEvidence(attempt);
    if (missing.length)
      return { status: 'blocked-evidence', accredited: false, reveal: false, missing: missing };
    var just = justificationCheck(justification, attempt);
    if (!just.ok)
      return { status: 'blocked-justification', accredited: false, reveal: false, reasons: just.reasons };
    /* Único envío que cierra el intento: no hay retroalimentación opción
       a opción ni reintento del mismo incidente conociendo la respuesta. */
    attempt.submitted = true; attempt.closed = true;
    var correct = chosen === attempt.kind;
    attempt.accredited = correct && !attempt.assisted;
    return {
      status: attempt.assisted ? 'assisted' : (correct ? 'accredited' : 'failed'),
      accredited: attempt.accredited, correct: correct,
      reveal: correct,           /* si falla, NO se desvela la causa */
      nextKind: nextIncident(attempt.kind)
    };
  }

  /* ---------- Ticket: puertas duras + rúbrica /7 ---------- */
  function evaluateTicket(attempt, fields) {
    fields = fields || {};
    var gates = [], checks = [];
    var evOk = hasRequiredEvidence(attempt);
    var verOk = hasVerification(attempt);
    var sintomaQ = textQuality(fields.sintoma);
    var causaQ = textQuality(fields.causa);
    var accionQ = textQuality(fields.accion);
    var verifQ = textQuality(fields.verificacion);
    var causaOk = causaQ.ok && causeMatches(fields.causa, attempt.kind);
    var just = justificationCheck(fields.causa, attempt);

    if (!attempt.commands.length) gates.push('sin-evidencias-registradas');
    else if (!evOk) gates.push('evidencia-incompleta-o-incoherente');
    if (!causaOk) gates.push('causa-no-coherente');
    if (causaQ.ok && !just.ok) gates.push('causa-sin-evidencia-citada');
    if (!verOk) gates.push('sin-verificacion-posterior');
    [['sintoma', sintomaQ], ['causa', causaQ], ['accion', accionQ], ['verificacion', verifQ]]
      .forEach(function (p) { if (!p[1].ok) gates.push('texto-' + p[0] + ':' + p[1].reasons.join('+')); });

    checks.push({ id: 'rub-sintoma', ok: sintomaQ.ok, w: 1 });
    checks.push({ id: 'rub-evidencias', ok: evOk, w: 2 });
    checks.push({ id: 'rub-causa', ok: causaOk && just.ok, w: 2 });
    checks.push({ id: 'rub-accion', ok: accionQ.ok, w: 1 });
    checks.push({ id: 'rub-verificacion', ok: verOk && verifQ.ok, w: 1 });
    var score = checks.reduce(function (a, c) { return a + (c.ok ? c.w : 0); }, 0);
    /* Puerta dura: sin evidencias reales no se aprueba aunque el resto
       sume; el umbral de puntos nunca compensa una puerta caída. */
    return { score: score, max: 7, pass: gates.length === 0 && score >= 5,
             gates: gates, checks: checks,
             evidence: attempt.commands.map(function (c) {
               return { raw: c.raw, type: c.type, ok: c.ok, reason: c.reason, phase: c.phase };
             }) };
  }

  return { KINDS: KINDS, createAttempt: createAttempt, recordCommand: recordCommand,
           applyFix: applyFix, requestHint: requestHint, facts: facts,
           missingEvidence: missingEvidence, hasRequiredEvidence: hasRequiredEvidence,
           hasVerification: hasVerification, textQuality: textQuality,
           causeMatches: causeMatches, justificationCheck: justificationCheck,
           controlsVisible: controlsVisible, nextIncident: nextIncident,
           submitAutonomous: submitAutonomous, evaluateTicket: evaluateTicket };
});
