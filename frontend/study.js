"use strict";
function shuffled(values){
  const v=values.slice();
  for(let i=v.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[v[i],v[j]]=[v[j],v[i]]}
  return v;
}
function quizView(items){
  return `<section class="card" id="assessment"><h2>${tr("Comprueba lo aprendido","Verifique o aprendizado")}</h2>
    <small>${tr("Práctica guiada. La resolución autónoma se evalúa por separado.","Prática guiada. A resolução autônoma é avaliada separadamente.","Guided practice. Independent work is assessed separately.")}</small><form id="quiz">
    ${items.map((q,i)=>`<fieldset><legend>${i+1}. ${esc(pair(q.q))}</legend>
      ${shuffled(q.options.map((_,i)=>i)).map(j=>`<label class="choice"><input type="radio" name="q${i}" value="${j}" required> ${esc(pair(q.options[j]))}</label>`).join("")}
      <div id="feedback${i}"></div></fieldset>`).join("")}
    <button class="primary">${tr("Evaluar respuestas","Avaliar respostas")}</button></form>
    <div id="result" role="status" tabindex="-1"></div></section>`;
}
/* V15.4 · Explicación por elección: por qué la elegida (si falló) y la correcta. */
function choiceWhy(q,chosen){
  if(!q.optionWhy)return "";
  const line=j=>q.optionWhy[j]?`<li><b>${esc(pair(q.options[j]))}</b> — ${esc(pair(q.optionWhy[j]))}</li>`:"";
  const items=(chosen!==q.answer&&chosen>=0?line(chosen):"")+line(q.answer);
  return items?`<ul class="option-why">${items}</ul>`:"";
}
function gradeQuiz(data){
  const form=$("#quiz");
  if(!form || form.dataset.submitted==="yes")return;
  form.dataset.submitted="yes";
  const l=lesson(param), quiz=l?l.quiz:Reference.quiz;
  const answers=quiz.map((_,i)=>Number(data.get("q"+i)??-1));
  const old=s.xp;
  const good=quiz.map((q,i)=>answers[i]===q.answer);
  const n=good.filter(Boolean).length;
  if(l) Progress.grade(s,l,answers);
  else{
    good.forEach(ok=>Progress.answer(s,"quizBest",ok));
    s.quizBest=Math.max(n,s.quizBest||0);
    if(n>=6)Progress.award(s,"quizPassed",50);
  }
  save();sidebar();if($("header .xp"))$("header .xp").innerHTML=icon("bolt",16)+s.xp+" XP";
  $("#quiz").querySelectorAll("input,button").forEach(b=>b.disabled=true);
  quiz.forEach((q,i)=>{
    $("#feedback"+i).innerHTML=`<p class="${good[i]?'ok':'warn'}">${good[i]?tr("✓ Correcto.","✓ Correto."):tr("Revisa esta decisión.","Revise esta decisão.")} ${good[i]?"":esc(pair(q.options[q.answer]))+" · "}${esc(pair(q.feedback))}</p>`+choiceWhy(q,answers[i]);
  });
  const success=l?n===quiz.length:n>=6;
  const next=suggested();
  const follow=l&&!Progress.practiced(s,l)?button(tr("Verificar laboratorio","Verificar laboratório"),"lab",l.lab):
    next?button(tr("Siguiente tema","Próximo tema"),"lesson",next.id):button(links().career,"go","career");
  $("#result").innerHTML=`<h3>${n}/${quiz.length} ${s.xp>old?"+ "+(s.xp-old)+" XP":""}</h3>
    <div class="actions">${success?follow:""}${button(tr("Reintentar","Tentar novamente"),"retry","","soft")}</div>`;
  if(l&&Progress.passed(s,l)) $("#learn-status").textContent=tr("Tema verificado","Tema verificado")+" ✓";
  $("#result").focus();
}
/* V15.5 · Casos prácticos ES/PT/EN. Cada campo es [es,pt,en]; phrase[1] es la
   frase profesional en PT-BR y phrase[0]/phrase[2] su traducción opcional.
   Las señales con comandos/salidas no se traducen. */
