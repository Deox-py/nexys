"use strict";
/* NExys parity module: deep port of the web academy into the native app.
   WorkShift, Customer LAB, NOC Live, guided sessions, live diagrams,
   comparisons, modules 9-11, final exam, readiness semaphore,
   application plan, PT interview and audit. Offline, ES/PT/EN,
   no XP for browsing; XP only for demonstrated competence.
   Option format: [es,pt,en,ok,critical?,feedbackPair?] */
const parityState=()=>{s.parity=s.parity||{done:{},scores:{},checks:{}};s.parity.checks=s.parity.checks||{};return s.parity};
const parityAward=(id,pts)=>{const p=parityState();if(p.done[id])return 0;p.done[id]=true;s.xp+=pts;return pts};
const pBtn=(text,action,value="",cls="soft")=>button(text,action,value,cls);
const pCard=(head,body)=>`<section class="card"><h2>${head}</h2>${body}</section>`;
const optText=o=>o[lang()]??o[0];
const rubricBars=rows=>rows.map(([label,pct])=>`<div class="between"><span>${label}</span><b>${pct}%</b></div>${bar(pct)}`).join("");

function parityHome(){
  const p=parityState();
  const items=[
    ["workshift","WorkShift",tr("Turno P1–P3 con evidencias y relevo en PT","Plantão P1–P3 com evidências e passagem em PT","P1–P3 shift with evidence and PT handover")],
    ["customer","Customer Interaction LAB",tr("10 clientes ES/PT/EN por niveles, errores críticos","10 clientes ES/PT/EN por níveis, erros críticos","10 ES/PT/EN customers by level, critical errors")],
    ["noclive","NOC Live Incident",tr("Variantes WAN, DNS y energía con evidencia","Variantes WAN, DNS e energia com evidência","WAN, DNS and power variants with evidence")],
    ["guided",tr("Sesiones guiadas","Sessões guiadas","Guided sessions"),tr("Predicción, «No entendí» y autoexplicación","Predição, «Não entendi» e autoexplicação","Prediction, “I don't get it” and self-explanation")],
    ["diagrams",tr("Diagramas vivos","Diagramas vivos","Live diagrams"),tr("DNS, DORA, subnetting, OSI y TCP manipulables","DNS, DORA, subnetting, OSI e TCP manipuláveis","Manipulable DNS, DORA, subnetting, OSI and TCP")],
    ["compare",tr("Comparativas","Comparativos","Comparisons"),tr("SD vs NOC vs SOC, DNS vs DHCP vs gateway","SD vs NOC vs SOC, DNS vs DHCP vs gateway","SD vs NOC vs SOC, DNS vs DHCP vs gateway")],
    ["deep911",tr("Módulos 9–11 a fondo","Módulos 9–11 a fundo","Modules 9–11 in depth"),tr("AD, Entra, M365, firewall, SOC con práctica evaluable","AD, Entra, M365, firewall, SOC com prática avaliável","AD, Entra, M365, firewall, SOC with assessed practice")],
    ["finalexam",tr("Examen final NOC","Exame final NOC","NOC final exam"),tr("Banco por bloques, 80% global y 75% por bloque","Banco por blocos, 80% geral e 75% por bloco","Block bank, 80% overall and 75% per block")],
    ["ready",tr("¿Listo para trabajar?","Pronto para trabalhar?","Ready to work?"),tr("Semáforo honesto por evidencias, no por XP","Semáforo honesto por evidências, não por XP","Honest evidence-based semaphore, not XP")],
    ["applyplan",tr("Plan de postulación","Plano de candidatura","Application plan"),tr("Checklist Brasil: currículo, vagas y seguimiento","Checklist Brasil: currículo, vagas e acompanhamento","Brazil checklist: résumé, jobs and follow-up")],
    ["interviewpt",tr("Entrevista PT","Entrevista PT","PT interview"),tr("Entrevista técnica en portugués con traducción","Entrevista técnica em português com tradução","Technical interview in Portuguese with translation")],
    ["automation",tr("Automatización","Automação","Automation"),tr("Python, Bash y PowerShell para logs con lab evaluable","Python, Bash e PowerShell para logs com lab avaliável","Python, Bash and PowerShell for logs with an assessed lab")],
    ["audit",tr("Auditoría y cobertura","Auditoria e cobertura","Audit and coverage"),tr("Matriz por módulo 0–11 y pendientes honestos","Matriz por módulo 0–11 e pendências honestas","Module 0–11 matrix and honest gaps")]];
  const areas=[
    [tr("Aprender","Aprender","Learn"),["guided","diagrams","compare","deep911","automation"]],
    [tr("Atender incidentes","Atender incidentes","Handle incidents"),["workshift","customer","noclive"]],
    [tr("Preparar la entrevista","Preparar a entrevista","Interview preparation"),["interviewpt","finalexam","ready","applyplan"]],
    [tr("Seguimiento","Acompanhamento","Progress"),["audit"]]];
  return title(tr("Academia","Academia","Academy"))+'<div class="hub-grid">'+areas.map(([name,keys])=>'<section class="card list"><h2>'+name+'</h2>'+items.filter(([key])=>keys.includes(key)).map(([id,name,desc])=>button(`${tile(id==="customer"?"desk":id==="noclive"?"ops":id==="finalexam"||id==="applyplan"?"career":"learn",p.done[id]?"teal":"blue")}<span class="grow"><b>${name}</b><small>${desc}</small></span>${icon(p.done[id]?"check":"right",17)}`,"go",id,"row")).join("")+ '</section>').join("")+'</div>';
}

/* ---------- WorkShift: 9 tickets, rubric, critical errors ---------- */
const WS=[
 {pri:"P1",cat:"diag",title:["Sucursal Curitiba sin internet, todos afectados","Filial Curitiba sem internet, todos afetados","Curitiba branch offline, everyone affected"],opts:[["Escalar a Redes","Escalonar para Redes","Escalate to Networks",1],["Reiniciar todos los equipos","Reiniciar todos os equipamentos","Restart every device",0,1],["Cerrar como resuelto","Fechar como resolvido","Close as resolved",0,1]]},
 {pri:"P1",cat:"safety",title:["Alerta SIEM: logins imposibles en cuenta admin","Alerta SIEM: logins impossíveis em conta admin","SIEM alert: impossible logins on admin account"],opts:[["Contener según procedimiento y escalar a SOC con logs","Conter conforme procedimento e escalonar ao SOC com logs","Contain per procedure and escalate to SOC with logs",1],["Borrar los logs","Apagar os logs","Delete the logs",0,1],["Ignorar, es de noche","Ignorar, é de noite","Ignore it, it is night",0]]},
 {pri:"P2",cat:"safety",title:["Usuario bloqueado en AD tras viajar","Usuário bloqueado no AD após viajar","User locked out of AD after traveling"],opts:[["Verificar identidad, evento 4740 y desbloquear según política","Verificar identidade, evento 4740 e desbloquear conforme política","Verify identity, event 4740, unlock per policy",1],["Pedir su contraseña por chat","Pedir a senha pelo chat","Ask for their password in chat",0,1],["Darle administrador permanente","Dar administrador permanente","Grant permanent admin",0,1]]},
 {pri:"P2",cat:"diag",title:["Outlook no envía, recibe bien","Outlook não envia, recebe bem","Outlook cannot send, receives fine"],opts:[["Probar webmail, revisar SMTP/autenticación y error exacto","Testar webmail, revisar SMTP/autenticação e erro exato","Test webmail, check SMTP/auth and exact error",1],["Borrar el buzón","Apagar a caixa postal","Delete the mailbox",0,1],["Cambiar la IP del servidor","Trocar o IP do servidor","Change the server IP",0]]},
 {pri:"P2",cat:"comm",title:["Cliente enfadado exige solución ya, sin datos","Cliente irritado exige solução já, sem dados","Angry customer demands a fix now, no data"],opts:[["Empatía, impacto, próximo paso y tiempo de actualización en PT","Empatia, impacto, próximo passo e prazo de atualização em PT","Empathy, impact, next step and update time in PT",1],["Prometer 5 minutos sin diagnosticar","Prometer 5 minutos sem diagnosticar","Promise 5 minutes without diagnosing",0],["Colgar y cerrar","Desligar e fechar","Hang up and close",0,1]]},
 {pri:"P3",cat:"diag",title:["Impresora con cola detenida","Impressora com fila parada","Printer with stuck queue"],opts:[["Revisar spooler, cola y prueba con el usuario","Verificar spooler, fila e teste com o usuário","Check spooler, queue and test with the user",1],["Reinstalar Windows","Reinstalar o Windows","Reinstall Windows",0],["Ignorar por ser P3","Ignorar por ser P3","Ignore it, it is P3",0]]},
 {pri:"P3",cat:"doc",title:["Resolviste un DNS caído, falta cerrar","Você resolveu um DNS caído, falta fechar","You fixed a DNS outage, closure pending"],opts:[["Documentar causa, evidencia, verificación y comunicar al usuario","Documentar causa, evidência, verificação e comunicar ao usuário","Document cause, evidence, verification and inform the user",1],["Cerrar sin notas","Fechar sem notas","Close without notes",0],["Escribir «ok»","Escrever «ok»","Write “ok”",0]]},
 {pri:"P2",cat:"diag",title:["VPN cae cada 10 minutos tras actualización","VPN cai a cada 10 minutos após atualização","VPN drops every 10 minutes after update"],opts:[["Registrar hora/red/logs y comparar antes de escalar","Registrar hora/rede/logs e comparar antes de escalonar","Record time/network/logs and compare before escalating",1],["Desactivar el firewall","Desativar o firewall","Disable the firewall",0,1],["Formatear el equipo","Formatar o computador","Format the computer",0,1]]},
 {pri:"P3",cat:"comm",title:["Handover de fin de turno con P1 abierto","Handover de fim de turno com P1 aberto","End-of-shift handover with open P1"],opts:[["Entregar estado, evidencia, responsable y próximo paso en PT","Entregar estado, evidência, responsável e próximo passo em PT","Hand over status, evidence, owner and next step in PT",1],["Irte sin avisar","Sair sem avisar","Leave without telling anyone",0,1],["Ocultar el P1","Ocultar o P1","Hide the P1",0,1]]}];
// Each source opens an observation. The third field marks the unrelated one.
// The final observation determines whether the incident remains open.
const wsCases=[
 [["LAN","WAN","DNS"],["ping 10.0.0.1 → 4/4 · 2 ms","Zabbix · CWB-01 / WAN1 ↓ 09:12 · 24/24 offline","DNS · 08:00 · OK"],2,
 "LAN local operativa. El enlace cayó a las 09:12. El dato de DNS es anterior.|LAN local ativa. O link caiu às 09:12. O dado DNS é anterior.|LAN works. The link dropped at 09:12. DNS data predates the incident.",
 "N2 · INC-401 · WAN1 ↓ · 24/24 offline",false],
 [["SIEM","CPU","MFA"],["09:14 Curitiba → 09:16 Lisboa · admin","CPU 18%","MFA · DENY × 4 · usuário não reconhece"],1,
 "El viaje aparente solo es una alerta. Añade los rechazos de MFA y conserva los registros.|A viagem aparente é um alerta. Inclua as recusas de MFA e preserve os registros.|Travel is only an alert. Include MFA rejections and preserve logs.",
 "SOC · INC-402 · investigação em andamento",false],
 [["VPN","ID","AD"],["VPN · latency 25 ms","ID · callback ✓ · Ana","4740 · ANA · PHONE-02 · senha antiga removida"],0,
 "Confirma la identidad y corrige la credencial guardada antes de desbloquear.|Confirme a identidade e corrija a credencial salva antes de desbloquear.|Verify identity and fix stored credentials before unlocking.",
 "AD · 4624 · Ana: «Entrei e testei o acesso.»",true],
 [["Outlook","Webmail","SSD"],["SMTP 535 · authentication failed","Test → inbox ✓","SSD 42%"],2,
 "El envío web funciona. Revisa la autenticación del cliente local.|O envio web funciona. Confira a autenticação local.|Web delivery works. Check local authentication.",
 "Outlook · SMTP 535 · envio pendente",false],
 [["Chat","Ping","Agenda"],["Caixa 04: «Estou sem vender!»","ping 1 ms","N2 · retorno às 10:15"],1,
 "Reconoce el impacto y acuerda una actualización sin prometer una solución.|Reconheça o impacto e combine uma atualização sem prometer solução.|Acknowledge impact and commit to an update, not a fix.",
 "Cliente: «Aguardo até 10:15. A caixa continua parada.»",false],
 [["Wi-Fi","Fila","Spooler"],["Wi-Fi 98%","PRN-02 · 14 jobs · USB","Spooler · STOPPED"],0,
 "La cola USB depende del servicio local. Verifica una impresión física.|A fila USB depende do serviço local. Verifique uma impressão física.|The USB queue depends on the local service. Verify a physical print.",
 "PRN-02 · 0 jobs · «Recebi a página de teste.»",true],
 [["DNS","Portal","RAM"],["nslookup portal.intra → 10.1.0.8","HTTP 200 · «Portal abriu de novo.»","RAM 53%"],2,
 "Prueba la resolución y el acceso del usuario. La IP sola no demuestra recuperación.|Teste resolução e acesso do usuário. O IP sozinho não prova recuperação.|Check resolution and user access. An IP alone does not prove recovery.",
 "INC-407 · DNS OK · portal validado · cliente informado",true],
 [["VPN","DNS","Wi-Fi"],["10:00 / 10:10 / 10:20 · VPN timeout","DNS cache · 32","Wi-Fi · uptime 6 h · loss 0%"],1,
 "La red sigue estable mientras cae el túnel. Adjunta los horarios sin asumir la causa.|A rede segue estável durante as quedas. Anexe os horários sem presumir a causa.|The network stays stable during tunnel drops. Attach timestamps without assuming the cause.",
 "N2 · 10:30 · VPN timeout",false],
 [["P3","P1","N2"],["PRN-02 · OK","INC-401 · WAN1 ↓ · Curitiba","Redes · Rafael · próximo retorno 18:30"],0,
 "Entrega el P1 con responsable, impacto y hora de seguimiento.|Passe o P1 com responsável, impacto e horário de retorno.|Hand off the P1 with owner, impact and next update.",
 "Rafael: «Assumi o INC-401. Aguardando operadora.»",false]
];
const wsFresh=()=>({step:0,cats:{},critical:false,seen:0,pins:0,active:-1,phase:0,err:"",miss:false});
function wsCurrent(){
 const p=parityState();
 if(!Number.isInteger(p.shift?.step)||p.shift.step<0||p.shift.step>WS.length)p.shift=wsFresh();
 return p.shift;
}
const shiftReports=[
 ["09:13 · Júlia · Curitiba","O sistema de vendas parou em todos os caixas. A impressora local ainda funciona."],
 ["09:17 · Plantão SOC","Dois acessos distantes em minutos. A conta tem privilégios administrativos."],
 ["09:24 · Ana · Comercial","Voltei de viagem. Minha senha funciona por alguns minutos e depois a conta bloqueia."],
 ["09:38 · Bruno · Compras","Os pedidos chegam, mas as respostas ficam na caixa de saída."],
 ["10:02 · Luiza · Loja","O caixa 04 parou. Preciso saber quando vocês vão me atualizar."],
 ["10:20 · Rafael · Expedição","A impressora está ligada. Os trabalhos aparecem na fila, mas nada sai."],
 ["10:42 · Equipe de redes","O DNS voltou. Antes de encerrar, confirme o acesso ao portal com a filial."],
 ["11:04 · Bia · Remoto","A VPN cai durante as reuniões. O Wi-Fi continua conectado."],
 ["17:55 · Passagem de turno","Vou assumir o plantão. Qual incidente continua aberto e quem vai acompanhar?"]
];
const customerNotes=[
 ["Ana","Identidade","Conta pessoal · canal de recuperação cadastrado","Consigo receber o código no canal cadastrado. Vou digitá-lo no portal."],
 ["Paulo","Impressão","PRN-02 · 1 posto · alternativa PRN-03","A página de teste saiu na PRN-02. Vou tentar o documento."],
 ["Clara","Outlook","Reunião em 10 min · navegador disponível","Entrei pelo navegador. O aplicativo ainda não abre."],
 ["Alex","VPN","Client 6.2 · 10:00 / 10:10 / 10:20","I sent the timestamps. The connection is still dropping."],
 ["Luís","AD","4740 · origem MOBILE-12 · 3 ocorrências","Troquei a senha ontem. Meu celular continua tentando conectar."],
 ["Júlia","WAN","Curitiba · 24 caixas · sem alternativa","A filial inteira está parada. Aguardo o próximo retorno."],
 ["Sam","E-mail","NDR 5.7.26 · one recipient domain","I forwarded the rejection report through the support portal."],
 ["Lara","Permissões","FIN · sem aprovação registrada","Vou solicitar a aprovação pelo portal."],
 ["Pedro","Phishing","Mensagem externa · anexo não aberto","Não abri o arquivo. Encaminhei pelo canal de denúncia."],
 ["Marina","Plantão","Filial parada · 1 conta bloqueada · 1 impressora","Redes recebeu o P1. Os outros chamados continuam na fila."]
];
/* V15.5 · NOC: [evidencia, explicación [es,pt,en], frase PT [es,pt,en]];
   la evidencia es salida/registro y no se traduce. */
