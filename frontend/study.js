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
    $("#feedback"+i).innerHTML=`<p class="${good[i]?'ok':'warn'}">${good[i]?tr("✓ Correcto.","✓ Correto."):tr("Revisa esta decisión.","Revise esta decisão.")} ${good[i]?"":esc(pair(q.options[q.answer]))+" · "}${esc(pair(q.feedback))}</p>`;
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
const fieldCases={
 "fund-hw": [
  "CPU 18 % · RAM 97 % · disco 93 %",
  "¿Comprarías otra CPU?",
  "La memoria está casi llena. Si Windows mueve páginas al disco, cambiar de ventana puede tardar aunque la CPU esté libre. Compara memoria y paginación antes y después de cerrar una aplicación de prueba."
 ],
 "fund-files": [
  "C:\\\\Ventas\\\\hoy.csv ≠ C:\\\\Temp\\\\hoy.csv",
  "¿Por qué aparece un informe antiguo?",
  "Dos archivos pueden tener el mismo nombre. Compara la ruta completa, la fecha y el tamaño. Abre el archivo esperado y confirma el último registro sin sobrescribir el original."
 ],
 "fund-diag": [
  "PC A → impresora ✗ · PC B → impresora ✓",
  "¿Qué variable aislarías?",
  "La impresora funciona desde B. Compara en A la cola seleccionada y el estado del trabajo. Cambia una sola cosa y repite la misma impresión desde A."
 ],
 "win-user": [
  "Grupo Ventas · lectura ✓ · edición ✗",
  "¿Hace falta ser administrador?",
  "Leer y modificar son permisos distintos. Revisa el acceso efectivo y la aprobación del propietario. Prueba el cambio con la cuenta afectada y un documento de prueba."
 ],
 "win-process": [
  "Editor: sin respuesta · disco activo",
  "¿Terminarías el proceso?",
  "Una ventana congelada puede seguir guardando. Comprueba actividad, espera y pregunta por cambios sin guardar. Tras una recuperación autorizada, comprueba que el documento correcto se abre."
 ],
 "win-service": [
  "Get-Service Spooler → Stopped",
  "¿Basta con iniciar el servicio?",
  "Stopped indica el estado actual, no la causa. Revisa eventos y dependencias. Si el procedimiento permite iniciarlo, verifica Running y una impresión de prueba."
 ],
 "win-print": [
  "Cola: 6 trabajos · primero en error",
  "¿Vaciarías la cola completa?",
  "Eliminar la cola afecta a otras personas. Identifica el trabajo bloqueado y pide permiso antes de retirarlo. Comprueba que el siguiente trabajo sale en el dispositivo correcto."
 ],
 "win-cmd": [
  "Gateway 4/4 · portal.test → timeout",
  "¿Qué prueba falta?",
  "La puerta responde, pero solo has probado la red local. Compara la consulta DNS y la conexión al servicio. Registra nombre, destino, hora y resultado."
 ],
 "net-ip": [
  "10.0.0.20/24 → 10.0.1.20",
  "¿Qué dirección busca ARP?",
  "Sin rutas adicionales, el destino queda fuera del segmento. El equipo busca la MAC de la puerta local. La IP de destino sigue siendo 10.0.1.20."
 ],
 "net-subnet": [
  "192.168.1.70/26",
  "¿Puede usar .63 como puerta local?",
  "El bloque mide 64 direcciones. .70 pertenece al rango .64–.127, con hosts .65–.126. .63 es la difusión del bloque anterior."
 ],
 "net-dhcp": [
  "Discover × 3 · sin Offer · 169.254.8.4",
  "¿Está caído el servidor?",
  "El cliente no recibió una oferta. También puede fallar el enlace, la VLAN o el relay. Compara otro equipo del mismo segmento y confirma una concesión válida al repetir."
 ],
 "net-dns": [
  "portal.test → NXDOMAIN · IP responde",
  "¿Es un tiempo de espera?",
  "NXDOMAIN es una respuesta del resolvedor. Revisa el nombre completo y qué DNS respondió. Un timeout significa que no obtuviste respuesta a tiempo. Verifica de nuevo por nombre."
 ],
 "net-wifi": [
  "SSID visible · una sala afectada",
  "¿Es una caída de internet?",
  "Ver la red no demuestra que completes la asociación. Compara señal, acceso y dirección IP dentro y fuera de la sala. Repite la misma tarea en ambos puntos."
 ],
 "net-vpn": [
  "VPN conectada · intranet inaccesible",
  "¿El túnel garantiza acceso?",
  "El túnel no garantiza una ruta ni DNS interno. Compara la resolución del nombre y la ruta al destino autorizado. Prueba el recurso real con la VPN activa."
 ],
 "corp-ad": [
  "4740 · origen PHONE-02 · cada 10 min",
  "¿Por qué vuelve el bloqueo?",
  "El evento registra el bloqueo. La periodicidad sugiere un cliente con credenciales antiguas. Confirma identidad, revisa el origen y observa si se repite tras la corrección."
 ],
 "corp-mfa": [
  "Tres solicitudes sin inicio de sesión",
  "¿Qué debe hacer la persona?",
  "Rechazar las solicitudes y avisar por el canal oficial. Nunca pidas el código. Registra horas y cuenta afectada, escala y confirma que el equipo responsable recibió el caso."
 ],
 "corp-m365": [
  "Cuenta activa · Exchange sin asignar",
  "¿Reinstalarías Office?",
  "Una cuenta válida no garantiza el servicio de correo. Comprueba licencia y aprovisionamiento. Tras la asignación aprobada, valida el buzón en la web."
 ],
 "corp-outlook": [
  "Web recibe 09:42 · escritorio 08:10",
  "¿Dónde empezarías?",
  "El mensaje llegó al servidor. Comprueba el modo sin conexión y la sincronización local. Verifica que el mismo mensaje aparezca en ambos clientes."
 ],
 "corp-remote": [
  "Teams · compartir pantalla ≠ ceder control",
  "¿Qué autorizó la persona?",
  "Ver la pantalla no implica permiso para intervenir. Delimita la tarea, pide consentimiento y oculta datos privados. Al terminar, confirma que la sesión quedó cerrada."
 ],
 "desk-itil": [
  "Alta de acceso o acceso que dejó de funcionar",
  "¿Incidente o solicitud?",
  "Pedir acceso nuevo sigue un flujo de autorización. Perder un acceso que funcionaba puede ser un incidente. Pregunta cuándo funcionó por última vez y registra el alcance."
 ],
 "desk-sla": [
  "09:05 + 15 min → 09:20",
  "¿Qué prometes al usuario?",
  "Si el acuerdo mide primera respuesta, 09:20 es el límite para responder. Comunica impacto, responsable y próxima actualización. La hora de reparación aún es desconocida."
 ],
 "desk-talk": [
  "“Preciso disso agora!”",
  "¿Cómo respondes sin inventar un plazo?",
  "“Entendo o impacto. Quantas pessoas estão sem acesso? Volto até as 14h30 com uma atualização.” Reconoces el problema, mides alcance y prometes una comunicación verificable."
 ],
 "desk-record": [
  "HTTP 503 · 12 afectados · N2 acepta",
  "¿Puedes cerrar el ticket?",
  "N2 asumió la investigación. Conserva hora, sede, error y responsable. Cierra solo cuando el servicio se recupere y el usuario confirme la operación."
 ],
 "linux-infra": [
  "Aplicación 503 · base de datos sin respuesta",
  "¿Qué dependencia revisarías?",
  "El frontal puede responder con un error si falla un servicio interno. Correlaciona horarios y registros. Tras la recuperación, comprueba una operación completa desde el cliente."
 ],
 "linux-shell": [
  "pwd → /home/n1 · informe en /srv/turno",
  "¿Por qué no aparece con ls?",
  "Sin una ruta, ls muestra el directorio actual. Usa ls -l /srv/turno para comprobar el archivo y sus permisos antes de leerlo."
 ],
 "linux-perms": [
  "-rwxr-xr-- · ana · soporte",
  "¿Puede escribir el grupo?",
  "Separa rwx, r-x y r--. El grupo tiene lectura y ejecución, sin escritura. Confirma propietario, pertenencia y permisos efectivos antes de solicitar cambios."
 ],
 "linux-systemd": [
  "active (running) · HTTP 503",
  "¿Está sano el servicio?",
  "El proceso existe, pero la petición falla. Revisa los eventos de la unidad y el estado de sus dependencias. Verifica la respuesta esperada desde la aplicación."
 ],
 "auto-pipe": [
  "Get-Service ",
  "¿Cómo encuentras servicios detenidos?",
  "PowerShell entrega objetos. Filtra por la propiedad Status con Where-Object Status -eq 'Stopped'. Comprueba una muestra antes de usar la lista para decidir acciones."
 ],
 "auto-if": [
  "3 equipos · 2 responden · 1 timeout",
  "¿Qué debe mostrar el resumen?",
  "Reinicia el resultado para cada equipo. Cuenta los fallos por separado y comprueba que éxitos más fallos sean tres. Un timeout merece registro, no una causa inventada."
 ],
 "auto-check": [
  "-WhatIf → 25 cambios · esperabas 2",
  "¿Continuarías?",
  "Detén la operación y revisa el filtro. La vista previa solo funciona en comandos compatibles. Comprueba que el conjunto final contiene exactamente los dos objetivos autorizados."
 ],
 "ops-baseline": [
  "p95 habitual 180 ms → actual 2,8 s",
  "¿Todos esperan 2,8 segundos?",
  "El percentil describe un umbral de la distribución, no el promedio. Compara ventanas y volumen similares, revisa errores y confirma que el p95 vuelve al rango habitual."
 ],
 "ops-change": [
  "14:00 despliegue · 14:03 errores",
  "¿El cambio es la causa?",
  "La cercanía temporal es una pista. Compara instancias modificadas y sin modificar. Si se cumple el criterio acordado, coordina la reversión y vuelve a medir."
 ],
 "ops-restore": [
  "Copia 09:00 · caída 10:30 · RPO 1 h",
  "¿Cumple el objetivo?",
  "Si esa es la última copia recuperable, el hueco es de 90 minutos. Supera el RPO en 30. El RTO mide otra cosa, el tiempo objetivo para restablecer el servicio."
 ],
 "soc-cia": [
  "Portal disponible · importes alterados",
  "¿Qué propiedad se afectó?",
  "La integridad. Poder entrar no garantiza que los datos sean correctos. Conserva los registros y compara una muestra con la fuente autorizada."
 ],
 "soc-phishing": [
  "Correo urgente · enlace de acceso inesperado",
  "¿Cómo verificas al remitente?",
  "No abras el enlace. Contacta por un canal conocido y reporta el mensaje según el procedimiento. Conserva la referencia del reporte para seguimiento."
 ],
 "soc-siem": [
  "15 fallos → 1 éxito · misma cuenta",
  "¿Confirma una intrusión?",
  "La secuencia necesita contexto. Correlaciona dispositivo, origen, hora y MFA. Conserva los eventos y escala lo que no pueda explicarse, sin presentar la sospecha como hecho."
 ],
 "soc-response": [
  "Alerta abierta · cambio de turno a las 18:00",
  "¿Qué necesita la siguiente persona?",
  "Entrega impacto, evidencia, acciones realizadas, responsable y próximo control. Pide acuse de recibo. La transferencia conserva el seguimiento y no cierra el incidente."
 ]
};
function caseStudy(l){
 const [signal,q,why]=fieldCases[l.id];
 return '<section class="card field-case" id="example"><div class="eyebrow">'+icon("ops")+tr("Caso práctico","Caso prático","Case study")+'</div>'+
 (lang()===0?'<p class="desk-note">'+esc(signal)+'</p><h2>'+esc(q)+'</h2>':'<p>'+esc(pair(l.job))+'</p>')+
 '<details><summary>'+tr("Ver el razonamiento","Ver o raciocínio","Show reasoning")+'</summary><p>'+esc(lang()===0?why:pair(l.how))+'</p></details></section>';
}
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
    ${q.options.map((o,j)=>`<label class="choice"><input type="radio" name="p${i}" value="${j}" required> ${esc(pair(o))}</label>`).join("")}
    <div id="pfeedback${i}"></div></fieldset>`).join("")}
   <button class="primary">${tr("Comprobar práctica","Verificar prática","Check practice")}</button></form>
   <div id="practice-result" role="status" tabindex="-1"></div></section>`;
}
function gradePractice(data){
  const def=Practices.defs[param];if(!def)return;
  const answers=def.questions.map((_,i)=>Number(data.get("p"+i)??-1));
  const r=Practices.grade(s,param,answers);
  save();sidebar();
  def.questions.forEach((q,i)=>{$("#pfeedback"+i).innerHTML=`<p class="${r.good[i]?'ok':'warn'}">${r.good[i]?"✓":"✗"} ${esc(pair(q.feedback))}</p>`});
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
    </section></div>`;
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
        [["why","Objetivo","Objetivo"],["how","Pasos","Passos"],["risk","Riesgo","Risco"],["verify","Verificación","Verificação"]].map(([key,es,pt])=>`<details><summary>${tr(es,pt)}</summary><p>${esc(pair(c[key]))}</p></details>`).join("")}</details>`).join("")}</div>`}`;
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
  if(a==="lesson-help"){lessonHelpMode=lessonHelpMode===v?"":v;render(false);return true}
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
