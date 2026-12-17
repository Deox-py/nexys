"use strict";
/* NExys parity module: ported from the web academy into the native app.
   WorkShift, Customer LAB, NOC Live Incident, guided sessions,
   modules 9-11, final exam and internal audit. Offline, no XP for browsing. */
const parityState=()=>{s.parity=s.parity||{done:{},scores:{}};return s.parity};
const parityAward=(id,pts)=>{const p=parityState();if(p.done[id])return 0;p.done[id]=true;s.xp+=pts;return pts};
const pBtn=(text,action,value="",cls="soft")=>button(text,action,value,cls);
const pCard=(head,body)=>`<section class="card"><h2>${head}</h2>${body}</section>`;

function parityHome(){
  const p=parityState();
  const items=[
    ["workshift","WorkShift",tr("Turno simulado P1–P3 con SLA y handover en portugués","Turno simulado P1–P3 com SLA e handover em português")],
    ["customer","Customer Interaction LAB",tr("Clientes virtuales ES/PT/EN con traducción y errores críticos","Clientes virtuais ES/PT/EN com tradução e erros críticos")],
    ["noclive","NOC Live Incident",tr("Sucursal sin conectividad: evidencia, decisión y escalamiento","Filial sem conectividade: evidência, decisão e escalonamento")],
    ["guided",tr("Sesiones guiadas","Sessões guiadas"),tr("Binario, octetos y subredes con predicción y «No entendí»","Binário, octetos e sub-redes com predição e «Não entendi»")],
    ["deep911",tr("Módulos 9–11 a fondo","Módulos 9–11 a fundo"),tr("AD, Entra ID, M365, firewall, SOC y entrevista PT","AD, Entra ID, M365, firewall, SOC e entrevista PT")],
    ["finalexam",tr("Examen final NOC","Exame final NOC"),tr("Sin pistas, umbral 80% y errores críticos que reprueban","Sem dicas, limiar 80% e erros críticos que reprovam")],
    ["audit",tr("Auditoría y cobertura","Auditoria e cobertura"),tr("Matriz honesta de paridad web → nativo y exportación","Matriz honesta de paridade web → nativo e exportação")]];
  return title(tr("Academia completa","Academia completa"),tr("Fusión web + nativo, sin internet","Fusão web + nativo, sem internet"))+
    `<div class="card list">${items.map(([id,name,desc])=>button(`${tile(id==="customer"?"desk":id==="noclive"?"ops":id==="finalexam"?"career":"learn",p.done[id]?"teal":"blue")}<span class="grow"><b>${name}</b><small>${desc}</small></span>${icon(p.done[id]?"check":"right",17)}`,"go",id,"row")).join("")}</div>`;
}

/* ---------- WorkShift ---------- */
const WS=[
 {id:"ws1",pri:"P1",title:["Sucursal Curitiba sin internet","Filial Curitiba sem internet"],opts:[["Escalar a redes con evidencia de enlace y alcance","Escalonar para redes com evidência de enlace e alcance",1],["Reiniciar todos los equipos","Reiniciar todos os equipamentos",0],["Cerrar como resuelto","Fechar como resolvido",0]]},
 {id:"ws2",pri:"P2",title:["Usuario bloqueado en AD tras viajes","Usuário bloqueado no AD após viagens"],opts:[["Verificar identidad, evento 4740 y desbloquear según política","Verificar identidade, evento 4740 e desbloquear conforme política",1],["Pedir su contraseña por chat","Pedir a senha pelo chat",0],["Darle administrador permanente","Dar administrador permanente",0]]},
 {id:"ws3",pri:"P3",title:["Impresora con cola detenida","Impressora com fila parada"],opts:[["Revisar spooler, cola y prueba de impresión","Verificar spooler, fila e teste de impressão",1],["Reinstalar Windows","Reinstalar o Windows",0],["Ignorar por ser P3","Ignorar por ser P3",0]]}];
