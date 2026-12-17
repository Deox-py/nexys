"use strict";
// V15.2 · Tarjetas private/mask/arp/ping: helpers puros + fresh/act/view ES/PT/EN.
const assert = require("node:assert/strict"), fs = require("node:fs"), vm = require("node:vm"), path = require("node:path");
const ctx = { console };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "frontend", "network-cards.js"), "utf8"), ctx,
  { filename: "network-cards.js" });
const NC = ctx.NetworkCards;
assert.ok(NC, "NetworkCards exportado");

// ids: las 4 originales + las 4 V15.2.
assert.deepEqual([...NC.ids], ["dhcp", "dns", "subnet", "gateway", "private", "mask", "arp", "ping"]);

// 1) private: rangos límite exactos.
{
  const kind = ip => NC.classifyIp(ip, 0).kind;
  assert.equal(kind("172.15.5.4"), "public", "172.15 fuera de /12");
  assert.equal(kind("172.16.5.4"), "private", "172.16 borde inferior");
  assert.equal(kind("172.31.5.4"), "private", "172.31 borde superior");
  assert.equal(kind("172.32.5.4"), "public", "172.32 fuera de /12");
  assert.equal(kind("192.168.1.50"), "private");
  assert.equal(kind("10.20.30.40"), "private");
  assert.equal(kind("169.254.20.7"), "apipa");
  assert.equal(kind("8.8.8.8"), "public");
  assert.equal(NC.classifyIp("172.31.5.4", 0).range, "172.16.0.0/12");
  assert.equal(NC.classifyIp("172.31.5.4", 0).bounds, "172.16.0.0–172.31.255.255");
  assert.ok(NC.classifyIp("172.32.5.4", 0).text.includes("16–31"), "explica el rango exacto");
  assert.ok(NC.classifyIp("169.254.20.7", 2).text.includes("APIPA"));
  assert.equal(NC.classifyIp("999.1.1.1", 0), null);
  assert.equal(NC.classifyIp("no-es-ip", 0), null);
  assert.deepEqual([...NC.privateIps],
    ["172.15.5.4","172.16.5.4","172.31.5.4","172.32.5.4","192.168.1.50","10.20.30.40","169.254.20.7","8.8.8.8"]);
  // Flujo: predicción oculta hasta elegir; cambiar IP reinicia la predicción.
  let st = NC.fresh("private");
  assert.ok(!NC.view("private", st, 0).includes("172.16.0.0/12"), "respuesta oculta antes de predecir");
  st = NC.act("private", st, "predict:public");
  assert.ok(NC.view("private", st, 0).includes("✗"), "predicción errónea marcada");
  st = NC.act("private", st, "ip:172.32.5.4");
  assert.equal(st.prediction, "", "cambiar IP reinicia predicción");
  st = NC.act("private", st, "predict:public");
  assert.ok(NC.view("private", st, 0).includes("✓"), "predicción correcta marcada");
  assert.equal(NC.act("private", st, "ip:1.2.3.4").ip, "172.32.5.4", "IP fuera de la lista ignorada");
  assert.equal(NC.act("private", st, "predict:loopback").prediction, "public", "predicción inválida ignorada");
}

// 2) mask: bloques /24–/30, red/broadcast/hosts y gateway .1 dentro/fuera.
{
  const a = NC.maskBlocks(24, 0);
  assert.deepEqual([a.network, a.broadcast, a.hosts, a.mask, a.blockSize, a.blocks.length, a.gatewayInside],
    ["192.168.1.0", "192.168.1.255", 254, "255.255.255.0", 256, 1, true]);
  const b = NC.maskBlocks(30, 0);
  assert.deepEqual([b.network, b.broadcast, b.first, b.last, b.hosts, b.blockSize, b.blocks.length, b.gatewayInside],
    ["192.168.1.48", "192.168.1.51", "192.168.1.49", "192.168.1.50", 2, 4, 64, false]);
  assert.equal(NC.maskBlocks(26, 0).gatewayInside, true, "/26 .0–.63 aún contiene .1");
  assert.equal(NC.maskBlocks(27, 0).gatewayInside, false, "/27 .32–.63 deja .1 fuera");
  for (let p = 24; p <= 30; p++) {
    const r = NC.maskBlocks(p, 1);
    assert.equal(r.blocks.filter(x => x.current).length, 1, "un bloque actual /" + p);
    assert.equal(r.blocks.filter(x => x.hasGateway).length, 1, "un bloque con gateway /" + p);
    assert.ok(r.text.length > 20, "explicación /" + p);
  }
  assert.equal(NC.maskBlocks(99, 0).prefix, 30, "prefijo acotado a /30");
  assert.equal(NC.maskBlocks(1, 0).prefix, 24, "prefijo acotado a /24");
  assert.equal(NC.maskBlocks("x", 0).prefix, 24, "prefijo inválido -> /24");
  let st = NC.act("mask", NC.fresh("mask"), "prefix:30");
  assert.ok(NC.view("mask", st, 0).includes("192.168.1.48"), "vista /30 muestra su red");
  assert.equal(NC.act("mask", st, "prefix:31").prefix, 30, "fuera de /24–/30 ignorado");
}