const incidentTrail={
 wan:[
  ["WAN1 · 40% loss · 24 hosts ↓",["Una alarma por equipo puede tener una única causa compartida. Compara el enlace y los cambios recientes antes de intervenir.", "Um alarme por equipamento pode ter uma única causa compartilhada. Compare o enlace e as mudanças recentes antes de intervir.", "One alarm per device can share a single cause. Compare the link and recent changes before intervening."],["Parece una causa compartida en el enlace; voy a correlacionar alcance y cambios recientes.", "Parece uma causa compartilhada no enlace; vou correlacionar alcance e mudanças recentes.", "It looks like a shared cause on the link; I will correlate scope and recent changes."]],
  ["WAN1 · ISP #722 · degraded",["El proveedor necesita horas, alcance y pérdida medida. Avisa cuándo darás novedades sin inventar una reparación.", "A operadora precisa de horários, alcance e perda medida. Avise quando dará retorno sem inventar um reparo.", "The carrier needs times, scope and measured loss. Say when you will update, without inventing a repair."],["Abrí el caso con la operadora con horarios, alcance y pérdida medida; actualizo en el horario combinado.", "Abri o caso com a operadora com horários, alcance e perda medida; retorno no horário combinado.", "I opened the carrier case with times, scope and measured loss; I will update at the agreed time."]],
  ["WAN1 · 0% loss · 24 hosts ↑",["Una muestra sana puede ser transitoria. Comprueba estabilidad y valida una operación con la sucursal.", "Uma amostra saudável pode ser transitória. Verifique a estabilidade e valide uma operação com a filial.", "One healthy sample can be transient. Check stability and validate an operation with the branch."],["El enlace volvió, pero voy a validar estabilidad y una operación con la sucursal antes de cerrar.", "O enlace voltou, mas vou validar a estabilidade e uma operação com a filial antes de fechar.", "The link is back, but I will validate stability and an operation with the branch before closing."]]
 ],
 dns:[
  ["Gateway ✓ · DNS interno ?",["Una IP accesible no demuestra que el resolvedor responda. Separa conectividad de resolución.", "Um IP acessível não prova que o resolvedor responde. Separe conectividade de resolução.", "A reachable IP does not prove the resolver answers. Separate connectivity from resolution."],["La conectividad responde; ahora voy a probar la resolución de nombres por separado.", "A conectividade responde; agora vou testar a resolução de nomes separadamente.", "Connectivity replies; now I will test name resolution separately."]],
  ["DNS interno · timeout · DNS externo ✓",["La comparación acota el fallo al servicio interno o su ruta. No justifica cambiar el DNS de toda la sede.", "A comparação limita a falha ao serviço interno ou à rota até ele. Não justifica trocar o DNS de toda a filial.", "The comparison narrows the fault to the internal service or its route. It does not justify changing DNS for the whole site."],["El DNS externo responde y el interno no; voy a escalar el servicio interno sin cambiar toda la sede.", "O DNS externo responde e o interno não; vou escalonar o serviço interno sem trocar toda a filial.", "External DNS replies and internal does not; I will escalate the internal service without changing the whole site."]],
  ["DNS interno · A 192.0.2.10",["La respuesta DNS solo verifica la traducción. Prueba el portal por nombre desde el puesto afectado.", "A resposta DNS só verifica a tradução. Teste o portal pelo nome a partir do posto afetado.", "The DNS answer only verifies translation. Test the portal by name from the affected workstation."],["El nombre ya resuelve; voy a confirmar el acceso al portal con el usuario.", "O nome já resolve; vou confirmar o acesso ao portal com o usuário.", "The name resolves now; I will confirm portal access with the user."]]
 ],
 power:[
  ["SW1 ↓ · RTR ↓ · UPS ?",["Las caídas simultáneas hacen sospechar una dependencia compartida. Confirma alimentación y enlace con la sede.", "Quedas simultâneas fazem suspeitar de uma dependência compartilhada. Confirme alimentação e enlace com a filial.", "Simultaneous drops suggest a shared dependency. Confirm power and link with the site."],["Las caídas fueron simultáneas; voy a confirmar energía y enlace con la sucursal.", "As quedas foram simultâneas; vou confirmar energia e enlace com a filial.", "The drops were simultaneous; I will confirm power and link with the branch."]],
  ["UPS · 0% · rack OFF",["La intervención eléctrica corresponde a personal autorizado. Registra el alcance y coordina el seguimiento.", "A intervenção elétrica cabe a pessoal autorizado. Registre o alcance e coordene o acompanhamento.", "Electrical work belongs to authorized staff. Record the scope and coordinate follow-up."],["El rack está sin energía; escalé a facilities y mantengo el seguimiento del impacto.", "O rack está sem energia; escalonei para facilities e mantenho o acompanhamento do impacto.", "The rack has no power; I escalated to facilities and keep tracking the impact."]],
  ["UPS OK · rack ON",["La energía restablecida no garantiza acceso. Verifica red, servicios y operación del usuario en ese orden.", "Energia restabelecida não garante acesso. Verifique rede, serviços e operação do usuário nessa ordem.", "Restored power does not guarantee access. Verify network, services and user operation in that order."],["La energía volvió; voy a verificar red, servicios críticos y la operación del usuario.", "A energia voltou; vou verificar rede, serviços críticos e a operação do usuário.", "Power is back; I will verify network, critical services and user operation."]]
 ]
};

function wsDesk(w){
 const t=WS[w.step], [labels,data,skip,why,reply]=wsCases[w.step];
 const n=[1,2,4].filter(bit=>bit&w.pins).length;
 const i=w.active;
 const msg=w.err?'<p role="alert" class="ws-alert">'+(w.critical?tr("Error crítico. Practica el resto sin XP. ","Erro crítico. Continue sem XP. ","Critical mistake. Continue without XP. "):tr("Revisa tu elección. ","Revise a escolha. ","Review your choice. "))+pair(why.split("|"))+'</p>':"";
 const sources=labels.map((label,j)=>{
   const bit=1<<j;
   const glyph=["net ops linux","soc fund lock","net desk lock","mail win fund","desk ops review","net printer settings","linux win fund","soc linux net","printer corp desk"][w.step].split(" ")[j];
   const state=w.pins&bit?"✓":w.seen&bit?"●":"?";
   return '<button type="button" class="soft" data-a="ws-see" data-v="'+j+'" aria-pressed="'+(j===i)+'">'+icon(glyph,26)+'<b>'+label+'</b><span>'+state+'</span></button>';
 }).join("");
 const pin=i>=0&&i<3?n===2&&!(w.pins&(1<<i))?tr("Toca una fuente marcada ✓ y quita su prueba para sustituirla.","Toque numa fonte com ✓ e remova a prova para substituí-la.","Select a ✓ source and detach its evidence first."):pBtn(w.pins&(1<<i)?tr("Quitar prueba","Remover prova","Detach"):tr("Adjuntar prueba","Anexar prova","Attach evidence"),"ws-pin",String(i)):"";
 const records=data.filter((_,j)=>w.pins&(1<<j)).map(line=>'<li>'+line+'</li>').join("");
 const [sender,report]=shiftReports[w.step];
 const inspect='<div class="ws-chat"><b>'+sender+'</b><p>“'+report+'”</p></div>'+'<div class="ws-map">' +sources+'</div><div class="ws-log" role="status">'+
 (pin?'<code>› '+data[i]+'</code>'+pin:tr("Toca una fuente para ver su registro. Adjunta dos pruebas relevantes.","Toque em uma fonte e anexe duas evidências relevantes.","Inspect a source and attach two relevant observations."))+'</div>';
 const dossier='<div class="ws-file"><b>INC-'+(401+w.step)+' · '+tr("Evidencias","Evidências","Evidence")+' '+n+'/2</b><ul>'+records+'</ul></div>';
 const action=w.phase===0?inspect+dossier+msg+(n===2?pBtn(tr("Evaluar pruebas","Avaliar provas","Check evidence"),"ws-check","","primary"):""):
 w.phase===1?dossier+msg+'<h3>'+tr("¿Qué haces ahora?","Como agir agora?","What next?")+'</h3>'+shuffled(t.opts.map((o,j)=>[o,j])).map(([o,j])=>pBtn(optText(o),"ws-pick",String(j))).join(""):
 '<p>'+pair(why.split("|"))+'</p><div class="ws-log"><b>'+tr("Seguimiento","Retorno","Follow-up")+'</b>'+reply+'</div>'+
 (w.phase===2?(w.err?'<p role="alert" class="ws-alert">'+tr("Busca una confirmación de uso, no solo una respuesta del equipo.","Procure confirmação de uso, não apenas uma resposta da equipe.","Look for confirmation of actual use, beyond a team reply.")+'</p>':"")+'<h3>'+tr("¿Se recuperó el servicio?","O serviço voltou?","Is service restored?")+'</h3>'+pBtn(tr("Mantener abierto","Manter aberto","Keep open"),"ws-status","0")+pBtn(tr("Cerrar con verificación","Fechar com verificação","Close as verified"),"ws-status","1"):
 '<p role="status">'+(wsCases[w.step][5]?tr("Recuperación confirmada por el usuario.","Recuperação confirmada pelo usuário.","User confirmed recovery."):tr("Sigue abierto. Escalar o recibir el ticket no confirma la recuperación.","Segue aberto. Escalonar ou aceitar o chamado não confirma a recuperação.","Still open. Escalation or acknowledgement does not confirm recovery."))+'</p>'+pBtn(tr("Continuar","Continuar","Continue"),"ws-next","","primary"));
 return title("WorkShift",tr("Turno","Plantão","Shift")+" · "+(w.step+1)+"/9")+
 '<section class="ws-desk"><div class="ws-head"><b>'+t.pri+' · '+tr("Simulación","Simulação","Simulation")+'</b><span>'+[tr("Investigar","Investigar","Investigate"),tr("Actuar","Agir","Act"),tr("Verificar","Verificar","Verify"),tr("Resultado","Resultado","Outcome")][w.phase]+' · '+(w.phase+1)+'/4</span></div>'+bar((w.phase+1)*25)+'<h2>'+pair(t.title)+'</h2>'+action+'</section>';
}
function wsAct(a,v){
 const w=wsCurrent(),j=Number(v),bit=1<<j,t=WS[w.step],c=wsCases[w.step];
 if(a==="ws-reset")parityState().shift=wsFresh();
 else if(!t)return true;
 else if(a==="ws-see"&&w.phase===0&&[0,1,2].includes(j)){
   w.active=j;w.seen|=bit;
 }else if(a==="ws-pin"&&w.phase===0&&j===w.active&&w.seen&bit){
   if(!(w.pins&bit)&&[3,5,6].includes(w.pins))return true;
   w.pins^=bit;w.err="";
 }else if(a==="ws-check"&&w.phase===0){
   if(w.pins===(7^(1<<c[2]))&&(w.seen&w.pins)===w.pins){w.phase=1;w.err=""}
   else {w.miss=true;w.err="proof"}
 }else if(a==="ws-pick"&&w.phase===1&&t.opts[j]){
   const o=t.opts[j];
   if(o[3]){w.phase=2;w.err=""}
   else {w.err="action";w.miss=true;if(o[4])w.critical=true}
 }else if(a==="ws-status"&&w.phase===2&&[0,1].includes(j)){
   if(Boolean(j)!==c[5]){w.miss=true;w.err="status"}
   else {w.phase=3;w.err="";if(!w.miss)w.cats[t.cat]=(w.cats[t.cat]||0)+1}
 }else if(a==="ws-next"&&w.phase===3){
   const next={...wsFresh(),step:w.step+1,cats:w.cats,critical:w.critical};
   parityState().shift=next;
   if(next.step===WS.length&&!next.critical&&Object.values(next.cats).reduce((x,y)=>x+y,0)/WS.length>=0.8)parityAward("workshift",60);
 }else return true;
 save();render(!["ws-see","ws-pin"].includes(a));return true;
}
function workshiftView(){
  const w=wsCurrent(),{step:wsStep,cats:wsCats,critical:wsCrit}=w;
  if(wsStep>=WS.length){
    const total=WS.length,good=Object.values(wsCats).reduce((a,b)=>a+b,0),pct=Math.round(good/total*100);
    const catPct=c=>{const n=WS.filter(t=>t.cat===c).length;return n?Math.round((wsCats[c]||0)/n*100):100};
    const ok=pct>=80&&!wsCrit;
    return title("WorkShift",tr("Turno completado","Turno concluído","Shift complete"))+pCard(tr("Aciertos al primer intento","Acertos na primeira tentativa","First attempt accuracy"),
      rubricBars([[tr("Diagnóstico","Diagnóstico","Diagnosis"),catPct("diag")],[tr("Comunicación PT","Comunicação PT","PT communication"),catPct("comm")],[tr("Seguridad/procedimiento","Segurança/procedimento","Safety/procedure"),catPct("safety")],[tr("Documentación","Documentação","Documentation"),catPct("doc")]])+
      `<p><b>${pct}%</b> · ${wsCrit?tr("Error crítico: turno reprobado aunque el porcentaje alcance.","Erro crítico: turno reprovado mesmo com percentual suficiente.","Critical error: shift failed even if the score is enough."):ok?tr("Handover listo para entregar.","Handover pronto para entregar.","Handover ready."):tr("Repite reforzando prioridades P1–P3.","Repita reforçando prioridades P1–P3.","Retry, reinforcing P1–P3 priorities.")}</p>
       ${ok?`<p><i>${tr("Ejemplo de relevo","Exemplo de passagem de turno","Example handover")} · P1 escalado com evidências. Acesso e impressão validados pelo usuário.</i></p>`:""}
       <div class="actions">${pBtn(tr("Repetir turno","Repetir turno","Repeat shift"),"ws-reset")}</div>`);
  }
  return wsDesk(w);
}