let wsStep=0,wsScore=0,wsMsg="";
function workshiftView(){
  if(wsStep>=WS.length){
    const ok=wsScore===WS.length;
    return title("WorkShift",tr("Turno completado","Turno concluído"))+pCard(tr("Resultado","Resultado"),
      `<p><b>${wsScore}/${WS.length}</b> · ${ok?tr("Handover listo para entregar","Handover pronto para entregar"):tr("Repite el turno reforzando prioridades","Repita o turno reforçando prioridades")}</p>
       <p><i>Handover: incidentes P1 escalado com evidências; conta desbloqueada após verificação; impressora testada com o usuário.</i></p>
       <div class="actions">${pBtn(tr("Repetir turno","Repetir turno"),"ws-reset")}</div>`);
  }
  const t=WS[wsStep];
  return title("WorkShift",`SLA · ${wsStep+1}/${WS.length}`)+pCard(`${t.pri} · ${pair(t.title)}`,
    `<p>${tr("Elige la acción profesional. Las acciones destructivas o inseguras reprueban el turno.","Escolha a ação profissional. Ações destrutivas ou inseguras reprovam o turno.")}</p>
     ${wsMsg?`<p role="status">${wsMsg}</p>`:""}
     <div class="actions">${t.opts.map((o,i)=>pBtn(pair(o),"ws-pick",String(i))).join("")}</div>`);
}

/* ---------- Customer LAB ---------- */
const CUST=[
 {id:"c1",lang:"PT",msg:"Bom dia, não consigo entrar no Outlook desde ontem.",tr:"Buenos días, no consigo entrar en Outlook desde ayer.",opts:[["Pedir la contraseña para probar","Pedir a senha para testar",0,tr("Error crítico: nunca pidas contraseñas.","Erro crítico: nunca peça senhas.")],["Confirmar alcance, error exacto y probar webmail","Confirmar alcance, erro exato e testar webmail",1,tr("Diagnóstico con evidencia.","Diagnóstico com evidência.")],["Cerrar el ticket","Fechar o chamado",0,tr("Cerrar sin comprobar es error crítico.","Fechar sem comprovar é erro crítico.")]]},
 {id:"c2",lang:"PT",msg:"Minha conta bloqueou de novo, preciso trabalhar agora!",tr:"Mi cuenta se bloqueó otra vez, necesito trabajar ahora.",opts:[["Verificar identidad y causa del bloqueo antes de desbloquear","Verificar identidade e causa do bloqueio antes de desbloquear",1,tr("Seguridad y procedimiento correctos.","Segurança e procedimento corretos.")],["Desbloquear sin verificar","Desbloquear sem verificar",0,tr("Sin verificación de identidad no se desbloquea.","Sem verificação de identidade não se desbloqueia.")],["Crear otra cuenta","Criar outra conta",0,tr("No resuelve la causa y rompe permisos.","Não resolve a causa e quebra permissões.")]]},
 {id:"c3",lang:"EN",msg:"The VPN drops every ten minutes since the update.",tr:"La VPN se cae cada diez minutos desde la actualización.",opts:[["Registrar hora, red, cliente VPN y logs antes de escalar","Registrar hora, rede, cliente VPN e logs antes de escalonar",1,tr("Evidencia lista para N2.","Evidência pronta para N2.")],["Decir que es culpa del usuario","Dizer que é culpa do usuário",0,tr("Sin evidencia no hay diagnóstico.","Sem evidência não há diagnóstico.")],["Desactivar el firewall","Desativar o firewall",0,tr("Riesgo de seguridad innecesario.","Risco de segurança desnecessário.")]]}];
let custStep=0,custScore=0,custMsg="";
function customerView(){
  if(custStep>=CUST.length){
    return title("Customer Interaction LAB",tr("Informe","Relatório"))+pCard(tr("Resultado","Resultado"),
      `<p><b>${custScore}/${CUST.length}</b> · ${tr("Diagnóstico, comunicación y seguridad evaluados. Errores críticos impiden aprobar.","Diagnóstico, comunicação e segurança avaliados. Erros críticos impedem aprovação.")}</p>
       <div class="actions">${pBtn(tr("Repetir","Repetir"),"cust-reset")}</div>`);
  }
  const c=CUST[custStep];
  return title("Customer Interaction LAB",`${c.lang} · ${custStep+1}/${CUST.length}`)+pCard(tr("Cliente","Cliente"),
    `<blockquote>${esc(c.msg)}</blockquote><small>${esc(c.tr)}</small>
     ${custMsg?`<p role="status">${custMsg}</p>`:""}
     <div class="actions">${c.opts.map((o,i)=>pBtn(pair(o),"cust-pick",String(i))).join("")}</div>`);
}