// 3) arp: trama broadcast/unicast, EtherType y tabla de vecinos.
{
  const req = NC.arpFrame("gateway", false, "arp", 0);
  assert.deepEqual([req.dstMac, req.etherType, req.broadcast, req.resolved, req.neighbors.length],
    ["FF:FF:FF:FF:FF:FF", "0x0806 (ARP)", true, false, 0]);
  const rep = NC.arpFrame("gateway", true, "arp", 0);
  assert.equal(rep.resolved, true);
  assert.equal(rep.dstMac, "02:AA:00:00:01:50", "respuesta unicast al PC");
  assert.deepEqual([rep.neighbors[0].ip, rep.neighbors[0].state], ["192.168.1.1", "reachable"]);
  const ip = NC.arpFrame("gateway", true, "ip", 0);
  assert.deepEqual([ip.dstMac, ip.etherType, ip.broadcast], ["02:AA:00:00:01:01", "0x0800 (IPv4)", false]);
  const noMac = NC.arpFrame("gateway", false, "ip", 0);
  assert.equal(noMac.dstMac, "—", "sin resolver no hay MAC destino");
  const unk = NC.arpFrame("unknown", true, "arp", 0);
  assert.deepEqual([unk.resolved, unk.broadcast, unk.neighbors[0].state], [false, true, "incomplete"]);
  assert.equal(NC.arpFrame("nadie", true, "arp", 0), null);
  assert.equal(NC.arpFrame("gateway", true, "udp", 0), null);
  // Flujo: enviar llena la tabla; cambiar de vecino la vacía.
  let st = NC.act("arp", NC.fresh("arp"), "send");
  assert.ok(NC.view("arp", st, 0).includes("reachable"), "tabla llena tras petición");
  st = NC.act("arp", st, "target:unknown");
  assert.equal(st.sent, false, "cambiar vecino reinicia envío");
  st = NC.act("arp", st, "send");
  assert.ok(NC.view("arp", st, 0).includes("incomplete"), "vecino desconocido queda incomplete");
}

// 4) ping: 0% / parcial / 100% con gateway OK / ICMP filtrado con HTTPS OK.
{
  const ok = NC.pingScenario("ok", 0);
  assert.deepEqual([ok.received, ok.lossPct, ok.pingOk, ok.httpsOk], [4, 0, true, true]);
  const partial = NC.pingScenario("partial", 0);
  assert.deepEqual([partial.received, partial.lossPct, partial.conclusion], [2, 50, "degraded"]);
  const remote = NC.pingScenario("remote", 0);
  assert.deepEqual([remote.received, remote.lossPct, remote.gatewayOk, remote.httpsOk, remote.conclusion],
    [0, 100, true, false, "beyond-gateway"]);
  assert.equal(remote.tracert[0], "192.168.1.1", "tracert pasa el gateway y se detiene");
  const filtered = NC.pingScenario("filtered", 0);
  assert.deepEqual([filtered.lossPct, filtered.pingOk, filtered.httpsOk, filtered.conclusion],
    [100, false, true, "icmp-filtered"], "ping fallido pero app viva");
  assert.ok(filtered.text.includes("no prueba caída"), "conclusión explícita");
  assert.equal(NC.pingScenario("inventado", 0), null);
  let st = NC.act("ping", NC.fresh("ping"), "scenario:filtered");
  assert.ok(NC.view("ping", st, 2).includes("HTTPS → ✓ 200"), "vista EN muestra HTTPS OK");
  assert.equal(NC.act("ping", st, "scenario:inventado").scenario, "filtered", "escenario inválido ignorado");
}

// Vistas: 8 tarjetas × ES/PT/EN con predicción, efecto accesible, práctica,
// botones aria-pressed, sin XP; reset devuelve el estado inicial.
for (const id of NC.ids) for (const lang of [0, 1, 2]) {
  const html = NC.view(id, NC.fresh(id), lang);
  assert.ok(html.includes(`data-ncard="${id}"`), id + " tarjeta");
  assert.ok(html.includes('data-a="lesson"'), id + " enlace a práctica");
  assert.ok(html.includes('role="status"'), id + " efecto accesible");
  assert.ok(html.includes('aria-pressed="'), id + " botones con aria-pressed");
  assert.ok(!html.includes("XP"), id + " sin XP por explorar");
  assert.deepEqual(NC.act(id, { basura: true }, "reset"), NC.fresh(id), id + " reset");
}
for (const id of ["private", "mask", "arp", "ping"])
  assert.ok(NC.view(id, NC.fresh(id), 0).includes("V15.2"), id + " marca V15.2");
// Estados corruptos no rompen la vista.
for (const id of NC.ids) assert.ok(NC.view(id, {}, 0).length > 100, id + " estado vacío tolerado");

console.log("V15.2 cards OK · private/mask/arp/ping helpers, límites 172.15–172.32, gateway dentro/fuera, ARP broadcast/unicast, ping≠caída, 8 tarjetas ES/PT/EN");