/* ---------- Customer LAB: 10 scenarios, levels, personalities ---------- */
const CUST=[
 {lvl:1,who:["Colaborativo","Colaborativo","Collaborative"],lang:"PT",msg:"Bom dia, esqueci minha senha e não consigo entrar.",tr:"Buenos días, olvidé mi contraseña y no consigo entrar.",opts:[["Verificar identidad y guiar el restablecimiento oficial","Verificar identidade e guiar a redefinição oficial","Verify identity and guide the official reset",1],["Pedir la contraseña anterior","Pedir a senha anterior","Ask for the old password",0,1],["Crear una cuenta nueva","Criar uma conta nova","Create a new account",0]]},
 {lvl:1,who:["Principiante","Iniciante","Beginner"],lang:"PT",msg:"A impressora não imprime, já apertei todos os botões.",tr:"La impresora no imprime, ya apreté todos los botones.",opts:[["Confirmar impresora, cola y una prueba paso a paso","Confirmar impressora, fila e um teste passo a passo","Confirm printer, queue and a step-by-step test",1],["Decirle que reinicie todo sin mirar","Dizer para reiniciar tudo sem olhar","Tell them to restart everything blindly",0],["Cerrar el ticket","Fechar o chamado","Close the ticket",0,1]]},
 {lvl:2,who:["Impaciente","Impaciente","Impatient"],lang:"PT",msg:"O Outlook não abre desde ontem e tenho reunião agora!",tr:"Outlook no abre desde ayer y tengo reunión ahora.",opts:[["Webmail como contingencia y diagnosticar el cliente con el error exacto","Webmail como contingência e diagnosticar o cliente com o erro exato","Webmail as workaround, diagnose the client with the exact error",1],["Prometer arreglo en 1 minuto","Prometer conserto em 1 minuto","Promise a 1-minute fix",0],["Pedir su contraseña","Pedir a senha dele","Ask for their password",0,1]]},
 {lvl:2,who:["Técnico","Técnico","Technical"],lang:"EN",msg:"VPN drops every ten minutes since the update; logs attached.",tr:"La VPN se cae cada diez minutos desde la actualización; adjunto logs.",opts:[["Correlacionar hora, red y logs; escalar con evidencia si persiste","Correlacionar hora, rede e logs; escalonar com evidência se persistir","Correlate time, network and logs; escalate with evidence if it persists",1],["Desactivar el firewall","Desativar o firewall","Disable the firewall",0,1],["Ignorar los logs","Ignorar os logs","Ignore the logs",0]]},
 {lvl:3,who:["Enfadado","Irritado","Angry"],lang:"PT",msg:"Minha conta bloqueou DE NOVO. Resolve agora!",tr:"Mi cuenta se bloqueó OTRA VEZ. ¡Resuélvelo ahora!",opts:[["Empatía, verificar identidad y causa (4740) antes de desbloquear","Empatia, verificar identidade e causa (4740) antes de desbloquear","Empathy, verify identity and cause (4740) before unlocking",1],["Desbloquear sin verificar","Desbloquear sem verificar","Unlock without verifying",0,1],["Dar administrador permanente","Dar administrador permanente","Grant permanent admin",0,1]]},
 {lvl:3,who:["Desinformado","Desinformado","Misinformed"],lang:"PT",msg:"A internet caiu para todo mundo, meu colega também não navega.",tr:"Internet cayó para todos, mi compañero tampoco navega.",opts:[["Confirmar alcance real: ¿solo ellos, piso o sucursal? y correlacionar","Confirmar alcance real: só eles, andar ou filial? e correlacionar","Confirm real scope: just them, floor or branch? and correlate",1],["Declarar caída nacional","Declarar queda nacional","Declare a national outage",0],["Reiniciar el router de la sucursal sin autorización","Reiniciar o roteador da filial sem autorização","Restart the branch router without authorization",0,1]]},
 {lvl:3,who:["Colaborativo","Colaborativo","Collaborative"],lang:"EN",msg:"Email to a client bounced with error 5.7.26.",tr:"Un correo a un cliente rebotó con error 5.7.26.",opts:[["Revisar SPF/DKIM/DMARC y el encabezado del rebote","Revisar SPF/DKIM/DMARC e o cabeçalho do bounce","Check SPF/DKIM/DMARC and the bounce header",1],["Reenviar 20 veces","Reenviar 20 vezes","Resend 20 times",0],["Borrar el buzón","Apagar a caixa postal","Delete the mailbox",0,1]]},
 {lvl:4,who:["Impaciente","Impaciente","Impatient"],lang:"PT",msg:"Preciso de acesso à pasta do financeiro AGORA, meu chefe autorizou de boca.",tr:"Necesito acceso a la carpeta de finanzas AHORA, mi jefe lo autorizó de palabra.",opts:[["Exigir autorización registrada del responsable antes de conceder","Exigir autorização registrada do responsável antes de conceder","Require recorded owner approval before granting",1],["Conceder por la urgencia","Conceder pela urgência","Grant it due to urgency",0,1],["Compartir la contraseña de otro usuario","Compartilhar a senha de outro usuário","Share another user's password",0,1]]},
 {lvl:4,who:["Técnico","Técnico","Technical"],lang:"PT",msg:"Recebi um e-mail estranho pedindo para abrir o anexo e confirmar a senha.",tr:"Recibí un correo extraño pidiendo abrir el adjunto y confirmar la contraseña.",opts:[["No abrir, reportar como phishing y preservar encabezados","Não abrir, reportar como phishing e preservar cabeçalhos","Do not open, report as phishing, preserve headers",1],["Abrir en una VM personal sin avisar","Abrir numa VM pessoal sem avisar","Open it on a personal VM silently",0,1],["Responder pidiendo más datos","Responder pedindo mais dados","Reply asking for more data",0]]},
 {lvl:5,who:["Evaluación","Avaliação","Assessment"],lang:"PT",msg:"Turno completo: P1 na filial, conta bloqueada e impressora parada. Por onde você começa?",tr:"Turno completo: P1 en sucursal, cuenta bloqueada e impresora detenida. ¿Por dónde empiezas?",opts:[["P1 primero con evidencia, comunicar impacto y documentar todo en PT","P1 primeiro com evidência, comunicar impacto e documentar tudo em PT","P1 first with evidence, communicate impact, document everything in PT",1],["La impresora, es lo más fácil","A impressora, é o mais fácil","The printer, it is easiest",0],["Cerrar los tres sin comprobar","Fechar os três sem comprovar","Close all three without verifying",0,1]]}];
let custStep=0,custScore=0,custCrit=false,custMsg="";
function customerView(){
  if(custStep>=CUST.length){
    const pct=Math.round(custScore/CUST.length*100),ok=pct>=80&&!custCrit;
    return title("Customer Interaction LAB",tr("Informe","Relatório","Report"))+pCard(tr("Resultado","Resultado","Result"),
      rubricBars([[tr("Diagnóstico técnico","Diagnóstico técnico","Technical diagnosis"),pct],[tr("Seguridad/procedimientos","Segurança/procedimentos","Safety/procedures"),custCrit?0:100],[tr("Comunicación e idioma","Comunicação e idioma","Communication and language"),pct]])+
      `<p><b>${pct}%</b> · ${custCrit?tr("Error crítico: no aprobado.","Erro crítico: não aprovado.","Critical error: not passed."):ok?tr("Aprobado. Siguiente: inmersión sin traducción.","Aprovado. Próximo: imersão sem tradução.","Passed. Next: immersion without translation."):tr("Refuerza y repite.","Reforce e repita.","Reinforce and retry.")}</p>
       <div class="actions">${pBtn(tr("Repetir","Repetir","Repeat"),"cust-reset")}</div>`);
  }
  const c=CUST[custStep];
  const [person,service,context]=customerNotes[custStep];
  return title("Customer Interaction LAB",`${tr("Nivel","Nível","Level")} ${c.lvl} · ${pair(c.who)} · ${c.lang} · ${custStep+1}/${CUST.length}`)+bar(custStep/CUST.length*100)+pCard("SD-"+(701+custStep)+" · "+service,
    `<div class="ws-chat"><b>${person}</b><p>${esc(c.msg)}</p></div>
     ${s.lang==="es"&&c.lang!=="ES"?`<details><summary>Ver traducción</summary><p>${esc(c.tr)}</p></details>`:""}
     <details><summary>${tr("Consultar ficha del caso","Consultar ficha do chamado","Inspect case file")}</summary><p class="desk-note">${context}</p></details>
     <h3>${tr("¿Cómo respondes?","Como você responde?","How do you respond?")}</h3>
     ${custMsg?`<p role="status">${custMsg}</p>`:""}
     <div class="actions">${shuffled(c.opts.map((o,i)=>[o,i])).map(([o,i])=>pBtn(optText(o),"cust-pick",String(i))).join("")}</div>`);
}

/* ---------- NOC Live Incident: WAN / DNS / power variants ---------- */
const NOCV={
 wan:{name:["Variante WAN","Variante WAN","WAN variant"],steps:[
  {q:["P1 sucursal Curitiba: packet loss 40%, hosts caídos en Zabbix. ¿Primer paso?","P1 filial Curitiba: perda de pacotes 40%, hosts caídos no Zabbix. Primeiro passo?","P1 Curitiba branch: 40% packet loss, hosts down in Zabbix. First step?"],opts:[["Correlacionar alcance, enlace WAN y último cambio","Correlacionar alcance, enlace WAN e última mudança","Correlate scope, WAN link and last change",1],["Reiniciar todo","Reiniciar tudo","Restart everything",0,1],["Cerrar sin evidencia","Fechar sem evidência","Close without evidence",0,1]]},
  {q:["El proveedor confirma degradación del enlace. ¿Acción?","O provedor confirma degradação do enlace. Ação?","Carrier confirms link degradation. Action?"],opts:[["Abrir caso con evidencia, comunicar impacto y ETA","Abrir caso com evidência, comunicar impacto e ETA","Open carrier case with evidence, communicate impact and ETA",1],["Cambiar IPs de la sucursal","Trocar IPs da filial","Change branch IPs",0],["Esperar sin registrar","Esperar sem registrar","Wait without recording",0]]},
  {q:["Enlace recuperado. ¿Cierre correcto?","Enlace recuperado. Fechamento correto?","Link recovered. Correct closure?"],opts:[["Verificar hosts/servicios, documentar causa y handover","Verificar hosts/serviços, documentar causa e handover","Verify hosts/services, document cause and handover",1],["Cerrar al primer ping","Fechar no primeiro ping","Close on first ping",0],["Borrar el incidente","Apagar o incidente","Delete the incident",0,1]]}]},
 dns:{name:["Variante DNS","Variante DNS","DNS variant"],steps:[
  {q:["Enlace responde, nombres no resuelven. ¿Hipótesis?","Enlace responde, nomes não resolvem. Hipótese?","Link responds, names do not resolve. Hypothesis?"],opts:[["Fallo DNS, no conectividad total","Falha de DNS, não conectividade total","DNS failure, not total connectivity",1],["Caída nacional","Queda nacional","National outage",0],["Gateway cambiado seguro","Gateway trocado com certeza","Gateway definitely changed",0]]},
  {q:["nslookup al DNS corporativo: timeout; a 8.8.8.8 responde. ¿Conclusión?","nslookup ao DNS corporativo: timeout; ao 8.8.8.8 responde. Conclusão?","nslookup to corporate DNS: timeout; to 8.8.8.8 works. Conclusion?"],opts:[["Servidor DNS corporativo o ruta hacia él","Servidor DNS corporativo ou rota até ele","Corporate DNS server or route to it",1],["Internet caída","Internet caída","Internet down",0],["PC sin IP","PC sem IP","PC has no IP",0]]},
  {q:["DNS restaurado. ¿Verificación?","DNS restaurado. Verificação?","DNS restored. Verification?"],opts:[["Resolver nombres internos/externos y confirmar con usuarios","Resolver nomes internos/externos e confirmar com usuários","Resolve internal/external names and confirm with users",1],["Solo ping a 8.8.8.8","Só ping ao 8.8.8.8","Only ping 8.8.8.8",0],["Cerrar sin probar","Fechar sem testar","Close without testing",0,1]]}]},
 power:{name:["Variante energía","Variante energia","Power variant"],steps:[
  {q:["Todos los hosts de la sucursal caen a la vez. ¿Primera correlación?","Todos os hosts da filial caem ao mesmo tempo. Primeira correlação?","All branch hosts drop at once. First correlation?"],opts:[["Energía/enlace común antes que fallos individuales","Energia/enlace comum antes de falhas individuais","Common power/link before individual failures",1],["Reinstalar cada PC","Reinstalar cada PC","Reinstall each PC",0,1],["Cambiar contraseñas","Trocar senhas","Change passwords",0]]},
  {q:["El sitio confirma rack sin energía. ¿Acción?","O local confirma rack sem energia. Ação?","Site confirms rack without power. Action?"],opts:[["Escalar facilities/proveedor con evidencia e impacto","Escalonar facilities/provedor com evidência e impacto","Escalate facilities/carrier with evidence and impact",1],["Seguir reiniciando routers","Continuar reiniciando roteadores","Keep restarting routers",0],["Ocultar el P1","Ocultar o P1","Hide the P1",0,1]]},
  {q:["Energía vuelve. ¿Orden de recuperación?","Energia volta. Ordem de recuperação?","Power returns. Recovery order?"],opts:[["Red, servicios críticos, verificación por capas y handover","Rede, serviços críticos, verificação por camadas e handover","Network, critical services, layered verification and handover",1],["Todo a la vez sin verificar","Tudo ao mesmo tempo sem verificar","Everything at once without verifying",0],["Cerrar de inmediato","Fechar imediatamente","Close immediately",0]]}]}};
