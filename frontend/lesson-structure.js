"use strict";
/* V15.1 · Estructura de lección y ayudas con contenido específico real.
   Los botones de ayuda solo existen para lecciones con datos propios aquí:
   sin controles vacíos. Explorar no da XP ni acredita competencia. */
globalThis.LessonStructure = (() => {
  const esc = v => String(v).replace(/[&<>\"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const pick = (arr, lang) => arr[Math.min(2, Math.max(0, lang | 0))] ?? arr[0];

  /* limit: dónde se rompe la analogía · easier: versión simple ·
     example: ejemplo distinto · how: pasos observables del mecanismo. */
  const HELP = {
    "net-ip": {
      limit: ["La analogía del transportista falla en un punto: el gateway no conoce la ruta completa, solo decide el siguiente salto mirando su tabla.", "A analogia da transportadora falha num ponto: o gateway não conhece a rota completa, só decide o próximo salto pela tabela.", "The courier analogy breaks down here: the gateway does not know the full route, it only picks the next hop from its table."],
      easier: ["Mismo barrio (subred): entregas directo. Otro barrio: dejas el paquete en la portería (gateway).", "Mesmo bairro (sub-rede): entrega direta. Outro bairro: deixa o pacote na portaria (gateway).", "Same neighbourhood (subnet): deliver directly. Another one: leave the parcel at the gatehouse (gateway)."],
      example: ["La impresora 192.168.1.20 responde pero el portal externo no: la red local vive; sospecha gateway o ruta, no la impresora.", "A impressora 192.168.1.20 responde mas o portal externo não: a rede local vive; suspeite do gateway ou da rota.", "Printer 192.168.1.20 replies but the external portal does not: the local network is alive; suspect gateway or route."],
      how: [["El PC compara destino y prefijo: ¿está en mi subred?", "O PC compara destino e prefixo: está na minha sub-rede?", "PC compares destination and prefix: is it in my subnet?"],
            ["Si no, busca la ruta más específica; suele ser la predeterminada vía gateway.", "Se não, busca a rota mais específica; costuma ser a padrão via gateway.", "If not, it looks for the most specific route, usually the default via gateway."],
            ["Entrega la trama al MAC del gateway; el router repite la decisión.", "Entrega o quadro ao MAC do gateway; o roteador repete a decisão.", "It frames to the gateway MAC; the router repeats the decision."]]
    },
    "net-subnet": {
      limit: ["Los pisos de un edificio son fijos; los bloques de subred cambian de tamaño con el prefijo: /26 parte el /24 en cuatro bloques de 64.", "Os andares são fixos; os blocos de sub-rede mudam com o prefixo: /26 divide o /24 em quatro blocos de 64.", "Building floors are fixed; subnet blocks change with the prefix: /26 splits a /24 into four blocks of 64."],
      easier: ["El prefijo dice cuántos bits son la calle y cuántos el número de casa. Más prefijo, calle más larga y menos casas.", "O prefixo diz quantos bits são a rua e quantos o número da casa. Prefixo maior, rua mais longa e menos casas.", "The prefix says how many bits are the street and how many the house number. Longer prefix, longer street, fewer houses."],
      example: ["10.0.0.131/26 vive en el bloque .128–.191: comparte subred con .150, no con .200.", "10.0.0.131/26 vive no bloco .128–.191: compartilha sub-rede com .150, não com .200.", "10.0.0.131/26 lives in block .128–.191: it shares a subnet with .150, not .200."],
      how: [["Bits de host = 32 − prefijo; direcciones = 2^bits.", "Bits de host = 32 − prefixo; endereços = 2^bits.", "Host bits = 32 − prefix; addresses = 2^bits."],
            ["El bloque empieza en el múltiplo del tamaño igual o inferior a la IP.", "O bloco começa no múltiplo do tamanho igual ou inferior ao IP.", "The block starts at the size multiple at or below the IP."],
            ["Primera dirección = red, última = broadcast (salvo /31 y /32).", "Primeiro endereço = rede, último = broadcast (exceto /31 e /32).", "First address = network, last = broadcast (except /31 and /32)."]]
    },
    "net-dhcp": {
      limit: ["No es un repartidor que llega solo: sin cable o sin servidor nadie responde al Discover y Windows cae en APIPA.", "Não é um entregador que chega sozinho: sem cabo ou servidor ninguém responde ao Discover e o Windows cai em APIPA.", "It is not a courier who just shows up: with no cable or server nobody answers Discover and Windows falls back to APIPA."],
      easier: ["DHCP es pedir una llave prestada con fecha de devolución: IP, máscara, gateway y DNS por un tiempo.", "DHCP é pedir uma chave emprestada com prazo: IP, máscara, gateway e DNS por um tempo.", "DHCP is borrowing a key with a return date: IP, mask, gateway and DNS for a while."],
      example: ["IP 169.254.20.7 sin gateway: no es «internet lenta», es concesión fallida; revisa enlace y servidor DHCP.", "IP 169.254.20.7 sem gateway: não é «internet lenta», é concessão falha; verifique link e servidor DHCP.", "IP 169.254.20.7 with no gateway is not slow internet, it is a failed lease; check link and DHCP server."],
      how: [["Discover: el cliente difunde buscando servidores.", "Discover: o cliente transmite procurando servidores.", "Discover: the client broadcasts looking for servers."],
            ["Offer: un servidor propone IP y plazo.", "Offer: um servidor propõe IP e prazo.", "Offer: a server proposes an IP and lease time."],
            ["Request: el cliente acepta esa oferta.", "Request: o cliente aceita essa oferta.", "Request: the client accepts that offer."],
            ["ACK: concesión confirmada; empieza el temporizador.", "ACK: concessão confirmada; começa o temporizador.", "ACK: lease confirmed; the timer starts."]]
    },
    "net-dns": {
      limit: ["La agenda telefónica no marca el número: DNS solo devuelve la IP; la conexión HTTPS es otro paso que puede fallar después.", "A agenda não disca o número: o DNS só devolve o IP; a conexão HTTPS é outro passo que pode falhar depois.", "A phone book does not dial: DNS only returns the IP; the HTTPS connection is a separate step that can still fail."],
      easier: ["DNS traduce nombres a números. Si el número responde y el nombre no, el problema es la traducción.", "DNS traduz nomes para números. Se o número responde e o nome não, o problema é a tradução.", "DNS translates names into numbers. If the number answers and the name does not, translation is the problem."],
      example: ["ping 192.0.2.10 OK y nslookup portal.test NXDOMAIN: ruta viva, registro inexistente o resolvedor equivocado.", "ping 192.0.2.10 OK e nslookup portal.test NXDOMAIN: rota viva, registro inexistente ou resolvedor errado.", "ping 192.0.2.10 OK but nslookup portal.test NXDOMAIN: route alive, record missing or wrong resolver."],
      how: [["El equipo mira su caché; si hay respuesta vigente, la usa.", "O computador olha o cache; se houver resposta válida, usa.", "The device checks its cache and uses a valid answer."],
            ["Sin caché, pregunta al resolvedor configurado.", "Sem cache, pergunta ao resolvedor configurado.", "With no cache, it asks the configured resolver."],
            ["La respuesta trae TTL: cuánto tiempo puede reutilizarse.", "A resposta traz TTL: por quanto tempo pode ser reutilizada.", "The answer carries a TTL: how long it may be reused."]]
    },
    "fund-hw": {
      limit: ["La cocina ayuda hasta cierto punto: la RAM no «cocina», solo guarda lo que la CPU necesita ya; si falta, el disco hace de despensa lenta.", "A cozinha ajuda até certo ponto: a RAM não «cozinha», só guarda o que a CPU precisa já; se falta, o disco vira despensa lenta.", "The kitchen analogy only goes so far: RAM does not cook, it holds what the CPU needs now; when it runs out, disk becomes a slow pantry."],
      easier: ["CPU piensa, RAM es la mesa de trabajo, SSD es el armario. Mesa pequeña = viajes constantes al armario.", "CPU pensa, RAM é a mesa de trabalho, SSD é o armário. Mesa pequena = viagens constantes ao armário.", "CPU thinks, RAM is the desk, SSD is the cabinet. Small desk means constant trips to the cabinet."],
      example: ["CPU al 12% y RAM al 97% con pausas al cambiar de ventana: el cuello es memoria, no procesador.", "CPU em 12% e RAM em 97% com pausas ao trocar de janela: o gargalo é memória, não processador.", "CPU at 12% and RAM at 97% with pauses switching windows: memory is the bottleneck, not the CPU."],
      how: [["La app carga datos del SSD a la RAM.", "O app carrega dados do SSD para a RAM.", "The app loads data from SSD into RAM."],
            ["La CPU procesa desde RAM a alta velocidad.", "A CPU processa a partir da RAM em alta velocidade.", "The CPU processes from RAM at high speed."],
            ["Sin RAM libre, Windows pagina al disco y todo espera.", "Sem RAM livre, o Windows pagina para o disco e tudo espera.", "With no free RAM, Windows pages to disk and everything waits."]]
    },
    "win-service": {
      limit: ["Un empleado que no viene no es lo mismo que un servicio detenido: el servicio puede estar en manual, fallar al arrancar o depender de otro.", "Um funcionário que falta não é igual a um serviço parado: ele pode estar manual, falhar ao iniciar ou depender de outro.", "An absent employee is not a stopped service: it may be manual, failing to start, or depend on another service."],
      easier: ["Spooler es la fila de impresión: si está detenido, los trabajos se acumulan aunque la impresora esté perfecta.", "Spooler é a fila de impressão: parado, os trabalhos acumulam mesmo com a impressora perfeita.", "Spooler is the print queue: stopped, jobs pile up even if the printer is perfect."],
      example: ["Get-Service Spooler devuelve Stopped: Start-Service lo arranca y luego se verifica con una página de prueba.", "Get-Service Spooler retorna Stopped: Start-Service inicia e depois verifica-se com página de teste.", "Get-Service Spooler returns Stopped: Start-Service starts it, then verify with a test page."],
      how: [["Consulta estado y tipo de inicio antes de tocar.", "Consulte estado e tipo de início antes de mexer.", "Check status and start type before touching anything."],
            ["Arranca solo el servicio autorizado, con permiso.", "Inicie só o serviço autorizado, com permissão.", "Start only the authorized service, with permission."],
            ["Verifica estado y efecto real con el usuario.", "Verifique estado e efeito real com o usuário.", "Verify status and real effect with the user."]]
    },
    "corp-ad": {
      limit: ["La recepción del edificio no decide quién entra: AD autentica y autoriza según grupos y políticas, y cada bloqueo deja eventos auditables.", "A recepção não decide quem entra: o AD autentica e autoriza por grupos e políticas, e cada bloqueio deixa eventos auditáveis.", "Reception does not decide entry: AD authenticates and authorizes by groups and policies, and every lockout leaves auditable events."],
      easier: ["AD es la lista oficial de personas y llaves de la empresa: quién es, a qué grupos pertenece y qué puede abrir.", "AD é a lista oficial de pessoas e chaves da empresa: quem é, a quais grupos pertence e o que pode abrir.", "AD is the company's official list of people and keys: who they are, their groups, and what they can open."],
      example: ["Cuenta bloqueada con evento 4740 desde un equipo viejo: desbloquear sin cerrar la sesión antigua rebloquea en minutos.", "Conta bloqueada com evento 4740 de um equipamento antigo: desbloquear sem fechar a sessão antiga rebloqueia em minutos.", "Lockout with event 4740 from an old device: unlocking without closing the old session relocks within minutes."],
      how: [["Valida identidad por el canal aprobado, nunca pidas la contraseña.", "Valide a identidade pelo canal aprovado, nunca peça a senha.", "Verify identity through the approved channel, never ask for the password."],
            ["Consulta estado, bloqueos y origen del evento.", "Consulte estado, bloqueios e origem do evento.", "Check status, lockouts and event source."],
            ["Aplica solo la acción delegada y confirma el login con el titular.", "Aplique só a ação delegada e confirme o login com o titular.", "Apply only the delegated action and confirm login with the owner."]]
    },
    "desk-sla": {
      limit: ["El reloj de SLA no mide esfuerzo: mide compromiso. Escalar a tiempo protege el plazo; cerrar sin verificar lo rompe igual.", "O relógio de SLA não mede esforço: mede compromisso. Escalar a tempo protege o prazo; fechar sem verificar quebra igual.", "The SLA clock does not measure effort, it measures commitment. Escalating in time protects it; closing unverified breaks it anyway."],
      easier: ["Impacto es a cuántos afecta, urgencia es cuánto duele esperar. La prioridad nace de cruzar ambas.", "Impacto é quantos afeta, urgência é quanto dói esperar. A prioridade nasce do cruzamento.", "Impact is how many are affected, urgency is how much waiting hurts. Priority comes from crossing both."],
      example: ["Un usuario sin impresora es P3; la sucursal sin red es P1 aunque llame una sola persona.", "Um usuário sem impressora é P3; a filial sem rede é P1 mesmo ligando uma só pessoa.", "One user without a printer is P3; a branch without network is P1 even if one person calls."],
      how: [["Anota alcance, urgencia y hora de inicio.", "Registre alcance, urgência e hora de início.", "Record scope, urgency and start time."],
            ["Confirma prioridad y plazo en la matriz.", "Confirme prioridade e prazo na matriz.", "Confirm priority and deadline in the matrix."],
            ["Escala con evidencias antes de vencer y mantén al usuario informado.", "Escale com evidências antes de vencer e mantenha o usuário informado.", "Escalate with evidence before breach and keep the user informed."]]
    }
  };

  const L = {
    goal:["Objetivo","Objetivo","Goal"], prereq:["Prerrequisitos","Pré-requisitos","Prerequisites"],
    none:["Ninguno: puedes empezar aquí.","Nenhum: você pode começar aqui.","None: you can start here."],
    prev:["Lección anterior","Aula anterior","Previous lesson"],
    analogy:["Analogía","Analogia","Analogy"], limit:["Límites de la analogía","Limites da analogia","Where the analogy breaks"],
    how:["Cómo funciona","Como funciona","How it works"], job:["Ejemplo laboral","Exemplo de trabalho","Workplace example"],
    mistake:["Error típico","Erro típico","Typical mistake"], guided:["Práctica guiada","Prática guiada","Guided practice"],
    autonomous:["Caso autónomo","Caso autônomo","Autonomous case"],
    autonomousText:["Resuelve el laboratorio sin seguir los pasos de memoria: diagnostica, actúa con permiso y verifica el resultado antes de cerrar.","Resolva o laboratório sem seguir os passos de memória: diagnostique, aja com permissão e verifique antes de fechar.","Solve the lab without reciting steps: diagnose, act with permission and verify before closing."],
    check:["Comprobación","Verificação","Check"], summary:["Resumen","Resumo","Summary"],
    summaryText:["Si puedes explicar qué es, para qué sirve, cómo falla y cómo lo verificas, estás listo para la comprobación.","Se você consegue explicar o que é, para que serve, como falha e como verifica, está pronto para a verificação.","If you can explain what it is, what it is for, how it fails and how you verify it, you are ready for the check."],
    notUnderstood:["No entendí","Não entendi","I don't get it"], easier:["Más fácil","Mais fácil","Simpler"],
    another:["Otro ejemplo","Outro exemplo","Another example"], show:["Muéstrame cómo funciona","Mostre como funciona","Show me how it works"],
    alt:["Otra representación","Outra representação","Another representation"]
  };
  const t = (k, lang) => pick(L[k], lang);

  function helpButtons(lessonId, lang, mode) {
    const h = HELP[lessonId]; if (!h) return "";
    const btn = (key, label) => `<button type="button" class="soft" data-a="lesson-help" data-v="${key}" aria-expanded="${mode === key}">${esc(label)}</button>`;
    return `<div class="actions lesson-help" role="group" aria-label="${esc(t("alt", lang))}">` +
      btn("not", t("notUnderstood", lang)) + btn("easier", t("easier", lang)) +
      btn("example", t("another", lang)) + btn("how", t("show", lang)) + `</div>`;
  }
  function helpPanel(lessonId, lang, mode) {
    const h = HELP[lessonId]; if (!h || !mode) return "";
    const steps = `<ol>${h.how.map(s => `<li>${esc(pick(s, lang))}</li>`).join("")}</ol>`;
    const body = mode === "easier" ? `<p>${esc(pick(h.easier, lang))}</p>`
      : mode === "example" ? `<p>${esc(pick(h.example, lang))}</p>`
      : mode === "how" ? steps
      : `<p>${esc(pick(h.easier, lang))}</p><p>${esc(pick(h.example, lang))}</p>${steps}`;
    return `<section class="card lesson-help-panel" role="status"><h3>${esc(t("alt", lang))}</h3>${body}</section>`;
  }
  /* Encabezado estructurado V15.1 a partir de los campos reales de la lección. */
  function header(l, prevTitle, lang, pair) {
    const h = HELP[l.id];
    const sec = (title, body) => `<section class="card lesson-sec"><h2>${esc(title)}</h2>${body}</section>`;
    return sec(t("goal", lang), `<p>${esc(pair(l.why))}</p>`) +
      sec(t("prereq", lang), `<p>${prevTitle ? `${esc(t("prev", lang))}: <b>${esc(prevTitle)}</b>` : esc(t("none", lang))}</p>`) +
      sec(t("analogy", lang), `<p>${esc(pair(l.daily))}</p>` +
        (h ? `<p><b>${esc(t("limit", lang))}:</b> ${esc(pick(h.limit, lang))}</p>` : "")) +
      sec(t("how", lang), `<p>${esc(pair(l.what))}</p><p>${esc(pair(l.how))}</p>`) +
      sec(t("job", lang), `<p>${esc(pair(l.job))}</p>`) +
      sec(t("mistake", lang), `<p>${esc(pair(l.mistake))}</p>`);
  }
  function closing(lang) {
    return `<section class="card lesson-sec"><h2>${esc(t("autonomous", lang))}</h2><p>${esc(t("autonomousText", lang))}</p></section>` +
      `<section class="card lesson-sec"><h2>${esc(t("summary", lang))}</h2><p>${esc(t("summaryText", lang))}</p></section>`;
  }
  return { HELP, helpButtons, helpPanel, header, closing, hasHelp: id => !!HELP[id] };
})();