const fieldCases={
 "fund-hw": {"signal": ["CPU 18 % · RAM 97 % · disco 93 %", "CPU 18% · RAM 97% · disco 93%", "CPU 18% · RAM 97% · disk 93%"], "q": ["¿Comprarías otra CPU?", "Você compraria outra CPU?", "Would you buy another CPU?"], "why": ["La memoria está casi llena. Si Windows mueve páginas al disco, cambiar de ventana puede tardar aunque la CPU esté libre. Compara memoria y paginación antes y después de cerrar una aplicación de prueba.", "A memória está quase cheia. Se o Windows mover páginas para o disco, trocar de janela pode demorar mesmo com a CPU livre. Compare memória e paginação antes e depois de fechar um aplicativo de teste.", "Memory is nearly full. If Windows pages to disk, switching windows can lag even while the CPU is idle. Compare memory and paging before and after closing a test application."], "phrase": ["La memoria está al 97 %; voy a comparar la paginación antes de recomendar cambiar hardware.", "A memória está em 97%; vou comparar a paginação antes de recomendar troca de hardware.", "Memory is at 97%; I will compare paging before recommending a hardware change."]},
 "fund-files": {"signal": ["C:\\\\Ventas\\\\hoy.csv ≠ C:\\\\Temp\\\\hoy.csv", "C:\\\\Ventas\\\\hoy.csv ≠ C:\\\\Temp\\\\hoy.csv", "C:\\\\Ventas\\\\hoy.csv ≠ C:\\\\Temp\\\\hoy.csv"], "q": ["¿Por qué aparece un informe antiguo?", "Por que aparece um relatório antigo?", "Why does an old report appear?"], "why": ["Dos archivos pueden tener el mismo nombre. Compara la ruta completa, la fecha y el tamaño. Abre el archivo esperado y confirma el último registro sin sobrescribir el original.", "Dois arquivos podem ter o mesmo nome. Compare o caminho completo, a data e o tamanho. Abra o arquivo esperado e confirme o último registro sem sobrescrever o original.", "Two files can share a name. Compare the full path, date and size. Open the expected file and confirm the last record without overwriting the original."], "phrase": ["Voy a comparar la ruta completa y la fecha antes de abrir el informe.", "Vou comparar o caminho completo e a data antes de abrir o relatório.", "I will compare the full path and date before opening the report."]},
 "fund-diag": {"signal": ["PC A → impresora ✗ · PC B → impresora ✓", "PC A → impressora ✗ · PC B → impressora ✓", "PC A → printer ✗ · PC B → printer ✓"], "q": ["¿Qué variable aislarías?", "Qual variável você isolaria?", "Which variable would you isolate?"], "why": ["La impresora funciona desde B. Compara en A la cola seleccionada y el estado del trabajo. Cambia una sola cosa y repite la misma impresión desde A.", "A impressora funciona a partir de B. Compare em A a fila selecionada e o estado do trabalho. Mude uma coisa de cada vez e repita a mesma impressão a partir de A.", "The printer works from B. On A, compare the selected queue and job status. Change one thing and repeat the same print from A."], "phrase": ["La impresora responde desde otro equipo; voy a aislar la variable en el puesto afectado.", "A impressora responde de outro computador; vou isolar a variável no posto afetado.", "The printer responds from another computer; I will isolate the variable on the affected workstation."]},
 "win-user": {"signal": ["Grupo Ventas · lectura ✓ · edición ✗", "Grupo Vendas · leitura ✓ · edição ✗", "Sales group · read ✓ · edit ✗"], "q": ["¿Hace falta ser administrador?", "É preciso ser administrador?", "Is admin rights required?"], "why": ["Leer y modificar son permisos distintos. Revisa el acceso efectivo y la aprobación del propietario. Prueba el cambio con la cuenta afectada y un documento de prueba.", "Ler e modificar são permissões distintas. Verifique o acesso efetivo e a aprovação do proprietário. Teste a alteração com a conta afetada e um documento de teste.", "Read and modify are different permissions. Check effective access and owner approval. Test the change with the affected account and a test document."], "phrase": ["Necesito la aprobación del propietario para conceder permiso de edición.", "Preciso da aprovação do proprietário para conceder permissão de edição.", "I need the owner's approval to grant edit permission."]},
 "win-process": {"signal": ["Editor: sin respuesta · disco activo", "Editor: sem resposta · disco ativo", "Editor: not responding · disk active"], "q": ["¿Terminarías el proceso?", "Você encerraria o processo?", "Would you end the process?"], "why": ["Una ventana congelada puede seguir guardando. Comprueba actividad, espera y pregunta por cambios sin guardar. Tras una recuperación autorizada, comprueba que el documento correcto se abre.", "Uma janela travada pode ainda estar salvando. Verifique a atividade, aguarde e pergunte por alterações não salvas. Após uma recuperação autorizada, confirme que o documento correto abre.", "A frozen window may still be saving. Check activity, wait, and ask about unsaved changes. After an authorized recovery, confirm the right document opens."], "phrase": ["Antes de encerrar el proceso, voy a confirmar si hay cambios sin guardar.", "Antes de encerrar o processo, vou confirmar se há alterações não salvas.", "Before ending the process, I will confirm whether there are unsaved changes."]},
 "win-service": {"signal": ["Get-Service Spooler → Stopped", "Get-Service Spooler → Stopped", "Get-Service Spooler → Stopped"], "q": ["¿Basta con iniciar el servicio?", "Basta iniciar o serviço?", "Is starting the service enough?"], "why": ["Stopped indica el estado actual, no la causa. Revisa eventos y dependencias. Si el procedimiento permite iniciarlo, verifica Running y una impresión de prueba.", "Stopped indica o estado atual, não a causa. Verifique eventos e dependências. Se o procedimento permitir iniciar, confirme Running e uma impressão de teste.", "Stopped shows the current status, not the cause. Check events and dependencies. If procedure allows starting it, verify Running and a test print."], "phrase": ["El servicio de impresión está detenido; voy a verificar la causa y validar con una página de prueba.", "O serviço de impressão está parado; vou verificar a causa e validar com uma página de teste.", "The print service is stopped; I will check the cause and validate with a test page."]},
 "win-print": {"signal": ["Cola: 6 trabajos · primero en error", "Fila: 6 trabalhos · primeiro com erro", "Queue: 6 jobs · first one in error"], "q": ["¿Vaciarías la cola completa?", "Você esvaziaria a fila inteira?", "Would you clear the whole queue?"], "why": ["Eliminar la cola afecta a otras personas. Identifica el trabajo bloqueado y pide permiso antes de retirarlo. Comprueba que el siguiente trabajo sale en el dispositivo correcto.", "Limpar a fila afeta outras pessoas. Identifique o trabalho bloqueado e peça permissão antes de removê-lo. Confirme que o próximo trabalho sai no dispositivo correto.", "Clearing the queue affects other people. Identify the blocked job and ask permission before removing it. Confirm the next job prints on the right device."], "phrase": ["Voy a identificar el trabajo bloqueado antes de tocar la cola compartida.", "Vou identificar o trabalho bloqueado antes de mexer na fila compartilhada.", "I will identify the blocked job before touching the shared queue."]},
 "win-cmd": {"signal": ["Gateway 4/4 · portal.test → timeout", "Gateway 4/4 · portal.test → timeout", "Gateway 4/4 · portal.test → timeout"], "q": ["¿Qué prueba falta?", "Qual teste falta?", "Which test is missing?"], "why": ["La puerta responde, pero solo has probado la red local. Compara la consulta DNS y la conexión al servicio. Registra nombre, destino, hora y resultado.", "O gateway responde, mas você só testou a rede local. Compare a consulta DNS e a conexão ao serviço. Registre nome, destino, horário e resultado.", "The gateway replies, but you have only tested the local network. Compare the DNS lookup and the service connection. Record name, destination, time and result."], "phrase": ["El gateway responde; ahora voy a separar la prueba de DNS de la de conectividad.", "O gateway responde; agora vou separar o teste de DNS do de conectividade.", "The gateway replies; now I will separate the DNS test from the connectivity test."]},
 "net-ip": {"signal": ["10.0.0.20/24 → 10.0.1.20", "10.0.0.20/24 → 10.0.1.20", "10.0.0.20/24 → 10.0.1.20"], "q": ["¿Qué dirección busca ARP?", "Qual endereço o ARP procura?", "Which address does ARP look up?"], "why": ["Sin rutas adicionales, el destino queda fuera del segmento. El equipo busca la MAC de la puerta local. La IP de destino sigue siendo 10.0.1.20.", "Sem rotas adicionais, o destino fica fora do segmento. O computador procura o MAC do gateway local. O IP de destino continua sendo 10.0.1.20.", "With no extra routes, the destination is outside the segment. The device looks up the local gateway's MAC. The destination IP stays 10.0.1.20."], "phrase": ["El destino está en otra subred, por eso el equipo busca el MAC del gateway.", "O destino está em outra sub-rede, por isso o computador procura o MAC do gateway.", "The destination is on another subnet, so the device looks up the gateway's MAC."]},
 "net-subnet": {"signal": ["192.168.1.70/26", "192.168.1.70/26", "192.168.1.70/26"], "q": ["¿Puede usar .63 como puerta local?", "Pode usar .63 como gateway local?", "Can it use .63 as the local gateway?"], "why": ["El bloque mide 64 direcciones. .70 pertenece al rango .64–.127, con hosts .65–.126. .63 es la difusión del bloque anterior.", "O bloco tem 64 endereços. O .70 pertence ao intervalo .64–.127, com hosts .65–.126. O .63 é o broadcast do bloco anterior.", "The block has 64 addresses. .70 belongs to .64–.127, with hosts .65–.126. .63 is the previous block's broadcast."], "phrase": ["Esta dirección y el gateway deben estar en el mismo bloque de la subred.", "Este endereço e o gateway precisam estar no mesmo bloco da sub-rede.", "This address and the gateway must be in the same subnet block."]},
 "net-dhcp": {"signal": ["Discover × 3 · sin Offer · 169.254.8.4", "Discover × 3 · sem Offer · 169.254.8.4", "Discover × 3 · no Offer · 169.254.8.4"], "q": ["¿Está caído el servidor?", "O servidor está caído?", "Is the server down?"], "why": ["El cliente no recibió una oferta. También puede fallar el enlace, la VLAN o el relay. Compara otro equipo del mismo segmento y confirma una concesión válida al repetir.", "O cliente não recebeu uma oferta. Também podem falhar o link, a VLAN ou o relay. Compare outro computador do mesmo segmento e confirme uma concessão válida ao repetir.", "The client received no offer. The link, VLAN or relay could also be at fault. Compare another device on the same segment and confirm a valid lease when you retry."], "phrase": ["El equipo no recibió una concesión DHCP válida; voy a revisar enlace, VLAN y relay.", "O computador não recebeu uma concessão DHCP válida; vou verificar link, VLAN e relay.", "The computer did not receive a valid DHCP lease; I will check the link, VLAN and relay."]},
 "net-dns": {"signal": ["portal.test → NXDOMAIN · IP responde", "portal.test → NXDOMAIN · IP responde", "portal.test → NXDOMAIN · IP replies"], "q": ["¿Es un tiempo de espera?", "É um timeout?", "Is it a timeout?"], "why": ["NXDOMAIN es una respuesta del resolvedor. Revisa el nombre completo y qué DNS respondió. Un timeout significa que no obtuviste respuesta a tiempo. Verifica de nuevo por nombre.", "NXDOMAIN é uma resposta do resolvedor. Verifique o nome completo e qual DNS respondeu. Timeout significa que nenhuma resposta chegou a tempo. Verifique novamente pelo nome.", "NXDOMAIN is a resolver response. Check the full name and which DNS answered. A timeout means no reply arrived in time. Verify again by name."], "phrase": ["La IP responde, pero el nombre no se resuelve; voy a revisar el registro y el resolvedor.", "O IP responde, mas o nome não é resolvido; vou verificar o registro e o resolvedor.", "The IP replies but the name does not resolve; I will check the record and the resolver."]},
 "net-wifi": {"signal": ["SSID visible · una sala afectada", "SSID visível · uma sala afetada", "SSID visible · one room affected"], "q": ["¿Es una caída de internet?", "É uma queda de internet?", "Is it an internet outage?"], "why": ["Ver la red no demuestra que completes la asociación. Compara señal, acceso y dirección IP dentro y fuera de la sala. Repite la misma tarea en ambos puntos.", "Ver a rede não prova que a associação se completa. Compare sinal, acesso e endereço IP dentro e fora da sala. Repita a mesma tarefa nos dois pontos.", "Seeing the network does not prove association completes. Compare signal, access and IP address inside and outside the room. Repeat the same task in both places."], "phrase": ["El SSID aparece, pero voy a comparar señal e IP dentro y fuera de la sala.", "O SSID aparece, mas vou comparar sinal e IP dentro e fora da sala.", "The SSID shows up, but I will compare signal and IP inside and outside the room."]},
 "net-vpn": {"signal": ["VPN conectada · intranet inaccesible", "VPN conectada · intranet inacessível", "VPN connected · intranet unreachable"], "q": ["¿El túnel garantiza acceso?", "O túnel garante acesso?", "Does the tunnel guarantee access?"], "why": ["El túnel no garantiza una ruta ni DNS interno. Compara la resolución del nombre y la ruta al destino autorizado. Prueba el recurso real con la VPN activa.", "O túnel não garante rota nem DNS interno. Compare a resolução do nome e a rota até o destino autorizado. Teste o recurso real com a VPN ativa.", "The tunnel guarantees neither a route nor internal DNS. Compare name resolution and the route to the authorized destination. Test the real resource with the VPN up."], "phrase": ["La VPN conectó, pero aún voy a validar ruta, DNS interno y el recurso real.", "A VPN conectou, mas ainda vou validar rota, DNS interno e o recurso real.", "The VPN connected, but I still need to validate the route, internal DNS and the real resource."]},
 "corp-ad": {"signal": ["4740 · origen PHONE-02 · cada 10 min", "4740 · origem PHONE-02 · a cada 10 min", "4740 · source PHONE-02 · every 10 min"], "q": ["¿Por qué vuelve el bloqueo?", "Por que o bloqueio volta?", "Why does the lockout return?"], "why": ["El evento registra el bloqueo. La periodicidad sugiere un cliente con credenciales antiguas. Confirma identidad, revisa el origen y observa si se repite tras la corrección.", "O evento registra o bloqueio. A periodicidade sugere um cliente com credenciais antigas. Confirme a identidade, verifique a origem e observe se repete após a correção.", "The event records the lockout. The regularity suggests a client with stale credentials. Confirm identity, check the source, and watch whether it repeats after the fix."], "phrase": ["Voy a revisar el origen del evento 4740 antes de desbloquear la cuenta otra vez.", "Vou verificar a origem do evento 4740 antes de desbloquear a conta novamente.", "I will check the source of event 4740 before unlocking the account again."]},
 "corp-mfa": {"signal": ["Tres solicitudes sin inicio de sesión", "Três solicitações sem login", "Three prompts with no sign-in"], "q": ["¿Qué debe hacer la persona?", "O que a pessoa deve fazer?", "What should the person do?"], "why": ["Rechazar las solicitudes y avisar por el canal oficial. Nunca pidas el código. Registra horas y cuenta afectada, escala y confirma que el equipo responsable recibió el caso.", "Recusar as solicitações e avisar pelo canal oficial. Nunca peça o código. Registre horários e conta afetada, escalone e confirme que a equipe responsável recebeu o caso.", "Reject the prompts and report through the official channel. Never ask for the code. Record times and the affected account, escalate, and confirm the responsible team received the case."], "phrase": ["Por favor, rechace las solicitudes que no reconoció y no comparta ningún código.", "Por favor, recuse as solicitações que você não reconheceu e não compartilhe nenhum código.", "Please reject the prompts you did not recognize and do not share any code."]},
 "corp-m365": {"signal": ["Cuenta activa · Exchange sin asignar", "Conta ativa · Exchange sem atribuição", "Account active · Exchange unassigned"], "q": ["¿Reinstalarías Office?", "Você reinstalaria o Office?", "Would you reinstall Office?"], "why": ["Una cuenta válida no garantiza el servicio de correo. Comprueba licencia y aprovisionamiento. Tras la asignación aprobada, valida el buzón en la web.", "Uma conta válida não garante o serviço de e-mail. Verifique licença e provisionamento. Após a atribuição aprovada, valide a caixa postal na web.", "A valid account does not guarantee the mail service. Check licensing and provisioning. After the approved assignment, validate the mailbox on the web."], "phrase": ["Voy a comprobar la licencia y el aprovisionamiento antes de tocar la aplicación.", "Vou verificar a licença e o provisionamento antes de mexer no aplicativo.", "I will check licensing and provisioning before touching the application."]},
 "corp-outlook": {"signal": ["Web recibe 09:42 · escritorio 08:10", "Web recebe 09:42 · desktop 08:10", "Web receives 09:42 · desktop 08:10"], "q": ["¿Dónde empezarías?", "Por onde você começaria?", "Where would you start?"], "why": ["El mensaje llegó al servidor. Comprueba el modo sin conexión y la sincronización local. Verifica que el mismo mensaje aparezca en ambos clientes.", "A mensagem chegou ao servidor. Verifique o modo offline e a sincronização local. Confirme que a mesma mensagem aparece nos dois clientes.", "The message reached the server. Check offline mode and local synchronization. Verify the same message appears in both clients."], "phrase": ["El correo llegó al servidor; el problema parece estar en la sincronización local.", "O e-mail chegou ao servidor; o problema parece estar na sincronização local.", "The mail reached the server; the problem seems to be local synchronization."]},
 "corp-remote": {"signal": ["Teams · compartir pantalla ≠ ceder control", "Teams · compartilhar tela ≠ ceder controle", "Teams · screen sharing ≠ giving control"], "q": ["¿Qué autorizó la persona?", "O que a pessoa autorizou?", "What did the person authorize?"], "why": ["Ver la pantalla no implica permiso para intervenir. Delimita la tarea, pide consentimiento y oculta datos privados. Al terminar, confirma que la sesión quedó cerrada.", "Ver a tela não implica permissão para intervir. Delimite a tarefa, peça consentimento e oculte dados privados. Ao terminar, confirme que a sessão foi encerrada.", "Seeing the screen does not imply permission to intervene. Scope the task, ask for consent and hide private data. When done, confirm the session is closed."], "phrase": ["¿Me autoriza a tomar el control solo para esta tarea?", "Você me autoriza a assumir o controle apenas para esta tarefa?", "Do you authorize me to take control for this task only?"]},
 "desk-itil": {"signal": ["Alta de acceso o acceso que dejó de funcionar", "Novo acesso ou acesso que parou de funcionar", "New access or access that stopped working"], "q": ["¿Incidente o solicitud?", "Incidente ou solicitação?", "Incident or request?"], "why": ["Pedir acceso nuevo sigue un flujo de autorización. Perder un acceso que funcionaba puede ser un incidente. Pregunta cuándo funcionó por última vez y registra el alcance.", "Pedir um acesso novo segue um fluxo de autorização. Perder um acesso que funcionava pode ser um incidente. Pergunte quando funcionou pela última vez e registre o alcance.", "Requesting new access follows an authorization flow. Losing access that used to work can be an incident. Ask when it last worked and record the scope."], "phrase": ["¿Cuándo funcionó por última vez y a cuántas personas afecta?", "Quando funcionou pela última vez e quantas pessoas são afetadas?", "When did it last work and how many people are affected?"]},
 "desk-sla": {"signal": ["09:05 + 15 min → 09:20", "09:05 + 15 min → 09:20", "09:05 + 15 min → 09:20"], "q": ["¿Qué prometes al usuario?", "O que você promete ao usuário?", "What do you promise the user?"], "why": ["Si el acuerdo mide primera respuesta, 09:20 es el límite para responder. Comunica impacto, responsable y próxima actualización. La hora de reparación aún es desconocida.", "Se o acordo mede a primeira resposta, 09:20 é o limite para responder. Comunique impacto, responsável e próxima atualização. O horário de reparo ainda é desconhecido.", "If the agreement measures first response, 09:20 is the response deadline. Communicate impact, owner and next update. The repair time is still unknown."], "phrase": ["Le actualizo hasta las 09:20 con el responsable y el próximo paso.", "Retorno até às 09:20 com o responsável e o próximo passo.", "I will update you by 09:20 with the owner and the next step."]},
 "desk-talk": {"signal": ["“Preciso disso agora!”", "“Preciso disso agora!”", "“Preciso disso agora!”"], "q": ["¿Cómo respondes sin inventar un plazo?", "Como responder sem inventar um prazo?", "How do you reply without inventing a deadline?"], "why": ["“Entendo o impacto. Quantas pessoas estão sem acesso? Volto até as 14h30 com uma atualização.” Reconoces el problema, mides alcance y prometes una comunicación verificable.", "“Entendo o impacto. Quantas pessoas estão sem acesso? Volto até as 14h30 com uma atualização.” Você reconhece o problema, mede o alcance e promete uma comunicação verificável.", "“Entendo o impacto. Quantas pessoas estão sem acesso? Volto até as 14h30 com uma atualização.” You acknowledge the problem, measure scope and promise a verifiable update."], "phrase": ["Entiendo el impacto. ¿Cuántas personas están sin acceso? Vuelvo hasta las 14:30 con una actualización.", "Entendo o impacto. Quantas pessoas estão sem acesso? Volto até as 14h30 com uma atualização.", "I understand the impact. How many people have no access? I will be back by 14:30 with an update."]},
 "desk-record": {"signal": ["HTTP 503 · 12 afectados · N2 acepta", "HTTP 503 · 12 afetados · N2 aceita", "HTTP 503 · 12 affected · N2 accepts"], "q": ["¿Puedes cerrar el ticket?", "Você pode fechar o chamado?", "Can you close the ticket?"], "why": ["N2 asumió la investigación. Conserva hora, sede, error y responsable. Cierra solo cuando el servicio se recupere y el usuario confirme la operación.", "O N2 assumiu a investigação. Preserve horário, filial, erro e responsável. Feche apenas quando o serviço se recuperar e o usuário confirmar a operação.", "N2 took over the investigation. Keep time, site, error and owner. Close only when the service recovers and the user confirms the operation."], "phrase": ["El N2 asumió la investigación; el llamado sigue abierto hasta la confirmación del usuario.", "O N2 assumiu a investigação; o chamado segue aberto até a confirmação do usuário.", "N2 took over the investigation; the ticket stays open until user confirmation."]},
 "linux-infra": {"signal": ["Aplicación 503 · base de datos sin respuesta", "Aplicação 503 · banco de dados sem resposta", "Application 503 · database not responding"], "q": ["¿Qué dependencia revisarías?", "Qual dependência você verificaria?", "Which dependency would you check?"], "why": ["El frontal puede responder con un error si falla un servicio interno. Correlaciona horarios y registros. Tras la recuperación, comprueba una operación completa desde el cliente.", "O front-end pode responder com erro se um serviço interno falhar. Correlacione horários e registros. Após a recuperação, verifique uma operação completa a partir do cliente.", "The front end can return an error if an internal service fails. Correlate times and logs. After recovery, verify a complete operation from the client."], "phrase": ["Voy a correlacionar los registros de la aplicación y de la base de datos por horario.", "Vou correlacionar os registros da aplicação e do banco de dados por horário.", "I will correlate the application and database logs by time."]},
 "linux-shell": {"signal": ["pwd → /home/n1 · informe en /srv/turno", "pwd → /home/n1 · relatório em /srv/turno", "pwd → /home/n1 · report in /srv/turno"], "q": ["¿Por qué no aparece con ls?", "Por que não aparece com ls?", "Why does ls not show it?"], "why": ["Sin una ruta, ls muestra el directorio actual. Usa ls -l /srv/turno para comprobar el archivo y sus permisos antes de leerlo.", "Sem um caminho, ls mostra o diretório atual. Use ls -l /srv/turno para verificar o arquivo e suas permissões antes de lê-lo.", "With no path, ls shows the current directory. Use ls -l /srv/turno to check the file and its permissions before reading it."], "phrase": ["Estoy en otro directorio; voy a consultar la ruta completa del informe.", "Estou em outro diretório; vou consultar o caminho completo do relatório.", "I am in another directory; I will check the report's full path."]},
 "linux-perms": {"signal": ["-rwxr-xr-- · ana · soporte", "-rwxr-xr-- · ana · suporte", "-rwxr-xr-- · ana · support"], "q": ["¿Puede escribir el grupo?", "O grupo pode escrever?", "Can the group write?"], "why": ["Separa rwx, r-x y r--. El grupo tiene lectura y ejecución, sin escritura. Confirma propietario, pertenencia y permisos efectivos antes de solicitar cambios.", "Separe rwx, r-x e r--. O grupo tem leitura e execução, sem escrita. Confirme proprietário, associação e permissões efetivas antes de solicitar alterações.", "Split rwx, r-x and r--. The group has read and execute, no write. Confirm owner, membership and effective permissions before requesting changes."], "phrase": ["El grupo tiene lectura y ejecución, pero no permiso de escritura.", "O grupo tem leitura e execução, mas não tem permissão de escrita.", "The group has read and execute, but no write permission."]},
 "linux-systemd": {"signal": ["active (running) · HTTP 503", "active (running) · HTTP 503", "active (running) · HTTP 503"], "q": ["¿Está sano el servicio?", "O serviço está saudável?", "Is the service healthy?"], "why": ["El proceso existe, pero la petición falla. Revisa los eventos de la unidad y el estado de sus dependencias. Verifica la respuesta esperada desde la aplicación.", "O processo existe, mas a requisição falha. Verifique os eventos da unidade e o estado das dependências. Confirme a resposta esperada a partir da aplicação.", "The process exists, but the request fails. Check the unit's events and its dependencies' status. Verify the expected response from the application."], "phrase": ["La unidad está activa, pero la aplicación sigue devolviendo error; voy a revisar las dependencias.", "A unidade está ativa, mas a aplicação continua retornando erro; vou verificar as dependências.", "The unit is active, but the application still returns an error; I will check the dependencies."]},
 "auto-pipe": {"signal": ["Get-Service ", "Get-Service ", "Get-Service "], "q": ["¿Cómo encuentras servicios detenidos?", "Como encontrar serviços parados?", "How do you find stopped services?"], "why": ["PowerShell entrega objetos. Filtra por la propiedad Status con Where-Object Status -eq 'Stopped'. Comprueba una muestra antes de usar la lista para decidir acciones.", "O PowerShell entrega objetos. Filtre pela propriedade Status com Where-Object Status -eq 'Stopped'. Confira uma amostra antes de usar a lista para decidir ações.", "PowerShell returns objects. Filter by the Status property with Where-Object Status -eq 'Stopped'. Check a sample before using the list to decide actions."], "phrase": ["Voy a filtrar por la propiedad Status y revisar la lista antes de actuar.", "Vou filtrar pela propriedade Status e revisar a lista antes de agir.", "I will filter by the Status property and review the list before acting."]},
 "auto-if": {"signal": ["3 equipos · 2 responden · 1 timeout", "3 computadores · 2 respondem · 1 timeout", "3 computers · 2 reply · 1 timeout"], "q": ["¿Qué debe mostrar el resumen?", "O que o resumo deve mostrar?", "What should the summary show?"], "why": ["Reinicia el resultado para cada equipo. Cuenta los fallos por separado y comprueba que éxitos más fallos sean tres. Un timeout merece registro, no una causa inventada.", "Reinicie o resultado para cada computador. Conte as falhas separadamente e confirme que sucessos mais falhas somam três. Um timeout merece registro, não uma causa inventada.", "Reset the result for each computer. Count failures separately and check that successes plus failures equal three. A timeout deserves a record, not an invented cause."], "phrase": ["Dos equipos respondieron y uno dio timeout; voy a registrar sin asumir la causa.", "Dois computadores responderam e um deu timeout; vou registrar sem presumir a causa.", "Two computers replied and one timed out; I will record it without assuming the cause."]},
 "auto-check": {"signal": ["-WhatIf → 25 cambios · esperabas 2", "-WhatIf → 25 mudanças · você esperava 2", "-WhatIf → 25 changes · you expected 2"], "q": ["¿Continuarías?", "Você continuaria?", "Would you continue?"], "why": ["Detén la operación y revisa el filtro. La vista previa solo funciona en comandos compatibles. Comprueba que el conjunto final contiene exactamente los dos objetivos autorizados.", "Pare a operação e revise o filtro. A simulação só funciona em comandos compatíveis. Confirme que o conjunto final contém exatamente os dois alvos autorizados.", "Stop the operation and review the filter. Preview only works on supported commands. Confirm the final set contains exactly the two authorized targets."], "phrase": ["La simulación mostró 25 cambios; voy a detener y revisar el filtro.", "A simulação mostrou 25 mudanças; vou parar e revisar o filtro.", "The preview showed 25 changes; I will stop and review the filter."]},
 "ops-baseline": {"signal": ["p95 habitual 180 ms → actual 2,8 s", "p95 habitual 180 ms → atual 2,8 s", "usual p95 180 ms → current 2.8 s"], "q": ["¿Todos esperan 2,8 segundos?", "Todos esperam 2,8 segundos?", "Does everyone wait 2.8 seconds?"], "why": ["El percentil describe un umbral de la distribución, no el promedio. Compara ventanas y volumen similares, revisa errores y confirma que el p95 vuelve al rango habitual.", "O percentil descreve um limiar da distribuição, não a média. Compare janelas e volumes semelhantes, verifique erros e confirme que o p95 volta à faixa habitual.", "The percentile describes a distribution threshold, not the average. Compare similar windows and volume, check errors, and confirm p95 returns to the usual range."], "phrase": ["El p95 subió frente a la línea base; voy a comparar la misma ventana y el volumen.", "O p95 subiu em relação à linha de base; vou comparar a mesma janela e o volume.", "p95 rose against the baseline; I will compare the same window and volume."]},
 "ops-change": {"signal": ["14:00 despliegue · 14:03 errores", "14:00 implantação · 14:03 erros", "14:00 deployment · 14:03 errors"], "q": ["¿El cambio es la causa?", "A mudança é a causa?", "Is the change the cause?"], "why": ["La cercanía temporal es una pista. Compara instancias modificadas y sin modificar. Si se cumple el criterio acordado, coordina la reversión y vuelve a medir.", "A proximidade temporal é uma pista. Compare instâncias alteradas e não alteradas. Se o critério acordado for atingido, coordene a reversão e meça novamente.", "Timing proximity is a clue. Compare changed and unchanged instances. If the agreed criterion is met, coordinate rollback and measure again."], "phrase": ["Voy a comparar instancias con y sin el cambio antes de decidir la reversión.", "Vou comparar instâncias com e sem a mudança antes de decidir a reversão.", "I will compare instances with and without the change before deciding on rollback."]},
 "ops-restore": {"signal": ["Copia 09:00 · caída 10:30 · RPO 1 h", "Backup 09:00 · queda 10:30 · RPO 1 h", "Backup 09:00 · outage 10:30 · RPO 1 h"], "q": ["¿Cumple el objetivo?", "Cumpre o objetivo?", "Does it meet the target?"], "why": ["Si esa es la última copia recuperable, el hueco es de 90 minutos. Supera el RPO en 30. El RTO mide otra cosa, el tiempo objetivo para restablecer el servicio.", "Se esse é o último backup recuperável, a lacuna é de 90 minutos. Excede o RPO em 30. O RTO mede outra coisa: o tempo-alvo para restabelecer o serviço.", "If that is the last recoverable backup, the gap is 90 minutes. It exceeds the RPO by 30. RTO measures something else: the target time to restore service."], "phrase": ["El último punto recuperable excede el RPO; voy a escalar con los horarios registrados.", "O último ponto recuperável excede o RPO; vou escalonar com os horários registrados.", "The last recoverable point exceeds the RPO; I will escalate with the recorded times."]},
 "soc-cia": {"signal": ["Portal disponible · importes alterados", "Portal disponível · valores alterados", "Portal available · amounts changed"], "q": ["¿Qué propiedad se afectó?", "Qual propriedade foi afetada?", "Which property was affected?"], "why": ["La integridad. Poder entrar no garantiza que los datos sean correctos. Conserva los registros y compara una muestra con la fuente autorizada.", "A integridade. Conseguir entrar não garante que os dados estejam corretos. Preserve os registros e compare uma amostra com a fonte autorizada.", "Integrity. Being able to sign in does not guarantee the data is correct. Preserve the records and compare a sample with the authorized source."], "phrase": ["El portal está disponible, pero hay valores alterados; voy a preservar los registros.", "O portal está disponível, mas há valores alterados; vou preservar os registros.", "The portal is available, but amounts were changed; I will preserve the records."]},
 "soc-phishing": {"signal": ["Correo urgente · enlace de acceso inesperado", "E-mail urgente · link de acesso inesperado", "Urgent email · unexpected sign-in link"], "q": ["¿Cómo verificas al remitente?", "Como verificar o remetente?", "How do you verify the sender?"], "why": ["No abras el enlace. Contacta por un canal conocido y reporta el mensaje según el procedimiento. Conserva la referencia del reporte para seguimiento.", "Não abra o link. Contate por um canal conhecido e reporte a mensagem conforme o procedimento. Preserve a referência do reporte para acompanhamento.", "Do not open the link. Contact them through a known channel and report the message per procedure. Keep the report reference for follow-up."], "phrase": ["No abra el enlace; voy a reportar el mensaje por el canal oficial.", "Não abra o link; vou reportar a mensagem pelo canal oficial.", "Do not open the link; I will report the message through the official channel."]},
 "soc-siem": {"signal": ["15 fallos → 1 éxito · misma cuenta", "15 falhas → 1 sucesso · mesma conta", "15 failures → 1 success · same account"], "q": ["¿Confirma una intrusión?", "Confirma uma intrusão?", "Does it confirm an intrusion?"], "why": ["La secuencia necesita contexto. Correlaciona dispositivo, origen, hora y MFA. Conserva los eventos y escala lo que no pueda explicarse, sin presentar la sospecha como hecho.", "A sequência precisa de contexto. Correlacione dispositivo, origem, horário e MFA. Preserve os eventos e escalone o que não puder ser explicado, sem apresentar a suspeita como fato.", "The sequence needs context. Correlate device, source, time and MFA. Preserve the events and escalate what cannot be explained, without presenting suspicion as fact."], "phrase": ["Voy a correlacionar origen, dispositivo, horario y MFA antes de concluir.", "Vou correlacionar origem, dispositivo, horário e MFA antes de concluir.", "I will correlate source, device, time and MFA before concluding."]},
 "soc-response": {"signal": ["Alerta abierta · cambio de turno a las 18:00", "Alerta aberto · troca de turno às 18:00", "Alert open · shift change at 18:00"], "q": ["¿Qué necesita la siguiente persona?", "O que a próxima pessoa precisa?", "What does the next person need?"], "why": ["Entrega impacto, evidencia, acciones realizadas, responsable y próximo control. Pide acuse de recibo. La transferencia conserva el seguimiento y no cierra el incidente.", "Entregue impacto, evidência, ações realizadas, responsável e próximo controle. Peça confirmação de recebimento. A transferência mantém o acompanhamento e não fecha o incidente.", "Hand over impact, evidence, actions taken, owner and next check. Ask for acknowledgement. The handover keeps follow-up going and does not close the incident."], "phrase": ["Paso el caso con impacto, evidencias, responsable y próximo control; ¿me confirmas el recibo?", "Passo o caso com impacto, evidências, responsável e próximo controle; você confirma o recebimento?", "I am handing over the case with impact, evidence, owner and next check; please confirm receipt."]}
};
function caseStudy(l){
 const c=fieldCases[l.id],signal=pair(c.signal),q=pair(c.q),why=pair(c.why);
 const support=lang()===0?"":'<details><summary>'+tr("Apoyo en español","Apoio em espanhol","Spanish support")+'</summary><p>'+esc(c.q[0])+'</p><p>'+esc(c.why[0])+'</p></details>';
 const phraseTranslation=lang()===1?c.phrase[0]:pair(c.phrase);
 return '<section class="card field-case" id="example"><div class="eyebrow">'+icon("ops")+tr("Caso práctico","Caso prático","Case study")+'</div>'+
 '<p class="desk-note">'+esc(signal)+'</p><h2>'+esc(q)+'</h2>'+
 '<details><summary>'+tr("Ver el razonamiento","Ver o raciocínio","Show reasoning")+'</summary><p>'+esc(why)+'</p>'+support+'</details>'+
 '<p><b>'+tr("Frase profesional en portugués","Frase profissional em português","Professional phrase in Portuguese")+'</b><br><i>“'+esc(c.phrase[1])+'”</i></p>'+
 '<details><summary>'+tr("Ver traducción","Ver tradução","Show translation")+'</summary><p>'+esc(phraseTranslation)+'</p></details></section>';
}
globalThis.FieldCases=fieldCases;
const ncardState={};
let lessonHelpMode="",lessonHelpFor="";
const NCARD_BY_LESSON={"net-dhcp":["dhcp"],"net-dns":["dns"],"net-subnet":["subnet","mask"],"net-ip":["gateway","private","arp"],"win-cmd":["ping"]};
function ncardView(id){ncardState[id]??=NetworkCards.fresh(id);return NetworkCards.view(id,ncardState[id],lang())}
function evidencePanel(l){
  const m=typeof Practices!=="undefined"&&Practices.matrix[l.id];if(!m)return "";
  const state=Progress.competencyState(s,l);
  const labels={guided:tr("Práctica guiada","Prática guiada","Guided practice"),demonstrated:tr("Dominio autónomo","Domínio autônomo","Autonomous mastery"),retained:tr("Retención comprobada","Retenção comprovada","Retention verified"),review:tr("Pendiente de repaso","Revisão pendente","Review due"),critical:tr("Error crítico sin corregir","Erro crítico sem correção","Uncorrected critical error"),revalidate:tr("Pendiente de revalidación","Revalidação pendente","Revalidation pending"),theory:tr("Concepto comprendido","Conceito compreendido","Concept understood"),studying:tr("En estudio","Em estudo","Studying"),"not-started":tr("No iniciado","Não iniciado","Not started")};
  const hist=Progress.history(s).filter(a=>a.id.endsWith(l.id)).map(a=>`<li>${new Date(a.at).toLocaleDateString()} · +${a.points} XP · ${esc(a.reason)}</li>`).join("");
  const crit=Progress.criticalErrors(s,l.id).length?`<p class="callout warn" role="alert">${tr("Hay un error crítico registrado: la competencia no se acredita hasta corregirlo, aunque el promedio sea alto.","Há um erro crítico registrado: a competência não é creditada até corrigi-lo, mesmo com média alta.","A critical error is on record: no credit until it is corrected, even with a high average.")}</p>`:"";
  return `<section class="card" id="evidence-panel"><h2>${tr("Evidencia de la competencia","Evidência da competência","Competency evidence")}</h2>
   <p><b>${esc(labels[state]||state)}</b> · ${m[2]==="specific"?tr("Práctica con evidencia específica","Prática com evidência específica","Practice with specific evidence"):tr("Laboratorio guiado en contexto; dominio autónomo y retención pendientes","Laboratório guiado em contexto; domínio autônomo e retenção pendentes","Guided lab in context; autonomous mastery and retention pending")}</p>
   <p>${esc(m[3])}</p>${crit}${hist?`<ul>${hist}</ul>`:""}</section>`;
}
function practiceView(l){
  const def=typeof Practices!=="undefined"&&Practices.defs[l.id];
  if(!def)return "";
  const state=Progress.competencyState(s,l);
  const note=state==="revalidate"?`<p class="callout warn">${tr("Tu evidencia anterior era compartida entre competencias. Repite esta práctica para revalidarla; tu XP histórico se conserva.","Sua evidência anterior era compartilhada entre competências. Repita esta prática para revalidar; seu XP histórico é mantido.","Your previous evidence was shared across competencies. Repeat this practice to revalidate; historical XP is kept.")}</p>`:"";
  return `<section class="card" id="competency-practice"><h2>${esc(pair(def.title))}</h2>
   <small>${tr("Práctica con evidencia propia de esta competencia.","Prática com evidência própria desta competência.","Practice with evidence for this competency only.")} · ${esc(state)}</small>${note}
   <form id="practice-form">${def.questions.map((q,i)=>`<fieldset><legend>${i+1}. ${esc(pair(q.q))}</legend>
    ${shuffled(q.options.map((_,j)=>j)).map(j=>`<label class="choice"><input type="radio" name="p${i}" value="${j}" required> ${esc(pair(q.options[j]))}</label>`).join("")}
    <div id="pfeedback${i}"></div></fieldset>`).join("")}
   <button class="primary">${tr("Comprobar práctica","Verificar prática","Check practice")}</button></form>
   <div id="practice-result" role="status" tabindex="-1"></div></section>`;
}
function gradePractice(data){
  const def=Practices.defs[param];if(!def)return;
  const answers=def.questions.map((_,i)=>Number(data.get("p"+i)??-1));
  const r=Practices.grade(s,param,answers);
  save();sidebar();
  def.questions.forEach((q,i)=>{$("#pfeedback"+i).innerHTML=`<p class="${r.good[i]?'ok':'warn'}">${r.good[i]?"✓":"✗"} ${esc(pair(q.feedback))}</p>`+choiceWhy(q,answers[i])});
  $("#practice-result").innerHTML=`<h3>${r.passed?tr("Competencia demostrada en práctica guiada","Competência demonstrada em prática guiada","Competency shown in guided practice"):tr("Aún no: revisa la explicación y reintenta","Ainda não: revise a explicação e tente de novo","Not yet: review the explanation and retry")}${r.xp?" · +"+r.xp+" XP":""}</h3>`;
  $("#practice-result").focus();
}
function lessonView(){
  if(lessonHelpFor!==param){lessonHelpFor=param;lessonHelpMode=""}
  const l=lesson(param),m=moduleOf(l);
  const part=(t,v)=>`<h3>${t}</h3><p>${esc(pair(v))}</p>`;
  const portuguese=param==="net-dhcp"?{
    term:["Concesión DHCP","Concessão DHCP"],
    phrase:["La estación no recibió una concesión DHCP válida.","O computador não recebeu uma concessão DHCP válida."]
  }:param==="net-dns"?{
    term:["Resolución de nombres","Resolução de nomes"],
    phrase:["La dirección IP responde, pero el nombre no se resuelve.","O endereço IP responde, mas o nome não é resolvido."]
  }:param==="net-subnet"?{
    term:["Cálculo de subred","Cálculo de sub-rede"],
    phrase:["Esta dirección y el gateway deben pertenecer al mismo bloque.","Este endereço e o gateway devem pertencer ao mesmo bloco."]
  }:null;
  const interactive=param==="net-subnet"?`
    <section class="card learning-component cidr-component">
      <div class="between"><h2>${tr("Calculadora CIDR","Calculadora CIDR")}</h2><output id="cidr-prefix">/24</output></div>
      <label for="cidr-range">${tr("Prefijo IPv4","Prefixo IPv4")}</label>
      <input id="cidr-range" type="range" min="0" max="32" value="24">
      <div class="cidr-results">
        <div><small>${tr("Máscara","Máscara")}</small><b id="cidr-mask">255.255.255.0</b></div>
        <div><small>${tr("Direcciones","Endereços")}</small><b id="cidr-addresses">256</b></div>
        <div><small>${tr("Hosts convencionales","Hosts convencionais")}</small><b id="cidr-hosts">254</b></div>
      </div>
    </section>`:
    param==="net-dhcp"?`
    <section class="card learning-component">
      <h2>${tr("Qué entrega cada servicio","O que cada serviço entrega")}</h2>
      <div class="comparison-grid">
        <article><span class="eyebrow">DHCP</span><h3>${tr("Configuración IP","Configuração IP")}</h3><p>${tr("IP, mascara, gateway y resolutores.","IP, máscara, gateway e resolvedores.")}</p></article>
        <article><span class="eyebrow">DNS</span><h3>${tr("Resolución de nombres","Resolução de nomes")}</h3><p>${tr("Convierte nombres en registros de IP.","Converte nomes em registros de IP.")}</p></article>
      </div>
      <p class="warning-note">${tr("Una IP valida no demuestra que DNS funcione.","Um IP válido não demonstra que o DNS funcione.")}</p>
    </section>`:
    param==="net-dns"?`
    <section class="card learning-component">
      <h2>${tr("Diagnóstico por contraste","Diagnóstico por contraste")}</h2>
      <div class="comparison-grid">
        <article><span class="eyebrow">${tr("Nombre","Nome")}</span><h3>nslookup</h3><p>${tr("Falla: investigar DNS o registros.","Falha: investigar DNS ou registros.")}</p></article>
        <article><span class="eyebrow">${tr("IP","IP")}</span><h3>ping 192.0.2.10</h3><p>${tr("OK: la ruta puede funcionar aunque el nombre falle.","OK: a rota pode funcionar mesmo o nome falhando.")}</p></article>
      </div>
    </section>`:"";
  const ptCard=portuguese?`
    <section class="card learning-component portuguese-card">
      <span class="eyebrow">${tr("Portugués técnico","Português técnico")}</span>
      <h2>${esc(pair(portuguese.term))}</h2>
      <details><summary>${tr("Practicar la frase","Praticar a frase")}</summary><p>${esc(pair(portuguese.phrase))}</p></details>
    </section>`:"";
  const lessonIndex=lessons.indexOf(l);
  const nextLesson=lessons[lessonIndex+1];
  const sessionSummary=`
    <section class="card session-summary">
      <h2>${tr("Resumen de esta unidad","Resumo desta unidade")}</h2>
      <div class="summary-grid">
        <div><span>${tr("Concepto","Conceito")}</span><b>${Progress.learned(s,l)?tr("Leído","Lido"):tr("Pendiente","Pendente")}</b></div>
        <div><span>${tr("Laboratorio","Laboratório")}</span><b>${Progress.practiced(s,l)?tr("Verificado","Verificado"):tr("Pendiente","Pendente")}</b></div>
        <div><span>${tr("Evaluación","Avaliação")}</span><b>${Progress.passed(s,l)?tr("Aprobada","Aprovada"):tr("Pendiente","Pendente")}</b></div>
      </div>
      ${nextLesson?`<div class="actions">${button(tr("Continuar con el siguiente tema","Continuar no próximo tema"),"lesson",nextLesson.id,"soft")}</div>`:""}
    </section>`;
  const prevLesson=lessons[lessonIndex-1];
  return back("route",pair(m.title),m.id,"module")+title(pair(l.title))+
  `<div class="actions lesson-shortcuts">${[["example",tr("Caso","Caso","Case")],["practice",tr("Práctica","Prática","Practice")],["assessment",tr("Evaluación","Avaliação","Assessment")]].map(([id,t])=>button(t,"jump",id,"soft")).join("")}</div>`+
  LessonStructure.header(l,prevLesson?pair(prevLesson.title):"",lang(),pair)+
  LessonStructure.helpButtons(l.id,lang(),lessonHelpMode)+
  LessonStructure.helpPanel(l.id,lang(),lessonHelpMode)+caseStudy(l)+`
  ${["net-ip","net-dhcp","net-dns","net-subnet"].includes(param)?`<section class="card learning-component">
    <h2>${tr("Taller de redes","Oficina de redes","Network workshop · ES/PT")}</h2>
    <p>${tr("Investiga una avería con ipconfig, ping y nslookup. Aplica una corrección y verifica el resultado antes de cerrar el ticket.","Investigue uma falha com ipconfig, ping e nslookup. Corrija e verifique o resultado antes de fechar o chamado.","Troubleshoot a simulated outage and verify your fix. Available in Spanish and Portuguese.")}</p>
    ${button(tr("Abrir taller","Abrir oficina","Open workshop"),"workshop")}
  </section>`:""}
  ${interactive}
  ${ptCard}
  <div id="diagram">${diagram(l.id,stage,offline)}</div>
  <section id="practice" class="card"><h2>${tr("Procedimiento","Procedimento")}</h2>
    <div class="walk">${l.steps.map((step,i)=>`<label><input type="checkbox"><span>${num(i)} · ${esc(pair(step))}</span></label>`).join("")}</div>
    <output class="walk-count">0 / ${l.steps.length}</output> · ${tr("Guía sin XP","Guia sem XP","Guide without XP")}
    <div class="callout"><b>${tr("Error frecuente","Erro frequente")}</b> · ${esc(pair(l.mistake))}</div>
    ${part(tr("Práctica guiada","Prática guiada"),l.practice)}
    <div class="actions">${button(icon("labs")+esc(Labs.view(Labs.create(l.lab),contentLang()).title),"lab",l.lab)}
    <small id="learn-status">${Progress.practiced(s,l)?tr("Laboratorio verificado","Laboratório verificado")+" ✓":""}
    ${Progress.learned(s,l)?tr("Evaluación","Avaliação")+" ✓":""}</small></div>
  </section>`+(NCARD_BY_LESSON[param]||[]).map(ncardView).join("")+lessonDepth(l)+evidencePanel(l)+practiceView(l)+LessonStructure.closing(lang())+quizView(l.quiz)+sessionSummary;
}
function refreshDiagram(){
  $("#diagram").innerHTML=diagram(page==="lesson"?param:$("#diagram").dataset.diagram,stage,offline);
  $("#diagram button").focus({preventScroll:true});
}
function labIndex(){
 const groups=[
 [tr("Tickets y turnos","Chamados e plantões","Tickets and shifts"),"desk",["tickets","customer","workshift","noclive"]],
 [tr("Redes y monitoreo","Redes e monitoramento","Networks and monitoring"),"net",["workshop","network","windows","monitor"]],
 [tr("Puesto de trabajo","Estação de trabalho","Workstation"),"win",["task","ad","mail","printer","powershell"]],
 [tr("Linux y automatización","Linux e automação","Linux and automation"),"linux",["linux","auto"]],
 [tr("Prácticas guiadas","Práticas guiadas","Guided practice"),"learn",["guided","diagrams","compare","deep911","networkQuiz"]],
 [tr("Entrevistas y evaluación","Entrevistas e avaliação","Interviews and assessment"),"career",["interview","interviewpt","career","finalexam"]]];
 const extras={
 customer:["Customer LAB",tr("10 conversaciones con clientes","10 conversas com clientes","10 customer conversations")],
 workshift:["WorkShift",tr("9 tickets con pruebas y seguimiento","9 chamados com evidências e retorno","9 tickets with evidence and follow-up")],
 noclive:["NOC Live",tr("3 incidentes de guardia","3 incidentes de plantão","3 on-call incidents")],
 workshop:[tr("Taller de redes","Oficina de redes","Network workshop"),"IP · DNS · DHCP · ES/PT"],
 guided:[links().guided,tr("8 casos con pistas","8 casos com dicas","8 cases with hints")],
 diagrams:[links().diagrams,"DNS · DHCP · CIDR · OSI · TCP"],
 compare:[links().compare,"DNS · DHCP · Gateway"],
 deep911:[links().deep911,"AD · M365 · SOC"],
 networkQuiz:[tr("Prueba de redes","Prova de redes","Networking test"),"8 · DNS · DHCP · IPv4"],
 interview:[tr("Entrevista técnica","Entrevista técnica","Technical interview"),"Service Desk N1"],
 interviewpt:[tr("Entrevista en portugués","Entrevista em português","Portuguese interview"),"PT-BR"],
 career:[tr("Evaluación práctica","Avaliação prática","Practical assessment"),"N1 · 50%"],
 finalexam:[links().finalexam,"20 · N1"]};
 const row=(id,mark)=>{
   if(!extras[id])return labRow(id);
   const [label,hint]=extras[id];
   return button(tile(({workshift:"career",noclive:"ops",workshop:"linux",diagrams:"route",compare:"net",interviewpt:"desk",finalexam:"soc"})[id]||mark,"teal")+'<span class="grow"><b>'+esc(label)+'</b><small>'+esc(hint)+'</small></span>'+icon("right",17),"hub",id,"row");
 };
 return title(links().labs,tr("Elige una práctica. Usa datos ficticios.","Escolha uma prática. Use dados fictícios.","Choose an exercise. Use fictional data."))+
 '<input type="search" id="lab-find" aria-label="'+links().labs+'" placeholder="'+tr("Buscar tickets, DNS, Linux…","Buscar chamados, DNS, Linux…","Find tickets, DNS, Linux…")+'">'+
 '<div class="hub-grid">'+groups.map(([name,mark,ids],i)=>'<section class="card list"><h2 class="group-heading">'+icon(mark)+'<span>'+name+'</span><small>'+ids.length+'</small>'+'</h2>'+ids.map(id=>row(id,mark)).join("")+'</section>').join("")+'</div><p id="hub-empty" role="status" hidden>'+tr("Sin resultados. Prueba otro término.","Sem resultados. Tente outro termo.","No results. Try another term.")+'</p>';
}
function labView(){
  return (fromLesson?back("route",pair(lesson(fromLesson).title),fromLesson,"lesson"):back("labs"))+sandbox(s.labs[param],false);
}
// The form delegates to the same six-field validator used by the assessment.
function incidentDesk(state,v){
 const phase=!state.triaged?0:!state.checked?1:!state.registered?2:!state.notified?3:!state.assigned?4:5;
 const phases=[tr("Prioriza","Priorize","Triage"),tr("Investiga","Investigue","Investigate"),tr("Registra","Registre","Log"),tr("Comunica","Comunique","Notify"),tr("Escala","Encaminhe","Escalate"),tr("En seguimiento","Em acompanhamento","Following up")];
 const fields=[tr("Hora de inicio","Início","Start time"),tr("Sede","Filial","Office"),tr("Servicio","Serviço","Service"),tr("Afectados","Afetados","Affected users"),tr("Error observado","Erro observado","Observed error"),tr("Prioridad","Prioridade","Priority")];
 const choices=[["a","b"],["check"],[],["promise","notify"],["erp","vpn","close"],[]][phase];
 const proof=state.checked?'<div class="desk-proof">'+icon("ops")+'<span>'+esc(v.lines[2])+'</span></div>':"";
 const form=phase===2?'<form id="ticket-entry">'+fields.map((label,j)=>'<label>'+label+'<input required autocomplete="off" spellcheck="false" maxlength="30" name="f'+j+'"'+(j===3?' inputmode="numeric"':"")+'></label>').join("")+'<button class="primary">'+tr("Validar registro","Validar registro","Validate record")+'</button></form>':"";
 return '<div class="desk-case"><div class="between"><b>INC-'+(1042+state.seed%500)+'</b><span>'+Math.min(5,phase+1)+'/5 · '+phases[phase]+'</span></div>'+bar(phase*20)+
 '<p>'+esc(v.context)+'</p>'+labScene(state,v,contentLang())+proof+
 (state.registered?'<p class="desk-note">'+esc(v.lines[3])+'</p>':"")+
 '<div id="desk-action" tabindex="-1">'+(state.log.length?'<p role="status" class="'+(v.error?"warn":"desk-result")+'">'+esc(v.lines.at(-1))+'</p>':"")+
 form+'<div class="actions">'+choices.map(id=>button(esc(v.actions.find(a=>a.id===id).label),"act",id,"soft")).join("")+'</div></div></div>';
}