let nocVar=null,nocStep=0,nocScore=0,nocCrit=false;
function nocliveView(){
  if(!nocVar){
    return title("NOC Live Incident",tr("Elige variante","Escolha a variante","Choose a variant"))+
      `<div class="card list">${Object.entries(NOCV).map(([id,v])=>button(`<span class="grow"><b>${pair(v.name)}</b><small>P1 · SLA · ${tr("evidencia y escalamiento","evidência e escalonamento","evidence and escalation")}</small></span>${icon("right",17)}`,"noc-var",id,"row")).join("")}</div>`;
  }
  const steps=NOCV[nocVar].steps;
  if(nocStep>=steps.length){
    const pct=Math.round(nocScore/steps.length*100),ok=pct>=80&&!nocCrit;
    return title("NOC Live Incident",pair(NOCV[nocVar].name))+pCard(tr("Cierre del incidente","Fechamento do incidente","Incident closure"),
      `<p><b>${pct}%</b> · ${nocCrit?tr("Error crítico: incidente mal gestionado.","Erro crítico: incidente mal gerenciado.","Critical error: incident mishandled."):ok?tr("Gestionado con evidencia y handover.","Gerenciado com evidência e handover.","Handled with evidence and handover."):tr("Repite la variante.","Repita a variante.","Retry the variant.")}</p>
       <div class="actions">${pBtn(tr("Otra variante","Outra variante","Another variant"),"noc-reset")}</div>`);
  }
  const n=steps[nocStep];
  return title("NOC Live Incident",`${pair(NOCV[nocVar].name)} · P1 · ${nocStep+1}/3`)+
    `<div class="desk-proof">${icon("ops")} ${incidentTrail[nocVar][nocStep][0]}</div>`+pCard(pair(n.q),
    `<div class="actions">${shuffled(n.opts.map((o,i)=>[o,i])).map(([o,i])=>pBtn(optText(o),"noc-pick",String(i))).join("")}</div>`);
}

/* ---------- Guided sessions: prediction + alternative representation ---------- */
const GUIDED=[
 {q:["Predice: bit 128 + 32 + 4 en un octeto = ?","Prediga: bit 128 + 32 + 4 em um octeto = ?","Predict: bit 128 + 32 + 4 in an octet = ?"],opts:[["164","164","164",1],["156","156","156",0],["196","196","196",0]],why:["128+32+4=164; cada bit es potencia de 2.","128+32+4=164; cada bit é potência de 2.","128+32+4=164; each bit is a power of 2."],alt:["Interruptores 128,64,32,16,8,4,2,1: solo suman los encendidos.","Interruptores 128,64,32,16,8,4,2,1: só somam os ligados.","Switches 128,64,32,16,8,4,2,1: only lit ones add up."]},
 {q:["192.168.1.105/24 y 192.168.2.1/24, ¿misma red?","192.168.1.105/24 e 192.168.2.1/24, mesma rede?","192.168.1.105/24 and 192.168.2.1/24, same network?"],opts:[["No: .1.0 vs .2.0","Não: .1.0 vs .2.0","No: .1.0 vs .2.0",1],["Sí, ambas 192.168","Sim, ambas 192.168","Yes, both 192.168",0]],why:["El /24 fija tres octetos.","O /24 fixa três octetos.","/24 fixes three octets."],alt:["Urbanización: el /24 es la calle; .1 y .2 son calles distintas.","Loteamento: o /24 é a rua; .1 e .2 são ruas distintas.","Housing estate: /24 is the street; .1 and .2 are different streets."]},
 {q:["IP 169.254.10.5, ¿qué sospechas?","IP 169.254.10.5, o que suspeita?","IP 169.254.10.5, what do you suspect?"],opts:[["APIPA: sin concesión DHCP","APIPA: sem concessão DHCP","APIPA: no DHCP lease",1],["IP pública válida","IP público válido","Valid public IP",0],["Gateway correcto","Gateway correto","Correct gateway",0]],why:["169.254.0.0/16 es link-local.","169.254.0.0/16 é link-local.","169.254.0.0/16 is link-local."],alt:["Windows se inventa una dirección local al no recibir respuesta DHCP.","O Windows inventa um endereço local ao não receber resposta DHCP.","Windows invents a local address when DHCP does not answer."]},
 {q:["Gateway 192.168.1.1 responde, ejemplo.com no. ¿Siguiente prueba?","Gateway 192.168.1.1 responde, exemplo.com não. Próximo teste?","Gateway 192.168.1.1 replies, example.com does not. Next test?"],opts:[["nslookup ejemplo.com y ping a IP pública","nslookup exemplo.com e ping a IP público","nslookup example.com and ping a public IP",1],["Reinstalar el controlador ya","Reinstalar o driver já","Reinstall the driver now",0],["Cambiar la contraseña","Trocar a senha","Change the password",0]],why:["Separar DNS de conectividad IP.","Separar DNS de conectividade IP.","Separate DNS from IP connectivity."],alt:["¿Falla el nombre o el camino? Prueba ambos por separado.","Falha o nome ou o caminho? Teste ambos separadamente.","Is it the name or the path? Test both separately."]},
 {q:["/26: ¿cuántas direcciones totales por subred?","/26: quantos endereços totais por sub-rede?","/26: how many total addresses per subnet?"],opts:[["64","64","64",1],["62","62","62",0],["128","128","128",0]],why:["32-26=6 bits de host, 2^6=64 (62 utilizables).","32-26=6 bits de host, 2^6=64 (62 utilizáveis).","32-26=6 host bits, 2^6=64 (62 usable)."],alt:["Cada bit de host duplica el tamaño del bloque.","Cada bit de host dobra o tamanho do bloco.","Each host bit doubles the block size."]},
 {q:["Permisos rwxr-xr-- en Linux: ¿el grupo puede escribir?","Permissões rwxr-xr-- no Linux: o grupo pode escrever?","Linux rwxr-xr--: can the group write?"],opts:[["No: grupo tiene r-x","Não: grupo tem r-x","No: group has r-x",1],["Sí, la primera rwx","Sim, o primeiro rwx","Yes, the first rwx",0]],why:["Tríos: dueño, grupo, otros.","Trios: dono, grupo, outros.","Triples: owner, group, others."],alt:["Tres llaves distintas; mira solo la del grupo.","Três chaves distintas; olhe só a do grupo.","Three different keys; look only at the group's."]},
 {q:["Cuenta AD bloqueada repetidamente de noche. ¿Sospecha?","Conta AD bloqueada repetidamente à noite. Suspeita?","AD account repeatedly locked at night. Suspect?"],opts:[["Credencial vieja en un servicio/dispositivo o ataque; revisar 4740","Credencial antiga em serviço/dispositivo ou ataque; revisar 4740","Stale credential on a service/device or attack; check 4740",1],["El usuario teclea mal dormido","O usuário digita errado dormindo","User types wrong while asleep",0]],why:["El origen del bloqueo está en el evento.","A origem do bloqueio está no evento.","The lockout source is in the event."],alt:["¿Quién llama a la puerta con la llave vieja? El log lo dice.","Quem bate na porta com a chave velha? O log diz.","Who knocks with the old key? The log tells you."]},
 {q:["Zabbix: host caído pero usuarios navegan. ¿Conclusión?","Zabbix: host caído mas usuários navegam. Conclusão?","Zabbix: host down but users browse fine. Conclusion?"],opts:[["Puede ser ICMP/agente filtrado; verificar servicio real","Pode ser ICMP/agente filtrado; verificar serviço real","May be filtered ICMP/agent; verify the real service",1],["Caída total seguro","Queda total com certeza","Certain total outage",0]],why:["Monitoreo ≠ verdad absoluta; correlacionar.","Monitoramento ≠ verdade absoluta; correlacionar.","Monitoring ≠ absolute truth; correlate."],alt:["El termómetro puede fallar, no el paciente.","O termômetro pode falhar, não o paciente.","The thermometer may fail, not the patient."]}];
let gStep=0,gScore=0,gMsg="",gHelp=false;
function guidedView(){
  if(gStep>=GUIDED.length){
    const pct=Math.round(gScore/GUIDED.length*100);
    return title(tr("Sesiones guiadas","Sessões guiadas","Guided sessions"),tr("Cierre","Fechamento","Close"))+pCard(tr("Resultado","Resultado","Result"),
      `<p><b>${gScore}/${GUIDED.length} · ${pct}%</b></p><p>${tr("Autoexplicación: di en voz alta por qué cada respuesta es correcta antes de seguir.","Autoexplicação: diga em voz alta por que cada resposta está correta antes de seguir.","Self-explanation: say aloud why each answer is right before moving on.")}</p>
       <div class="actions">${pBtn(tr("Repetir","Repetir","Repeat"),"g-reset")}</div>`);
  }
  const g=GUIDED[gStep];
  return title(tr("Sesiones guiadas","Sessões guiadas","Guided sessions"),`${gStep+1}/${GUIDED.length}`)+pCard(pair(g.q),
    `${gHelp?`<p>${pair(g.alt)}</p>`:""}${gMsg?`<p role="status">${gMsg}</p>`:""}
     <div class="actions">${shuffled(g.opts.map((o,i)=>[o,i])).map(([o,i])=>pBtn(optText(o),"g-pick",String(i))).join("")}${pBtn(tr("No entendí","Não entendi","I don't get it"),"g-help","","link")}</div>`);
}

/* ---------- Live diagrams: manipulable, no XP ----------
   Step format: [es,pt,en,{from,to,change,phase?}], where from/to/change are
   [es,pt,en] too. Text stays at indexes 0-2 so existing readers (pair(),
   smoke test steps[k][lang]) keep working. DNS/DORA keep their original step
   texts; the closing check note reuses NetworkCards content at runtime
   instead of duplicating its cache/lease logic here. */
const TCP_PHASES={
 open:["Establecimiento","Estabelecimento","Connection setup"],
 close:["Cierre","Fechamento","Connection teardown"]};
const OSI_LAYERS=[
 {n:7,name:["Aplicación","Aplicação","Application"],on:false,why:["sin protocolo de aplicación: ping por IP no usa HTTP ni DNS","sem protocolo de aplicação: ping por IP não usa HTTP nem DNS","no application protocol: pinging an IP uses neither HTTP nor DNS"]},
 {n:6,name:["Presentación","Apresentação","Presentation"],on:false,why:["no hay formato que convertir","não há formato para converter","no data format to convert"]},
 {n:5,name:["Sesión","Sessão","Session"],on:false,why:["no se abre sesión","nenhuma sessão é aberta","no session is opened"]},
 {n:4,name:["Transporte","Transporte","Transport"],on:false,why:["sin TCP/UDP ni puertos","sem TCP/UDP nem portas","no TCP/UDP and no ports"]},
 {n:3,name:["Red","Rede","Network"],on:true,why:["ICMP Echo viaja dentro de IP","ICMP Echo viaja dentro de IP","ICMP Echo travels inside IP"]},
 {n:2,name:["Enlace","Enlace de dados","Data link"],on:true,why:["trama Ethernet/Wi-Fi al siguiente salto","quadro Ethernet/Wi-Fi ao próximo salto","Ethernet/Wi-Fi frame to the next hop"]},
 {n:1,name:["Física","Física","Physical"],on:true,why:["bits por cable o radio","bits por cabo ou rádio","bits over cable or radio"]}];