/* ---------- NOC Live Incident ---------- */
const NOC=[
 {q:["P1: sucursal sin conectividad, packet loss 40%. ¿Primer paso?","P1: filial sem conectividade, perda de pacotes 40%. Primeiro passo?"],opts:[["Correlacionar alcance, enlace WAN y hosts caídos en Zabbix","Correlacionar alcance, enlace WAN e hosts caídos no Zabbix",1],["Reiniciar todo","Reiniciar tudo",0],["Cerrar sin evidencia","Fechar sem evidência",0]]},
 {q:["El enlace responde pero DNS no resuelve. ¿Hipótesis?","O enlace responde mas o DNS não resolve. Hipótese?"],opts:[["Fallo DNS, no de conectividad total","Falha de DNS, não de conectividade total",1],["Internet caída en todo el país","Internet caída no país inteiro",0],["Cambiar todas las IP","Trocar todos os IPs",0]]},
 {q:["Sin energía en el rack confirmado por el sitio. ¿Acción?","Sem energia no rack confirmado pelo local. Ação?"],opts:[["Escalar a facilities/proveedor con evidencia y comunicar impacto","Escalonar para facilities/provedor com evidência e comunicar impacto",1],["Seguir reiniciando routers","Continuar reiniciando roteadores",0],["Esperar sin registrar","Esperar sem registrar",0]]}];
let nocStep=0,nocScore=0;
function nocliveView(){
  if(nocStep>=NOC.length){
    return title("NOC Live Incident",tr("Cierre","Fechamento"))+pCard(tr("Resultado","Resultado"),
      `<p><b>${nocScore}/${NOC.length}</b> · ${tr("Documenta causa, impacto, evidencia y escalamiento en el handover.","Documente causa, impacto, evidência e escalonamento no handover.")}</p>
       <div class="actions">${pBtn(tr("Nueva variante","Nova variante"),"noc-reset")}</div>`);
  }
  const n=NOC[nocStep];
  return title("NOC Live Incident",`P1 · SLA ${45-nocStep*10} min`)+pCard(pair(n.q),
    `<div class="actions">${n.opts.map((o,i)=>pBtn(pair(o),"noc-pick",String(i))).join("")}</div>`);
}

/* ---------- Guided sessions ---------- */
const GUIDED=[
 {q:["Predice: ¿cuánto vale el bit 128 + 32 + 4 en un octeto?","Prediga: quanto vale o bit 128 + 32 + 4 em um octeto?"],opts:[["164",1],["156",0],["196",0]],why:["128+32+4=164. Cada bit es una potencia de 2.","128+32+4=164. Cada bit é uma potência de 2."]},
 {q:["192.168.1.105/24 y 192.168.2.1/24, ¿misma red?","192.168.1.105/24 e 192.168.2.1/24, mesma rede?"],opts:[["No: redes .1.0 y .2.0 distintas","Não: redes .1.0 e .2.0 distintas",1],["Sí, ambas 192.168","Sim, ambas 192.168",0]],why:["El /24 fija los tres primeros octetos.","O /24 fixa os três primeiros octetos."]},
 {q:["IP 169.254.10.5 al diagnosticar, ¿qué sospechas?","IP 169.254.10.5 ao diagnosticar, o que suspeita?"],opts:[["APIPA: no obtuvo concesión DHCP","APIPA: não obteve concessão DHCP",1],["IP pública válida","IP público válido",0],["Gateway correcto","Gateway correto",0]],why:["169.254.0.0/16 es link-local APIPA.","169.254.0.0/16 é link-local APIPA."]}];