function sandbox(state,exam){
  const v=Labs.view(state,contentLang());
  const prompt=({windows:"C:\\Users\\N1>",powershell:"PS C:\\Suporte>",linux:"n1@host:~$",auto:"logs $"})[state.id];
  const action=(a,i)=>button(esc(a.label),"act",a.id,"soft");
  const done=exam&&state.policyViolation?`<p class="callout warn" role="alert">${tr("Decisión incorrecta. Puedes continuar el diagnóstico, pero este caso ya no acredita dominio en el intento actual.","Decisão incorreta. Continue o diagnóstico, mas este caso não comprova domínio nesta tentativa.","Incorrect decision. You may continue, but this case can no longer earn credit on this attempt.")}</p>`:v.done?`<div class="callout success"><b>${tr("Verificado","Verificado")} ✓</b><p>${esc(v.evidence)}</p></div>`:"";
  return (exam?`<h2>${esc(v.title)}</h2>`:title(esc(v.title),tr("Simulación local","Simulação local")+" · "+v.steps+tr(" acciones"," ações")))+
    `<section class="card sandbox">
     ${state.id==="tickets"&&!exam?incidentDesk(state,v):`     <div class="eyebrow">${tr("Objetivo","Objetivo")}</div><p class="intro">${esc(v.goal)}</p><p>${esc(v.context)}</p>
     ${labScene(state,v,contentLang())}
     ${prompt?`<div class="shellTitle ${state.id}">${esc(prompt)} · ${esc(v.title)} ${state.id==="powershell"?tr("· Spooler gestiona la cola de impresión","· Spooler gerencia a fila de impressão","· Spooler manages print jobs"):""}</div>`:""}
     <div class="terminal ${state.id}" aria-live="polite">${prompt?(state.commandHistory||[]).map(line=>`<div class="history">${esc(prompt)} ${esc(line)}</div>`).join(""):""}${v.lines.map((l,i)=>`<div class="${i===v.lines.length-1&&v.error?"warn":""}">${esc(l)}</div>`).join("")}</div>
     ${v.placeholder?`<form id="command" class="command"><input aria-label="${esc(v.placeholder)}" name="text" placeholder="${esc(v.placeholder)}" maxlength="220" spellcheck="false" autocomplete="off" autocapitalize="off" required><button class="primary">${tr("Enviar","Enviar")}</button></form>`:""}
     <div class="actions">${v.actions.filter(a=>state.id!=="task"||!["cpu","ram"].includes(a.id)).map(action).join("")}</div>`}${done}
     <div class="actions">${exam?
       (v.done&&state.policyViolation?button(tr("Terminar caso sin crédito","Concluir caso sem crédito","Finish without credit"),"submitExam"):v.done?button(tr("Entregar evidencia","Entregar evidência"),"submitExam"):button(tr("Omitir y marcar como fallo","Pular e marcar como erro"),"skip","","link")):
       (v.done&&fromLesson?button(tr("Volver a la lección","Voltar à aula"),"lesson",fromLesson):"")+
       button(tr("Reiniciar caso","Reiniciar caso"),"reset","","link")+button(tr("Otra variante","Outra variante"),"variant","","link")}</div>
    </section>`;
}
function labAction(action,input=""){
  const exam=page==="exam";
  const old=exam?s.exam.lab:s.labs[param];
  const now=exam?Assessment.act(s,action,input):Labs.act(old,action,input);
  const view=Labs.view(now,contentLang());
  if(view.error){const key="lab."+now.id;s.errors[key]=(s.errors[key]||0)+1}
  if(exam){
    s.exam.lab=now;
  }
  else{
    s.labs[param]=now;
    if(view.done&&!Labs.view(old,0).done){
      const xp=Progress.recordLab(s,now,Date.now(),fromLesson);
      if(xp)toast("+"+xp+" XP");
    }
  }
  save();render(false);
  if(!exam&&now.id==="tickets"){
    const el=$("#desk-action");
    el.focus({preventScroll:true});el.scrollIntoView({block:"nearest"});return;
  }
  if(action==="submit")$("#command input")?.focus({preventScroll:true});
  else [...document.querySelectorAll('[data-a="act"]')].find(b=>b.dataset.v===action)?.focus({preventScroll:true});
}
function reviewView(){
  const due=Progress.due(s);
  const pending=lessons.filter(l=>s.cards[l.id]&&!due.includes(l)).sort((a,b)=>s.cards[a.id].due-s.cards[b.id].due);
  const row=l=>button(`<span class="grow"><b>${pair(l.title)}</b><small>${new Date(s.cards[l.id].due).toLocaleString(document.documentElement.lang)}</small></span>`+icon("right"),"lesson",l.id,"row");
  const errors=Object.entries(s.errors).sort((a,b)=>b[1]-a[1]).slice(0,5);
  return title(links().review,tr("Un acierto amplía el intervalo. Tras un error, repasa en diez minutos.","Um acerto aumenta o intervalo. Após um erro, revise em dez minutos."))+
   `<div class="split"><section class="card list"><h2>${tr("Para practicar ahora","Para praticar agora")} · ${due.length}</h2>
    ${due.map(row).join("")||`<p>${tr("No hay temas vencidos. Los repasos empiezan después de una evaluación.","Nenhum tema vencido. As revisões começam após uma avaliação.")}</p>`}
    ${pending.length?`<h3>${tr("Programados","Programados")}</h3>${pending.map(row).join("")}`:""}</section>
    <section class="card list"><h2>${tr("Rendimiento","Desempenho")}</h2>
     <p>${s.correct}/${s.attempts} ${tr("respuestas correctas","respostas corretas")} · ${s.attempts?Math.round(100*s.correct/s.attempts)+"%":"–"}</p>
     <h3>${tr("Recomendaciones por errores","Recomendações por erros")}</h3>
     ${errors.map(([id,n])=>{
       const l=lesson(id),lab=id.startsWith("lab.")&&Labs.ids.includes(id.slice(4))?id.slice(4):null;
       const exam=id.startsWith("exam.")&&Assessment.labels[Number(id.slice(5))];
       const name=l?pair(l.title):lab?Labs.view(Labs.create(lab),contentLang()).title:exam?pair(exam):tr("Redes","Redes");
       return button(`<span class="grow">${esc(name)}</span> × ${n}`,l?"lesson":lab?"lab":"go",l?id:lab|| (exam?"career":"networkQuiz"),"row");
     }).join("")||`<p>${tr("Todavía no hay errores registrados.","Ainda não há erros registrados.")}</p>`}
     ${button(links().route,"go","route","soft")}
    </section></div>`+(globalThis.Adaptive?Adaptive.view():"");
}
function library(){
  const tabs={cards:tr("Fichas","Fichas"),network:tr("Redes V15","Redes V15","Networking V15"),procedures:tr("Procedimientos","Procedimentos"),glossary:tr("Glosario","Glossário")};
  return title(links().learn)+`<div class="actions">${Object.entries(tabs).map(([k,n])=>button(n,"tab",k,k===selectedTab?"primary":"soft")).join("")}
    ${button(tr("Prueba de redes","Prova de redes"),"go","networkQuiz","link")}</div>
    <input id="search" type="search" placeholder="${tr("Buscar","Buscar")}" aria-label="${tr("Buscar","Buscar")}">
    ${selectedTab==="network"?NetworkCards.ids.map(id=>ncardView(id)).join(""):selectedTab==="glossary"?`<div class="glossaryGrid">${Reference.glossary.map(c=>`<details class="card glossaryCard searchable"><summary>${esc(pair(c.title))}</summary><p>${esc(pair(c.what))}</p></details>`).join("")}</div>`:
    `<div class="card list">${(selectedTab==="cards"?Object.keys(specimens).map(id=>Reference.cards.find(x=>x.id===id)):Reference[selectedTab]).map(c=>selectedTab==="cards"?
      button(`<span class="grow"><b>${esc(pair(c.title))}</b><small>${esc(pair(c.what))}</small></span>${icon("right")}`,"card",c.id,"row searchable"):
      `<details class="searchable"><summary>${esc(pair(c.title))}</summary>${c.what?`<p>${esc(pair(c.what))}</p>`:
        [["why","Objetivo","Objetivo","Goal"],["permission","Permiso requerido","Permissão necessária","Required permission"],["how","Pasos","Passos","Steps"],["impact","Impacto","Impacto","Impact"],["risk","Riesgo","Risco","Risk"],["rollback","Reversión","Reversão","Rollback"],["verify","Verificación","Verificação","Verification"]].map(([key,es,pt,en])=>`<details><summary>${tr(es,pt,en)}</summary><p>${esc(pair(c[key]))}</p></details>`).join("")}</details>`).join("")}</div>`}`;
}
// Two observations per topic. The learner picks the one that meets the criterion.
const specimens={
 private:["network","172.20.0.5","172.32.0.5",0,"¿Cuál es privada según RFC 1918?|Qual é privada pela RFC 1918?|Which is private under RFC 1918?","El segundo octeto del bloque 172.16/12 va de 16 a 31.|O segundo octeto do bloco 172.16/12 vai de 16 a 31.|The second octet of 172.16/12 ranges from 16 to 31."],
 mask:["network","192.168.2.1","192.168.1.220",1,"¿Qué destino es local para 192.168.1.50/24?|Qual destino é local para 192.168.1.50/24?|Which address is local to 192.168.1.50/24?","Con /24 deben coincidir los tres primeros octetos.|Em /24 os três primeiros octetos devem coincidir.|A /24 requires the first three octets to match."],
 mac:["network","02:42:AC:11:00:02","10.14.22.6",0,"¿Qué identificador de interfaz aparece en la trama Ethernet?|Qual identificador de interface aparece no quadro Ethernet?|Which interface identifier appears in the Ethernet frame?","La MAC usa seis octetos hexadecimales. La otra dirección es IPv4.|A MAC usa seis octetos hexadecimais. O outro endereço é IPv4.|A MAC uses six hex octets. The other address is IPv4."],
 arp:["windows","192.168.1.1 → 02:11:22:33:44:55","portal.test → 192.0.2.10",0,"¿Qué asociación muestra arp -a?|Qual associação aparece em arp -a?|Which mapping appears in arp -a?","ARP relaciona la IP local con una MAC. Los nombres se consultan por DNS.|ARP associa o IP local a uma MAC. Nomes são consultados via DNS.|ARP maps a local IP to a MAC. DNS handles names."],
 dhcp:["network","IPv4: 192.168.1.30","DHCP: ON · ACK · 8 h",1,"¿Qué evidencia confirma una concesión dinámica?|Qual evidência confirma uma concessão dinâmica?|What confirms a dynamic lease?","Una IP también puede ser manual. El ACK confirma la concesión en este intercambio.|Um IP pode ser manual. O ACK confirma a concessão nesta troca.|An address can be static. ACK confirms the lease in this exchange."],
 dora:["network","Discover → Offer","Discover → ACK",0,"¿Cómo empieza una primera concesión DORA?|Como começa uma primeira concessão DORA?|How does initial DORA start?","El servidor ofrece antes de que el cliente solicite esa oferta. Después llega ACK.|O servidor oferece antes de o cliente solicitar a oferta. Depois vem ACK.|The server offers before the client requests that offer. ACK follows."],
 apipa:["windows","10.0.2.15/24","169.254.20.7/16",1,"¿Qué IP sugiere autoconfiguración de enlace local en Windows?|Qual IP sugere autoconfiguração local no Windows?|Which IP suggests Windows link-local autoconfiguration?","169.254/16 es de enlace local. Comprueba DHCP y el enlace antes de atribuir la causa.|169.254/16 é link-local. Verifique DHCP e o link antes do diagnóstico.|169.254/16 is link-local. Check DHCP and the link before assigning cause."],
 gateway:["windows","0.0.0.0/0 → 192.168.1.1","192.168.1.0/24 → LAN",0,"¿Qué ruta usa el PC para 203.0.113.8 con estas dos entradas?|Qual rota atende 203.0.113.8 com essas duas entradas?|Which route applies to 203.0.113.8 given these entries?","La /24 solo cubre vecinos. El destino remoto usa la ruta por defecto.|A /24 só cobre vizinhos. O destino remoto usa a rota padrão.|The /24 covers local peers. The remote address uses the default route."],
 ping:["windows","ping 192.0.2.10 · 4/4","HTTPS · 200 · login ✓",1,"¿Qué prueba confirma que se pudo iniciar sesión en el portal?|Qual teste confirma o login no portal?|Which test confirms portal sign-in?","ICMP demuestra respuesta de red. El inicio de sesión comprueba la función solicitada.|ICMP mostra resposta de rede. O login testa a função solicitada.|ICMP shows network reachability. Signing in tests the requested function."],
 tracert:["windows","1 ✓   2 *   3 ✓ 192.0.2.10","1 ✓   2 *   3 *",0,"¿Qué traza llega al destino pese al silencio intermedio?|Qual rota chega ao destino apesar do silêncio intermediário?|Which trace reaches its target despite an intermediate timeout?","Un salto puede reenviar paquetes sin contestar la sonda. Busca la respuesta final.|Um salto pode encaminhar sem responder à sonda. Veja a resposta final.|A hop can forward without answering the probe. Check the final reply."],
 dns:["network","ping 192.0.2.10 · 4/4","portal.test · A · 192.0.2.10",1,"¿Qué resultado muestra resolución de nombre?|Qual resultado mostra resolução de nome?|Which result shows name resolution?","El registro A asocia el nombre con IPv4. Un ping a la IP evita esa consulta.|O registro A associa o nome ao IPv4. Ping ao IP evita a consulta.|The A record maps a name to IPv4. Pinging the IP skips that lookup."],
 nslookup:["windows","NXDOMAIN","DNS timeout",1,"¿En qué caso no llegó una respuesta a tiempo?|Em qual caso não houve resposta a tempo?|Which query received no timely reply?","NXDOMAIN es una respuesta negativa. Un timeout requiere revisar el servidor y la ruta.|NXDOMAIN é uma resposta negativa. No timeout verifique o servidor e a rota.|NXDOMAIN is a negative reply. A timeout warrants checking server and path."]
};
function specimen(id){
 const [,a,b,,q]=specimens[id];
 return '<section class="card specimen"><div class="eyebrow">'+icon("labs")+tr("Interpreta la evidencia","Interprete a evidência","Read the evidence")+'</div><h2>'+pair(q.split("|"))+'</h2>'+
 shuffled([0,1]).map(k=>button(icon("linux",22)+'<code>'+esc([a,b][k])+'</code>',"predict",k,"soft")).join("")+
 '<div id="reason" role="status"></div></section>';
}
function cardView(){
 const c=Reference.cards.find(c=>c.id===param),[lab]=specimens[param];
 const id=["dora","dhcp","apipa"].includes(param)?"net-dhcp":["dns","nslookup"].includes(param)?"net-dns":["gateway","mask","ping","tracert"].includes(param)?"net-ip":"";
 return back("learn")+title(pair(c.title))+specimen(param)+
 '<section class="card"><h2>'+tr("Concepto","Conceito","Concept")+'</h2><p>'+esc(pair(c.what))+'</p><details><summary>'+tr("Cómo funciona","Como funciona","How it works")+'</summary><p>'+esc(pair(c.how))+'</p></details></section>'+
 '<div id="diagram" data-diagram="'+id+'">'+diagram(id,stage,offline)+'</div>'+
 '<section class="card"><h2>'+tr("Práctica","Prática","Practice")+'</h2><p>'+esc(pair(c.practice))+'</p>'+
 button(icon("labs")+esc(Labs.view(Labs.create(lab),contentLang()).title),"lab",lab)+
 (param==="mask"?button("CIDR","lesson","net-subnet","soft"):"")+'</section>';
}
function networkQuiz(){
  return back("learn")+title(tr("Prueba de redes","Prova de redes"),tr("Aprobación","Aprovação")+" · 6/8")+quizView(Reference.quiz);
}
document.addEventListener("input",e=>{const r=e.target.closest("[data-ncard-range]");if(!r)return;
  ncardState.subnet=NetworkCards.act("subnet",ncardState.subnet,"prefix:"+r.value);
  const card=r.closest(".network-card");if(card)card.outerHTML=ncardView("subnet");
  const nr=document.querySelector("[data-ncard-range]");if(nr)nr.focus({preventScroll:true});});