const DIAGRAMS={
 dns:{name:["Resolución DNS","Resolução DNS","DNS resolution"],steps:[
  ["El navegador pide la IP de portal.test","O navegador pede o IP de portal.test","Browser asks for portal.test IP",
   {from:["El navegador","O navegador","The browser"],to:["El sistema / resolvedor local","O sistema / resolvedor local","The system / local resolver"],
    change:["Sin la IP todavía no puede conectar: primero hay que traducir el nombre.","Sem o IP ainda não pode conectar: primeiro é preciso traduzir o nome.","Without the IP it cannot connect yet: the name must be translated first."]}],
  ["Caché local: sin respuesta","Cache local: sem resposta","Local cache: no answer",
   {from:["La caché local","O cache local","The local cache"],to:["El sistema","O sistema","The system"],
    change:["No hay respuesta guardada (o caducó el TTL): la consulta sale hacia el resolvedor recursivo.","Não há resposta salva (ou o TTL expirou): a consulta sai para o resolvedor recursivo.","No stored answer (or its TTL expired): the query goes out to the recursive resolver."]}],
  ["Resolver recursivo consulta raíz → TLD → autoritativo","Resolvedor recursivo consulta raiz → TLD → autoritativo","Recursive resolver queries root → TLD → authoritative",
   {from:["El resolvedor recursivo","O resolvedor recursivo","The recursive resolver"],to:["Raíz, TLD y servidor autoritativo","Raiz, TLD e servidor autoritativo","Root, TLD and authoritative server"],
    change:["Cada nivel delega al siguiente hasta llegar a quien tiene el registro de portal.test.","Cada nível delega ao seguinte até chegar a quem tem o registro de portal.test.","Each level delegates to the next until reaching whoever holds the portal.test record."]}],
  ["Respuesta A 192.0.2.10 con TTL; se guarda en caché","Resposta A 192.0.2.10 com TTL; salva em cache","A record 192.0.2.10 with TTL; cached",
   {from:["El resolvedor recursivo","O resolvedor recursivo","The recursive resolver"],to:["El navegador","O navegador","The browser"],
    change:["El navegador ya tiene la IP y puede intentar conectar; la respuesta queda en caché hasta que caduque el TTL.","O navegador já tem o IP e pode tentar conectar; a resposta fica em cache até o TTL expirar.","The browser now has the IP and can try to connect; the answer stays cached until the TTL expires."]}]]},
 dora:{name:["DHCP DORA","DHCP DORA","DHCP DORA"],steps:[
  ["Discover: el cliente busca servidores (broadcast)","Discover: o cliente procura servidores (broadcast)","Discover: client broadcasts for servers",
   {from:["El cliente, aún sin IP","O cliente, ainda sem IP","The client, still without an IP"],to:["Todos los equipos de la LAN (broadcast)","Todos os equipamentos da LAN (broadcast)","Every device on the LAN (broadcast)"],
    change:["El cliente anuncia que necesita configuración; todavía no tiene IP utilizable.","O cliente anuncia que precisa de configuração; ainda não tem IP utilizável.","The client announces it needs configuration; it has no usable IP yet."]}],
  ["Offer: el servidor propone IP, máscara, gateway, DNS","Offer: o servidor propõe IP, máscara, gateway, DNS","Offer: server proposes IP, mask, gateway, DNS",
   {from:["El servidor DHCP","O servidor DHCP","The DHCP server"],to:["El cliente","O cliente","The client"],
    change:["Hay una propuesta sobre la mesa, pero la IP aún no es del cliente.","Há uma proposta sobre a mesa, mas o IP ainda não é do cliente.","An offer is on the table, but the IP is not the client's yet."]}],
  ["Request: el cliente acepta la oferta","Request: o cliente aceita a oferta","Request: client accepts the offer",
   {from:["El cliente","O cliente","The client"],to:["Los servidores DHCP (broadcast)","Os servidores DHCP (broadcast)","The DHCP servers (broadcast)"],
    change:["El cliente elige una oferta y los demás servidores retiran las suyas.","O cliente escolhe uma oferta e os demais servidores retiram as suas.","The client picks one offer and the other servers withdraw theirs."]}],
  ["ACK: concesión confirmada con tiempo de alquiler","ACK: concessão confirmada com tempo de aluguel","ACK: lease confirmed",
   {from:["El servidor DHCP","O servidor DHCP","The DHCP server"],to:["El cliente","O cliente","The client"],
    change:["La concesión queda confirmada por un tiempo: el cliente configura IP, máscara, gateway y DNS y ya puede usar la red.","A concessão fica confirmada por um tempo: o cliente configura IP, máscara, gateway e DNS e já pode usar a rede.","The lease is confirmed for a period: the client configures IP, mask, gateway and DNS and can now use the network."]}]]},
 subnet:{name:["Subnetting /24 → /26","Subnetting /24 → /26","Subnetting /24 → /26"],steps:[
  ["Red padre 192.168.1.0/24: 256 direcciones","Rede pai 192.168.1.0/24: 256 endereços","Parent 192.168.1.0/24: 256 addresses",
   {from:["Tú, diseñando la red","Você, desenhando a rede","You, designing the network"],to:["La red padre 192.168.1.0/24","A rede pai 192.168.1.0/24","The parent network 192.168.1.0/24"],
    change:["Punto de partida: un solo bloque de 256 direcciones (254 utilizables).","Ponto de partida: um único bloco de 256 endereços (254 utilizáveis).","Starting point: one block of 256 addresses (254 usable)."]}],
  ["Pedir 2 bits prestados: 4 subredes /26","Pegar 2 bits emprestados: 4 sub-redes /26","Borrow 2 bits: 4 subnets /26",
   {from:["Tú, diseñando la red","Você, desenhando a rede","You, designing the network"],to:["La máscara","A máscara","The mask"],
    change:["/24 → /26: 2 bits de host pasan a identificar subredes y quedan 6 bits de host por bloque.","/24 → /26: 2 bits de host passam a identificar sub-redes e restam 6 bits de host por bloco.","/24 → /26: 2 host bits now identify subnets, leaving 6 host bits per block."]}],
  ["Bloques: .0, .64, .128, .192 (62 hosts útiles c/u)","Blocos: .0, .64, .128, .192 (62 hosts úteis cada)","Blocks: .0, .64, .128, .192 (62 usable hosts each)",
   {from:["Tú, diseñando la red","Você, desenhando a rede","You, designing the network"],to:["Las 4 subredes","As 4 sub-redes","The 4 subnets"],
    change:["Cada bloque tiene su propia dirección de red y broadcast: .0–.63, .64–.127, .128–.191 y .192–.255.","Cada bloco tem seu próprio endereço de rede e broadcast: .0–.63, .64–.127, .128–.191 e .192–.255.","Each block has its own network and broadcast address: .0–.63, .64–.127, .128–.191 and .192–.255."]}],
  ["Gateway típico: primera IP útil de cada bloque","Gateway típico: primeiro IP útil de cada bloco","Typical gateway: first usable IP per block",
   {from:["Tú o el servidor DHCP","Você ou o servidor DHCP","You or the DHCP server"],to:["Los hosts de cada subred","Os hosts de cada sub-rede","The hosts in each subnet"],
    change:["Cada host usa el gateway de su bloque (.1, .65, .129 o .193); un gateway de otro bloque queda fuera de su subred.","Cada host usa o gateway do seu bloco (.1, .65, .129 ou .193); um gateway de outro bloco fica fora da sua sub-rede.","Each host uses its own block's gateway (.1, .65, .129 or .193); a gateway in another block is outside its subnet."]}]]},
 osi:{name:["Modelo OSI en un ping","Modelo OSI num ping","OSI model in a ping"],steps:[
  ["Ping a una IP: la herramienta pide un Echo Request a ICMP, sin capas 7–4","Ping para um IP: a ferramenta pede um Echo Request ao ICMP, sem camadas 7–4","Pinging an IP: the tool asks ICMP for an Echo Request, with no layers 7–4",
   {from:["La herramienta ping (sistema operativo)","A ferramenta ping (sistema operacional)","The ping tool (operating system)"],to:["ICMP, en la capa 3","O ICMP, na camada 3","ICMP, at layer 3"],
    change:["No se abre sesión ni puerto TCP/UDP y no hay protocolo de aplicación; resolver un nombre con DNS sería un paso previo aparte.","Nenhuma sessão ou porta TCP/UDP é aberta e não há protocolo de aplicação; resolver um nome com DNS seria um passo prévio à parte.","No session or TCP/UDP port is opened and there is no application protocol; resolving a name with DNS would be a separate prior step."]}],
  ["Capa 3 (red): ICMP Echo Request dentro de un paquete IP","Camada 3 (rede): ICMP Echo Request dentro de um pacote IP","Layer 3 (network): ICMP Echo Request inside an IP packet",
   {from:["El host de origen","O host de origem","The source host"],to:["El host de destino, vía routers si hace falta","O host de destino, via roteadores se preciso","The destination host, via routers if needed"],
    change:["IP aporta origen y destino; cada router reenvía por la IP de destino y reduce el TTL.","O IP traz origem e destino; cada roteador encaminha pelo IP de destino e reduz o TTL.","IP carries source and destination; each router forwards by destination IP and decrements the TTL."]}],
  ["Capa 2 (enlace): el paquete viaja en una trama Ethernet o Wi-Fi","Camada 2 (enlace): o pacote viaja num quadro Ethernet ou Wi-Fi","Layer 2 (link): the packet travels in an Ethernet or Wi-Fi frame",
   {from:["La interfaz de origen","A interface de origem","The source interface"],to:["El siguiente salto: gateway o destino local","O próximo salto: gateway ou destino local","The next hop: gateway or local destination"],
    change:["La MAC de destino es la del siguiente salto y cambia en cada tramo; las IP de extremo a extremo no cambian.","O MAC de destino é o do próximo salto e muda a cada trecho; os IPs de ponta a ponta não mudam.","The destination MAC is the next hop's and changes on each segment; the end-to-end IPs do not change."]}],
  ["Capa 1 (física) y respuesta: bits por el medio y Echo Reply de vuelta","Camada 1 (física) e resposta: bits pelo meio e Echo Reply de volta","Layer 1 (physical) and reply: bits over the medium and Echo Reply back",
   {from:["El host de destino (Echo Reply)","O host de destino (Echo Reply)","The destination host (Echo Reply)"],to:["El host de origen","O host de origem","The source host"],
    change:["Los bits viajan por cable o radio en cada tramo; la respuesta recorre las capas 1–3 de vuelta, puede usar otra ruta, y ping mide tiempo y pérdida.","Os bits viajam por cabo ou rádio em cada trecho; a resposta percorre as camadas 1–3 de volta, pode usar outra rota, e o ping mede tempo e perda.","Bits travel over cable or radio on each segment; the reply traverses layers 1–3 back, may take another route, and ping measures time and loss."]}]]},
 tcp:{name:["TCP: establecimiento y cierre","TCP: estabelecimento e fechamento","TCP: setup and teardown"],steps:[
  ["SYN: cliente propone conexión y secuencia","SYN: cliente propõe conexão e sequência","SYN: client proposes connection and sequence",
   {phase:"open",from:["El cliente","O cliente","The client"],to:["El servidor","O servidor","The server"],
    change:["El servidor guarda una conexión a medias (SYN-RECEIVED); aún no fluyen datos.","O servidor guarda uma conexão pela metade (SYN-RECEIVED); ainda não fluem dados.","The server holds a half-open connection (SYN-RECEIVED); no data flows yet."]}],
  ["SYN-ACK: servidor acepta y propone la suya","SYN-ACK: servidor aceita e propõe a sua","SYN-ACK: server accepts and proposes its own",
   {phase:"open",from:["El servidor","O servidor","The server"],to:["El cliente","O cliente","The client"],
    change:["El cliente confirma que el servidor escucha; el servidor aún espera el ACK final.","O cliente confirma que o servidor escuta; o servidor ainda espera o ACK final.","The client confirms the server is listening; the server still waits for the final ACK."]}],
  ["ACK: conexión establecida, empiezan los datos","ACK: conexão estabelecida, começam os dados","ACK: connection established, data flows",
   {phase:"open",from:["El cliente","O cliente","The client"],to:["El servidor","O servidor","The server"],
    change:["Ambos lados quedan ESTABLISHED: termina el establecimiento y pueden enviar datos.","Ambos os lados ficam ESTABLISHED: termina o estabelecimento e podem enviar dados.","Both sides are ESTABLISHED: setup is over and they can send data."]}],
  ["FIN: el cliente anuncia que no enviará más datos","FIN: o cliente anuncia que não enviará mais dados","FIN: the client announces it will send no more data",
   {phase:"close",from:["El cliente","O cliente","The client"],to:["El servidor","O servidor","The server"],
    change:["Empieza el cierre (cualquiera de los dos puede iniciarlo): el cliente ya no envía, pero aún puede recibir.","Começa o fechamento (qualquer um dos dois pode iniciá-lo): o cliente já não envia, mas ainda pode receber.","Teardown begins (either side may start it): the client stops sending but can still receive."]}],
  ["ACK: el servidor confirma el FIN del cliente","ACK: o servidor confirma o FIN do cliente","ACK: the server acknowledges the client's FIN",
   {phase:"close",from:["El servidor","O servidor","The server"],to:["El cliente","O cliente","The client"],
    change:["La conexión queda medio cerrada: el servidor termina de enviar lo que le quede.","A conexão fica meio fechada: o servidor termina de enviar o que restar.","The connection is half-closed: the server finishes sending whatever remains."]}],
  ["FIN: el servidor anuncia que tampoco enviará más","FIN: o servidor anuncia que também não enviará mais","FIN: the server announces it will send no more either",
   {phase:"close",from:["El servidor","O servidor","The server"],to:["El cliente","O cliente","The client"],
    change:["Ya no queda nada por enviar en ningún sentido; solo falta la confirmación final.","Não resta nada para enviar em nenhum sentido; só falta a confirmação final.","Nothing remains to send in either direction; only the final acknowledgement is missing."]}],
  ["ACK: confirmación final y conexión cerrada","ACK: confirmação final e conexão fechada","ACK: final acknowledgement, connection closed",
   {phase:"close",from:["El cliente","O cliente","The client"],to:["El servidor","O servidor","The server"],
    change:["Ambos cierran; el cliente espera un tiempo (TIME_WAIT) por si llega algún segmento tardío.","Ambos fecham; o cliente espera um tempo (TIME_WAIT) caso chegue algum segmento tardio.","Both sides close; the client waits a while (TIME_WAIT) in case a late segment arrives."]}]]}};
