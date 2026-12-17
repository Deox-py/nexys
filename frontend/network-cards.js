"use strict";
/* V15 piloto + V15.2 · Tarjetas interactivas de redes.
   Cada tarjeta: predicción -> manipulación -> efecto observable -> explicación
   -> enlace a la práctica. Sin XP: explorar no acredita competencia. */
globalThis.NetworkCards = (() => {
  const T = {
    dhcp:["DHCP: DORA y APIPA","DHCP: DORA e APIPA","DHCP: DORA and APIPA"],
    dns:["DNS: caché, NXDOMAIN y timeout","DNS: cache, NXDOMAIN e timeout","DNS: cache, NXDOMAIN and timeout"],
    subnet:["Subnetting: bits y CIDR","Subnetting: bits e CIDR","Subnetting: bits and CIDR"],
    gateway:["Gateway: elegir el salto","Gateway: escolher o salto","Gateway: choosing the hop"],
    private:["IP privada, pública o APIPA","IP privado, público ou APIPA","Private, public or APIPA IP"],
    mask:["Máscara: bloques del último octeto","Máscara: blocos do último octeto","Mask: last-octet blocks"],
    arp:["ARP: trama Ethernet y vecinos","ARP: quadro Ethernet e vizinhos","ARP: Ethernet frame and neighbors"],
    ping:["Ping y tracert: qué prueban","Ping e tracert: o que provam","Ping and tracert: what they prove"],
    predict:["Primero predice","Primeiro preveja","Predict first"],
    effect:["Efecto observado","Efeito observado","Observed effect"],
    practice:["Ir a la práctica","Ir para a prática","Go to practice"],
    reset:["Reiniciar","Reiniciar","Reset"],
    server:["Servidor DHCP","Servidor DHCP","DHCP server"],
    cable:["Cable conectado","Cabo conectado","Cable connected"],
    on:["encendido","ligado","on"], off:["apagado","desligado","off"],
    step:["Avanzar etapa","Avançar etapa","Next step"],
    cache:["Caché DNS","Cache DNS","DNS cache"],
    query:["Consultar portal.test","Consultar portal.test","Query portal.test"],
    prefix:["Prefijo","Prefixo","Prefix"],
    dest:["Destino","Destino","Destination"]
  };
  const t = (k, lang) => T[k][Math.min(2, Math.max(0, lang | 0))];
  const esc = v => String(v).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

  /* --- DHCP --- */
  const dhcpFresh = () => ({ server:true, cable:true, stage:0, prediction:"" });
  function dhcpStep(st) {
    const s = {...st};
    if (!s.cable) { s.stage = 0; return s; }
    if (s.stage < 4) s.stage++;
    return s;
  }
  function dhcpResult(st, lang) {
    if (!st.cable) return { ip:"—", state:"no-link",
      text:["Sin enlace no hay Discover: revisa cable y puerto antes que DHCP.","Sem link não há Discover: verifique cabo e porta antes do DHCP.","No link means no Discover: check cable and port before DHCP."][lang] };
    if (!st.server && st.stage >= 1) return { ip:"169.254.20.7/16", state:"apipa",
      text:["Discover sin Offer: tras reintentos, Windows se autoconfigura con APIPA 169.254/16, sin gateway útil.","Discover sem Offer: após tentativas, o Windows usa APIPA 169.254/16, sem gateway útil.","Discover with no Offer: after retries Windows self-assigns APIPA 169.254/16, with no useful gateway."][lang] };
    const stages = ["Discover","Offer","Request","ACK"];
    if (st.stage === 0) return { ip:"—", state:"idle",
      text:["El cliente aún no tiene IP. Predice qué pasa si el servidor está apagado y avanza.","O cliente ainda não tem IP. Preveja o que acontece com o servidor desligado e avance.","The client has no IP yet. Predict what happens with the server off, then step."][lang] };
    if (st.stage < 4) return { ip:"—", state:stages[st.stage-1].toLowerCase(),
      text:[`Etapa ${stages[st.stage-1]} completada. Siguiente: ${stages[st.stage]}.`,`Etapa ${stages[st.stage-1]} concluída. Próxima: ${stages[st.stage]}.`,`${stages[st.stage-1]} done. Next: ${stages[st.stage]}.`][lang] };
    return { ip:"192.168.1.50/24", state:"leased",
      text:["ACK confirma la concesión: IP 192.168.1.50/24, gateway y DNS 192.168.1.1. Verifica con ipconfig.","ACK confirma a concessão: IP 192.168.1.50/24, gateway e DNS 192.168.1.1. Verifique com ipconfig.","ACK confirms the lease: IP 192.168.1.50/24, gateway and DNS 192.168.1.1. Verify with ipconfig."][lang] };
  }

  /* --- DNS --- */
  const dnsFresh = () => ({ cache:true, mode:"ok", prediction:"", queried:false });
  function dnsResolve(st, lang) {
    if (st.cache) return { state:"cache", answer:"192.0.2.10",
      text:["Respuesta desde caché local: rápida, pero puede estar desactualizada. ipconfig /flushdns la limpia.","Resposta do cache local: rápida, mas pode estar desatualizada. ipconfig /flushdns limpa.","Answer from local cache: fast, but may be stale. ipconfig /flushdns clears it."][lang] };
    if (st.mode === "nxdomain") return { state:"nxdomain", answer:"NXDOMAIN",
      text:["NXDOMAIN es una respuesta: el nombre no existe. Revisa ortografía y registros, no el cable.","NXDOMAIN é uma resposta: o nome não existe. Verifique ortografia e registros, não o cabo.","NXDOMAIN is an answer: the name does not exist. Check spelling and records, not the cable."][lang] };
    if (st.mode === "timeout") return { state:"timeout", answer:"—",
      text:["Timeout: nadie respondió. Revisa servidor DNS configurado y ruta hasta él.","Timeout: ninguém respondeu. Verifique o servidor DNS configurado e a rota.","Timeout: nobody answered. Check the configured DNS server and the route to it."][lang] };
    return { state:"ok", answer:"192.0.2.10",
      text:["El resolvedor devolvió el registro A. Resolver el nombre no garantiza que la web responda: prueba el servicio.","O resolvedor devolveu o registro A. Resolver o nome não garante o site: teste o serviço.","The resolver returned the A record. Resolving does not guarantee the site works: test the service."][lang] };
  }

  /* --- Subnetting --- */
  function subnet(ip, prefix) {
    const parts = String(ip).split(".").map(Number);
    if (parts.length !== 4 || parts.some(n => !Number.isInteger(n) || n < 0 || n > 255)) return null;
    const p = Math.min(32, Math.max(0, prefix | 0));
    const addr = parts.reduce((a, n) => a * 256 + n, 0);
    const size = 2 ** (32 - p);
    const network = Math.floor(addr / size) * size;
    const fmt = n => [24,16,8,0].map(s => Math.floor(n / 2 ** s) % 256).join(".");
    const mask = p === 0 ? 0 : 2 ** 32 - size;
    const hosts = p === 32 ? 1 : p === 31 ? 2 : Math.max(0, size - 2);
    return { prefix:p, mask:fmt(mask), network:fmt(network),
      broadcast: p >= 31 ? fmt(network + size - 1) : fmt(network + size - 1),
      first: p >= 31 ? fmt(network) : fmt(network + 1),
      last: p >= 31 ? fmt(network + size - 1) : fmt(network + size - 2),
      addresses:size, hosts,
      bits: parts.map(n => n.toString(2).padStart(8, "0")).join(""),
      note: p === 31 ? "RFC 3021" : p === 32 ? "host-route" : "" };
  }

  /* --- Gateway --- */
  function gatewayHop(dest, lang) {
    const local = /^192\.168\.1\.\d+$/.test(dest);
    return { next: local ? dest : "192.168.1.1", local,
      text: local
        ? ["Destino en la misma /24: entrega directa por ARP, sin gateway.","Destino na mesma /24: entrega direta via ARP, sem gateway.","Same /24 destination: direct delivery via ARP, no gateway."][lang]
        : ["Destino remoto: el paquete va al gateway 192.168.1.1 por la ruta por defecto 0.0.0.0/0.","Destino remoto: o pacote vai ao gateway 192.168.1.1 pela rota padrão 0.0.0.0/0.","Remote destination: the packet goes to gateway 192.168.1.1 via default route 0.0.0.0/0."][lang] };
  }

  /* --- V15.2 · IP privada / pública / APIPA (rangos límite) --- */
  const PRIVATE_IPS = ["172.15.5.4","172.16.5.4","172.31.5.4","172.32.5.4",
    "192.168.1.50","10.20.30.40","169.254.20.7","8.8.8.8"];
  function classifyIp(ip, lang = 0) {
    lang = Math.min(2, Math.max(0, lang | 0));
    const parts = String(ip).split(".").map(Number);
    if (parts.length !== 4 || parts.some(n => !Number.isInteger(n) || n < 0 || n > 255)) return null;
    const [a, b] = parts;
    let kind, range, bounds;
    if (a === 10) { kind = "private"; range = "10.0.0.0/8"; bounds = "10.0.0.0–10.255.255.255"; }
    else if (a === 172 && b >= 16 && b <= 31) { kind = "private"; range = "172.16.0.0/12"; bounds = "172.16.0.0–172.31.255.255"; }
    else if (a === 192 && b === 168) { kind = "private"; range = "192.168.0.0/16"; bounds = "192.168.0.0–192.168.255.255"; }
    else if (a === 169 && b === 254) { kind = "apipa"; range = "169.254.0.0/16"; bounds = "169.254.0.0–169.254.255.255"; }
    else if (a === 127) { kind = "loopback"; range = "127.0.0.0/8"; bounds = "127.0.0.0–127.255.255.255"; }
    else if (a === 100 && b >= 64 && b <= 127) { kind = "shared"; range = "100.64.0.0/10"; bounds = "100.64.0.0–100.127.255.255"; }
    else { kind = "public"; range = "—"; bounds = ""; }
    const text = kind === "private"
      ? [`${ip} es privada: cae en ${range} (${bounds}). No se enruta en Internet; sale por NAT del router.`,
         `${ip} é privado: cai em ${range} (${bounds}). Não é roteado na Internet; sai pelo NAT do roteador.`,
         `${ip} is private: it falls in ${range} (${bounds}). It is not routed on the Internet; it leaves via router NAT.`][lang]
      : kind === "apipa"
      ? [`${ip} es APIPA/link-local ${range} (${bounds}): autoconfigurada al fallar DHCP. No es privada RFC 1918 ni tiene gateway útil.`,
         `${ip} é APIPA/link-local ${range} (${bounds}): autoconfigurado quando o DHCP falha. Não é privado RFC 1918 nem tem gateway útil.`,
         `${ip} is APIPA/link-local ${range} (${bounds}): self-assigned when DHCP fails. It is not RFC 1918 private and has no useful gateway.`][lang]
      : kind === "loopback"
      ? [`${ip} es loopback ${range} (${bounds}): es el propio equipo, nunca sale a la red.`,
         `${ip} é loopback ${range} (${bounds}): é o próprio equipamento, nunca sai para a rede.`,
         `${ip} is loopback ${range} (${bounds}): it is the device itself, it never leaves onto the network.`][lang]
      : kind === "shared"
      ? [`${ip} es espacio compartido CGNAT ${range} (${bounds}): lo usa el proveedor tras su NAT; no es privada RFC 1918 ni pública tuya.`,
         `${ip} é espaço compartilhado CGNAT ${range} (${bounds}): usado pela operadora atrás do NAT dela; não é privado RFC 1918 nem público seu.`,
         `${ip} is CGNAT shared space ${range} (${bounds}): used by the ISP behind its NAT; neither RFC 1918 private nor your own public address.`][lang]
      : a === 172
      ? [`${ip} es pública: el rango privado es solo 172.16.0.0/12 (segundo octeto 16–31) y ${b} queda fuera. No todo 172.x es privado.`,
         `${ip} é público: a faixa privada é só 172.16.0.0/12 (segundo octeto 16–31) e ${b} fica fora. Nem todo 172.x é privado.`,
         `${ip} is public: the private range is only 172.16.0.0/12 (second octet 16–31) and ${b} falls outside. Not every 172.x is private.`][lang]
      : [`${ip} es pública: no cae en 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16 ni en APIPA 169.254.0.0/16; es enrutable en Internet.`,
         `${ip} é público: não cai em 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16 nem em APIPA 169.254.0.0/16; é roteável na Internet.`,
         `${ip} is public: it falls in none of 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16 or APIPA 169.254.0.0/16; it is Internet-routable.`][lang];
    return { ip, kind, range, bounds, text };
  }

  /* --- V15.2 · Máscara: bloques del último octeto (PC .50, gateway .1) --- */
  function maskBlocks(prefix, lang = 0) {
    lang = Math.min(2, Math.max(0, lang | 0));
    const p = Number.isFinite(Number(prefix)) ? Math.min(30, Math.max(24, Math.round(Number(prefix)))) : 24;
    const r = subnet("192.168.1.50", p), blockSize = 2 ** (32 - p), blocks = [];
    for (let start = 0; start < 256; start += blockSize)
      blocks.push({ start, end:start + blockSize - 1, network:`192.168.1.${start}`,
        broadcast:`192.168.1.${start + blockSize - 1}`,
        current:50 >= start && 50 < start + blockSize, hasGateway:1 >= start && 1 < start + blockSize });
    const gatewayInside = blocks.some(b => b.current && b.hasGateway);
    const text = gatewayInside
      ? [`Con /${p} tu red es ${r.network}–${r.broadcast} y el gateway 192.168.1.1 queda dentro: puedes usarlo como puerta de enlace.`,
         `Com /${p} sua rede é ${r.network}–${r.broadcast} e o gateway 192.168.1.1 fica dentro: pode usá-lo como gateway.`,
         `With /${p} your network is ${r.network}–${r.broadcast} and gateway 192.168.1.1 stays inside: you can use it as your gateway.`][lang]
      : [`Con /${p} tu red es ${r.network}–${r.broadcast} y el gateway 192.168.1.1 queda fuera, en otra subred: el PC no puede usarlo y se queda sin salida. Estrechar la máscara también mueve fronteras.`,
         `Com /${p} sua rede é ${r.network}–${r.broadcast} e o gateway 192.168.1.1 fica fora, em outra sub-rede: o PC não pode usá-lo e fica sem saída. Estreitar a máscara também move fronteiras.`,
         `With /${p} your network is ${r.network}–${r.broadcast} and gateway 192.168.1.1 falls outside, in another subnet: the PC cannot use it and loses its way out. Narrowing the mask also moves boundaries.`][lang];
    return { ...r, blockSize, blocks, gateway:"192.168.1.1", gatewayInside, text };
  }

  /* --- V15.2 · ARP: trama Ethernet y tabla de vecinos --- */
  const ARP_PC = { ip:"192.168.1.50", mac:"02:AA:00:00:01:50" };
  const ARP_TARGETS = { gateway:{ ip:"192.168.1.1", mac:"02:AA:00:00:01:01" },
    unknown:{ ip:"192.168.1.99", mac:null } };
  function arpFrame(target, sent, frame = "arp", lang = 0) {
    lang = Math.min(2, Math.max(0, lang | 0));
    const dest = ARP_TARGETS[target];
    if (!dest || !["arp","ip"].includes(frame)) return null;
    const resolved = !!sent && target === "gateway";
    const neighbors = resolved ? [{ ip:dest.ip, mac:dest.mac, state:"reachable" }]
      : sent ? [{ ip:dest.ip, mac:"—", state:"incomplete" }] : [];
    let srcMac = ARP_PC.mac, dstMac, etherType, broadcast = false, text;
    if (frame === "ip" && resolved) {
      dstMac = dest.mac; etherType = "0x0800 (IPv4)";
      text = [`Ya hay MAC: el paquete IP va en una trama unicast al gateway (EtherType 0x0800). ARP solo hizo falta para aprender esa MAC.`,
        `Já há MAC: o pacote IP vai num quadro unicast ao gateway (EtherType 0x0800). O ARP só serviu para aprender essa MAC.`,
        `MAC known: the IP packet rides a unicast frame to the gateway (EtherType 0x0800). ARP was only needed to learn that MAC.`][lang];
    } else if (frame === "ip") {
      dstMac = "—"; etherType = "0x0800 (IPv4)";
      text = [`Sin MAC destino no se puede encapsular el paquete IP: primero ARP tiene que resolver ${dest.ip}. La IP sola no entrega nada en la LAN.`,
        `Sem MAC de destino não dá para encapsular o pacote IP: primeiro o ARP precisa resolver ${dest.ip}. O IP sozinho não entrega nada na LAN.`,
        `With no destination MAC the IP packet cannot be encapsulated: ARP must resolve ${dest.ip} first. The IP alone delivers nothing on the LAN.`][lang];
    } else if (resolved) {
      srcMac = dest.mac; dstMac = ARP_PC.mac; etherType = "0x0806 (ARP)";
      text = [`El gateway respondió unicast con su MAC y la tabla de vecinos quedó llena: ${dest.ip} → ${dest.mac}. La petición fue broadcast; la respuesta, no.`,
        `O gateway respondeu unicast com sua MAC e a tabela de vizinhos ficou preenchida: ${dest.ip} → ${dest.mac}. A pergunta foi broadcast; a resposta, não.`,
        `The gateway replied unicast with its MAC and the neighbor table filled in: ${dest.ip} → ${dest.mac}. The request was broadcast; the reply was not.`][lang];
    } else if (sent) {
      dstMac = "FF:FF:FF:FF:FF:FF"; etherType = "0x0806 (ARP)"; broadcast = true;
      text = [`Nadie respondió por ${dest.ip}: la entrada queda incomplete y se reintenta el broadcast. Sospecha IP inexistente, equipo apagado u otra VLAN/subred.`,
        `Ninguém respondeu por ${dest.ip}: a entrada fica incomplete e o broadcast é repetido. Suspeite de IP inexistente, equipamento desligado ou outra VLAN/sub-rede.`,
        `Nobody answered for ${dest.ip}: the entry stays incomplete and the broadcast retries. Suspect a nonexistent IP, a powered-off device, or another VLAN/subnet.`][lang];
    } else {
      dstMac = "FF:FF:FF:FF:FF:FF"; etherType = "0x0806 (ARP)"; broadcast = true;
      text = [`La primera trama es una petición ARP broadcast (EtherType 0x0806): «¿quién tiene ${dest.ip}?». Aún no hay MAC destino ni entrada en la tabla.`,
        `O primeiro quadro é um pedido ARP broadcast (EtherType 0x0806): «quem tem ${dest.ip}?». Ainda não há MAC de destino nem entrada na tabela.`,
        `The first frame is a broadcast ARP request (EtherType 0x0806): “who has ${dest.ip}?”. There is no destination MAC or table entry yet.`][lang];
    }
    return { target, destIp:dest.ip, sent:!!sent, frame, resolved, broadcast,
      srcMac, dstMac, etherType, neighbors, text };
  }

  /* --- V15.2 · Ping/tracert: un ping fallido no prueba caída de la app --- */
  const PING_SCENARIOS = {
    ok:{ received:4, gatewayOk:true, httpsOk:true, conclusion:"ok",
      tracert:["192.168.1.1","10.0.0.1","203.0.113.8"] },
    partial:{ received:2, gatewayOk:true, httpsOk:true, conclusion:"degraded",
      tracert:["192.168.1.1","*","203.0.113.8"] },
    remote:{ received:0, gatewayOk:true, httpsOk:false, conclusion:"beyond-gateway",
      tracert:["192.168.1.1","*","*"] },
    filtered:{ received:0, gatewayOk:true, httpsOk:true, conclusion:"icmp-filtered",
      tracert:["192.168.1.1","*","*"] }
  };
  function pingScenario(id, lang = 0) {
    lang = Math.min(2, Math.max(0, lang | 0));
    const s = PING_SCENARIOS[id];
    if (!s) return null;
    const sent = 4, lossPct = (sent - s.received) / sent * 100;
    const text = id === "ok"
      ? ["0% de pérdida y tracert llega al destino: hay ruta e ICMP responde. Aun así, prueba la app: ping no valida el servicio.",
         "0% de perda e o tracert chega ao destino: há rota e o ICMP responde. Mesmo assim, teste o app: ping não valida o serviço.",
         "0% loss and tracert reaches the destination: there is a route and ICMP answers. Still test the app: ping does not validate the service."][lang]
      : id === "partial"
      ? ["Pérdida parcial (50%): algo degrada el camino (enlace, congestión, Wi-Fi) y HTTPS carga con reintentos. No es «caído», es inestable: mide dónde se pierde.",
         "Perda parcial (50%): algo degrada o caminho (link, congestionamento, Wi-Fi) e o HTTPS carrega com tentativas. Não é «caído», é instável: meça onde se perde.",
         "Partial loss (50%): something degrades the path (link, congestion, Wi-Fi) and HTTPS loads with retries. Not “down”, unstable: measure where it drops."][lang]
      : id === "remote"
      ? ["100% al destino pero el gateway responde y tracert se detiene tras el primer salto: tu LAN está bien; el fallo está más allá del gateway o en el destino. Escala con esa evidencia.",
         "100% ao destino, mas o gateway responde e o tracert para após o primeiro salto: sua LAN está bem; a falha está além do gateway ou no destino. Escale com essa evidência.",
         "100% to the destination but the gateway answers and tracert stops after the first hop: your LAN is fine; the fault is beyond the gateway or at the destination. Escalate with that evidence."][lang]
      : ["Ping 100% perdido y tracert con asteriscos, pero HTTPS responde 200: ICMP está filtrado y la app vive. Un ping fallido no prueba caída de la aplicación.",
         "Ping 100% perdido e tracert com asteriscos, mas o HTTPS responde 200: o ICMP está filtrado e o app vive. Ping falhando não prova queda da aplicação.",
         "Ping 100% lost and tracert full of asterisks, yet HTTPS returns 200: ICMP is filtered and the app is alive. A failed ping does not prove the application is down."][lang];
    return { id, sent, received:s.received, lossPct, pingOk:s.received > 0,
      gatewayOk:s.gatewayOk, httpsOk:s.httpsOk, conclusion:s.conclusion,
      tracert:[...s.tracert], text };
  }

  const btn = (label, value, pressed) =>
    `<button type="button" class="soft" data-a="ncard" data-v="${esc(value)}" aria-pressed="${!!pressed}">${esc(label)}</button>`;
  function shell(id, lang, prediction, body, effect, lesson, ver = "V15") {
    return `<section class="card network-card" data-ncard="${id}" aria-label="${esc(t(id, lang))}">
      <div class="eyebrow">${ver} · ${esc(t("predict", lang))}</div><h2>${esc(t(id, lang))}</h2>
      <p>${esc(prediction)}</p>${body}
      <p role="status"><b>${esc(t("effect", lang))}:</b> ${esc(effect)}</p>
      <div class="actions"><button type="button" class="primary" data-a="lesson" data-v="${lesson}">${esc(t("practice", lang))}</button>
      ${btn(t("reset", lang), id + ":reset", false)}</div></section>`;
  }
  function view(id, st, lang = 0) {
    lang = Math.min(2, Math.max(0, lang | 0));
    if (id === "dhcp") {
      const r = dhcpResult(st, lang);
      const stages = ["Discover","Offer","Request","ACK"].map((n, i) =>
        `<span class="chip" aria-current="${st.stage === i + 1}">${st.stage > i ? "✓ " : ""}${n}</span>`).join(" → ");
      return shell(id, lang,
        ["Si apagas el servidor DHCP, ¿qué IP tendrá el cliente?","Se desligar o servidor DHCP, qual IP o cliente terá?","If you turn the DHCP server off, what IP will the client get?"][lang],
        `<div class="actions">${btn(`${t("server", lang)}: ${st.server ? t("on", lang) : t("off", lang)}`, "dhcp:server", st.server)}
         ${btn(`${t("cable", lang)}: ${st.cable ? "✓" : "✗"}`, "dhcp:cable", st.cable)}
         ${btn(t("step", lang), "dhcp:step", false)}</div>
         <p>${stages}</p><p><code>IPv4: ${esc(r.ip)}</code></p>`, r.text, "net-dhcp");
    }
    if (id === "dns") {
      const r = dnsResolve(st, lang);
      return shell(id, lang,
        ["¿Qué diferencia hay entre NXDOMAIN y timeout?","Qual a diferença entre NXDOMAIN e timeout?","What is the difference between NXDOMAIN and a timeout?"][lang],
        `<div class="actions">${btn(`${t("cache", lang)}: ${st.cache ? "✓" : "✗"}`, "dns:cache", st.cache)}
         ${["ok","nxdomain","timeout"].map(m => btn(m === "ok" ? "A ✓" : m.toUpperCase(), "dns:mode:" + m, st.mode === m)).join("")}
         ${btn(t("query", lang), "dns:query", st.queried)}</div>
         <p><code>portal.test → ${esc(st.queried ? r.answer : "?")}</code></p>`,
        st.queried ? r.text : ["Manipula caché y modo, luego consulta.","Manipule cache e modo, depois consulte.","Toggle cache and mode, then query."][lang], "net-dns");
    }
    if (id === "subnet") {
      const r = subnet("192.168.1.50", st.prefix ?? 24);
      const bits = r.bits.split("").map((b, i) =>
        `<span class="${i < r.prefix ? "bit-net" : "bit-host"}">${b}</span>`).join("");
      return shell(id, lang,
        ["Al subir el prefijo, ¿qué pasa con los hosts? Prueba /31 y /32.","Ao subir o prefixo, o que acontece com os hosts? Teste /31 e /32.","As the prefix grows, what happens to hosts? Try /31 and /32."][lang],
        `<label>${esc(t("prefix", lang))} <output>/${r.prefix}</output>
         <input type="range" min="0" max="32" value="${r.prefix}" data-ncard-range="subnet" aria-label="${esc(t("prefix", lang))}"></label>
         <p class="bits" aria-label="192.168.1.50">${bits}</p>
         <p><code>${esc(r.network)}/${r.prefix} · ${esc(r.mask)} · ${esc(r.first)}–${esc(r.last)} · ${r.hosts} hosts${r.note ? " · " + r.note : ""}</code></p>`,
        ["/31 une dos equipos sin broadcast (RFC 3021); /32 es una sola dirección, ruta de host.","/31 une dois equipamentos sem broadcast (RFC 3021); /32 é um único endereço, rota de host.","/31 links two devices with no broadcast (RFC 3021); /32 is a single address, a host route."][lang], "net-subnet");
    }
    if (id === "private") {
      const ip = PRIVATE_IPS.includes(st.ip) ? st.ip : "172.31.5.4", r = classifyIp(ip, lang);
      const pred = ["private","public","apipa"].includes(st.prediction) ? st.prediction : "";
      const kindLabel = k => ({ private:["privada","privado","private"], public:["pública","público","public"],
        apipa:["APIPA","APIPA","APIPA"] }[k] || [k,k,k])[lang];
      return shell(id, lang,
        ["¿Todo 172.x es privado? Elige una IP límite y predice antes de ver la respuesta.","Todo 172.x é privado? Escolha um IP limite e preveja antes de ver a resposta.","Is every 172.x private? Pick a boundary IP and predict before seeing the answer."][lang],
        `<div class="actions">${PRIVATE_IPS.map(v => btn(v, "private:ip:" + v, ip === v)).join("")}</div>
         <div class="actions">${["private","public","apipa"].map(k => btn(kindLabel(k), "private:predict:" + k, pred === k)).join("")}</div>
         <p><code>${esc(ip)} → ${pred ? esc(kindLabel(r.kind)) + " · " + esc(r.range) : "?"}</code></p>`,
        pred ? (pred === r.kind ? "✓ " : "✗ ") + r.text
          : ["Elige tu predicción: privada, pública o APIPA.","Escolha sua previsão: privado, público ou APIPA.","Choose your prediction: private, public or APIPA."][lang],
        "net-ip", "V15.2");
    }
    if (id === "mask") {
      const r = maskBlocks(st.prefix ?? 24, lang);
      const blocks = r.blocks.map(b =>
        `<span class="chip ${b.current ? "bit-net" : b.hasGateway ? "" : "bit-host"}" title="192.168.1.${b.start}–192.168.1.${b.end}">.${b.start}${b.hasGateway ? " ⚑.1" : ""}${b.current ? " ●.50" : ""}</span>`).join(" ");
      return shell(id, lang,
        ["Tu PC es 192.168.1.50 y el gateway .1. Si estrechas la máscara hasta /30, ¿sigue .1 dentro de tu red?","Seu PC é 192.168.1.50 e o gateway .1. Se estreitar a máscara até /30, o .1 continua dentro da sua rede?","Your PC is 192.168.1.50 and the gateway is .1. If you narrow the mask to /30, is .1 still inside your network?"][lang],
        `<div class="actions">${[24,25,26,27,28,29,30].map(p => btn("/" + p, "mask:prefix:" + p, r.prefix === p)).join("")}</div>
         <p>${blocks}</p>
         <p>${["● tu IP .50 · ⚑ gateway .1 · bloque resaltado = tu subred","● seu IP .50 · ⚑ gateway .1 · bloco destacado = sua sub-rede","● your IP .50 · ⚑ gateway .1 · highlighted block = your subnet"][lang]}</p>
         <p><code>${esc(r.network)}/${r.prefix} · broadcast ${esc(r.broadcast)} · ${esc(r.first)}–${esc(r.last)} · ${r.hosts} hosts · ${esc(r.mask)}</code></p>`,
        r.text, "net-subnet", "V15.2");
    }
    if (id === "arp") {
      const target = ARP_TARGETS[st.target] ? st.target : "gateway";
      const frame = ["arp","ip"].includes(st.frame) ? st.frame : "arp";
      const r = arpFrame(target, !!st.sent, frame, lang);
      const table = r.neighbors.length
        ? r.neighbors.map(n => `<code>${esc(n.ip)} → ${esc(n.mac)} (${esc(n.state)})</code>`).join("<br>")
        : esc(["(tabla de vecinos vacía)","(tabela de vizinhos vazia)","(neighbor table empty)"][lang]);
      return shell(id, lang,
        ["Para hablar con 192.168.1.1, ¿a qué MAC va la primera trama?","Para falar com 192.168.1.1, para qual MAC vai o primeiro quadro?","To talk to 192.168.1.1, which MAC does the first frame go to?"][lang],
        `<div class="actions">${btn(["Gateway 192.168.1.1","Gateway 192.168.1.1","Gateway 192.168.1.1"][lang], "arp:target:gateway", target === "gateway")}
         ${btn(["Vecino desconocido 192.168.1.99","Vizinho desconhecido 192.168.1.99","Unknown neighbor 192.168.1.99"][lang], "arp:target:unknown", target === "unknown")}
         ${btn(["Trama ARP","Quadro ARP","ARP frame"][lang], "arp:frame:arp", frame === "arp")}
         ${btn(["Trama IP","Quadro IP","IP frame"][lang], "arp:frame:ip", frame === "ip")}
         ${btn(["Enviar petición ARP","Enviar pedido ARP","Send ARP request"][lang], "arp:send", !!st.sent)}</div>
         <p><code>${esc(r.srcMac)} → ${esc(r.dstMac)}${r.broadcast ? " (broadcast)" : ""} · EtherType ${esc(r.etherType)}</code></p>
         <p>${table}</p>`, r.text, "net-ip", "V15.2");
    }
    if (id === "ping") {
      const r = pingScenario(PING_SCENARIOS[st.scenario] ? st.scenario : "ok", lang);
      const labels = { ok:["Sin pérdida 0%","Sem perda 0%","No loss 0%"],
        partial:["Pérdida parcial","Perda parcial","Partial loss"],
        remote:["100% · gateway OK","100% · gateway OK","100% · gateway OK"],
        filtered:["ICMP filtrado · HTTPS OK","ICMP filtrado · HTTPS OK","ICMP filtered · HTTPS OK"] };
      const hops = r.tracert.map((h, i) => `${i + 1}  ${esc(h)}`).join("<br>");
      return shell(id, lang,
        ["Si ping da 100% de pérdida, ¿la aplicación está caída sí o sí?","Se o ping der 100% de perda, a aplicação caiu com certeza?","If ping shows 100% loss, is the application definitely down?"][lang],
        `<div class="actions">${Object.keys(PING_SCENARIOS).map(k => btn(labels[k][lang], "ping:scenario:" + k, r.id === k)).join("")}</div>
         <p><code>ping 203.0.113.8 → ${r.received}/${r.sent} · ${r.lossPct}% ${["pérdida","perda","loss"][lang]}<br>
         ping 192.168.1.1 (gateway) → ${r.gatewayOk ? "✓" : "✗"} · HTTPS → ${r.httpsOk ? "✓ 200" : "✗"}</code></p>
         <p><code>tracert 203.0.113.8<br>${hops}</code></p>`, r.text, "win-cmd", "V15.2");
    }
    const dest = st.dest || "203.0.113.8", r = gatewayHop(dest, lang);
    return shell("gateway", lang,
      ["¿Qué destinos necesitan gateway y cuáles no?","Quais destinos precisam de gateway e quais não?","Which destinations need a gateway and which do not?"][lang],
      `<div class="actions">${["192.168.1.20","203.0.113.8"].map(d => btn(`${t("dest", lang)} ${d}`, "gateway:dest:" + d, dest === d)).join("")}</div>
       <p><code>PC 192.168.1.50/24 → ${esc(r.next)} → ${esc(dest)}</code></p>`, r.text, "net-ip");
  }
  const fresh = id => id === "dhcp" ? dhcpFresh() : id === "dns" ? dnsFresh()
    : id === "subnet" ? { prefix:24 }
    : id === "private" ? { ip:"172.31.5.4", prediction:"" }
    : id === "mask" ? { prefix:24 }
    : id === "arp" ? { target:"gateway", frame:"arp", sent:false }
    : id === "ping" ? { scenario:"ok" }
    : { dest:"203.0.113.8" };
  function act(id, st, action) {
    const s = {...(st || fresh(id))};
    if (action === "reset") return fresh(id);
    if (id === "dhcp") {
      if (action === "server") { s.server = !s.server; s.stage = 0; }
      else if (action === "cable") { s.cable = !s.cable; s.stage = 0; }
      else if (action === "step") return dhcpStep(s);
    } else if (id === "dns") {
      if (action === "cache") s.cache = !s.cache;
      else if (action.startsWith("mode:")) { s.mode = action.slice(5); s.cache = false; }
      else if (action === "query") s.queried = true;
    } else if (id === "subnet" && action.startsWith("prefix:")) s.prefix = Number(action.slice(7));
    else if (id === "gateway" && action.startsWith("dest:")) s.dest = action.slice(5);
    else if (id === "private") {
      if (action.startsWith("ip:") && PRIVATE_IPS.includes(action.slice(3))) { s.ip = action.slice(3); s.prediction = ""; }
      else if (action.startsWith("predict:") && ["private","public","apipa"].includes(action.slice(8))) s.prediction = action.slice(8);
    } else if (id === "mask" && action.startsWith("prefix:")) {
      const p = Number(action.slice(7));
      if (Number.isInteger(p) && p >= 24 && p <= 30) s.prefix = p;
    } else if (id === "arp") {
      if (action.startsWith("target:") && ARP_TARGETS[action.slice(7)]) { s.target = action.slice(7); s.sent = false; }
      else if (action.startsWith("frame:") && ["arp","ip"].includes(action.slice(6))) s.frame = action.slice(6);
      else if (action === "send") s.sent = true;
    } else if (id === "ping" && action.startsWith("scenario:") && PING_SCENARIOS[action.slice(9)])
      s.scenario = action.slice(9);
    return s;
  }
  return { view, act, fresh, dhcpResult, dnsResolve, subnet, gatewayHop,
    classifyIp, maskBlocks, arpFrame, pingScenario, privateIps:[...PRIVATE_IPS],
    ids:["dhcp","dns","subnet","gateway","private","mask","arp","ping"] };
})();
