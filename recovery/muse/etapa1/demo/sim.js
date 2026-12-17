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

  function emit(state, code, detail) {
    var ev = { t: state.t, code: code, detail: detail || '' };
    state.log.push(ev);
    return ev;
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

  function fmtClock(t) {
    var s = Math.floor(t), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return p(h) + ':' + p(m) + ':' + p(ss);
  }

  function ipconfig(state) {
    var c = state.config, lines = [];
    lines.push('Adaptador de Ethernet (simulado):');
    if (!c) { lines.push('   Estado: sin configuración (ejecuta conectar / ipconfig /renew)'); return { ok: false, lines: lines }; }
    lines.push('   Dirección IPv4 . . . . . : ' + c.ip + (c.kind === 'apipa' ? '  (APIPA, autoconfigurada)' : ''));
    lines.push('   Máscara de subred . . . . : ' + c.mask);
    lines.push('   Puerta de enlace . . . . : ' + (c.gateway || '(ninguna)'));
    lines.push('   Servidor DNS . . . . . . : ' + (c.dns || '(ninguno)'));
    if (c.kind === 'dhcp') {
      lines.push('   Concesión obtenida . . . : t=' + fmtClock(c.obtainedAt) + '  expira t=' + fmtClock(c.expiresAt) +
                 '  (T1 t=' + fmtClock(c.t1At) + ', T2 t=' + fmtClock(c.t2At) + ', fase ' + c.phase + ')');
    }
    return { ok: c.kind === 'dhcp', lines: lines };
  }

  function isIp(s) { return /^\d{1,3}(\.\d{1,3}){3}$/.test(s); }

  function nslookup(state, name) {
    var c = state.config;
    if (!c || c.kind !== 'dhcp' || !c.dns)
      return { ok: false, reason: 'NO_DNS_SERVER', lines: ['*** Sin servidor DNS configurado (revisa ipconfig).'] };
    if (!state.dnsUp)
      return { ok: false, reason: 'DNS_DOWN', lines: ['Servidor: ' + c.dns, '*** La solicitud a ' + c.dns + ' agotó el tiempo de espera (DNS caído).'] };
    var ip = state.cfg.dnsRecords[name];
    if (!ip) return { ok: false, reason: 'NXDOMAIN', lines: ['Servidor: ' + c.dns, '*** ' + name + ': no existe (NXDOMAIN).'] };
    return { ok: true, ip: ip, lines: ['Servidor: ' + c.dns, 'Nombre: ' + name, 'Dirección: ' + ip] };
  }

  /* ping a: IP de LAN, gateway, IP de internet o nombre.
     Devuelve {ok, reason, lines}. DNS != conectividad IP. */
  function ping(state, target) {
    var c = state.config;
    function fail(reason, msg) { return { ok: false, reason: reason, lines: ['Haciendo ping a ' + target + ':', '   ' + msg] }; }
    function ok(ip, note) {
      return { ok: true, reason: 'OK', lines: ['Haciendo ping a ' + target + (ip && ip !== target ? ' [' + ip + ']' : '') + ':',
        '   Respuesta desde ' + (ip || target) + ': bytes=32 tiempo<1ms TTL=64' + (note ? '  (' + note + ')' : '')] };
    }
    if (!c) return fail('NO_CONFIG', 'Sin configuración IP. Ejecuta ipconfig.');
    if (c.kind === 'apipa')
      return fail('APIPA', 'IP autoconfigurada 169.254.x.x sin gateway ni DNS: no hay ruta a ' + target + '.');
    if (!isIp(target)) { // nombre: primero DNS, después ruta
      var r = nslookup(state, target);
      if (!r.ok) return fail(r.reason === 'DNS_DOWN' ? 'DNS_DOWN' : r.reason,
        'No se pudo encontrar el host ' + target + '. Compruebe el nombre y vuelva a intentarlo. (falla DNS, no la IP)');
      if (!state.gatewayUp) return fail('GATEWAY_DOWN', 'El nombre resolvió a ' + r.ip + ' pero no hay salida: tiempo de espera agotado (gateway caído).');
      return ok(r.ip, 'nombre resuelto por DNS');
    }
    if (target === c.gateway)
      return state.gatewayUp ? ok(target) : fail('GATEWAY_DOWN', 'Tiempo de espera agotado: el gateway no responde.');
    if (target === state.cfg.lanPeer || target === c.dns)
      return ok(target, 'misma LAN: no necesita gateway ni DNS');
    // IP externa: necesita gateway, no necesita DNS
    return state.gatewayUp ? ok(target, 'por número: no necesita DNS')
      : fail('GATEWAY_DOWN', 'Tiempo de espera agotado: sin salida de la LAN (gateway caído).');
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
           ipconfig: ipconfig, ping: ping, nslookup: nslookup, diagnose: diagnose, fmtClock: fmtClock };
});
