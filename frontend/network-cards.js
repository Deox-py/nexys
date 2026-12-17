"use strict";
/* V15 piloto · Tarjetas interactivas de redes.
   Cada tarjeta: predicción -> manipulación -> efecto observable -> explicación
   -> enlace a la práctica. Sin XP: explorar no acredita competencia. */
globalThis.NetworkCards = (() => {
  const T = {
    dhcp:["DHCP: DORA y APIPA","DHCP: DORA e APIPA","DHCP: DORA and APIPA"],
    dns:["DNS: caché, NXDOMAIN y timeout","DNS: cache, NXDOMAIN e timeout","DNS: cache, NXDOMAIN and timeout"],
    subnet:["Subnetting: bits y CIDR","Subnetting: bits e CIDR","Subnetting: bits and CIDR"],
    gateway:["Gateway: elegir el salto","Gateway: escolher o salto","Gateway: choosing the hop"],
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

  const btn = (label, value, pressed) =>
    `<button type="button" class="soft" data-a="ncard" data-v="${esc(value)}" aria-pressed="${!!pressed}">${esc(label)}</button>`;
  function shell(id, lang, prediction, body, effect, lesson) {
    return `<section class="card network-card" data-ncard="${id}" aria-label="${esc(t(id, lang))}">
      <div class="eyebrow">V15 · ${esc(t("predict", lang))}</div><h2>${esc(t(id, lang))}</h2>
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
    const dest = st.dest || "203.0.113.8", r = gatewayHop(dest, lang);
    return shell("gateway", lang,
      ["¿Qué destinos necesitan gateway y cuáles no?","Quais destinos precisam de gateway e quais não?","Which destinations need a gateway and which do not?"][lang],
      `<div class="actions">${["192.168.1.20","203.0.113.8"].map(d => btn(`${t("dest", lang)} ${d}`, "gateway:dest:" + d, dest === d)).join("")}</div>
       <p><code>PC 192.168.1.50/24 → ${esc(r.next)} → ${esc(dest)}</code></p>`, r.text, "net-ip");
  }
  const fresh = id => id === "dhcp" ? dhcpFresh() : id === "dns" ? dnsFresh()
    : id === "subnet" ? { prefix:24 } : { dest:"203.0.113.8" };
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
    return s;
  }
  return { view, act, fresh, dhcpResult, dnsResolve, subnet, gatewayHop, ids:["dhcp","dns","subnet","gateway"] };
})();