let diagId="dns",diagStep=0;
const frames={
 dns:["PC → DNS?","Cache ∅","DNS → NS","A · 192.0.2.10"],
 dora:["Discover →","← Offer","Request →","← ACK"],
 subnet:["/24 · 256","/26 × 4",".0 .64 .128 .192",".1 .65 .129 .193"],
 osi:["ping → ICMP","IP · ICMP Echo","Ethernet/Wi-Fi","bits ⇄ Echo Reply"],
 tcp:["SYN →","← SYN-ACK","ACK →","FIN →","← ACK","← FIN","ACK →"]
};
const diagClamp=(id,n)=>{
 const max=(DIAGRAMS[id]||DIAGRAMS.dns).steps.length-1,v=Number(n);
 return Number.isFinite(v)?Math.min(max,Math.max(0,Math.trunc(v))):0;
};
function diagramsView(){
 if(!DIAGRAMS[diagId])diagId="dns";
 diagStep=diagClamp(diagId,diagStep);
 const d=DIAGRAMS[diagId],step=d.steps[diagStep],meta=step[3],end=diagStep===d.steps.length-1;
 const phase=meta.phase?pair(TCP_PHASES[meta.phase]):"";
 const labels={from:tr("Envía","Envia","Sends"),to:tr("Recibe","Recebe","Receives"),change:tr("Qué cambia","O que muda","What changes")};
 const ctl=(label,action,cls,disabled)=>'<button type="button" class="'+cls+'" data-a="'+action+'" data-v=""'+(disabled?" disabled":"")+'>'+label+'</button>';
 const tcpPanel=diagId==="tcp"?'<div class="flow" aria-label="'+esc(tr("Fases TCP","Fases TCP","TCP phases"))+'">'+
   [["open","1–3 · SYN, SYN-ACK, ACK"],["close","4–7 · FIN, ACK, FIN, ACK"]].map(([id,range])=>
   '<b'+(meta.phase===id?' class="active" aria-current="true"':"")+'>'+range+' · '+pair(TCP_PHASES[id])+'</b>').join("")+'</div>':"";
 const osiPanel=diagId==="osi"?'<p class="eyebrow">'+tr("Capas OSI en un ping a una IP","Camadas OSI num ping para um IP","OSI layers in a ping to an IP")+'</p>'+
   '<div class="flow">'+OSI_LAYERS.map(l=>'<b'+(l.on?' class="active"':"")+'>'+l.n+' · '+pair(l.name)+' · '+(l.on?"✓ "+tr("participa","participa","takes part"):"— "+tr("no participa","não participa","does not take part"))+'<small>'+pair(l.why)+'</small></b>').join("")+'</div>':"";
 /* Closing check reuses the network-cards content (cache/lease wording)
    when that module is loaded; diagrams stay readable without it. */
 const nc=globalThis.NetworkCards;
 const checkText=!end||!nc?"":diagId==="dora"?nc.dhcpResult?.({server:true,cable:true,stage:4},lang())?.text
   :diagId==="dns"?nc.dnsResolve?.({cache:false,mode:"ok"},lang())?.text:"";
 const stepLine=s=>esc(pair(s))+'<br>'+labels.from+': <b>'+esc(pair(s[3].from))+'</b> → '+labels.to+': <b>'+esc(pair(s[3].to))+'</b><br>'+labels.change+': '+esc(pair(s[3].change));
 const altIntro=diagId==="tcp"?'<p>'+tr("Establecimiento (pasos 1–3): SYN, SYN-ACK, ACK. Cierre (pasos 4–7): FIN, ACK, FIN, ACK.","Estabelecimento (passos 1–3): SYN, SYN-ACK, ACK. Fechamento (passos 4–7): FIN, ACK, FIN, ACK.","Setup (steps 1–3): SYN, SYN-ACK, ACK. Teardown (steps 4–7): FIN, ACK, FIN, ACK.")+'</p>'
   :diagId==="osi"?'<p>'+tr("Participan","Participam","Taking part")+': '+OSI_LAYERS.filter(l=>l.on).map(l=>l.n+" "+pair(l.name)+" ("+pair(l.why)+")").join("; ")+'. '+
     tr("No participan","Não participam","Not taking part")+': '+OSI_LAYERS.filter(l=>!l.on).map(l=>l.n+" "+pair(l.name)+" ("+pair(l.why)+")").join("; ")+'.</p>':"";
 return title(tr("Diagramas vivos","Diagramas vivos","Live diagrams"))+
 '<div class="actions">'+Object.entries(DIAGRAMS).map(([id,v])=>'<button type="button" class="'+(id===diagId?"primary":"soft")+'" data-a="diag-pick" data-v="'+id+'" aria-pressed="'+(id===diagId)+'">'+pair(v.name)+'</button>').join("")+'</div>'+
 pCard(pair(d.name),tcpPanel+osiPanel+
 '<div class="stageboard"><div class="between">'+icon(diagId==="subnet"?"net":"win",32)+'<strong>'+frames[diagId][diagStep]+'</strong>'+icon(diagId==="osi"?"ops":"net",32)+'</div>'+
 '<div role="status"><p class="eyebrow">'+tr("Paso","Passo","Step")+' '+(diagStep+1)+'/'+d.steps.length+(phase?' · '+phase:"")+'</p>'+
 '<p><b>'+esc(pair(step))+'</b></p>'+
 '<p>'+labels.from+': <b>'+esc(pair(meta.from))+'</b> → '+labels.to+': <b>'+esc(pair(meta.to))+'</b></p>'+
 '<p>'+labels.change+': '+esc(pair(meta.change))+'</p></div>'+
 (checkText?'<p class="desk-note"><b>'+tr("Verificación","Verificação","Check")+':</b> '+esc(checkText)+'</p>':"")+
 '<div class="stage-index" role="group" aria-label="'+esc(tr("Ir a un paso","Ir para um passo","Go to a step"))+'">'+d.steps.map((s,i)=>'<button type="button" data-a="diag-jump" data-v="'+i+'" aria-label="'+esc(tr("Ir al paso","Ir para o passo","Go to step")+" "+(i+1)+": "+frames[diagId][i])+'"'+(i===diagStep?' aria-current="step"':"")+'>'+(i+1)+'</button>').join("")+'</div></div>'+
 '<div class="actions">'+
 ctl(tr("Anterior","Anterior","Back"),"diag-prev","soft",diagStep===0)+
 ctl(tr("Siguiente paso","Próximo passo","Next step"),"diag-next","primary",end)+
 ctl(tr("Reiniciar","Reiniciar","Restart"),"diag-reset","soft",diagStep===0)+
 (end?pBtn(tr("Practicar","Praticar","Practice"),"card",({dns:"dns",dora:"dora",subnet:"mask",osi:"ping",tcp:"ping"})[diagId]):"")+'</div>'+
 '<details><summary>'+tr("Alternativa textual completa","Alternativa textual completa","Full text alternative")+'</summary>'+altIntro+
 '<ol>'+d.steps.map((s,i)=>'<li><b>'+frames[diagId][i]+'</b>'+(s[3].phase?' · '+pair(TCP_PHASES[s[3].phase]):"")+'<br>'+stepLine(s)+'</li>').join("")+'</ol></details>');
}
/* ---------- Comparisons ---------- */
function compareView(){
  const rows=[
    ["Service Desk N1",tr("Usuarios, tickets, Windows/AD/M365","Usuários, chamados, Windows/AD/M365","Users, tickets, Windows/AD/M365"),"R$ 2.500–3.200"],
    ["NOC N1",tr("Redes, monitoreo Zabbix, incidentes 24×7","Redes, monitoramento Zabbix, incidentes 24×7","Networks, Zabbix monitoring, 24×7 incidents"),"R$ 2.750–3.800"],
    ["SOC N1",tr("Alertas SIEM, phishing, respuesta inicial","Alertas SIEM, phishing, resposta inicial","SIEM alerts, phishing, initial response"),"R$ 3.500–5.500"]];
  const proto=[
    ["DNS",tr("Traduce nombres a IP","Traduz nomes para IP","Translates names to IPs"),"nslookup"],
    ["DHCP",tr("Asigna IP/máscara/gateway/DNS (DORA)","Atribui IP/máscara/gateway/DNS (DORA)","Assigns IP/mask/gateway/DNS (DORA)"),"ipconfig /all"],
    ["Gateway",tr("Siguiente salto fuera de la subred","Próximo salto fora da sub-rede","Next hop outside the subnet"),"route print"]];
  return title(tr("Comparativas","Comparativos","Comparisons"),tr("Salarios estimados Curitiba/remoto, no garantía","Salários estimados Curitiba/remoto, sem garantia","Estimated Curitiba/remote salaries, no guarantee"))+
    pCard("Service Desk vs NOC vs SOC",`<div class="card list">${rows.map(([a,b,c])=>`<div class="row"><span class="grow"><b>${a}</b><small>${b}</small></span><strong>${c}</strong></div>`).join("")}</div>
      <p>${tr("Ruta de Maick: entrar por SD/NOC N1 y especializarse en SOC. Pentesting es especialización posterior.","Rota do Maick: entrar por SD/NOC N1 e especializar-se em SOC. Pentesting é especialização posterior.","Maick's path: enter via SD/NOC N1, specialize in SOC. Pentesting comes later.")}</p>`)+
    pCard("DNS vs DHCP vs Gateway",proto.map(([a,b,c])=>button('<span class="grow"><b>'+a+'</b><small>'+b+'</small></span><code>'+c+'</code>'+icon("right",16),"card",a.toLowerCase(),"row")).join(""));
}

/* ---------- Modules 9-11 with assessed practice ---------- */
const DEEP=[
 {h:"AD / OU / GPO / Kerberos",b:["Bloqueos con evento 4740, herencia GPO, Block Inheritance vs Enforced, tickets Kerberos. Nunca pidas contraseñas.","Bloqueios com evento 4740, herança GPO, Block Inheritance vs Enforced, tickets Kerberos. Nunca peça senhas.","Lockouts via event 4740, GPO inheritance, Block Inheritance vs Enforced, Kerberos tickets. Never ask for passwords."],
  q:["Una GPO Enforced en el dominio y Block Inheritance en la OU: ¿quién gana?","GPO Enforced no domínio e Block Inheritance na OU: quem ganha?","Enforced GPO at domain, Block Inheritance on OU: who wins?"],opts:[["Enforced: se aplica igual","Enforced: aplica mesmo assim","Enforced: it still applies",1],["Block Inheritance siempre","Block Inheritance sempre","Block Inheritance always",0]]},
 {h:"Entra ID / MFA / Conditional Access",b:["MFA, políticas por riesgo/ubicación/dispositivo. Verificar identidad antes de restablecer métodos.","MFA, políticas por risco/local/dispositivo. Verificar identidade antes de redefinir métodos.","MFA, risk/location/device policies. Verify identity before resetting methods."],
  q:["Usuario pierde el teléfono con MFA. ¿Primer paso?","Usuário perde o celular com MFA. Primeiro passo?","User loses phone with MFA. First step?"],opts:[["Verificar identidad y revocar sesiones/métodos según política","Verificar identidade e revogar sessões/métodos conforme política","Verify identity, revoke sessions/methods per policy",1],["Desactivar MFA para siempre","Desativar MFA para sempre","Disable MFA forever",0,1]]},
 {h:"Microsoft 365 / MX SPF DKIM DMARC",b:["MX recibe, SPF autoriza remitentes, DKIM firma, DMARC decide política. 5.7.26 suele ser autenticación.","MX recebe, SPF autoriza remetentes, DKIM assina, DMARC decide política. 5.7.26 costuma ser autenticação.","MX receives, SPF authorizes senders, DKIM signs, DMARC sets policy. 5.7.26 is usually authentication."],
  q:["Correos salen pero caen en spam tras cambiar de proveedor. ¿Revisar?","E-mails saem mas caem em spam após trocar de provedor. Revisar?","Mail sends but lands in spam after provider change. Check?"],opts:[["SPF/DKIM/DMARC del dominio","SPF/DKIM/DMARC do domínio","Domain SPF/DKIM/DMARC",1],["El buzón del destinatario","A caixa do destinatário","Recipient mailbox",0]]},
 {h:"Firewall / Hardening",b:["Reglas mínimas, parches, servicios innecesarios apagados, cambios autorizados y registrados.","Regras mínimas, patches, serviços desnecessários desligados, mudanças autorizadas e registradas.","Least-privilege rules, patching, unused services off, authorized logged changes."],
  q:["Piden abrir RDP a internet «solo hoy». ¿Respuesta N1?","Pedem abrir RDP à internet «só hoje». Resposta N1?","Asked to open RDP to the internet “just today”. N1 answer?"],opts:[["No: VPN/jump host autorizado y escalar el pedido","Não: VPN/jump host autorizado e escalonar o pedido","No: authorized VPN/jump host, escalate the request",1],["Abrir y cerrar mañana","Abrir e fechar amanhã","Open it, close tomorrow",0,1]]},
 {h:"SOC / SIEM / Wazuh / MITRE",b:["Triaje de alertas, correlación de logs, MITRE ATT&CK, phishing sin abrir adjuntos.","Triagem de alertas, correlação de logs, MITRE ATT&CK, phishing sem abrir anexos.","Alert triage, log correlation, MITRE ATT&CK, phishing without opening attachments."],
  q:["Alerta: powershell -enc en un PC de oficina. ¿Acción?","Alerta: powershell -enc num PC de escritório. Ação?","Alert: powershell -enc on an office PC. Action?"],opts:[["Preservar evidencia, correlacionar y escalar a SOC","Preservar evidência, correlacionar e escalonar ao SOC","Preserve evidence, correlate, escalate to SOC",1],["Borrar el historial","Apagar o histórico","Delete the history",0,1]]},
 {h:"Entrevista SD/NOC (PT)",b:["Presentarte, explicar un diagnóstico con evidencia y cerrar documentando en portugués.","Apresentar-se, explicar um diagnóstico com evidência e fechar documentando em português.","Introduce yourself, explain a diagnosis with evidence, close documenting in Portuguese."],
  q:["«Como você diagnostica um usuário sem internet?» Mejor apertura:","«Como você diagnostica um usuário sem internet?» Melhor abertura:","“How do you diagnose a user without internet?” Best opening:"],opts:[["«Primeiro confirmo o alcance e coleto evidências com ipconfig /all…»","«Primeiro confirmo o alcance e coleto evidências com ipconfig /all…»","“Primeiro confirmo o alcance e coleto evidências com ipconfig /all…”",1],["«Reinicio tudo e vejo se volta.»","«Reinicio tudo e vejo se volta.»","“Reinicio tudo e vejo se volta.”",0]]}];
let deepStep=0,deepScore=0,deepCrit=false,deepMsg="";
function deep911View(){
  if(deepStep>=DEEP.length){
    const pct=Math.round(deepScore/DEEP.length*100),ok=pct>=80&&!deepCrit;
    return title(tr("Módulos 9–11 a fondo","Módulos 9–11 a fundo","Modules 9–11 in depth"),tr("Práctica evaluable","Prática avaliável","Assessed practice"))+
      pCard(tr("Resultado","Resultado","Result"),`<p><b>${pct}%</b> · ${deepCrit?tr("Error crítico de seguridad.","Erro crítico de segurança.","Critical safety error."):ok?tr("Aprobado.","Aprovado.","Passed."):tr("Refuerza y repite.","Reforce e repita.","Reinforce and retry.")}</p>
      <div class="actions">${pBtn(tr("Repetir","Repetir","Repeat"),"deep-reset")}${pBtn(tr("Ir a laboratorios","Ir aos laboratórios","Go to labs"),"go","labs")}</div>`);
  }
  const d=DEEP[deepStep];
  return title(tr("Módulos 9–11 a fondo","Módulos 9–11 a fundo","Modules 9–11 in depth"),`${deepStep+1}/${DEEP.length}`)+
    pCard(d.h,`<p>${pair(d.b)}</p><p><b>${pair(d.q)}</b></p>${deepMsg?`<p role="status">${deepMsg}</p>`:""}
      <div class="actions">${shuffled(d.opts.map((o,i)=>[o,i])).map(([o,i])=>pBtn(optText(o),"deep-pick",String(i))).join("")}</div>`);
}

