"use strict";

// Presentation only. Actions continue to use the sandbox's delegated dispatcher.
(() => {
  const escape = value => String(value ?? "—").replace(/[&<>"']/g, char =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  const mark = name => typeof icon === "function" ? icon(name, 18) : "";
  const status = (label, tone = "") => `<span class="lv-status ${tone}">${escape(label)}</span>`;
  const panel = (symbol, label, badge, contents) => `<section class="lv" aria-label="${escape(label)}">
    <div class="lv-head"><strong>${mark(symbol)}${escape(label)}</strong>${badge}</div>${contents}
  </section>`;
  const facts = rows => `<dl class="lv-facts">${rows.map(([label, value, tone = ""]) =>
    `<div><dt>${escape(label)}</dt><dd class="${tone}">${escape(value)}</dd></div>`).join("")}</dl>`;
  const checks = rows => `<ul class="lv-checks">${rows.map(([label, complete]) =>
    `<li class="${complete ? "lv-ok" : ""}"><span>${complete ? "✓" : "○"}</span>${escape(label)}</li>`).join("")}</ul>`;
  // Value and unit are also printed alongside each bar. No made-up time samples.
  const bar = (fraction, tone) => `<span class="lv-bar ${tone}" aria-hidden="true"><i style="width:${Math.min(100, Math.max(0, 100 * fraction))}%"></i></span>`;

  function processes(s, v, t) {
    const memory = v.scene?.memory ?? Boolean(s.seed % 2);
    const sort = ["cpu", "ram"].includes(s.sorted) ? s.sorted : null;
    const total = s.closed ? [12, 3.2] : memory ? [18, 7.9] : [96, 4];
    const applications = [
      ["VideoLab", memory ? 6 : 84, memory ? 430 : 900, s.closed && !memory],
      ["Planilha", memory ? 4 : 3, memory ? 4700 : 1020, s.closed && memory]
    ];
    if (sort === "ram") applications.reverse();
    const sortHeader = (key, name) => {
      const active = key === sort;
      const action = v.actions.find(a => a.id === key);
      return `<th scope="col" aria-sort="${active ? "descending" : "none"}">
        <button type="button" data-a="act" data-v="${key}" aria-label="${escape(action?.label ?? name)}">
          ${name} <span aria-hidden="true">${active ? "↓" : "↕"}</span>
        </button></th>`;
    };
    const number = n => String(n).replace(".", t(",", ",", "."));
    const metric = (label, amount, ratio) =>
      `<div><div class="lv-metric"><span>${label}</span><b>${amount}</b></div>${bar(ratio, ratio > .9 ? "lv-alert" : "lv-blue")}</div>`;
    const rows = applications.map(([name, cpu, mb, closed]) => {
      const cells = !sort || closed
        ? `<td colspan="2" class="lv-idle">${closed ? t("Cerrado", "Fechado", "Closed") : "—"}</td>`
        : `<td>${cpu}%${bar(cpu / 100, "lv-blue")}</td>
           <td>${mb === 4700 ? number(4.7) + " GB" : mb + " MB"}${bar(mb / 8000, "lv-purple")}</td>`;
      return `<tr><th scope="row">${name}</th>${cells}</tr>`;
    }).join("");
    const badge = s.saved ? status(t("Guardado", "Salvo", "Saved"), "lv-ok") : status(t("Sin guardar", "Não salvo", "Not saved"), "lv-alert");
    return panel("ops", t("Procesos de usuario", "Processos do usuário", "User processes"), badge,
      `<div class="lv-totals">${metric("CPU", total[0] + "%", total[0] / 100)}${metric("RAM", number(total[1]) + " / 8 GB", total[1] / 8)}</div>
      <table class="lv-processes" aria-label="${t("Uso por proceso", "Uso por processo", "Usage by process")}">
        <thead><tr><th scope="col">${t("Proceso", "Processo", "Process")}</th>${sortHeader("cpu", "CPU")}${sortHeader("ram", "RAM")}</tr></thead>
        <tbody>${rows}</tbody></table>
      ${sort ? "" : `<div class="lv-note">${t("Selecciona CPU o RAM para ordenar y comparar.", "Selecione CPU ou RAM para ordenar e comparar.", "Select CPU or RAM to sort and compare.")}</div>`}`);
  }

  function adapter(s, v, t) {
    const data = v.scene;
    const visible = data && (s.inspected || s.released || s.dhcpDown !== undefined);
    const label = t("Adaptador de red", "Adaptador de rede", "Network adapter");
    const link = status(t("Enlace activo", "Link ativo", "Link up"), "lv-ok");
    if (!visible) return panel("net", label, link,
      `<div class="lv-note">${t("Configuración IPv4 pendiente de consulta.", "Configuração IPv4 ainda não consultada.", "IPv4 settings not yet inspected.")}</div>`);
    // The client can have DHCP enabled while no usable lease exists. A manual IP
    // does not imply a failed DHCP server. Inspecting cannot prove its health.
    const pending = !data.manual && !data.hasIP;
    const lease = data.manual ? t("No aplica", "Não se aplica", "Not applicable") : data.hasIP ? t("Vigente", "Vigente", "Valid")
      : s.released ? t("Liberada", "Liberada", "Released")
      : s.lease === false ? t("Vencida", "Expirada", "Expired") : t("Sin concesión", "Sem concessão", "No lease");
    const server = data.dhcpDown ? t("Fuera de servicio", "Indisponível", "Offline") :
      s.dhcpDown === false ? t("Restaurado", "Restaurado", "Restored") : "—";
    return panel("net", label, link, facts([
      [t("Cliente DHCP", "Cliente DHCP", "DHCP client"), data.manual ? t("Inactivo", "Inativo", "Disabled") : t("Activo", "Ativo", "Enabled")],
      [t("Servidor DHCP", "Servidor DHCP", "DHCP server"), server, data.dhcpDown ? "lv-alert" : ""],
      [t("Concesión", "Concessão", "Lease"), lease, pending ? "lv-alert" : data.manual ? "" : "lv-ok"],
      ["IPv4", data.local, pending ? "lv-alert" : ""], ["Gateway", data.gw], ["DNS", data.dns]
    ]));
  }

  function directory(s, v, t) {
    const person = v.context.split(" · ").slice(0, 2).join(" · ");
    const state = !s.inspected ? status(t("Sin consultar", "Sem consulta", "Not checked"))
      : s.open ? status(t("Desbloqueada", "Desbloqueada", "Unlocked"), "lv-ok") : status(t("Bloqueada", "Bloqueada", "Locked"), "lv-alert");
    const origin = s.seed % 2 ? t("Móvil", "Celular", "Phone") : t("Portátil", "Notebook", "Laptop");
    return panel("corp", person, state, facts([
      [t("Identidad", "Identidade", "Identity"), s.identity ? t("Verificada", "Verificada", "Verified") : t("Pendiente", "Pendente", "Pending"), s.identity ? "lv-ok" : ""],
      [t("Permiso de N1", "Permissão do N1", "N1 permission"), s.inspected ? t("Desbloqueo", "Desbloqueio", "Unlock") : "—"],
      [t("Reintentos", "Tentativas", "Retries"), !s.source ? "—" : s.stopped ? t("Detenidos", "Interrompidas", "Stopped") : origin + " · 09:02", s.source && !s.stopped ? "lv-alert" : ""],
      [t("Acceso con MFA", "Acesso com MFA", "MFA sign-in"), s.tested ? t("Confirmado", "Confirmado", "Confirmed") : t("Sin verificar", "Não verificado", "Not verified"), s.tested ? "lv-ok" : ""]
    ]) + (s.policyViolation ? `<div class="lv-note lv-alert">${t("Se intentó una acción fuera de la política.", "Houve uma tentativa de ação fora da política.", "An action outside the approved policy was attempted.")}</div>` : ""));
  }

  function printer(s, v, t) {
    const networkFault = Boolean(s.seed % 2);
    const paused = !networkFault && !s.fixed;
    const noLink = networkFault && !s.fixed;
    const name = v.context.split(" · ")[0];
    const scope = !s.scope ? t("Alcance pendiente", "Alcance pendente", "Scope unknown")
      : networkFault ? t("Alcance inicial · sector", "Alcance inicial · setor", "Initial scope · department") : t("Alcance inicial · un equipo", "Alcance inicial · uma estação", "Initial scope · one PC");
    const stations = [
      ["win", t("Cola local", "Fila local", "Local queue"), s.queue, paused, t("En pausa", "Pausada", "Paused"), t("Activa", "Ativa", "Active")],
      ["net", t("Enlace", "Link", "Link"), s.link, noLink, t("Sin enlace", "Sem link", "Link down"), t("Activo", "Ativo", "Enabled")],
      ["printer", t("Prueba", "Teste", "Test"), s.sent, false, "", s.confirmed ? t("Legible", "Legível", "Legible") : t("Enviada", "Enviada", "Sent")]
    ];
    return panel("printer", name, status(scope),
      `<div class="lv-path">${stations.map(([symbol, label, known, error, bad, good]) =>
        `<div class="${!known ? "" : error ? "lv-alert" : "lv-ok"}">${mark(symbol)}<span>${label}</span>
          <b>${!known ? "—" : error ? bad : good}</b></div>`).join("")}</div>`);
  }

  function mail(s, v, t) {
    const local = !s.local ? "—" : s.online ? t("Conectado", "Conectado", "Connected")
      : s.seed % 2 ? t("Sesión caducada", "Sessão expirada", "Session expired") : t("Modo sin conexión", "Modo offline", "Offline mode");
    return panel("mail", t("Buzón de prueba", "Caixa de teste", "Test mailbox"), status("Outlook"),
      facts([
        ["Outlook Web", s.web ? t("Mensajes de hoy", "Mensagens de hoje", "Today’s messages") : "—", s.web ? "lv-ok" : ""],
        ["Windows", local, !s.local ? "" : s.online ? "lv-ok" : "lv-alert"]
      ]) + checks([[t("Envío confirmado", "Envio confirmado", "Delivery confirmed"), s.sent], [t("Respuesta recibida", "Resposta recebida", "Reply received"), s.received]]));
  }

  function queue(s, v, t) {
    const active = s.seed % 2;
    const rows = v.lines.slice(0, 2).map((line, i) => {
      const selected = s.triaged && active === i;
      const text = selected ? (s.assigned ? (active ? t("N2 Redes", "N2 Redes", "N2 Networks") : "N2 ERP") : t("En atención", "Em atendimento", "In progress")) : t("En cola", "Na fila", "Queued");
      return `<li><b>${i ? "B" : "A"}</b><span>${escape(line.replace(/^[AB] · /, ""))}</span>
        ${status(text, selected ? "lv-blue" : "")}</li>`;
    });
    return panel("desk", t("Cola de atención", "Fila de atendimento", "Service queue"), status("SLA · 15 min"),
      `<ul class="lv-queue">${rows.join("")}</ul>` + checks([
        [t("Registro", "Registro", "Ticket logged"), s.registered], [t("Aviso", "Aviso", "Notified"), s.notified],
        [t("Escalamiento", "Encaminhamento", "Escalated"), s.assigned]
      ]));
  }

  function monitor(s, v, t) {
    const security = Boolean(s.seed % 2);
    const item = (period, baseline) => {
      const value = security ? (baseline ? "1/min" : "18/min") : (baseline ? "0% · 180 ms" : t("42% · 2,8 s", "42% · 2,8 s", "42% · 2.8 s"));
      const ratio = security ? (baseline ? 1 / 18 : 1) : (baseline ? 0 : .42);
      return `<div><span>${period}</span>${bar(ratio, baseline ? "lv-ok" : "lv-alert")}<b>${value}</b></div>`;
    };
    const metric = security ? t("Solicitudes MFA", "Solicitações MFA", "MFA requests") : "HTTP 503 · p95";
    const state = s.validated ? status(t("Validado", "Validado", "Validated"), "lv-ok")
      : s.referred ? status(security ? "SOC" : "N2", "lv-blue") : status(t("Alerta", "Alerta", "Alert"), "lv-alert");
    return panel("ops", metric, state, `<div class="lv-samples">
        ${s.base ? item("08:00–08:59", true) : ""}${item("09:00", false)}${s.recovered ? item("09:10", true) : ""}
      </div>` + checks([
        [t("Línea base", "Linha de base", "Baseline"), s.base], [t("Eventos", "Eventos", "Events"), s.events], [t("Impacto", "Impacto", "Impact"), s.impact]
      ]));
  }

  const renderers = { task: processes, network: adapter, windows: adapter, ad: directory, printer, mail, tickets: queue, monitor };
  globalThis.labScene = (state, view, lang) => {
    if (!Object.prototype.hasOwnProperty.call(renderers, state.id)) return "";
    const t = lang === 2 || lang === "en" ? (_, __, en) => en
      : lang === 1 || lang === "pt" || lang === "pt-BR" ? (_, pt) => pt : es => es;
    return renderers[state.id](state, view, t);
  };
})();
