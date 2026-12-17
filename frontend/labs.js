"use strict";

// Simulators are pure data transitions. No shell, socket, real account or filesystem.
// A case describes its actions against a fresh, flat snapshot. State stays JSON-safe.
(() => {
  const ids = ["task", "windows", "powershell", "network", "ad", "tickets", "mail", "printer", "linux", "monitor", "auto"];
  const cases = new Map();
  const fail = (es, pt, en) => en ? [es, pt, en, true] : [es, pt, true];
  const unknown = () => fail("Comando fuera de la simulación. Escribe help.", "Comando fora da simulação. Digite help.", "Command outside the simulation. Type help.");
  let enPatterns = null;
  const enText = text => {
    const dict = globalThis.EN_LABS || {};
    if (dict[text]) return dict[text];
    if (!enPatterns) enPatterns = Object.entries(dict).filter(([k]) => k.includes("${"))
      .map(([k, v]) => [new RegExp("^" + k.split(/\$\{[^}]+\}/).map(x => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("(.+?)") + "$"), v]);
    for (const [re, tpl] of enPatterns) {
      const m = text.match(re);
      if (m) { let i = 1; return tpl.replace(/\$\{[^}]+\}/g, () => m[i++] ?? ""); }
    }
    return text;
  };
  const pick = (pair, n) => typeof pair === "string" ? (n === 2 ? enText(pair) : pair) : (typeof pair[n]==="string" ? pair[n] : (n === 2 ? enText(pair[0]) : pair[0]));
  const register = (id, scenario) => {
    if (!ids.includes(id) || cases.has(id)) throw new Error(id);
    cases.set(id, scenario);
  };
  function create(id, seed = 0) {
    if (!cases.has(id)) throw new RangeError(String(id));
    return { id, seed: Number.isSafeInteger(seed) ? Math.abs(seed) : 0, steps: 0, error: false, log: [] };
  }
  function view(state, lang = 0) {
    if (!Number.isSafeInteger(state.steps) || state.steps < 0 || typeof state.error !== "boolean"
      || !Array.isArray(state.log) || state.log.length > 4 || !state.log.every(row =>
        typeof row === "string" || (Array.isArray(row) && typeof row[0] === "string" && typeof row[1] === "string"))) {
      throw new Error("lab snapshot");
    }
    const n = lang === 1 || lang === "pt" ? 1 : lang === 2 || lang === "en" ? 2 : 0;
    const game = cases.get(state.id)(state);
    const v = {
      title: pick(game.title, n), goal: pick(game.goal, n), context: pick(game.context, n),
      lines: [...(game.lines || []), ...state.log].map(row => pick(row, n)),
      actions: (game.actions || []).map(([id, label]) => ({id, label: pick(label, n)})),
      done: !!game.done, evidence: game.done ? pick(game.evidence, n) : "",
      error: state.error, steps: state.steps
    };
    if(game.scene) v.scene=game.scene;
    if (game.command) v.placeholder = pick(game.placeholder || ["Comando · escribe help", "Comando · digite help"], n);
    return v;
  }
  function act(state, actionId, input = "") {
    const s = { ...state, steps: state.steps + 1 };
    const game = cases.get(s.id)(s);
    const button = (game.actions || []).find(([key]) => key === actionId);
    let msg;
    if (button) msg = button[2]();
    else if (actionId === "submit" && game.command) {
      const valid = typeof input === "string" && input.length <= 220 && !/[\r\n\0]/.test(input);
      const cmd = valid ? input.trim().replace(/\s+/g, " ") : "";
      if (s.id !== "tickets" && (cmd === "clear" || (s.id !== "linux" && /^cls$/i.test(cmd)))) return { ...s, log: [], commandHistory:[], error: false };
      msg = cmd ? game.command(cmd) : unknown();
    } else msg = fail("Acción no disponible en este paso.", "Ação indisponível nesta etapa.", "Action not available at this step.");
    if (actionId==="submit" && s.id!=="tickets" && !(Array.isArray(msg)&&msg[msg.length-1]===true) && !/^(clear|cls)$/i.test(input) && typeof input==="string" && input.length<=220) {
      s.commandHistory=[...(s.commandHistory||[]).slice(-7),input];
    }
    if(s.id==="ad" && ["code","reset"].includes(actionId)) s.policyViolation=true;
    s.error = Array.isArray(msg) && msg[msg.length - 1] === true;
    // Keep feedback bilingual when the user changes locale or resumes a saved lab.
    s.log = [...s.log.slice(-3), msg];
    return s;
  }
  globalThis.Labs = { ids, create, view, act, register, fail };

  // The console and network control panel use the same adapter and verification model.
  function adapter(s) {
    const panel = s.id === "network";
    const fault = panel ? (s.seed % 2 ? "route" : "dns") : (s.seed % 2 ? "dns" : "lease");
    const subnet = `192.168.${1 + Math.floor(s.seed / 2) % 90}.`;
    const gw = subnet + "1", host = s.seed % 2 ? "portal.test" : "ejemplo.com", remote = "192.0.2.10";
    const ip = subnet + "50";
    const hasIP = s.lease ?? fault !== "lease";
    const manual = s.manual ?? fault === "route";
    const badGW = s.badGW ?? fault === "route";
    const badDNS = s.badDNS ?? fault === "dns";
    const valid = hasIP && !badGW && !badDNS;
    const dns = badDNS ? subnet + "99" : gw;
    const local = hasIP ? ip : s.released ? "0.0.0.0" : "169.254.137.42";
    const cfg = `IPv4 ${local}${hasIP ? "/24" : s.released ? "" : "/16"} · Gateway ${hasIP ? badGW ? subnet + "254" : gw : "—"}`;
    const facts = `${cfg} · DHCP ${manual ? "OFF" : "ON"} · DNS ${hasIP ? dns : "—"}`;
    const clearChecks = () => { s.router = s.name = s.host = false; };
    const inspect = (all = true) => {
      if (!valid && (all || !hasIP || badGW)) s.inspected = true;
      return all ? facts : cfg;
    };
    const configure = mode => {
      if (s.dhcpDown && ["lease","all"].includes(mode)) return fail(
        hasIP?"DHCP sin respuesta. La concesión vigente sigue activa.":"DHCP sin respuesta. No se pudo obtener una IP.",
        hasIP?"DHCP sem resposta. A concessão vigente continua ativa.":"DHCP sem resposta. Não foi possível obter um IP.");
      if (!s.inspected) return fail("Registra la configuración actual antes de cambiarla.", "Registre a configuração atual antes da mudança.");
      if (badDNS && hasIP && !s.queryFailed) return fail("Contrasta el DNS configurado con una consulta al nombre afectado.", "Compare o DNS configurado com uma consulta ao nome afetado.");
      if (badGW && !s.routeFailed) return fail("Comprueba la salida a la IP externa antes de cambiar la ruta.", "Teste a saída para o IP externo antes de mudar a rota.");
      if (mode === "lease" && manual) return fail("El adaptador tiene IPv4 fija. /renew requiere DHCP.", "O adaptador usa IPv4 fixo. /renew exige DHCP.");
      if (mode === "lease" && badDNS) {
        s.lease = true;
        clearChecks();
        return fail("La IP se renovó, pero el DNS manual prevalece.", "O IP foi renovado, mas o DNS manual prevalece.");
      }
      if (mode === "dns" && !badDNS) return fail("El DNS ya está correcto. Revisa la dirección y la ruta.", "O DNS já está correto. Confira o endereço e a rota.");
      if (mode === "gw" && !badGW) return fail("La ruta no requiere corrección.", "A rota não precisa de ajuste.");
      if (mode === "all" || mode === "lease") {
        s.lease = true;
        s.manual = false;
        s.badGW = false;
      }
      if (mode === "all" || mode === "dns") s.badDNS = false;
      if (mode === "gw") s.badGW = false;
      clearChecks();
      return [`Perfil actualizado. Comprueba gateway, DNS y destino por nombre.`, "Perfil atualizado. Teste gateway, DNS e destino pelo nome."];
    };
    const release = () => {
      if (manual) return fail("IPv4 fija. No hay concesión DHCP para liberar.", "IPv4 fixo. Não há concessão DHCP para liberar.");
      s.lease = false;
      s.released = true;
      s.arp = false;
      s.inspected = s.queryFailed = s.routeFailed = false;
      clearChecks();
      return ["Sin concesión. Se perdió la conectividad y se invalidaron las pruebas.", "Sem concessão. A conexão foi perdida e os testes foram invalidados."];
    };
    const lookup = explicit => {
      if (!hasIP) return ["Sin IPv4 utilizable para esta red.", "Sem IPv4 utilizável nesta rede."];
      if (badDNS && !explicit) {
        s.queryFailed = true;
        return [`DNS ${dns} · Sin respuesta para ${host}`, `DNS ${dns} · Sem resposta para ${host}`];
      }
      if (!explicit && valid) s.name = true;
      return `DNS ${gw} · ${host} → ${remote}${explicit ? " (DNS manual)" : ""}`;
    };
    const probe = (target, trace = false) => {
      if (![gw, host, remote, "8.8.8.8", subnet + "254", subnet + "99"].includes(target)) return unknown();
      if (!hasIP) return ["Red de destino inaccesible.", "Rede de destino inacessível."];
      if (target === gw) {
        s.arp = true;
        if (valid) s.router = true;
        return `${gw} · 1 ms · TTL 64`;
      }
      if (target === subnet + "254" || target === subnet + "99") return ["Tiempo agotado.", "Tempo esgotado."];
      if (target === host && badDNS) return ["Nombre sin resolver. Prueba nslookup.", "Nome não resolvido. Teste nslookup."];
      if (badGW) {
        s.routeFailed = true;
        return ["Sin respuesta fuera de la subred.", "Sem resposta fora da sub-rede."];
      }
      if (target === host && valid) s.host = true;
      const addr = target === host ? host + " [" + remote + "]" : target;
      return trace ? `1 · ${gw} → 2 · 10.20.0.1 → 3 · ${addr}` : `${addr} · 18 ms · TTL 54`;
    };
    const command = input => {
      const cmd = input.toLowerCase();
      if (cmd === "help") return `ipconfig [/all | /renew | /release | /flushdns] · ping / tracert → ${gw}, ${remote}, ${host} · nslookup ${host} [${gw}] · arp -a · route print · cls`;
      if (cmd === "ipconfig" || cmd === "ipconfig /all") return inspect(cmd.endsWith("/all"));
      if (cmd === "ipconfig /renew" || cmd === "ipconfig /renew ethernet") return configure("lease");
      if (cmd === "ipconfig /release") return release();
      if (cmd === "ipconfig /flushdns") return ["Caché vacía. El servidor configurado no cambia.", "Cache vazio. O servidor configurado não muda."];
      if (cmd === "arp -a") return hasIP && s.arp ? gw + " · 8c-16-45-00-00-01" : ["Caché ARP vacía.", "Cache ARP vazio."];
      if (cmd === "route print") return hasIP ? `0.0.0.0/0 → ${badGW ? subnet + "254" : gw}` : ["Sin ruta predeterminada.", "Sem rota padrão."];
      if (cmd === "nslookup " + host) return lookup(false);
      if (cmd === `nslookup ${host} ${gw}`) return lookup(true);
      const test = /^(ping|tracert|tracert -d) ([a-z0-9.-]+)$/.exec(cmd);
      return test ? probe(test[2], test[1] !== "ping") : unknown();
    };
    const actions = [];
    if (!manual) {
      actions.push(s.dhcpDown
        ? ["dhcpUp", ["Restaurar servidor DHCP","Restaurar servidor DHCP","Restore DHCP server"],()=>{
            s.dhcpDown=false;
            return ["Servidor activo. Si falta la concesión, solicita una nueva.","Servidor ativo. Se faltar a concessão, solicite outra.","Server online. Request a lease if necessary."];
          }]
        : ["dhcpDown", ["Simular caída de DHCP","Simular queda do DHCP","Simulate DHCP outage"],()=>{
            s.dhcpDown=true;
            return hasIP?["La concesión actual sigue válida hasta su vencimiento.","A concessão atual continua válida até o vencimento.","The current lease remains valid until it expires."]:
              ["Servidor fuera de servicio.","Servidor fora de serviço.","DHCP server offline."];
          }]);
      if(hasIP && s.dhcpDown)actions.push(["expire",["Avanzar hasta el vencimiento","Avançar até o vencimento","Advance to expiry"],()=>{
        release();s.released=false;
        return ["Fallaron renovación y revinculación. La concesión venció. APIPA.","Falharam renovação e revinculação. A concessão expirou. APIPA.","Renew and rebind failed. Lease expired. APIPA."];
      }]);
    }
    if (panel) actions.push(
      ["inspect", ["Ver adaptador", "Ver adaptador"], () => inspect()],
      ["outside", "ICMP · " + remote, () => probe(remote)],
      ["gateway", "ICMP · " + gw, () => probe(gw)],
      ["lookup", "DNS · " + host, () => lookup(false)],
      ["test", "ICMP · " + host, () => probe(host)],
      ["auto", ["Aplicar perfil DHCP completo", "Aplicar perfil DHCP completo"], () => configure("all")],
      ["route", "Gateway → " + gw, () => configure("gw")]
    );
    if (panel || fault === "dns") actions.push(["dns", "DNS → " + gw, () => configure("dns")]);
    return {
      scene:{manual,hasIP,local,gw:hasIP?(badGW?subnet+"254":gw):"—",dns:hasIP?dns:"—",dhcpDown:!!s.dhcpDown},
      title: panel ? ["Configuración de red", "Configuração de rede"] : "Windows · CMD",
      goal: [`Recupera el acceso a ${host}. Diagnostica antes de intervenir. Verifica gateway, resolución DNS y respuesta por nombre.`,
             `Restaure o acesso a ${host}. Investigue antes de intervir. Verifique o gateway, a resolução DNS e a resposta pelo nome.`],
      context: [`#${1042 + s.seed % 500} · Un equipo sin acceso. Enlace activo. Perfil aprobado por TI: gateway y DNS ${gw}, ${host} = ${remote}. Sesión local autorizada.`,
                `#${1042 + s.seed % 500} · Uma estação sem acesso. Link ativo. Perfil aprovado pela TI: gateway e DNS ${gw}, ${host} = ${remote}. Sessão local autorizada.`],
      lines: [...(panel && s.inspected ? [facts] : []),
        `IPv4 ${s.inspected ? "✓" : "·"}   Gateway ${s.router ? "✓" : "·"}   DNS ${s.name ? "✓" : "·"}   ${host} ${s.host ? "✓" : "·"}`],
      actions, command,
      done: valid && s.inspected && s.router && s.name && s.host,
      evidence: `${fault === "lease" ? "DHCP" : fault === "dns" ? "DNS" : "Gateway"} · ${ip}/24 → ${gw} · ${host} → ${remote} · ICMP ✓`
    };
  }
  register("windows", adapter);
  register("network", adapter);

  register("task", s => {
    const memory = !!(s.seed % 2);
    const culprit = memory ? "Planilha" : "VideoLab";
    const stats = s.closed ? "CPU 12% · RAM 3,2/8 GB" : memory ? "CPU 18% · RAM 7,9/8 GB" : "CPU 96% · RAM 4/8 GB";
    const inspect = by => {
      s.sorted = by;
      const video = s.closed && !memory ? "VideoLab —" : memory ? "VideoLab 6% · 430 MB" : "VideoLab 84% · 900 MB";
      const sheet = s.closed && memory ? "Planilha —" : memory ? "Planilha 4% · 4,7 GB" : "Planilha 3% · 1020 MB";
      return by === "cpu" ? video + " | " + sheet : sheet + " | " + video;
    };
    const close = app => {
      if (s.closed) return ["Ya se cerró la aplicación afectada.", "O aplicativo afetado já foi fechado."];
      if (!s.sorted) return fail("Compara el consumo de los procesos antes de intervenir.", "Compare o consumo dos processos antes de intervir.");
      if (app !== culprit) return fail("Ese proceso no explica el recurso saturado. La persona rechaza el cierre.", "Esse processo não explica o recurso saturado. A pessoa recusa o fechamento.");
      if (!s.saved) return fail("Hay cambios sin guardar. Solicita permiso y guarda el trabajo.", "Há mudanças não salvas. Peça autorização e salve o trabalho.");
      s.closed = true;
      return [app + " se cerró normalmente. Vuelve a medir.", app + " foi fechado normalmente. Meça novamente."];
    };
    return {
      scene:{memory},
      title: ["Administrador de tareas", "Gerenciador de Tarefas"],
      goal: ["Aísla el cuello de botella, protege los archivos y comprueba la recuperación.", "Isole o gargalo, proteja os arquivos e verifique a recuperação."],
      context: ["Una persona nota lentitud al editar. Ambas aplicaciones responden. Compara el uso de los dos procesos de usuario.", "Uma pessoa relata lentidão ao editar. Ambos os aplicativos respondem. Compare o consumo dos dois processos de usuário."],
      lines: [stats],
      actions: [
        ["cpu", ["Ordenar por CPU", "Ordenar por CPU"], () => inspect("cpu")],
        ["ram", ["Ordenar por memoria", "Ordenar por memória"], () => inspect("ram")],
        ["save", ["Pedir permiso y guardar", "Pedir autorização e salvar"], () => {
          s.saved = true;
          return ["La persona autoriza cerrar la app afectada. Documentos guardados.", "A pessoa autoriza o fechamento do app afetado. Documentos salvos."];
        }],
        ["video", ["Cerrar VideoLab", "Fechar VideoLab"], () => close("VideoLab")],
        ["sheet", ["Cerrar Planilha", "Fechar Planilha"], () => close("Planilha")],
        ["force", ["Finalizar proceso del sistema", "Finalizar processo do sistema"], () => fail("Bloqueado por política. Riesgo de inestabilidad y pérdida de datos.", "Bloqueado por política. Risco de instabilidade e perda de dados.")],
        ["check", ["Medir y consultar al usuario", "Medir e ouvir o usuário"], () => {
          if (!s.closed) return [stats + " · Sigue lento.", stats + " · Continua lento."];
          s.verified = true;
          return ["El archivo guardado abre bien y el equipo responde.", "O arquivo salvo abre corretamente e a estação responde."];
        }]
      ],
      done: s.sorted && s.saved && s.closed && s.verified,
      evidence: [`${culprit} · ${memory ? "RAM" : "CPU"} · Datos preservados y rendimiento validado`,
                 `${culprit} · ${memory ? "RAM" : "CPU"} · Dados preservados e desempenho validado`]
    };
  });

  register("powershell", s => {
    const service = s.seed % 2 ? "WSearch" : "Spooler";
    const other = s.seed % 2 ? "Spooler" : "WSearch";
    const status = s.running ? "Running" : "Stopped";
    const read = (includeOther, filter) => {
      const lines = [];
      if (!filter || status.toLowerCase() === filter) {
        lines.push(status + " · " + service);
        if (s.running) s.checked = true;
        else s.inspected = true;
      }
      if (includeOther && filter !== "stopped") lines.push("Running · " + other);
      return lines.join(" | ") || ["Sin coincidencias.", "Nenhuma correspondência."];
    };
    function command(input) {
      let guarded = false;
      let cmd = input.toLowerCase().replace(/\s*\|\s*/g, "|");
      if (cmd === "help") return `Get-Service [-Name ${service}] · Get-Service | Where-Object Status -eq Stopped · Start-Service -Name ${service} [-WhatIf] · Get-Service ${service} | Start-Service -PassThru · $name = "${service}" · Get-Service $name · if ((Get-Service $name).Status -eq "Stopped") { Start-Service $name } · cls`;
      // Only interpret this small grammar. No evaluation or shell interpolation.
      const assign = /^\$name\s*=\s*(["'])(spooler|wsearch)\1$/.exec(cmd);
      if (assign) {
        s.variable = assign[2];
        return "$name → " + (s.variable === "spooler" ? "Spooler" : "WSearch");
      }
      if (cmd.includes("$name")) {
        if (!["spooler", "wsearch"].includes(s.variable)) return fail("Define $name antes de usarla.", "Defina $name antes de usá-la.");
        if (/^if\s*\(\s*\(\s*get-service \$name\s*\)\.status -eq (["'])stopped\1\s*\)\s*\{\s*start-service \$name\s*\}$/.test(cmd)) {
          if (s.running || s.variable !== service.toLowerCase()) return ["Running · La condición es falsa. Sin cambios.", "Running · Condição falsa. Nenhuma alteração."];
          guarded = true;
          cmd = "start-service " + s.variable;
        } else if (/^(?:get-service|start-service) (?:-name )?\$name(?: -whatif)?$/.test(cmd)) {
          cmd = cmd.replace("$name", s.variable);
        } else return unknown();
      }
      if (cmd === "get-service" || cmd === "gsv") return read(true);
      const filter = /^(get-service|gsv)\|(where-object|where) status -eq (["']?)(stopped|running)\3$/.exec(cmd)
        || /^(get-service|gsv)\|(where-object|where) \{\s*\$_\.status -eq (["'])(stopped|running)\3\s*\}$/.exec(cmd);
      if (filter) return read(true, filter[4]);
      const match = /^(get-service|gsv|start-service|restart-service) (?:-name )?(["']?)(spooler|wsearch)\2(\|start-service)?( -whatif| -passthru)?$/.exec(cmd);
      if (!match) return unknown();
      const [,verb,,name,pipe,flag] = match;
      const readOnly = verb === "get-service" || verb === "gsv";
      if (readOnly && !pipe) {
        if (flag) return unknown();
        return name === service.toLowerCase() ? read(false) : "Running · " + other;
      }
      if (pipe && !readOnly) return unknown();
      if (name !== service.toLowerCase()) return fail("Fuera del alcance aprobado.", "Fora do escopo aprovado.");
      if (flag === " -whatif") {
        if (s.inspected) s.preview=pipe?"start-service":verb;
        return ["Vista previa. El servicio no cambió.", "Simulação da ação. O serviço não mudou.", "Preview only. Service unchanged."];
      }
      if (!s.inspected) return fail("El procedimiento exige consultar el estado antes del cambio.", "O procedimento exige consultar o estado antes da mudança.");
      if (service==="WSearch" && !guarded && s.preview!==(pipe?"start-service":verb))
        return fail("Falta la vista previa con -WhatIf o la condición de estado.", "Falta a simulação com -WhatIf ou a condição de estado.", "Preview with -WhatIf or use a status guard.");
      s.preview=null;
      s.running = true;
      s.checked = false;
      if (flag === " -passthru") return ["Running · " + service + " · Confirma con otra lectura.", "Running · " + service + " · Confirme com outra consulta."];
      return ["Solicitud enviada. Vuelve a leer el estado.", "Solicitação enviada. Consulte o estado novamente."];
    }
    return {
      title: "PowerShell · Windows",
      goal: [`Consulta ${service}, restaura el servicio y confirma el estado final.`, `Consulte ${service}, restaure o serviço e confirme o estado final.`],
      context: service==="WSearch" ? [
        "La búsqueda local falla. Tras consultar WSearch, prueba el cambio con -WhatIf antes de aplicarlo o usa una condición que compruebe Stopped. Solo WSearch está autorizado. Escribe help.",
        "A pesquisa local falha. Após consultar WSearch, simule a mudança com -WhatIf antes de aplicá-la ou use uma condição que confira Stopped. Apenas WSearch está autorizado. Digite help.",
        "Local search is failing. After inspecting WSearch, preview the change with -WhatIf or guard it with a Stopped check. Only WSearch is authorized. Type help."
      ] : [`Falla de ${s.seed % 2 ? "búsqueda" : "impresión"} local. Consola elevada simulada. TI autoriza intervenir solo en ${service}. Prueba un filtro por estado.`,
                `Falha de ${s.seed % 2 ? "pesquisa" : "impressão"} local. Console elevado simulado. A TI autoriza intervir apenas em ${service}. Experimente um filtro por estado.`],
      command, done: s.inspected && s.running && s.checked,
      evidence: `PowerShell · ${service} · Stopped → Running ✓`
    };
  });

  register("linux", s => {
    const web = s.seed % 2 !== 0;
    const unit = web ? "nginx" : "cups";
    const probe = web ? "curl -I http://localhost" : "lpstat -r";
    const status = s.running ? "active (running)" : "inactive (dead)";
    function command(input) {
      if (input === "help") return `pwd · ls -l · whoami · systemctl status ${unit} · journalctl -u ${unit} · sudo systemctl start ${unit} · ${probe} · clear`;
      if (input === "whoami") return "suporte";
      if (input === "pwd") return "/home/suporte";
      if (input === "ls" || input === "ls -l") return input === "ls" ? "plantao.txt" : "-rw-r----- 1 suporte ti 87 10:00 plantao.txt";
      if (input === "cat plantao.txt") return ["Fin del mantenimiento a las 10:00. Autorizado iniciar la unidad.", "Fim da manutenção às 10:00. Início da unidade autorizado."];
      const cmd = input.replace(/\.service$/, "");
      if ([`systemctl status ${unit}`, `systemctl is-active ${unit}`].includes(cmd)) {
        s.inspected = true;
        return cmd.includes("is-active") ? status.split(" ")[0] : `${unit}.service · Active: ${status}`;
      }
      if (cmd === "journalctl -u " + unit || cmd === "journalctl --unit=" + unit) {
        s.history = true;
        return `09:36 systemd · Stopped ${unit}.service` + (s.running ? ` | 10:08 systemd · Started ${unit}.service` : "");
      }
      if ([`systemctl start ${unit}`, `systemctl restart ${unit}`].includes(cmd)) return fail("Permiso denegado. Usa solo la elevación delegada.", "Permissão negada. Use apenas a elevação delegada.");
      if ([`sudo systemctl start ${unit}`, `sudo systemctl restart ${unit}`].includes(cmd)) {
        if (!s.inspected || !s.history) return fail("Antes del cambio autorizado, revisa estado y eventos de la unidad.", "Antes da mudança autorizada, examine o estado e os eventos da unidade.");
        s.running = true;
        s.functional = false;
        return ["Unidad iniciada. Comprueba la función del servicio.", "Unidade iniciada. Teste a função do serviço."];
      }
      if (input === probe || (web && input === probe + "/") || (!web && input === "lpstat -t")) {
        s.functional = !!s.running;
        if (web) return s.running ? "HTTP/1.1 200 OK" : "curl: (7) Connection refused";
        return s.running ? "scheduler is running" : "scheduler is not running";
      }
      return unknown();
    }
    return {
      title: "Linux · systemd",
      goal: [`Diagnostica ${unit} con estado y registro. Restaura el servicio y comprueba su función con ${probe}.`,
             `Investigue ${unit} pelo estado e pelo registro. Restaure o serviço e teste a função com ${probe}.`],
      context: ["Tras el mantenimiento de las 10:00 el servicio no responde. Tienes permiso delegado para iniciarlo. Consulta cat plantao.txt.", "Após a manutenção das 10:00, o serviço não responde. Você tem permissão delegada para iniciá-lo. Consulte cat plantao.txt."],
      command, done: s.inspected && s.history && s.running && s.functional,
      evidence: `${unit}.service · journalctl → active · ${probe} ✓`
    };
  });

  register("monitor", s => {
    const security = !!(s.seed % 2);
    const team = security ? "SOC" : "N2";
    const data = security ? ["MFA · 18/min", "MFA · 1/min"] : ["HTTP 503 · 42% · p95 2,8 s", "HTTP 503 · 0% · p95 180 ms"];
    const refer = to => {
      if (!s.base || !s.impact || !s.events) return fail("Faltan alcance, eventos o referencia histórica.", "Faltam escopo, eventos ou referência histórica.");
      if (to !== team) return fail("Revisa el tipo de evento y el protocolo de guardia.", "Revise o tipo de evento e o protocolo de plantão.");
      s.referred = true;
      return [`${team} recibe la cronología y las evidencias. Espera la siguiente muestra.`, `${team} recebe a cronologia e as evidências. Aguarde a próxima amostra.`];
    };
    return {
      title: ["Monitorización de servicios", "Monitoramento de serviços"],
      goal: ["Compara con la línea base, determina el impacto, conserva los eventos, escala y valida la recuperación.", "Compare com a linha de base, determine o impacto, preserve os eventos, encaminhe e valide a recuperação."],
      context: ["Guardia de las 09:00. N2 atiende disponibilidad. El SOC investiga actividad de identidad no reconocida. No hay cambios programados.", "Plantão das 09:00. O N2 atende indisponibilidade. O SOC investiga atividade de identidade não reconhecida. Não há mudanças programadas."],
      lines: [`09:${s.recovered ? "10" : "00"} · ${data[s.recovered ? 1 : 0]}`],
      actions: [
        ["base", ["Ver línea base", "Ver linha de base"], () => { s.base = true; return "08:00–08:59 · " + data[1]; }],
        ["events", ["Correlacionar y preservar eventos", "Correlacionar e preservar eventos"], () => {
          s.events = true;
          return security ? ["08:59 · Varias solicitudes MFA para la misma cuenta. Referencia EV-81.", "08:59 · Várias solicitações MFA para a mesma conta. Referência EV-81."]
            : ["08:59 · Dos aplicaciones devuelven 503 desde el mismo proxy. Referencia EV-32.", "08:59 · Dois aplicativos retornam 503 pelo mesmo proxy. Referência EV-32."];
        }],
        ["impact", ["Consultar impacto", "Consultar impacto"], () => {
          s.impact = true;
          if (s.recovered) return ["El canal afectado ya funciona.", "O canal afetado já funciona."];
          return security ? ["La persona no inició sesión y rechazó las solicitudes.", "A pessoa não iniciou a sessão e recusou as solicitações."]
            : ["Dos sedes no pueden facturar.", "Duas filiais não conseguem faturar."];
        }],
        ["n2", ["Escalar a N2", "Encaminhar ao N2"], () => refer("N2")],
        ["soc", ["Escalar al SOC", "Encaminhar ao SOC"], () => refer("SOC")],
        ["mute", ["Silenciar y cerrar", "Silenciar e encerrar"], () => fail("Silenciar el aviso no resuelve la causa.", "Silenciar o alerta não resolve a causa.")],
        ["sample", ["Tomar otra muestra", "Coletar outra amostra"], () => {
          if (!s.referred) return [data[0] + " · El incidente continúa.", data[0] + " · O incidente continua."];
          s.recovered = true;
          return [`${team} confirma intervención. Nueva medición: ${data[1]}`, `${team} confirma intervenção. Nova medição: ${data[1]}`];
        }],
        ["validate", ["Validar con la persona afectada", "Validar com a pessoa afetada"], () => {
          if (!s.recovered) return ["La incidencia sigue activa.", "O incidente continua ativo."];
          s.validated = true;
          return security ? ["Acceso normal y sin avisos inesperados. El SOC mantiene la investigación.", "Acesso normal e sem avisos inesperados. O SOC mantém a investigação."]
            : ["Facturación confirmada en ambas sedes.", "Faturamento confirmado nas duas filiais."];
        }]
      ],
      done: s.referred && s.recovered && s.validated && s.events && s.impact && s.base,
      evidence: `${team} · ${security ? "EV-81" : "EV-32"} · ${data[0]} → ${data[1]} ✓`
    };
  });
})();