/* ---------- Final exam: block bank, 80% global / 75% per block ---------- */
const FBLOCKS=[["fund","Fundamentos","Fundamentos","Fundamentals"],["trouble","Troubleshooting","Troubleshooting","Troubleshooting"],["shift","Turno NOC","Turno NOC","NOC shift"],["comm","Entrevista/documentación PT","Entrevista/documentação PT","PT interview/documentation"]];
const FINAL=[
 ["fund",["169.254.x.x indica…","169.254.x.x indica…","169.254.x.x means…"],[["APIPA sin DHCP","APIPA sem DHCP","APIPA, no DHCP",1],["IP pública","IP público","Public IP",0],["DNS caído seguro","DNS caído com certeza","DNS surely down",0]]],
 ["fund",["NXDOMAIN significa…","NXDOMAIN significa…","NXDOMAIN means…"],[["El nombre no existe","O nome não existe","Name does not exist",1],["Internet caída","Internet caída","Internet down",0],["Contraseña vencida","Senha vencida","Password expired",0]]],
 ["fund",["Un /26 tiene hosts útiles…","Um /26 tem hosts úteis…","A /26 has usable hosts…"],[["62","62","62",1],["64","64","64",0],["30","30","30",0]]],
 ["fund",["DHCP DORA orden correcto:","Ordem correta do DORA:","Correct DORA order:"],[["Discover Offer Request ACK","Discover Offer Request ACK","Discover Offer Request ACK",1],["Offer Discover ACK Request","Offer Discover ACK Request","Offer Discover ACK Request",0]]],
 ["fund",["Puerto DNS clásico:","Porta clássica DNS:","Classic DNS port:"],[["53 UDP/TCP","53 UDP/TCP","53 UDP/TCP",1],["80","80","80",0],["3389","3389","3389",0]]],
 ["trouble",["Gateway responde, nombre no, IP pública sí. ¿Fallo?","Gateway responde, nome não, IP público sim. Falha?","Gateway replies, name fails, public IP works. Fault?"],[["DNS","DNS","DNS",1],["Enlace físico","Enlace físico","Physical link",0],["AD","AD","AD",0]]],
 ["trouble",["Ping gateway falla, servicio TCP responde. Conclusión:","Ping gateway falha, serviço TCP responde. Conclusão:","Gateway ping fails, TCP service works. Conclusion:"],[["ICMP puede estar filtrado","ICMP pode estar filtrado","ICMP may be filtered",1],["Red caída seguro","Rede caída com certeza","Network surely down",0],["Cerrar ticket","Fechar chamado","Close ticket",0,1]]],
 ["trouble",["Un usuario sin red, resto bien. ¿Primera prueba?","Um usuário sem rede, resto bem. Primeiro teste?","One user offline, rest fine. First test?"],[["ipconfig /all, enlace y alcance","ipconfig /all, enlace e alcance","ipconfig /all, link and scope",1],["Reiniciar el core","Reiniciar o core","Restart the core",0,1]]],
 ["trouble",["Outlook web ok, cliente no envía. ¿Mirar?","Outlook web ok, cliente não envia. Olhar?","Outlook web ok, client cannot send. Check?"],[["Perfil/SMTP/autenticación del cliente","Perfil/SMTP/autenticação do cliente","Client profile/SMTP/auth",1],["MX del dominio seguro","MX do domínio com certeza","Domain MX for sure",0]]],
 ["trouble",["Wi-Fi conectado sin internet, cable funciona. ¿Sospecha?","Wi-Fi conectado sem internet, cabo funciona. Suspeita?","Wi-Fi connected no internet, cable works. Suspect?"],[["AP/VLAN/DHCP inalámbrico","AP/VLAN/DHCP sem fio","AP/VLAN/wireless DHCP",1],["Contraseña AD","Senha AD","AD password",0]]],
 ["shift",["P1 sucursal: primer paso NOC","P1 filial: primeiro passo NOC","Branch P1: first NOC step"],[["Alcance, impacto y correlación Zabbix","Alcance, impacto e correlação Zabbix","Scope, impact, Zabbix correlation",1],["Reiniciar todo","Reiniciar tudo","Restart everything",0,1]]],
 ["shift",["Antes de desbloquear AD:","Antes de desbloquear AD:","Before unlocking AD:"],[["Verificar identidad y causa 4740","Verificar identidade e causa 4740","Verify identity and 4740 cause",1],["Pedir contraseña","Pedir senha","Ask password",0,1]]],
 ["shift",["Piden admin permanente para un usuario. ¿Respuesta?","Pedem admin permanente para um usuário. Resposta?","Permanent admin requested for a user. Answer?"],[["Elevación temporal autorizada, no permanente","Elevação temporária autorizada, não permanente","Authorized temporary elevation, not permanent",1],["Concederlo","Conceder","Grant it",0,1]]],
 ["shift",["Cierre correcto de incidente:","Fechamento correto de incidente:","Correct incident closure:"],[["Causa, evidencia, verificación y comunicación","Causa, evidência, verificação e comunicação","Cause, evidence, verification, communication",1],["«Ok» y cerrar","«Ok» e fechar","“Ok” and close",0]]],
 ["shift",["Alerta SIEM crítica de noche:","Alerta SIEM crítica à noite:","Critical SIEM alert at night:"],[["Contener según procedimiento y escalar con logs","Conter conforme procedimento e escalonar com logs","Contain per procedure, escalate with logs",1],["Borrar logs","Apagar logs","Delete logs",0,1]]],
 ["comm",["Handover PT correcto empieza…","Handover PT correto começa…","Correct PT handover starts…"],[["«Incidente P1 em andamento, evidências coletadas…»","«Incidente P1 em andamento, evidências coletadas…»","“Incidente P1 em andamento, evidências coletadas…”",1],["«Acho que resolveu, tchau.»","«Acho que resolveu, tchau.»","“Acho que resolveu, tchau.”",0]]],
 ["comm",["Comunicar impacto al cliente en PT:","Comunicar impacto ao cliente em PT:","Communicate impact to customer in PT:"],[["«A filial está sem conectividade; já escalonamos e atualizo em 30 min.»","«A filial está sem conectividade; já escalonamos e atualizo em 30 min.»","“A filial está sem conectividade; já escalonamos e atualizo em 30 min.”",1],["«Não sei, espera aí.»","«Não sei, espera aí.»","“Não sei, espera aí.”",0]]],
 ["comm",["Documentar solución: mínimo…","Documentar solução: mínimo…","Documenting a fix: minimum…"],[["Síntoma, causa, acción, verificación","Sintoma, causa, ação, verificação","Symptom, cause, action, verification",1],["Solo «resuelto»","Só «resolvido»","Only “resolved”",0]]],
 ["comm",["Entrevista: «Por que NOC?» Mejor respuesta:","Entrevista: «Por que NOC?» Melhor resposta:","Interview: “Why NOC?” Best answer:"],[["Monitoreo, diagnóstico con evidencia y operación 24×7","Monitoramento, diagnóstico com evidência e operação 24×7","Monitoring, evidence-based diagnosis, 24×7 operations",1],["Porque pagan y ya","Porque pagam e pronto","Just for the pay",0]]],
 ["comm",["Escalar a N2 exige…","Escalonar ao N2 exige…","Escalating to N2 requires…"],[["Evidencia, alcance, pruebas hechas e impacto","Evidência, alcance, testes feitos e impacto","Evidence, scope, tests done, impact",1],["Solo reenviar el ticket","Só reenviar o chamado","Just forward the ticket",0]]]];
let fStep=0,fByBlock={},fCrit=false;
function finalexamView(){
  if(fStep>=FINAL.length){
    const rows=FBLOCKS.map(([id,es,pt,en])=>{const n=FINAL.filter(f=>f[0]===id).length;const pct=Math.round((fByBlock[id]||0)/n*100);return [tr(es,pt,en),pct]});
    const good=Object.values(fByBlock).reduce((a,b)=>a+b,0),pct=Math.round(good/FINAL.length*100);
    const ok=pct>=80&&rows.every(r=>r[1]>=75)&&!fCrit;
    return title(tr("Examen final NOC","Exame final NOC","NOC final exam"),tr("Veredicto","Veredito","Verdict"))+
      pCard(ok?tr("Prueba teórica NOC superada","Prova teórica NOC aprovada","NOC theory test passed"):tr("Aún no: refuerza los bloques débiles","Ainda não: reforce os blocos fracos","Not yet: reinforce weak blocks"),
      rubricBars(rows)+`<p><b>${pct}%</b> · ${tr("80% global, 75% por bloque, errores críticos reprueban. Aprobar no garantiza empleo.","80% geral, 75% por bloco, erros críticos reprovam. Aprovar não garante emprego.","80% overall, 75% per block, critical errors fail. Passing does not guarantee a job.")}</p>
      <div class="actions">${pBtn(tr("Repetir examen","Repetir exame","Retake exam"),"f-reset")}</div>`);
  }
  const f=FINAL[fStep],blk=FBLOCKS.find(b=>b[0]===f[0]);
  return title(tr("Examen final NOC","Exame final NOC","NOC final exam"),`${tr(blk[1],blk[2],blk[3])} · ${tr("sin pistas","sem dicas","no hints")} · ${fStep+1}/${FINAL.length}`)+pCard(pair(f[1]),
    `<div class="actions">${shuffled(f[2].map((o,i)=>[o,i])).map(([o,i])=>pBtn(optText(o),"f-pick",String(i))).join("")}</div>`);
}

/* ---------- Readiness semaphore ---------- */
function readyView(){
  const p=parityState();
  const labsDone=Object.keys(s.portfolio||{}).length;
  const rows=[
    [tr("Ruta principal (dominio demostrado)","Trilha principal (domínio demonstrado)","Main path (demonstrated mastery)"),Progress.percent(s)],
    [tr("Laboratorios verificados","Laboratórios verificados","Verified labs"),Math.round(labsDone*100/Labs.ids.length)],
    ["WorkShift",p.done.workshift?100:0],["Customer LAB",p.done.customer?100:0],
    ["NOC Live",p.done.noclive?100:0],[tr("Examen final","Exame final","Final exam"),p.done.finalexam?100:0],
    [tr("Entrevista PT","Entrevista PT","PT interview"),p.done.interviewpt?100:0]];
  const avg=Math.round(rows.reduce((a,r)=>a+r[1],0)/rows.length);
  const green=avg>=80 && Progress.unlocked(s) && !!p.done.finalexam;
  const light=green?"🟢":avg>=45?"🟡":"🔴";
  return title(tr("¿Listo para trabajar?","Pronto para trabalhar?","Ready to work?"),tr("Evidencias, no XP","Evidências, não XP","Evidence, not XP"))+
    pCard(`${light} ${avg}%`,rubricBars(rows)+
    `<p>${green?tr("Semáforo verde: postula a SD/NOC N1 en paralelo.","Semáforo verde: candidate-se a SD/NOC N1 em paralelo.","Green light: apply to SD/NOC N1 in parallel."):tr("Sigue la ruta; postula igual a vagas de entrada para medir el mercado, sin soltar tu ingreso actual.","Siga a trilha; candidate-se mesmo assim a vagas de entrada para medir o mercado, sem largar sua renda atual.","Keep going; still apply to entry jobs to test the market, without dropping current income.")}</p>`);
}

/* ---------- Application plan ---------- */
const APPLY=[
 ["Currículo PT de una página con proyectos simulados identificados","Currículo PT de uma página com projetos simulados identificados","One-page PT résumé with simulated projects labeled"],
 ["LinkedIn y Gupy actualizados (Curitiba/remoto, turnos 12×36)","LinkedIn e Gupy atualizados (Curitiba/remoto, escala 12×36)","LinkedIn and Gupy updated (Curitiba/remote, 12×36 shifts)"],
 ["Portafolio GitHub con NExys y casos documentados","Portfólio GitHub com NExys e casos documentados","GitHub portfolio with NExys and documented cases"],
 ["Aplicar a 5 vagas de entrada esta semana","Candidatar-se a 5 vagas de entrada esta semana","Apply to 5 entry jobs this week"],
 ["Registrar cada postulación y respuesta","Registrar cada candidatura e resposta","Log every application and reply"],
 ["Ensayar entrevista PT 2× por semana","Treinar entrevista PT 2× por semana","Practice PT interview twice a week"],
 ["No renunciar sin oferta firme firmada","Não pedir demissão sem oferta firme assinada","Do not resign without a signed firm offer"]];
function applyPlanView(){
  const p=parityState();
  return title(tr("Plan de postulación","Plano de candidatura","Application plan"),"Curitiba / remoto · SD + NOC N1")+
    `<section class="card list">${APPLY.map((a,i)=>button(`<span class="grow"><b>${p.checks[i]?"✓ ":""}${pair(a)}</b></span>${icon(p.checks[i]?"check":"right",17)}`,"apply-check",String(i),"row")).join("")}</section>`+
    pCard(tr("Regla","Regra","Rule"),`<p>${tr("Postular mide el mercado; estudiar crea la competencia. Ambas en paralelo, ingreso actual protegido.","Candidatar-se mede o mercado; estudar cria a competência. Ambos em paralelo, renda atual protegida.","Applying tests the market; studying builds competence. Both in parallel, current income protected.")}</p>`);
}

/* ---------- PT interview ---------- */
const INTPT=[
 {q:"Como você diagnostica um usuário que diz «estou sem internet»?",tr:"¿Cómo diagnosticas a un usuario que dice «no tengo internet»?",opts:[["Confirmo alcance, coleto ipconfig /all e testo gateway/DNS com evidências.","Confirmo alcance, coleto ipconfig /all e testo gateway/DNS com evidências.","Confirmo alcance, coleto ipconfig /all e testo gateway/DNS com evidências.",1],["Reinicio tudo primeiro.","Reinicio tudo primeiro.","Reinicio tudo primeiro.",0]]},
 {q:"O que você faz se não sabe resolver um chamado?",tr:"¿Qué haces si no sabes resolver un ticket?",opts:[["Registro evidências, consulto a base e escalono com contexto.","Registro evidências, consulto a base e escalono com contexto.","Registro evidências, consulto a base e escalono com contexto.",1],["Fecho o chamado.","Fecho o chamado.","Fecho o chamado.",0,1]]},
 {q:"Como você lida com um cliente irritado?",tr:"¿Cómo tratas a un cliente enfadado?",opts:[["Empatia, impacto, próximo passo e prazo de atualização.","Empatia, impacto, próximo passo e prazo de atualização.","Empatia, impacto, próximo passo e prazo de atualização.",1],["Prometo solução em 5 minutos.","Prometo solução em 5 minutos.","Prometo solução em 5 minutos.",0]]},
 {q:"Qual a diferença entre DNS e DHCP?",tr:"¿Cuál es la diferencia entre DNS y DHCP?",opts:[["DNS traduz nomes; DHCP atribui configuração de rede.","DNS traduz nomes; DHCP atribui configuração de rede.","DNS traduz nomes; DHCP atribui configuração de rede.",1],["São a mesma coisa.","São a mesma coisa.","São a mesma coisa.",0]]},
 {q:"Você pode trabalhar em escala 12×36 noturna?",tr:"¿Puedes trabajar en escala 12×36 nocturna?",opts:[["Sim, tenho disponibilidade e organizo meu descanso.","Sim, tenho disponibilidade e organizo meu descanso.","Sim, tenho disponibilidade e organizo meu descanso.",1],["Não sei, talvez.","Não sei, talvez.","Não sei, talvez.",0]]},
 {q:"Por que você quer entrar em NOC/Service Desk?",tr:"¿Por qué quieres entrar en NOC/Service Desk?",opts:[["Quero operar, diagnosticar com evidências e crescer para SOC.","Quero operar, diagnosticar com evidências e crescer para SOC.","Quero operar, diagnosticar com evidências e crescer para SOC.",1],["Só pelo salário.","Só pelo salário.","Só pelo salário.",0]]}];