function studyAction(a,v){
  if(a==="lesson-help"){lessonHelpMode=lessonHelpMode===v?"":v;if(lessonHelpMode)globalThis.Adaptive?.record(s,{skill:param,mode:"theory",ok:false,hints:1,evidence:"help."+v,autonomy:0.2,version:1,caseId:"help."+param,error:"hint"});save();render(false);return true}
  if(a==="ncard"){const [id,...rest]=v.split(":");ncardState[id]=NetworkCards.act(id,ncardState[id],rest.join(":"));
    document.querySelectorAll('[data-ncard="'+id+'"]').forEach(c=>c.outerHTML=ncardView(id));
    return true}
  if(a==="predict"){
    const [,,,key,,why]=specimens[param],good=Number(v)===key;
    document.querySelectorAll('[data-a="predict"]').forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.v===v)));
    $("#reason").textContent=(good?tr("Correcto. ","Correto. ","Correct. "):tr("Revisa tu elección. ","Revise sua escolha. ","Check your choice. "))+pair(why.split("|"));
  }else if(a==="retry"){render(false);$("#assessment").scrollIntoView()}
  else if(a==="tab"){selectedTab=v;render(false)}
  else if(a==="act")labAction(v);
  else if(a==="variant"||a==="reset"){
    s.labs[param]=Labs.create(param,s.labs[param].seed+(a==="variant"?1:0));
    save();render(false);
  }else return false;
  return true;
}