let gStep=0,gScore=0,gMsg="",gHelp=false;
function guidedView(){
  if(gStep>=GUIDED.length){
    return title(tr("Sesiones guiadas","Sessões guiadas"),tr("Cierre","Fechamento"))+pCard(tr("Resultado","Resultado"),
      `<p><b>${gScore}/${GUIDED.length}</b></p><div class="actions">${pBtn(tr("Repetir","Repetir"),"g-reset")}</div>`);
  }
  const g=GUIDED[gStep];
  return title(tr("Sesiones guiadas","Sessões guiadas"),`${gStep+1}/${GUIDED.length}`)+pCard(pair(g.q),
    `${gHelp?`<p>${tr("Otra representación: imagina interruptores con valores 128, 64, 32, 16, 8, 4, 2, 1. Solo suman los encendidos.","Outra representação: imagine interruptores com valores 128, 64, 32, 16, 8, 4, 2, 1. Só somam os ligados.")}</p>`:""}
     ${gMsg?`<p role="status">${gMsg}</p>`:""}
     <div class="actions">${g.opts.map((o,i)=>pBtn(pair(o),"g-pick",String(i))).join("")}${pBtn(tr("No entendí","Não entendi"),"g-help","","link")}</div>`);
}

/* ---------- Modules 9-11 ---------- */
const DEEP=[
 ["AD / OU / GPO / Kerberos","Bloqueos con evento 4740, herencia de GPO, Block Inheritance vs Enforced y tickets Kerberos. Nunca pidas contraseñas."],
 ["Entra ID / MFA / Acceso condicional","MFA, políticas por riesgo/ubicación y registro de dispositivos. Verificar identidad antes de restablecer."],
 ["Microsoft 365 y correo","MX, SPF, DKIM y DMARC; error 5.7.26 suele ser autenticación de correo, no buzón lleno."],
 ["Firewalls y hardening","Reglas mínimas, parches, servicios innecesarios apagados y registro de cambios autorizados."],
 ["SOC / SIEM / Wazuh / MITRE","Triaje de alertas, correlación de logs, mapeo MITRE ATT&CK y phishing sin abrir adjuntos."],
 ["Entrevista SD/NOC en portugués","Presentarte, explicar un diagnóstico con evidencia y cerrar con documentación profesional."]];
function deep911View(){
  return title(tr("Módulos 9–11 a fondo","Módulos 9–11 a fundo"),tr("Identidad, seguridad y empleo","Identidade, segurança e emprego"))+
    DEEP.map(([h,b])=>pCard(h,`<p>${b}</p>`)).join("")+
    pCard(tr("Evidencia","Evidência"),`<p>${tr("Completa los laboratorios de AD, correo y monitoreo para convertir lectura en competencia.","Conclua os laboratórios de AD, e-mail e monitoramento para converter leitura em competência.")}</p><div class="actions">${pBtn(tr("Ir a laboratorios","Ir aos laboratórios"),"go","labs")}</div>`);
}

/* ---------- Final exam ---------- */
const FINAL=[
 ["Usuario con 169.254.x.x, otros funcionan. ¿Primera comprobación?",["ipconfig /all y estado DHCP/enlace",1],["Reinstalar Windows",0],["Cambiar DNS a mano sin registrar",0]],
 ["NXDOMAIN significa…",["El nombre no existe en DNS",1],["Internet caída",0],["Contraseña vencida",0]],
 ["Antes de desbloquear una cuenta AD debes…",["Verificar identidad y causa",1],["Pedir la contraseña",0],["Dar administrador",0]],
 ["Ping al gateway falla pero el servicio TCP responde. Conclusión:",["ICMP puede estar filtrado; verificar servicio y ruta",1],["Red caída seguro",0],["Cerrar el ticket",0]],
 ["En un P1 NOC, lo primero es…",["Alcance, impacto y correlación de alertas",1],["Reiniciar todo",0],["Esperar al siguiente turno sin registrar",0]]];
