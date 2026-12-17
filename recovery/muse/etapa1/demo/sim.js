/* NExys V14 Etapa 1 — Lógica de simulación DHCP/DNS/Gateway.
   JS puro, sin DOM. Exportable para Node (tests) y navegador (window.NexysSim).
   Simplificaciones didácticas documentadas en docs/DECISIONES-LIMITACIONES.md */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.NexysSim = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var DEFAULTS = {
    leaseDuration: 120,          // segundos simulados (reloj acelerado)
    clientIp: '192.168.1.50',
    mask: '255.255.255.0',       // /24
    gateway: '192.168.1.1',
    dns: '192.168.1.1',          // servidor DNS en la LAN (didáctico)
    lanPeer: '192.168.1.10',     // impresora de la LAN
    apipaIp: '169.254.73.20',
    apipaMask: '255.255.0.0',    // /16
    apipaRetryEvery: 30,         // reintento DHCP estando en APIPA
    dnsRecords: { 'google.com': '142.250.72.14', 'example.com': '93.184.215.14' }
  };

  function createSim(opts) {
    var cfg = Object.assign({}, DEFAULTS, opts || {});
    return {
      cfg: cfg,
      t: 0,                       // reloj simulado (s)
      dhcpUp: true, dnsUp: true, gatewayUp: true,
      config: null,               // null | {kind:'dhcp'|'apipa', ip, mask, gateway, dns, obtainedAt, expiresAt, t1At, t2At, phase}
      nextApipaRetryAt: null,
      log: []                     // {t, code, detail}
    };
  }

  /* Registro INTERNO del simulador (Etapa 1.2, P0-01): los eventos llevan
     visibility:'internal' porque nombran la causa (SERVICE_DOWN — dns,
     DHCP_NO_OFFER...). Solo son observables las salidas de los comandos que
     el estudiante ejecuta. En práctica guiada la demo puede mostrar el
     registro interno con fines didácticos; en evaluación autónoma/ticket
     jamás: filtraría la respuesta. */
  function emit(state, code, detail) {
    var ev = { t: state.t, code: code, detail: detail || '', visibility: 'internal' };
    state.log.push(ev);
    return ev;
  }

  /* Eventos que la interfaz puede mostrar según el modo. Evaluación
     (autonomous/ticket) -> ninguno interno; guiada/libre -> todos. */
  function observableLog(state, mode) {
    if (mode === 'autonomous' || mode === 'ticket')
      return state.log.filter(function (e) { return e.visibility === 'observable'; });
    return state.log.slice();
  }

  function grantLease(state, via) {
    var d = state.cfg.leaseDuration;
    state.config = {
      kind: 'dhcp', ip: state.cfg.clientIp, mask: state.cfg.mask,
      gateway: state.cfg.gateway, dns: state.cfg.dns,
      obtainedAt: state.t, expiresAt: state.t + d,
      t1At: state.t + d * 0.5,      // T1 = 50%  (renovación unicast)
      t2At: state.t + d * 0.875,    // T2 = 87.5% (rebind broadcast)
      phase: 'bound'
    };
    state.nextApipaRetryAt = null;
    emit(state, 'LEASE_GRANTED', via || 'DORA');
  }

  function goApipa(state, reason) {
    state.config = {
      kind: 'apipa', ip: state.cfg.apipaIp, mask: state.cfg.apipaMask,
      gateway: null, dns: null,
      obtainedAt: state.t, expiresAt: null, t1At: null, t2At: null,
      phase: 'apipa'
    };
    state.nextApipaRetryAt = state.t + state.cfg.apipaRetryEvery;
    emit(state, 'APIPA', reason || '');
  }

  /* DORA completo: Discover(broadcast) -> Offer -> Request -> Ack.
     Si DHCP está caído no hay Offer y el cliente cae a APIPA. */
  function connect(state) {
    emit(state, 'DHCP_DISCOVER', 'broadcast 255.255.255.255');
    if (!state.dhcpUp) {
      emit(state, 'DHCP_NO_OFFER', '');
      goApipa(state, 'sin respuesta DHCP');
      return state;
    }
    emit(state, 'DHCP_OFFER', state.cfg.clientIp);
    emit(state, 'DHCP_REQUEST', state.cfg.clientIp);
    emit(state, 'DHCP_ACK', 'lease=' + state.cfg.leaseDuration + 's');
    grantLease(state, 'DORA');
    return state;
  }

  function release(state) {
    if (state.config && state.config.kind === 'dhcp') emit(state, 'DHCP_RELEASE', state.config.ip);
    state.config = null; state.nextApipaRetryAt = null;
    emit(state, 'CONFIG_CLEARED', '');
    return state;
  }

  /* ipconfig /renew manual */
  function renew(state) {
    emit(state, 'DHCP_REQUEST', state.config && state.config.kind === 'dhcp' ? 'unicast' : 'broadcast');
    if (!state.dhcpUp) { emit(state, 'DHCP_NO_ACK', ''); return false; }
    emit(state, 'DHCP_ACK', 'lease=' + state.cfg.leaseDuration + 's');
    grantLease(state, 'RENEW');
    return true;
  }

  /* Apagar/encender servicios. Clave: apagar DHCP NO quita una concesión
     válida vigente; solo impide obtener/renovar concesiones. */
  function setService(state, name, up) {
    if (name === 'dhcp') state.dhcpUp = !!up;
    else if (name === 'dns') state.dnsUp = !!up;
    else if (name === 'gateway') state.gatewayUp = !!up;
    else throw new Error('servicio desconocido: ' + name);
    emit(state, up ? 'SERVICE_UP' : 'SERVICE_DOWN', name);
    return state;
  }

  function hasValidLease(state) {
    return !!(state.config && state.config.kind === 'dhcp' && state.t < state.config.expiresAt);
  }

  /* Avanza el reloj procesando T1, T2, expiración y reintentos APIPA en orden. */
  function advance(state, seconds) {
    if (!(seconds >= 0)) throw new Error('advance: segundos debe ser >= 0');
    var target = state.t + seconds;
    var guard = 0;
    while (guard++ < 10000) {
      var c = state.config, nextAt = null, kind = null;
      if (c && c.kind === 'dhcp') {
        if (c.phase === 'bound' && c.t1At <= target) { nextAt = c.t1At; kind = 'T1'; }
        else if (c.phase === 'renewing' && c.t2At <= target) { nextAt = c.t2At; kind = 'T2'; }
        else if (c.expiresAt <= target) { nextAt = c.expiresAt; kind = 'EXPIRE'; }
        // Si la renovación en T1 tuvo éxito, phase vuelve a 'bound' con tiempos nuevos.
        if (kind === 'EXPIRE' && c.phase === 'bound' && c.t1At <= target) { nextAt = c.t1At; kind = 'T1'; }
      } else if (c && c.kind === 'apipa' && state.nextApipaRetryAt !== null && state.nextApipaRetryAt <= target) {
        nextAt = state.nextApipaRetryAt; kind = 'APIPA_RETRY';
      }
      if (kind === null) break;
      state.t = nextAt;
      if (kind === 'T1') {
        c.phase = 'renewing';
        emit(state, 'T1_RENEW_UNICAST', '50% de la concesión');
        if (state.dhcpUp) { emit(state, 'DHCP_ACK', 'renovación T1'); grantLease(state, 'T1'); }
        else emit(state, 'T1_NO_ACK', 'se conserva la IP hasta T2/expiración');
      } else if (kind === 'T2') {
        c.phase = 'rebinding';
        emit(state, 'T2_REBIND_BROADCAST', '87.5% de la concesión');
        if (state.dhcpUp) { emit(state, 'DHCP_ACK', 'rebind T2'); grantLease(state, 'T2'); }
        else emit(state, 'T2_NO_ACK', 'se conserva la IP hasta la expiración');
      } else if (kind === 'EXPIRE') {
        emit(state, 'LEASE_EXPIRED', c.ip);
        goApipa(state, 'concesión expirada sin renovación');
      } else if (kind === 'APIPA_RETRY') {
        emit(state, 'DHCP_DISCOVER', 'reintento desde APIPA');
        if (state.dhcpUp) {
          emit(state, 'DHCP_OFFER', state.cfg.clientIp);
          emit(state, 'DHCP_REQUEST', state.cfg.clientIp);
          emit(state, 'DHCP_ACK', 'lease=' + state.cfg.leaseDuration + 's');
          grantLease(state, 'APIPA_RETRY');
        } else {
          emit(state, 'DHCP_NO_OFFER', '');
          state.nextApipaRetryAt = state.t + state.cfg.apipaRetryEvery;
        }
      }
    }
    state.t = target;
    return state;
  }

  /* Salidas de terminal ES/PT (paridad completa; default 'es'). */
  var STR = {
    es: { adapter:'Adaptador de Ethernet (simulado):', noConfig:'   Estado: sin configuración (ejecuta conectar / ipconfig /renew)',
      ipv4:'   Dirección IPv4 . . . . . : ', apipa:'  (APIPA, autoconfigurada)', mask:'   Máscara de subred . . . . : ',
      gw:'   Puerta de enlace . . . . : ', none:'(ninguna)', dns:'   Servidor DNS . . . . . . : ', dnsNone:'(ninguno)',
      lease:'   Concesión obtenida . . . : t=', expires:'  expira t=', phase:'fase ',
      noDns:'*** Sin servidor DNS configurado (revisa ipconfig).', server:'Servidor: ',
      dnsTimeout:'*** La solicitud a ', dnsTimeout2:' agotó el tiempo de espera (DNS caído).',
      nx:'*** ', nx2:': no existe (NXDOMAIN).', name:'Nombre: ', addr:'Dirección: ',
      pinging:'Haciendo ping a ', reply:'   Respuesta desde ', reply2:': bytes=32 tiempo<1ms TTL=64',
      noIp:'Sin configuración IP. Ejecuta ipconfig.',
      apipaPing:'IP autoconfigurada 169.254.x.x sin gateway ni DNS: no hay ruta a ',
      hostFail:'No se pudo encontrar el host ', hostFail2:'. Compruebe el nombre y vuelva a intentarlo. (falla DNS, no la IP)',
      resolvedNoGw:'El nombre resolvió a ', resolvedNoGw2:' pero no hay salida: tiempo de espera agotado (gateway caído).',
      gwTimeout:'Tiempo de espera agotado: el gateway no responde.',
      lanNote:'misma LAN: no necesita gateway ni DNS', extNote:'por número: no necesita DNS',
      extTimeout:'Tiempo de espera agotado: sin salida de la LAN (gateway caído).',
      nameNote:'nombre resuelto por DNS',
      obsTimeout:'Tiempo de espera agotado para esta solicitud.',
      obsHostFail:'No se pudo encontrar el host ', obsHostFail2:'. Compruebe el nombre y vuelva a intentarlo.',
      obsNoDns:'*** Sin servidor DNS configurado.',
      obsDnsTimeout:'*** La solicitud a ', obsDnsTimeout2:' agotó el tiempo de espera.' },
    pt: { adapter:'Adaptador Ethernet (simulado):', noConfig:'   Estado: sem configuração (execute conectar / ipconfig /renew)',
      ipv4:'   Endereço IPv4 . . . . . . : ', apipa:'  (APIPA, autoconfigurado)', mask:'   Máscara de sub-rede . . . : ',
      gw:'   Gateway padrão . . . . . : ', none:'(nenhum)', dns:'   Servidor DNS . . . . . . : ', dnsNone:'(nenhum)',
      lease:'   Concessão obtida . . . . : t=', expires:'  expira t=', phase:'fase ',
      noDns:'*** Sem servidor DNS configurado (revise o ipconfig).', server:'Servidor: ',
      dnsTimeout:'*** A solicitação para ', dnsTimeout2:' esgotou o tempo de espera (DNS caído).',
      nx:'*** ', nx2:': não existe (NXDOMAIN).', name:'Nome: ', addr:'Endereço: ',
      pinging:'Disparando contra ', reply:'   Resposta de ', reply2:': bytes=32 tempo<1ms TTL=64',
      noIp:'Sem configuração IP. Execute ipconfig.',
      apipaPing:'IP autoconfigurado 169.254.x.x sem gateway nem DNS: não há rota para ',
      hostFail:'Não foi possível encontrar o host ', hostFail2:'. Verifique o nome e tente de novo. (falha DNS, não o IP)',
      resolvedNoGw:'O nome resolveu para ', resolvedNoGw2:' mas não há saída: tempo de espera esgotado (gateway caído).',
      gwTimeout:'Tempo de espera esgotado: o gateway não responde.',
      lanNote:'mesma LAN: não precisa de gateway nem DNS', extNote:'por número: não precisa de DNS',
      extTimeout:'Tempo de espera esgotado: sem saída da LAN (gateway caído).',
      nameNote:'nome resolvido pelo DNS',
      obsTimeout:'Tempo de espera esgotado para esta solicitação.',
      obsHostFail:'Não foi possível encontrar o host ', obsHostFail2:'. Verifique o nome e tente de novo.',
      obsNoDns:'*** Sem servidor DNS configurado.',
      obsDnsTimeout:'*** A solicitação para ', obsDnsTimeout2:' esgotou o tempo de espera.' }
  };
  function L(lang) { return STR[lang] || STR.es; }

  function fmtClock(t) {
    var s = Math.floor(t), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return p(h) + ':' + p(m) + ':' + p(ss);
  }

  /* opts.observable=true (evaluación): salida tal como la vería un técnico,
     sin anotaciones didácticas que interpreten la causa («APIPA»,
     «DNS caído», «falla DNS, no la IP»...). Los datos crudos (IP 169.254,
     timeouts) sí son observables: son la evidencia legítima. */
  function ipconfig(state, lang, opts) {
    var T = L(lang), obs = !!(opts && opts.observable);
    var c = state.config, lines = [];
    lines.push(T.adapter);
    if (!c) { lines.push(T.noConfig); return { ok: false, lines: lines }; }
    lines.push(T.ipv4 + c.ip + (!obs && c.kind === 'apipa' ? T.apipa : ''));
    lines.push(T.mask + c.mask);
    lines.push(T.gw + (c.gateway || T.none));
    lines.push(T.dns + (c.dns || T.dnsNone));
    if (c.kind === 'dhcp') {
      lines.push(T.lease + fmtClock(c.obtainedAt) + T.expires + fmtClock(c.expiresAt) +
                 (obs ? '' : '  (T1 t=' + fmtClock(c.t1At) + ', T2 t=' + fmtClock(c.t2At) + ', ' + T.phase + c.phase + ')'));
    }
    return { ok: c.kind === 'dhcp', lines: lines };
  }

  function isIp(s) { return /^\d{1,3}(\.\d{1,3}){3}$/.test(s); }

  function nslookup(state, name, lang, opts) {
    var T = L(lang), obs = !!(opts && opts.observable);
    var c = state.config;
    if (!c || c.kind !== 'dhcp' || !c.dns)
      return { ok: false, reason: 'NO_DNS_SERVER', lines: [obs ? T.obsNoDns : T.noDns] };
    if (!state.dnsUp)
      return { ok: false, reason: 'DNS_DOWN', lines: [T.server + c.dns,
        obs ? T.obsDnsTimeout + c.dns + T.obsDnsTimeout2 : T.dnsTimeout + c.dns + T.dnsTimeout2] };
    var ip = state.cfg.dnsRecords[name];
    if (!ip) return { ok: false, reason: 'NXDOMAIN', lines: [T.server + c.dns, T.nx + name + T.nx2] };
    return { ok: true, ip: ip, lines: [T.server + c.dns, T.name + name, T.addr + ip] };
  }

  /* ping a: IP de LAN, gateway, IP de internet o nombre.
     Devuelve {ok, reason, lines}. DNS != conectividad IP. */
  function ping(state, target, lang, opts) {
    var T = L(lang), obs = !!(opts && opts.observable);
    var c = state.config;
    function fail(reason, msg) { return { ok: false, reason: reason, lines: [T.pinging + target + ':', '   ' + msg] }; }
    function ok(ip, note) {
      return { ok: true, reason: 'OK', lines: [T.pinging + target + (ip && ip !== target ? ' [' + ip + ']' : '') + ':',
        T.reply + (ip || target) + T.reply2 + (!obs && note ? '  (' + note + ')' : '')] };
    }
    if (!c) return fail('NO_CONFIG', T.noIp);
    if (c.kind === 'apipa')
      return fail('APIPA', obs ? T.obsTimeout : T.apipaPing + target + '.');
    if (!isIp(target)) { // nombre: primero DNS, después ruta
      var r = nslookup(state, target, lang, opts);
      if (!r.ok) return fail(r.reason === 'DNS_DOWN' ? 'DNS_DOWN' : r.reason,
        obs ? T.obsHostFail + target + T.obsHostFail2 : T.hostFail + target + T.hostFail2);
      if (!state.gatewayUp) return fail('GATEWAY_DOWN',
        obs ? T.obsTimeout : T.resolvedNoGw + r.ip + T.resolvedNoGw2);
      return ok(r.ip, T.nameNote);
    }
    if (target === c.gateway)
      return state.gatewayUp ? ok(target) : fail('GATEWAY_DOWN', obs ? T.obsTimeout : T.gwTimeout);
    if (target === state.cfg.lanPeer || target === c.dns)
      return ok(target, T.lanNote);
    // IP externa: necesita gateway, no necesita DNS
    return state.gatewayUp ? ok(target, T.extNote)
      : fail('GATEWAY_DOWN', obs ? T.obsTimeout : T.extTimeout);
  }

  /* Diagnóstico razonado a partir de evidencias (para retroalimentación). */
  function diagnose(state) {
    var c = state.config;
    if (!c) return 'NO_CONFIG';
    if (c.kind === 'apipa') return 'DHCP_OR_LINK';
    if (!state.gatewayUp) return 'GATEWAY_DOWN';
    if (!state.dnsUp) return 'DNS_DOWN';
    return 'HEALTHY';
  }

  return { DEFAULTS: DEFAULTS, createSim: createSim, connect: connect, release: release,
           renew: renew, setService: setService, advance: advance, hasValidLease: hasValidLease,
           ipconfig: ipconfig, ping: ping, nslookup: nslookup, diagnose: diagnose, fmtClock: fmtClock,
           observableLog: observableLog, STR: STR };
});