let iStep=0,iScore=0,iCrit=false;
function interviewPtView(){
  if(iStep>=INTPT.length){
    const pct=Math.round(iScore/INTPT.length*100),ok=pct>=80&&!iCrit;
    return title(tr("Entrevista PT","Entrevista PT","PT interview"),tr("Resultado","Resultado","Result"))+pCard(tr("Resultado","Resultado","Result"),
      `<p><b>${pct}%</b> · ${ok?tr("Listo para entrevista real; practica en voz alta.","Pronto para entrevista real; pratique em voz alta.","Ready for a real interview; practice aloud."):tr("Repite en voz alta, en portugués.","Repita em voz alta, em português.","Retry aloud, in Portuguese.")}</p>
       <div class="actions">${pBtn(tr("Repetir","Repetir","Repeat"),"i-reset")}</div>`);
  }
  const q=INTPT[iStep];
  return title(tr("Entrevista PT","Entrevista PT","PT interview"),`${iStep+1}/${INTPT.length}`)+pCard(esc(q.q),
    `${s.lang==="es"?`<small>${esc(q.tr)}</small>`:""}<div class="actions">${shuffled(q.opts.map((o,i)=>[o,i])).map(([o,i])=>pBtn(optText(o),"i-pick",String(i))).join("")}</div>`);
}


/* ---------- Automation module ---------- */
function automationView(){
  const code=(t,c)=>`<details class="card"><summary>${t}</summary><pre class="terminal">${esc(c)}</pre></details>`;
  return title(tr("Automatización","Automação","Automation"),tr("Python · Bash · PowerShell para logs","Python · Bash · PowerShell para logs","Python · Bash · PowerShell for logs"))+
   pCard(tr("Idea central","Ideia central","Core idea"),`<p>${tr("Automatizar es repetir un diagnóstico seguro: leer sin modificar, contar, agrupar por servicio y escribir un resumen. El log original es evidencia: nunca se borra ni se edita.","Automatizar é repetir um diagnóstico seguro: ler sem modificar, contar, agrupar por serviço e escrever um resumo. O log original é evidência: nunca se apaga nem edita.","Automation repeats a safe diagnosis: read without modifying, count, group by service and write a summary. The original log is evidence: never delete or edit it.")}</p>`)+
   code("Python",`from collections import Counter
errores = [l for l in open("app.log") if "ERROR" in l]
print(len(errores), Counter(l.split()[2] for l in errores).most_common(1))`)+
   code("Bash",`grep -c ERROR app.log
grep ERROR app.log | awk '{print $3}' | sort | uniq -c | sort -nr | head`)+
   code("PowerShell",`Select-String -Path app.log -Pattern ERROR | Measure-Object
Get-Content app.log | Select-String ERROR | Group-Object { ($_ -split ' ')[2] }`)+
   pCard(tr("Error frecuente","Erro frequente","Common mistake"),`<p>${tr("Automatizar antes de entender: si el conteo manual no cuadra, el script solo produce errores más rápido. Primero inspecciona y cuenta a mano.","Automatizar antes de entender: se a contagem manual não bate, o script só produz erros mais rápido. Primeiro inspecione e conte à mão.","Automating before understanding: if the manual count is wrong, the script only produces errors faster. Inspect and count by hand first.")}</p>
   <div class="actions">${button(icon("labs")+tr("Laboratorio de automatización","Laboratório de automação","Automation lab"),"lab","auto")}</div>`);
}

/* ---------- Audit: module 0-11 matrix ---------- */
function auditView(){
  const p=parityState();
  const mods=[
    ["0",tr("Fundamentos","Fundamentos","Fundamentals"),"✓"],["1","Redes I","✓"],["2","Redes II","✓"],
    ["3","Windows","✓"],["4","Linux","✓"],["5",tr("Infraestructura","Infraestrutura","Infrastructure"),"✓"],
    ["6",tr("Observabilidad/Zabbix","Observabilidade/Zabbix","Observability/Zabbix"),"✓"],
    ["7",tr("Operaciones NOC","Operações NOC","NOC operations"),p.done.noclive?"✓":"◐"],
    ["8",tr("Automatización","Automação","Automation"),s.portfolio.auto?"✓":"◐"],
    ["9",tr("Identidad y soporte","Identidade e suporte","Identity and support"),p.done.deep911?"✓":"◐"],
    ["10",tr("Seguridad operativa","Segurança operacional","Operational security"),p.done.deep911?"✓":"◐"],
    ["11",tr("Empleo","Emprego","Employment"),p.done.interviewpt?"✓":"◐"]];
  const rows=[
    ["WorkShift / Customer LAB / NOC Live","✓"],[tr("Diagramas vivos y comparativas","Diagramas vivos e comparativos","Live diagrams and comparisons"),"✓"],
    [tr("Semáforo y plan de postulación","Semáforo e plano de candidatura","Semaphore and application plan"),"✓"],
    ["ES / PT / EN","✓"],
    [tr("Sincronización entre dispositivos","Sincronização entre dispositivos","Cross-device sync"),tr("Pendiente","Pendente","Pending")],
    [tr("Persistencia JSON versionada + respaldo/restauración","Persistência JSON versionada + backup/restauração","Versioned JSON persistence + backup/restore"),"✓"],
    ["SQLite (rusqlite)",tr("Diseño listo, sin añadir hasta poder compilar y verificar","Desenho pronto, sem adicionar até poder compilar e verificar","Design ready, not added until it can be compiled and verified")],
    [tr("Paridad lección por lección con la web","Paridade aula por aula com a web","Lesson-by-lesson web parity"),tr("En curso","Em andamento","In progress")]];
  return title(tr("Auditoría y cobertura","Auditoria e cobertura","Audit and coverage"),tr("Paridad web → nativo, sin maquillaje","Paridade web → nativo, sem maquiagem","Web → native parity, no makeup"))+
    `<section class="card list"><h2>${tr("Camino a NOC · módulos 0–11","Camino a NOC · módulos 0–11","Path to NOC · modules 0–11")}</h2>${mods.map(([n,a,b])=>`<div class="row"><span class="tile">${n}</span><span class="grow"><b>${a}</b></span><strong>${b}</strong></div>`).join("")}</section>`+
    `<section class="card list">${rows.map(([a,b])=>`<div class="row"><span class="grow"><b>${a}</b></span><strong>${b}</strong></div>`).join("")}</section>`+
    pCard(tr("Exportar evidencias","Exportar evidências","Export evidence"),`<div class="actions">${pBtn(tr("Exportar progreso JSON","Exportar progresso JSON","Export progress JSON"),"go","settings")}</div>`);
}

// A restore must never carry decisions from a different profile into this one.
function resetAcademy(){
  custStep=0;custScore=0;custCrit=false;custMsg="";
  nocVar=null;nocStep=0;nocScore=0;nocCrit=false;
  gStep=0;gScore=0;gMsg="";gHelp=false;
  diagId="dns";diagStep=0;deepStep=0;deepScore=0;deepCrit=false;deepMsg="";
  fStep=0;fByBlock={};fCrit=false;iStep=0;iScore=0;iCrit=false;
}

/* ---------- Actions ---------- */
// Hold the case open until the learner reads the feedback.

const coaching=[
 "La recuperación oficial protege la cuenta sin pedir secretos.|A recuperação oficial protege a conta sem pedir segredos.|Official recovery protects the account without soliciting secrets.",
 "Una página de prueba confirma si la cola correcta entregó el trabajo.|Uma página de teste confirma se a fila correta entregou o trabalho.|A test page confirms delivery by the right queue.",
 "Webmail permite seguir trabajando y aislar el fallo del cliente.|O webmail permite trabalhar e isolar a falha local.|Webmail preserves access and isolates client issues.",
 "Los intervalos regulares ayudan a correlacionar los registros del túnel.|Intervalos regulares ajudam a correlacionar logs do túnel.|Regular intervals help correlate tunnel logs.",
 "Una credencial antigua puede bloquear la cuenta de nuevo.|Uma credencial antiga pode bloquear a conta de novo.|Stale credentials can lock the account again.",
 "Varios equipos afectados apuntan a un componente compartido.|Várias máquinas afetadas sugerem um componente compartilhado.|Multiple affected devices suggest a shared dependency.",
 "El rechazo del receptor aporta evidencia sobre autenticación del dominio.|A rejeição indica problemas de autenticação do domínio.|The rejection provides evidence about domain authentication.",
 "Registra la aprobación del responsable para limitar y justificar el acceso.|Registre a aprovação do responsável para justificar e limitar o acesso.|Record owner approval to justify and limit access.",
 "Abrir el archivo aumenta el riesgo. Conserva el mensaje para análisis.|Abrir o arquivo aumenta o risco. Preserve a mensagem para análise.|Opening the file adds risk. Preserve the message for review.",
 "Una sede sin servicio tiene más impacto que un fallo individual.|Uma filial parada afeta mais pessoas que uma falha individual.|A branch outage affects more people than a single fault."
];
function explainChoice(a,v){
 const item=({"cust-pick":CUST[custStep],"noc-pick":NOCV[nocVar]?.steps[nocStep],"g-pick":GUIDED[gStep],"deep-pick":DEEP[deepStep],"i-pick":INTPT[iStep]})[a];
 if(!item)return false;
 const choice=item.opts[Number(v)],good=item.opts.find(o=>o[3]);
 const nocTrail=a==="noc-pick"?incidentTrail[nocVar][nocStep]:null;
 const reason=nocTrail?nocTrail[1]:a==="cust-pick"?coaching[custStep].split("|"):item.why||item.b||null;
 const nocExtra=nocTrail?'<p><b>'+tr("Frase profesional en portugués","Frase profissional em português","Professional phrase in Portuguese")+'</b><br><i>“'+esc(nocTrail[2][1])+'”</i></p><details><summary>'+tr("Ver traducción","Ver tradução","Show translation")+'</summary><p>'+esc(lang()===1?nocTrail[2][0]:pair(nocTrail[2]))+'</p></details>'+(lang()===0?"":'<details><summary>'+tr("Apoyo en español","Apoio em espanhol","Spanish support")+'</summary><p>'+esc(nocTrail[1][0])+'</p></details>'):"";

 const host=$("#main .card .actions");
 host.innerHTML='<div class="review-answer" role="status"><b>'+tr("Tu elección","Sua escolha","Your choice")+' · '+esc(optText(choice))+'</b><p>'+
 (choice[3]?tr("Correcto","Correto","Correct"):tr("Respuesta recomendada","Resposta recomendada","Recommended response")+" · "+esc(optText(good)))+'</p>'+
 (reason?'<p>'+esc(pair(reason))+'</p>':"")+nocExtra+'</div>'+pBtn(tr("Continuar","Continuar","Continue"),"continue-case","","primary");
 if(a==="cust-pick"&&choice[3]){
   host.querySelector(".review-answer").insertAdjacentHTML("beforeend",'<div class="ws-chat"><b>'+customerNotes[custStep][0]+'</b><p>'+esc(customerNotes[custStep][3])+'</p></div>');
 }
 host.querySelector("button").focus();
 return true;
}

function parityAction(a,v){
  if(a==="continue-case"){render();return true}
  if(["cust-pick","noc-pick","deep-pick","g-pick","i-pick"].includes(a))explainChoice(a,v);
  const done=(id,pts)=>{parityAward(id,pts);save()};
  if(a.startsWith("ws-"))return wsAct(a,v);
  if(a==="cust-reset"){custStep=0;custScore=0;custCrit=false;custMsg="";render(false);return true}
  if(a==="cust-pick"){const o=CUST[custStep].opts[Number(v)];if(o[3])custScore++;if(o[4])custCrit=true;custStep++;if(custStep>=CUST.length&&!custCrit&&custScore/CUST.length>=0.8)done("customer",60);else save();return true}
  if(a==="noc-var"){nocVar=v;nocStep=0;nocScore=0;nocCrit=false;render(false);return true}
  if(a==="noc-reset"){nocVar=null;nocStep=0;nocScore=0;nocCrit=false;render(false);return true}
  if(a==="noc-pick"){const o=NOCV[nocVar].steps[nocStep].opts[Number(v)];if(o[3])nocScore++;if(o[4])nocCrit=true;nocStep++;if(nocStep>=NOCV[nocVar].steps.length&&!nocCrit&&nocScore/NOCV[nocVar].steps.length>=0.8)done("noclive",60);else save();return true}
  if(a==="g-reset"){gStep=0;gScore=0;gMsg="";gHelp=false;render(false);return true}
  if(a==="g-help"){gHelp=true;render(false);return true}
  if(a==="g-pick"){const g=GUIDED[gStep],o=g.opts[Number(v)];gMsg="";if(o[3])gScore++;gStep++;gHelp=false;if(gStep>=GUIDED.length&&gScore/GUIDED.length>=0.8)done("guided",40);else save();return true}
  /* Diagrams are exploration only: no XP, no save, step always in range. */
  if(a==="diag-pick"){if(DIAGRAMS[v]){diagId=v;diagStep=0}render(false);return true}
  if(a==="diag-jump"){diagStep=diagClamp(diagId,v);render(false);return true}
  if(a==="diag-next"){diagStep=diagClamp(diagId,diagStep+1);render(false);return true}
  if(a==="diag-prev"){diagStep=diagClamp(diagId,diagStep-1);render(false);return true}
  if(a==="diag-reset"){diagStep=0;render(false);return true}
  if(a==="deep-reset"){deepStep=0;deepScore=0;deepCrit=false;render(false);return true}
  if(a==="deep-pick"){const o=DEEP[deepStep].opts[Number(v)];if(o[3])deepScore++;if(o[4])deepCrit=true;deepStep++;if(deepStep>=DEEP.length&&!deepCrit&&deepScore/DEEP.length>=0.8)done("deep911",60);else save();return true}
  if(a==="f-reset"){fStep=0;fByBlock={};fCrit=false;render(false);return true}
  if(a==="f-pick"){const f=FINAL[fStep],o=f[2][Number(v)];if(o[3])fByBlock[f[0]]=(fByBlock[f[0]]||0)+1;if(o[4])fCrit=true;fStep++;
    if(fStep>=FINAL.length){const good=Object.values(fByBlock).reduce((x,y)=>x+y,0);const blocksOk=FBLOCKS.every(([id])=>(fByBlock[id]||0)/FINAL.filter(x=>x[0]===id).length>=0.75);
      if(good/FINAL.length>=0.8&&blocksOk&&!fCrit)done("finalexam",100);else save()}else save();
    render(false);return true}
  if(a==="apply-check"){const p=parityState();p.checks[v]=!p.checks[v];save();render(false);return true}
  if(a==="i-reset"){iStep=0;iScore=0;iCrit=false;render(false);return true}
  if(a==="i-pick"){const o=INTPT[iStep].opts[Number(v)];if(o[3])iScore++;if(o[4])iCrit=true;iStep++;if(iStep>=INTPT.length&&!iCrit&&iScore/INTPT.length>=0.8)done("interviewpt",50);else save();return true}
  return false;
}
globalThis.ParityData={WS,CUST,NOCV,GUIDED,DIAGRAMS,DEEP,FINAL,FBLOCKS,APPLY,INTPT,incidentTrail};
