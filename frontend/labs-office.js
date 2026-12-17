"use strict";

// Office cases share the same transition contract and never collect real credentials.
(() => {
  const { register, fail } = globalThis.Labs;

  register("ad", s => {
    const alternate = !!(s.seed % 2);
    const account = alternate ? "r.santos" : "m.silva";
    const method = alternate ? "portal" : "phone";
    const person = alternate ? "Rafa" : "Marina";
    const verify = choice => {
      if (choice !== method) return fail("Ese canal no está disponible. Elige el medio registrado en la ficha.", "Esse canal está indisponível. Use o meio cadastrado na ficha.");
      s.identity = true;
      return [`Identidad de ${person} validada por el canal oficial.`, `Identidade de ${person} validada pelo canal oficial.`];
    };
    const unlock = () => {
      if (!s.identity || !s.inspected) return fail("Solicitud retenida. Verifica identidad y estado de la cuenta.", "Solicitação retida. Confirme a identidade e o estado da conta.");
      if (!s.source) return fail("Antes de desbloquear, revisa el origen de los intentos fallidos.", "Antes de desbloquear, confira a origem das tentativas com falha.");
      if (!s.stopped) return fail("La sesión antigua vuelve a bloquear la cuenta. Detén los reintentos primero.", "A sessão antiga bloqueia a conta novamente. Interrompa as tentativas primeiro.");
      s.open = true;
      return ["Desbloqueo registrado. La persona debe realizar la prueba sin compartir datos.", "Desbloqueio registrado. A pessoa deve testar sem compartilhar dados."];
    };
    return {
      title: "Active Directory",
      goal: ["Resuelve el bloqueo recurrente mediante un canal aprobado y valida el inicio de sesión.", "Resolva o bloqueio recorrente por um canal aprovado e valide a entrada."],
      context: [`${person} · ${account} · El único canal de verificación activo es ${alternate ? "el portal corporativo" : "la devolución de llamada al número registrado"}. N1 solo puede desbloquear cuentas autorizadas.`,
                `${person} · ${account} · O único canal de verificação ativo é ${alternate ? "o portal corporativo" : "a ligação de retorno ao número cadastrado"}. N1 só pode desbloquear contas autorizadas.`],
      lines: [`${account} · ID ${s.identity ? "✓" : "·"} · LockedOut ${s.inspected ? !s.open : "?"}`],
      actions: [
        ["phone", ["Llamar al número registrado", "Ligar para o número cadastrado"], () => verify("phone")],
        ["portal", ["Validar por el portal", "Validar pelo portal"], () => verify("portal")],
        ["code", ["Pedir el código MFA por chat", "Pedir o código MFA pelo chat"], () => fail("Operación bloqueada. Los códigos son personales.", "Operação bloqueada. Os códigos são pessoais.")],
        ["inspect", ["Consultar cuenta y delegación", "Consultar conta e delegação"], () => {
          s.inspected = true;
          return [`${account} · Habilitada · ${s.open ? "Sin bloqueo" : "Bloqueada"} · Desbloqueo delegado a N1.`,
                  `${account} · Habilitada · ${s.open ? "Sem bloqueio" : "Bloqueada"} · Desbloqueio delegado ao N1.`];
        }],
        ["source", ["Revisar eventos con la persona", "Revisar eventos com a pessoa"], () => {
          if (!s.identity) return fail("Verifica la identidad antes de compartir información.", "Valide a identidade antes de compartilhar informações.");
          s.source = true;
          if (s.stopped) return ["Sin nuevos intentos fallidos.", "Sem novas tentativas com falha."];
          return alternate ? ["09:02 · El móvil reconocido intenta sincronizar una sesión caducada.", "09:02 · O celular reconhecido tenta sincronizar uma sessão expirada."]
            : ["09:02 · El portátil reconocido reintenta una sesión antigua.", "09:02 · O notebook reconhecido repete tentativas de uma sessão antiga."];
        }],
        ["stop", ["Guiar el cierre de la sesión antigua", "Orientar a saída da sessão antiga"], () => {
          if (!s.source) return fail("Localiza los intentos con la persona antes de cerrar sesiones.", "Localize as tentativas com a pessoa antes de encerrar sessões.");
          s.stopped = true;
          return ["La persona confirma el cierre. Cesan los reintentos.", "A pessoa confirma que saiu. As tentativas cessam."];
        }],
        ["unlock", ["Desbloquear cuenta", "Desbloquear conta"], unlock],
        ["reset", ["Restablecer contraseña", "Redefinir senha"], () => fail("Fuera del permiso delegado. Un bloqueo no demuestra que olvidó la clave.", "Fora da permissão delegada. Bloqueio não significa esquecimento da senha.")],
        ["test", ["Solicitar nuevo inicio de sesión", "Solicitar novo acesso"], () => {
          if (!s.open) return ["El acceso sigue bloqueado.", "O acesso continua bloqueado."];
          s.tested = true;
          return ["La persona confirma acceso con MFA. Sin nuevos bloqueos.", "A pessoa confirma acesso com MFA. Sem novos bloqueios."];
        }]
      ],
      done: s.identity && s.inspected && s.source && s.stopped && s.open && s.tested,
      evidence: [`${account} · Identidad validada, reintentos detenidos y desbloqueo comprobado.`,
                 `${account} · Identidade validada, tentativas interrompidas e desbloqueio confirmado.`]
    };
  });

  register("mail", s => {
    const expired = !!(s.seed % 2);
    const repair = auth => {
      if (!s.web || !s.local) return fail("Compara primero Outlook en la web y en el equipo.", "Compare primeiro o Outlook na Web e no computador.");
      if (expired !== auth) return auth
        ? fail("La sesión es válida. La autenticación no cambia el modo de trabajo.", "A sessão é válida. A autenticação não altera o modo de trabalho.")
        : fail("El cliente ya está en línea. Comprueba su sesión.", "O cliente já está online. Confira a sessão.");
      s.online = true;
      return ["Cliente conectado. Sincronización en curso.", "Cliente conectado. Sincronização em andamento."];
    };
    return {
      title: "Microsoft 365 · Outlook",
      goal: ["Determina por qué no llegan mensajes al equipo. Restablece la sincronización y valida envío y recepción.", "Determine por que as mensagens não chegam ao computador. Restaure a sincronização e valide o envio e o recebimento."],
      context: ["Una persona sigue viendo el mismo correo de ayer. Outlook clásico en Windows. Usa solo el buzón de prueba.", "Uma pessoa continua vendo a mesma mensagem de ontem. Outlook clássico no Windows. Use apenas a caixa de teste."],
      lines: [s.online ? ["Cliente conectado", "Cliente conectado"] : ["Última sincronización · ayer", "Última sincronização · ontem"]],
      actions: [
        ["web", ["Comparar con Outlook web", "Comparar com o Outlook na Web"], () => {
          s.web = true;
          return ["Web actualizada. Hay mensajes de hoy. Teams funciona.", "Web atualizada. Há mensagens de hoje. O Teams funciona."];
        }],
        ["status", ["Consultar la barra de estado", "Consultar a barra de status"], () => {
          s.local = true;
          if (s.online) return ["Conectado a Microsoft Exchange.", "Conectado ao Microsoft Exchange."];
          return expired ? ["Sesión caducada. Se requiere iniciar sesión.", "Sessão expirada. É necessário entrar novamente."]
            : ["Trabajar sin conexión · activado.", "Trabalhar Offline · ativado."];
        }],
        ["online", ["Desactivar Trabajar sin conexión", "Desativar Trabalhar Offline"], () => repair(false)],
        ["auth", ["Guiar el acceso en el portal oficial", "Orientar a entrada pelo portal oficial"], () => repair(true)],
        ["delete", ["Eliminar el perfil local", "Excluir o perfil local"], () => fail("Protege los borradores. Prueba primero cambios reversibles.", "Proteja os rascunhos. Teste mudanças reversíveis primeiro.")],
        ["send", ["Enviar correo de prueba", "Enviar mensagem de teste"], () => {
          if (!s.online) return ["Prueba cancelada. El cliente no está conectado.", "Teste cancelado. O cliente não está conectado."];
          s.sent = true;
          return ["El buzón de prueba confirma entrega y responde.", "A caixa de teste confirma entrega e responde."];
        }],
        ["sync", ["Actualizar bandeja de entrada", "Atualizar a caixa de entrada"], () => {
          if (!s.online) return ["No se actualizó la bandeja.", "A caixa de entrada não foi atualizada."];
          if (!s.sent) return ["Mensajes de hoy visibles. Falta comprobar el envío.", "Mensagens de hoje visíveis. Falta testar o envio."];
          s.received = true;
          return ["Respuesta de prueba visible en el equipo.", "Resposta de teste visível no computador."];
        }]
      ],
      done: s.web && s.local && s.online && s.sent && s.received,
      evidence: [`Outlook · ${expired ? "Sesión renovada" : "Modo en línea"} · Envío y recepción verificados.`,
                 `Outlook · ${expired ? "Sessão renovada" : "Modo online"} · Envio e recebimento verificados.`]
    };
  });

  register("printer", s => {
    const unplugged = !!(s.seed % 2);
    const name = unplugged ? "PRN-RH" : "PRN-FIN";
    const paused = !s.fixed && !unplugged;
    const disconnected = !s.fixed && unplugged;
    const repair = cable => {
      if (!s.scope || !s.link || !s.queue) return fail("Revisa alcance, conectividad y cola antes de cambiar el equipo.", "Confira o alcance, a conectividade e a fila antes de alterar o equipamento.");
      if (cable && !unplugged) return fail("El enlace está activo. Evita interrumpir a los demás usuarios.", "O link está ativo. Evite interromper os demais usuários.");
      if (!cable && unplugged) return fail("La cola no está en pausa. Comprueba el enlace físico.", "A fila não está pausada. Confira o link físico.");
      s.fixed = true;
      return cable ? ["Cable conectado con autorización. Enlace activo.", "Cabo conectado com autorização. Link ativo."] : ["Cola reanudada.", "Fila retomada."];
    };
    return {
      title: ["Diagnóstico de impresoras", "Diagnóstico de impressoras"],
      goal: ["Distingue una falla local de una compartida y confirma la entrega de una página.", "Diferencie uma falha local de uma falha compartilhada e confirme a entrega de uma página."],
      context: [`${name} · Trabajo detenido. Ubicación confirmada. La persona permite revisar el equipo y enviar una prueba sin datos privados.`,
                `${name} · Trabalho parado. Local confirmado. A pessoa permite verificar o equipamento e enviar um teste sem dados privados.`],
      actions: [
        ["scope", ["Consultar a otros usuarios", "Consultar outros usuários"], () => {
          s.scope = true;
          return disconnected ? ["Nadie en el sector puede imprimir.", "Ninguém no setor consegue imprimir."] : ["Los compañeros imprimen normalmente.", "Os colegas imprimem normalmente."];
        }],
        ["queue", ["Abrir la cola local", "Abrir a fila local"], () => {
          s.queue = true;
          return paused ? [name + " · Cola en pausa.", name + " · Fila em pausa."]
            : disconnected ? [name + " · Destino sin conexión. Cola activa.", name + " · Destino offline. Fila ativa."]
            : [name + " · Cola activa y disponible.", name + " · Fila ativa e disponível."];
        }],
        ["link", ["Comprobar enlace y dirección", "Conferir link e endereço"], () => {
          s.link = true;
          return disconnected ? ["Puerto de red sin enlace. El cable está suelto.", "Porta de rede sem link. O cabo está solto."]
            : ["Enlace activo y panel del dispositivo accesible.", "Link ativo e painel do dispositivo acessível."];
        }],
        ["resume", ["Reanudar cola", "Retomar fila"], () => repair(false)],
        ["cable", ["Volver a conectar el cable", "Reconectar o cabo"], () => repair(true)],
        ["purge", ["Vaciar la cola compartida", "Limpar a fila compartilhada"], () => fail("No autorizado. Se perderían trabajos de otras personas.", "Sem autorização. Trabalhos de outras pessoas seriam perdidos.")],
        ["print", ["Enviar página de prueba", "Enviar página de teste"], () => {
          if (!s.fixed) return ["La prueba no llegó. Se retiró solo el trabajo de prueba.", "O teste não chegou. Apenas a tarefa de teste foi retirada."];
          s.sent = true;
          return ["El trabajo salió de la cola. Comprueba el resultado físico.", "A tarefa saiu da fila. Confira o resultado físico."];
        }],
        ["confirm", ["Confirmar con el usuario", "Confirmar com o usuário"], () => {
          if (!s.sent) return ["No hay página de prueba.", "Não há página de teste."];
          s.confirmed = true;
          return ["La persona confirma la impresión legible.", "A pessoa confirma a impressão legível."];
        }]
      ],
      done: s.scope && s.link && s.queue && s.fixed && s.sent && s.confirmed,
      evidence: [`${name} · ${unplugged ? "Cable reconectado" : "Cola reanudada"} · Página confirmada.`,
                 `${name} · ${unplugged ? "Cabo reconectado" : "Fila retomada"} · Página confirmada.`]
    };
  });

  register("tickets", s => {
    const vpn = !!(s.seed % 2);
    const incident = vpn ? "B" : "A";
    const service = vpn ? "VPN" : "ERP";
    const office = ["Curitiba", "Londrina", "Recife"][Math.floor(s.seed / 2) % 3];
    const count = String(12 + (s.seed % 17));
    const at = vpn ? "14:10" : "09:05";
    const proof = vpn ? "VPN 809" : "HTTP 503";
    const target = vpn ? "N2 Redes" : "N2 ERP";
    const fields = [at, office, service, count, proof, "P1"];
    const note = fields.join(" · ");
    const triage = chosen => {
      if (chosen !== incident) return fail("Ese caso tiene alternativa. Prioriza la interrupción urgente y colectiva.", "Esse caso tem alternativa. Priorize a interrupção urgente e coletiva.");
      s.triaged = true;
      return [`Se abre el incidente ${incident}. Mantén el otro ticket en la cola.`, `Incidente ${incident} aberto. Mantenha o outro chamado na fila.`];
    };
    const assign = destination => {
      if (!s.registered || !s.notified) return fail("Faltan el registro y la actualización al usuario dentro del SLA.", "Faltam o registro e a atualização ao usuário dentro do SLA.");
      if (destination !== target) return fail("El grupo no atiende este servicio. Consulta el catálogo de guardia.", "O grupo não atende esse serviço. Consulte o catálogo de plantão.");
      s.assigned = true;
      return [`${target} acepta el caso con evidencias. Continúa abierto y en seguimiento.`, `${target} aceita o caso com evidências. Permanece aberto e em acompanhamento.`];
    };
    function command(input) {
      if (!s.triaged || !s.checked) return fail("Prioriza y recoge las evidencias antes de registrar.", "Priorize e colete as evidências antes de registrar.");
      const values = input.toUpperCase().split(/\s*[,|;·]\s*/);
      const labels = [["hora", "sede", "servicio", "cantidad de afectados", "prueba", "prioridad"],
                      ["hora", "filial", "serviço", "número de afetados", "teste", "prioridade"]];
      if (values.length !== fields.length) return fail("Usa seis campos separados por comas, sin etiquetas. No incluyas datos personales.", "Use seis campos separados por vírgulas, sem rótulos. Não inclua dados pessoais.");
      const bad = fields.findIndex((f, i) => f.toUpperCase() !== values[i]);
      if (bad >= 0) return fail("Revisa este campo con las evidencias del incidente → " + labels[0][bad], "Confira este campo nas evidências do incidente → " + labels[1][bad]);
      s.registered = true;
      return ["Registro validado. Informa a la persona sin prometer una solución.", "Registro validado. Informe a pessoa sem prometer uma solução."];
    }
    const issue = [`${office} · ${service} · ${count} personas sin servicio, operación detenida.`,
                   `${office} · ${service} · ${count} pessoas sem serviço, operação parada.`];
    const spare = ["Gerencia solicita otro ratón. Hay uno de repuesto.", "Gerência solicita outro mouse. Há um reserva."];
    return {
      title: ["Gestión de tickets", "Gestão de chamados"],
      goal: ["Atiende el caso más urgente. Registra seis campos separados por comas, sin etiquetas, en este orden → hora, sede, servicio, número de afectados, prueba, prioridad. Informa y escala.",
             "Atenda o caso mais urgente. Registre seis campos separados por vírgulas, sem rótulos, nesta ordem → hora, filial, serviço, número de afetados, teste, prioridade. Informe e encaminhe."],
      context: ["La matriz local asigna P1 a paradas colectivas sin alternativa. Primera respuesta en 15 min. Catálogo → VPN con Redes, ERP con su equipo de aplicaciones.",
                "A matriz local atribui P1 a paradas coletivas sem alternativa. Primeira resposta em 15 min. Catálogo → VPN com Redes, ERP com sua equipe de aplicativos."],
      lines: [
        (vpn ? spare : issue).map(t => "A · " + t),
        (vpn ? issue : spare).map(t => "B · " + t),
        ...(s.checked ? [[`Inicio ${at} · Prueba ${proof} · Reproducible desde dos equipos.`, `Início ${at} · Teste ${proof} · Reproduzido em duas máquinas.`]] : []),
        ...(s.registered ? [note] : [])
      ],
      placeholder: ["Hora, sede, servicio, número, prueba, prioridad", "Hora, filial, serviço, número, teste, prioridade"],
      command,
      actions: [
        ["a", ["Atender A", "Atender A"], () => triage("A")],
        ["b", ["Atender B", "Atender B"], () => triage("B")],
        ["check", ["Recoger hora y prueba", "Coletar horário e teste"], () => {
          if (!s.triaged) return fail("Selecciona el incidente prioritario.", "Selecione o incidente prioritário.");
          s.checked = true;
          return ["Evidencias disponibles. Introduce el registro en el campo de texto.", "Evidências disponíveis. Digite o registro no campo de texto."];
        }],
        ["promise", "“Vou resolver tudo em quinze minutos.”", () => fail("El plazo es de primera respuesta. No prometas una hora de solución.", "O prazo é de primeira resposta. Não prometa um horário de solução.")],
        ["notify", "“Entendo o impacto. Registrei a falha e retorno em 15 minutos.”", () => {
          if (!s.registered) return fail("Primero guarda el registro que mencionas.", "Primeiro salve o registro citado.");
          s.notified = true;
          return ["Actualización enviada. Próximo contacto acordado.", "Atualização enviada. Próximo contato combinado."];
        }],
        ["erp", "N2 ERP", () => assign("N2 ERP")],
        ["vpn", "N2 Redes", () => assign("N2 Redes")],
        ["close", ["Cerrar como resuelto", "Encerrar como resolvido"], () => fail("La incidencia sigue abierta. Escalar no equivale a resolver.", "O incidente continua aberto. Encaminhar não significa resolver.")]
      ],
      done: s.triaged && s.checked && s.registered && s.notified && s.assigned,
      evidence: [`${note} → ${target} · Persona informada, pendiente de resolución.`,
                 `${note} → ${target} · Pessoa informada, aguardando resolução.`]
    };
  });
})();