let fStep=0,fScore=0,fCrit=false;
function finalexamView(){
  if(fStep>=FINAL.length){
    const pct=Math.round(fScore/FINAL.length*100),ok=pct>=80&&!fCrit;
    return title(tr("Examen final NOC","Exame final NOC"),tr("Veredicto","Veredito"))+pCard(ok?tr("Listo para empezar a postularte a NOC N1","Pronto para começar a se candidatar a NOC N1"):tr("Aún no: refuerza y repite con casos nuevos","Ainda não: reforce e repita com casos novos"),
      `<p><b>${pct}%</b> · ${tr("umbral 80%, errores críticos reprueban","limiar 80%, erros críticos reprovam")}</p>
       <div class="actions">${pBtn(tr("Repetir examen","Repetir exame"),"f-reset")}</div>`);
  }
  const f=FINAL[fStep];
  return title(tr("Examen final NOC","Exame final NOC"),`${tr("Sin pistas","Sem dicas")} · ${fStep+1}/${FINAL.length}`)+pCard(f[0],
    `<div class="actions">${f.slice(1).map((o,i)=>pBtn(o[0],"f-pick",String(i))).join("")}</div>`);
}

/* ---------- Audit ---------- */
function auditView(){
  const rows=[
    [tr("Ruta principal y lecciones","Trilha principal e aulas"),"✓"],[tr("Laboratorios por tipo","Laboratórios por tipo"),"✓"],
    ["WorkShift / Customer LAB / NOC Live","✓"],[tr("Sesiones guiadas","Sessões guiadas"),"✓"],
    [tr("Módulos 9–11","Módulos 9–11"),"✓"],[tr("Examen final","Exame final"),"✓"],
    [tr("Sincronización entre dispositivos","Sincronização entre dispositivos"),tr("Pendiente","Pendente")],
    ["SQLite + migraciones",tr("Pendiente","Pendente")]];
  return title(tr("Auditoría y cobertura","Auditoria e cobertura"),tr("Paridad web → nativo, sin maquillaje","Paridade web → nativo, sem maquiagem"))+
    `<section class="card list">${rows.map(([a,b])=>`<div class="row"><span class="grow"><b>${a}</b></span><strong>${b}</strong></div>`).join("")}</section>`+
    pCard(tr("Exportar evidencias","Exportar evidências"),`<div class="actions">${pBtn(tr("Exportar progreso JSON","Exportar progresso JSON"),"go","settings")}</div>`);
}

function parityAction(a,v){
  const pick=(list,step,scoreRef)=>list[step].opts?list[step].opts[Number(v)]:null;
  if(a==="ws-reset"){wsStep=0;wsScore=0;wsMsg="";render(false);return true}
  if(a==="ws-pick"){const o=WS[wsStep].opts[Number(v)];if(o[2])wsScore++;wsStep++;if(wsStep>=WS.length&&wsScore===WS.length)parityAward("workshift",60);save();render(false);return true}
  if(a==="cust-reset"){custStep=0;custScore=0;custMsg="";render(false);return true}
  if(a==="cust-pick"){const o=CUST[custStep].opts[Number(v)];custMsg=pair(o[3]||["",""]);if(o[2])custScore++;custStep++;if(custStep>=CUST.length&&custScore===CUST.length)parityAward("customer",60);save();render(false);return true}
  if(a==="noc-reset"){nocStep=0;nocScore=0;render(false);return true}
  if(a==="noc-pick"){const o=NOC[nocStep].opts[Number(v)];if(o[2])nocScore++;nocStep++;if(nocStep>=NOC.length&&nocScore===NOC.length)parityAward("noclive",60);save();render(false);return true}
  if(a==="g-reset"){gStep=0;gScore=0;gMsg="";gHelp=false;render(false);return true}
  if(a==="g-help"){gHelp=true;render(false);return true}
  if(a==="g-pick"){const g=GUIDED[gStep],o=g.opts[Number(v)];gMsg=pair(g.why);if(o[o.length-1])gScore++;gStep++;gHelp=false;if(gStep>=GUIDED.length&&gScore===GUIDED.length)parityAward("guided",40);save();render(false);return true}
  if(a==="f-reset"){fStep=0;fScore=0;fCrit=false;render(false);return true}
  if(a==="f-pick"){const o=FINAL[fStep].slice(1)[Number(v)];if(o[1])fScore++;if(fStep===2&&!o[1])fCrit=true;fStep++;if(fStep>=FINAL.length&&fScore/FINAL.length>=0.8&&!fCrit)parityAward("finalexam",100);save();render(false);return true}
  return false;
}
