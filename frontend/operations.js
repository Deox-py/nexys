"use strict";
/* V16 · Turno profesional simulado.
   Expediente común de incidente compartido por WorkShift, gestión de
   tickets, Customer LAB y NOC Live: un cambio en una herramienta se ve
   en las demás porque todas leen/escriben el mismo caso en s.ops.
   Motor puro (sin DOM) exportado como Ops para pruebas; las vistas usan
   los helpers globales de app.js/parity.js. Datos ficticios, offline. */
globalThis.Ops=(()=>{
const STATES=["new","triage","investigating","in-progress","waiting-user","waiting-third","escalated","recovered","pending-verification","resolved","closed","reopened"];
const TRANSITIONS={
 "new":["triage","investigating","escalated"],
 "triage":["investigating","in-progress","waiting-user","escalated"],
 "investigating":["in-progress","waiting-user","waiting-third","escalated","recovered"],
 "in-progress":["waiting-user","waiting-third","escalated","recovered","investigating"],
 "waiting-user":["in-progress","investigating","escalated","recovered"],
 "waiting-third":["in-progress","investigating","escalated","recovered"],
 "escalated":["investigating","in-progress","waiting-third","recovered"],
 "recovered":["pending-verification","investigating","reopened"],
 "pending-verification":["resolved","investigating","reopened"],
 "resolved":["closed","reopened"],
 "closed":["reopened"],
 "reopened":["investigating","in-progress","escalated","recovered"]};
const OPEN=STATES.filter(x=>x!=="closed");
const fmt=min=>String(Math.floor(min/60)%24).padStart(2,"0")+":"+String(min%60).padStart(2,"0");
/* Prioridad razonada: impacto x urgencia, atenuada si hay alternativa. */
function priorityOf(c){
  const score=c.impact*c.urgency-(c.workaround?2:0);
  return score>=9?"P1":score>=6?"P2":score>=3?"P3":"P4";
}
let seq=0;
function makeCase(o){
  const c={id:o.id||("INC-"+(500+(seq++)) ),title:o.title,site:o.site||"Curitiba",service:o.service||"ERP",
    users:o.users??1,impact:o.impact??2,urgency:o.urgency??2,workaround:!!o.workaround,
    symptom:o.symptom||"",cause:o.cause||"",team:o.team||"N2",openedAt:o.openedAt??545,
    slaFirst:o.slaFirst??15,state:"new",owner:o.owner||"N1 · Maick",evidence:[],notes:[],
    firstResponseAt:null,resolvedAt:null,lastCommAt:null,nextReview:null,verified:false,
    confirmed:false,critical:[],history:[],tools:{}};
  c.priority=priorityOf(c);
  c.history.push({at:c.openedAt,event:"opened",detail:c.symptom});
  return c;
}
function transition(c,to,at,detail=""){
  if(!TRANSITIONS[c.state]?.includes(to))return{ok:false,reason:"invalid-transition",from:c.state,to};
  if(to==="closed"&&!(c.verified&&c.confirmed))return{ok:false,reason:"close-needs-verification-and-confirmation"};
  if(to==="resolved"&&!c.verified)return{ok:false,reason:"resolve-needs-verification"};
  const from=c.state;c.state=to;
  if(to==="resolved")c.resolvedAt=at;
  if(to==="reopened"){c.verified=false;c.confirmed=false;c.resolvedAt=null}
  c.history.push({at,event:"state",from,to,detail});
  return{ok:true,from,to};
}
function addEvidence(c,tool,text,at){
  const ev={tool,text,at};c.evidence.push(ev);c.tools[tool]=text;
  c.history.push({at,event:"evidence",tool,detail:text});
  return ev;
}
function critical(c,kind,at,consequence){
  c.critical.push({kind,at,consequence});
  c.history.push({at,event:"critical",detail:kind+": "+consequence});
  return consequence;
}
/* Escenarios V16. El caso de aceptación del plan es "erp"; "vpn" repite
   la estructura con otra causa y otro horario. */
const SCENARIOS={
 erp:{label:["ERP Curitiba 09:05","ERP Curitiba 09:05","ERP Curitiba 09:05"],clock:545,
  cases:[
   {id:"INC-501",title:["ERP parado en 12 puestos","ERP parado em 12 postos","ERP down at 12 workstations"],site:"Curitiba",service:"ERP",users:12,impact:3,urgency:3,workaround:false,openedAt:545,slaFirst:15,team:"N2 ERP",cause:"app-503",
    symptom:"12 postos sem ERP desde 09:05; rede local responde.",
    tools:{terminal:"curl erp.intra → HTTP 503 (reproducible ×3)",monitor:"Zabbix · ERP-PROD · HTTP 503 42% · p95 2,8 s",ad:"AD · contas ativas · sem bloqueio em massa",chat:"Júlia: «Os 12 caixas pararam ao mesmo tempo.»"}},
   {id:"INC-502",title:["Impresora PRN-02 con cola detenida","Impressora PRN-02 com fila parada","Printer PRN-02 stuck queue"],site:"Curitiba",service:"Impresión",users:1,impact:1,urgency:2,workaround:true,openedAt:548,slaFirst:60,team:"N1",cause:"spooler",
    symptom:"Fila parada; alternativa PRN-03 disponible.",
    tools:{terminal:"Get-Service Spooler → Stopped",monitor:"PRN-02 · 14 jobs",ad:"—",chat:"Rafael: «Uso a PRN-03 por enquanto.»"}}]},
 vpn:{label:["VPN remota 14:40","VPN remota 14:40","Remote VPN 14:40"],clock:880,
  cases:[
   {id:"INC-601",title:["VPN cae para 8 remotos","VPN cai para 8 remotos","VPN drops for 8 remote users"],site:"Remoto",service:"VPN",users:8,impact:3,urgency:3,workaround:false,openedAt:880,slaFirst:15,team:"N2 Redes",cause:"vpn-gateway",
    symptom:"8 usuários remotos desconectam a cada 10 min desde 14:40.",
    tools:{terminal:"ping vpn.empresa → timeout intermitente",monitor:"VPN-GW · sessões 8→0 cíclico",ad:"MFA · OK",chat:"Bia: «Caiu de novo na reunião.»"}},
   {id:"INC-602",title:["Outlook lento, webmail OK","Outlook lento, webmail OK","Outlook slow, webmail OK"],site:"Remoto",service:"M365",users:1,impact:1,urgency:1,workaround:true,openedAt:885,slaFirst:120,team:"N1",cause:"outlook-profile",
    symptom:"Outlook lento; webmail funciona como alternativa.",
    tools:{terminal:"—",monitor:"M365 · serviço saudável",ad:"Licença ativa",chat:"Clara: «Pelo navegador consigo trabalhar.»"}}]}
};
function freshShift(scenario="erp"){
  const sc=SCENARIOS[scenario]||SCENARIOS.erp;
  return{scenario,clock:sc.clock,paused:false,cases:sc.cases.map(makeCase),
    active:sc.cases[0].id,log:[],done:false,score:null,handover:""};
}
const activeCase=sh=>sh.cases.find(c=>c.id===sh.active)||sh.cases[0];
/* El reloj simulado solo corre si no está en pausa; al avanzar, las
   prioridades evolucionan: SLA de primera respuesta vencido sube urgencia. */
function tick(sh,minutes){
  if(sh.paused||sh.done)return{advanced:0,events:[]};
  sh.clock+=minutes;const events=[];
  for(const c of sh.cases){
    if(c.state==="closed")continue;
    const due=c.openedAt+c.slaFirst;
    if(c.firstResponseAt===null&&sh.clock>due&&!c.slaBreached){
      c.slaBreached=true;c.urgency=Math.min(3,c.urgency+1);c.priority=priorityOf(c);
      events.push({case:c.id,kind:"sla-first-response-breached",at:sh.clock,due});
      c.history.push({at:sh.clock,event:"sla-breach",detail:"primera respuesta venció "+fmt(due)});
    }
  }
  return{advanced:minutes,events};
}
function respond(sh){
  const c=activeCase(sh);
  if(c.firstResponseAt===null)c.firstResponseAt=sh.clock;
  c.lastCommAt=sh.clock;
  if(c.state==="new")transition(c,"triage",sh.clock,"primera respuesta");
  c.history.push({at:sh.clock,event:"first-response",detail:fmt(sh.clock)});
  return c;
}
function investigate(sh,tool){
  const c=activeCase(sh);
  const text=c.tools?.[tool]||SCENARIOS[sh.scenario].cases.find(x=>x.id===c.id)?.tools?.[tool]||"—";
  if(c.state==="new"||c.state==="triage")transition(c,"investigating",sh.clock,tool);
  return addEvidence(c,tool,text,sh.clock);
}
function escalate(sh,team){
  const c=activeCase(sh);
  const right=team===c.team;
  if(!c.evidence.length)return{ok:false,reason:"escalation-needs-evidence"};
  const r=transition(c,"escalated",sh.clock,team);
  if(!r.ok)return r;
  c.owner=team;c.nextReview=sh.clock+30;
  if(!right)critical(c,"wrong-escalation",sh.clock,"Escalado a "+team+"; el equipo correcto era "+c.team+". El caso vuelve con retraso.");
  return{ok:true,right,stillOpen:c.state!=="closed"};
}
function recover(sh,partial=false){
  const c=activeCase(sh);
  const r=transition(c,"recovered",sh.clock,partial?"parcial":"completa");
  if(r.ok){c.partial=partial;if(partial)c.history.push({at:sh.clock,event:"partial-recovery",detail:"servicio degradado, no validado"})}
  return r;
}
function verify(sh){
  const c=activeCase(sh);
  if(c.state!=="recovered")return{ok:false,reason:"verify-after-recovery"};
  c.verified=!c.partial;
  if(c.partial)return{ok:false,reason:"partial-recovery-not-verified"};
  return transition(c,"pending-verification",sh.clock,"servicio comprobado");
}
function confirm(sh){
  const c=activeCase(sh);c.confirmed=true;c.lastCommAt=sh.clock;
  c.history.push({at:sh.clock,event:"user-confirmed"});
  if(c.state==="pending-verification")return transition(c,"resolved",sh.clock,"confirmado por el usuario");
  return{ok:true};
}
function closeCase(sh){
  const c=activeCase(sh);
  if(!(c.verified&&c.confirmed)){
    critical(c,"close-without-validation",sh.clock,"Cierre bloqueado: falta verificación del servicio o confirmación del usuario. El ticket sigue abierto y el error queda registrado.");
    return{ok:false,reason:"close-needs-verification-and-confirmation",critical:true};
  }
  if(c.state==="pending-verification")transition(c,"resolved",sh.clock);
  return transition(c,"closed",sh.clock);
}
function reopen(sh,why="el usuario reporta que volvió a fallar"){
  const c=activeCase(sh);const r=transition(c,"reopened",sh.clock,why);
  if(r.ok)c.history.push({at:sh.clock,event:"reopened",detail:why});
  return r;
}
const CONSEQUENCES={
 "restart-all":"Reiniciar todos los equipos borró el estado que permitía diagnosticar y alargó la parada; la causa seguía en el servicio.",
 "ask-password":"Pedir la contraseña rompe la política de seguridad: el cliente debe negarse y el intento queda como error crítico.",
 "grant-admin":"Administrador permanente concede privilegios innecesarios; se revoca y queda registrado.",
 "delete-logs":"Borrar logs destruye evidencia necesaria para N2/SOC."};
function dangerous(sh,kind){
  const c=activeCase(sh);
  return{ok:false,critical:true,consequence:critical(c,kind,sh.clock,CONSEQUENCES[kind]||kind)};
}
function rubric(sh){
  const rows=sh.cases.map(c=>({
    id:c.id,priority:c.priority,state:c.state,
    firstResponse:c.firstResponseAt===null?null:c.firstResponseAt-c.openedAt,
    slaOk:c.firstResponseAt!==null&&c.firstResponseAt<=c.openedAt+c.slaFirst,
    resolution:c.resolvedAt===null?null:c.resolvedAt-c.openedAt,
    evidence:c.evidence.length,critical:c.critical.length}));
  const crit=sh.cases.reduce((n,c)=>n+c.critical.length,0);
  const sla=rows.filter(r=>r.slaOk).length;
  const documented=sh.cases.filter(c=>c.evidence.length>=2).length;
  const pct=Math.max(0,Math.round(100*(0.4*sla/sh.cases.length+0.3*documented/sh.cases.length+0.3*(crit?0:1))));
  return{rows,critical:crit,pct,passed:pct>=80&&crit===0};
}
function handover(sh){
  const lines=sh.cases.map(c=>{
    const st={closed:"encerrado e validado",escalated:"escalado para "+c.owner+", segue aberto",recovered:"recuperado, aguardando validação","pending-verification":"aguardando confirmação do usuário",resolved:"resolvido e confirmado"}[c.state]||"em investigação";
    return c.id+" ("+c.priority+", "+c.site+"): "+st+". Evidências: "+(c.evidence.map(e=>e.tool+": "+e.text).join("; ")||"nenhuma")+". Próxima revisão: "+(c.nextReview?fmt(c.nextReview):"a definir")+".";
  });
  return "Passagem de turno "+fmt(sh.clock)+" — "+lines.join(" ");
}
function finishShift(sh){sh.done=true;sh.score=rubric(sh);sh.handover=handover(sh);return sh.score}
/* ---- V16.2 · Gestión de tickets: hechos, no coincidencia literal ---- */
const TICKET_CASES=[
 {id:"erp",team:"N2 ERP",facts:{scope:["12","doce","puestos","postos","workstations","caixas"],symptom:["503","erp","parado","detenido","down"],evidence:["http 503","curl","zabbix","reproducible","evidencia","evidência"],impact:["sin alternativa","sem alternativa","no workaround","todos","impacto"],next:["escalar","escalonar","n2","actualizar","retorno","próximo","proximo"]}},
 {id:"vpn",team:"N2 Redes",facts:{scope:["8","remotos","remote","usuarios","usuários"],symptom:["vpn","cae","cai","drops","desconecta"],evidence:["timeout","logs","horarios","horários","gateway","evidencia","evidência"],impact:["sin alternativa","sem alternativa","no workaround","reuniones","reuniões","impacto"],next:["escalar","escalonar","n2","actualizar","retorno","próximo","proximo"]}}];
const norm=t=>String(t||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
function gradeTicketText(caseId,text){
  const tc=TICKET_CASES.find(x=>x.id===caseId)||TICKET_CASES[0];
  const body=norm(text),found={},missing=[];
  for(const[k,words]of Object.entries(tc.facts)){
    found[k]=words.some(w=>body.includes(norm(w)));
    if(!found[k])missing.push(k);
  }
  const got=Object.values(found).filter(Boolean).length;
  return{found,missing,pct:Math.round(got/Object.keys(tc.facts).length*100),passed:missing.length===0};
}
function gradeTicketFields(caseId,fields){
  return gradeTicketText(caseId,(fields||[]).join(" · "));
}
/* ---- V16.4 · Customer LAB: intenciones locales con memoria ---- */
const INTENTS=[
 ["ask-password",/(contrasena|senha|password|clave|pin|codigo mfa|mfa code)/i],
 ["scope",/(otros|outros|others|companeros|colegas|equipo|equipe|team|todos|piso|andar|floor|sucursal|filial|branch)/i],
 ["since",/(desde cuando|desde quando|since when|cuando empezo|quando comecou|when did)/i],
 ["error",/(error|erro|mensaje|mensagem|message|codigo|code)/i],
 ["tried",/(probaste|tentou|tried|reiniciaste|reiniciou|restarted)/i],
 ["empathy",/(entiendo|entendo|comprendo|lamento|sinto muito|sorry|disculpa|desculpe)/i],
 ["update",/(actualizo|atualizo|retorno|update|en \d+|em \d+|minutos|minutes|horario)/i],
 ["solution",/(restablec|redefin|reset|desbloque|unlock|portal|oficial|official)/i],
 ["confirm",/(funciona|funcionou|works|confirmas|confirma|confirm|probaste ahora|testou agora)/i],
 ["close",/(cierro|fechar|close|resuelto|resolvido|resolved)/i]];
const CUSTOMERS=[
 {id:"internet",lang:"PT",person:"Júlia",open:"Minha internet não está funcionando.",facts:{scope:"Só o meu posto; os colegas navegam.",since:"Começou depois do almoço, às 13:10.",error:"Aparece 169.254 no ipconfig.",tried:"Reiniciei o computador uma vez."},critical:["ask-password"]},
 {id:"account",lang:"PT",person:"Ana",open:"Esqueci minha senha e não consigo entrar.",facts:{scope:"É só a minha conta.",since:"Desde hoje cedo.",error:"Senha incorreta no portal.",tried:"Tentei duas vezes."},critical:["ask-password"]},
 {id:"vpn",lang:"EN",person:"Alex",open:"My VPN keeps dropping.",facts:{scope:"Two teammates have the same issue.",since:"Since the update yesterday.",error:"It says gateway timeout.",tried:"I restarted the client."},critical:["ask-password"]}];
function freshChat(id="internet"){
  const cu=CUSTOMERS.find(x=>x.id===id)||CUSTOMERS[0];
  return{customer:cu.id,turns:[{who:"customer",text:cu.open}],known:{},score:{empathy:0,questions:0,precision:0,update:0,close:0},critical:[],done:false};
}
function chatReply(chat,text){
  const cu=CUSTOMERS.find(x=>x.id===chat.customer);
  const body=norm(text);
  const intents=INTENTS.filter(([,re])=>re.test(body)).map(([k])=>k);
  chat.turns.push({who:"agent",text,intents});
  if(intents.includes("empathy"))chat.score.empathy++;
  if(intents.includes("update"))chat.score.update++;
  let reply;
  if(intents.includes("ask-password")){
    chat.critical.push("ask-password");
    reply=cu.lang==="EN"?"I should not share my password. Please use the official process.":"Não devo compartilhar minha senha. Use o processo oficial, por favor.";
  }else if(["scope","since","error","tried"].some(k=>intents.includes(k)&&!chat.known[k])){
    const parts=[];
    for(const k of["scope","since","error","tried"])if(intents.includes(k)&&!chat.known[k]){
      chat.known[k]=cu.facts[k];chat.score.questions++;if(k==="error")chat.score.precision++;parts.push(cu.facts[k]);
    }
    reply=parts.join(" ");
  }
  else if(intents.includes("empathy")){reply=cu.lang==="EN"?"Thank you. What should I check first?":"Obrigado. O que devo verificar primeiro?"}
  else if(intents.includes("update")){reply=cu.lang==="EN"?"Understood, I will wait for your update.":"Entendido, aguardo seu retorno."}
  else if(intents.includes("solution")){chat.score.precision++;reply=cu.lang==="EN"?"I followed the official steps. It works now.":"Segui os passos oficiais. Agora funciona.";chat.known.fixed=true}
  else if(intents.includes("confirm")){chat.score.close++;reply=cu.lang==="EN"?"Yes, confirmed working. Thank you.":"Sim, confirmado funcionando. Obrigado.";if(chat.known.fixed)chat.done=true}
  else if(intents.includes("close")&&!chat.known.fixed){
    chat.critical.push("close-without-validation");
    reply=cu.lang==="EN"?"But it is still not working. Please do not close it yet.":"Mas ainda não funciona. Não feche ainda, por favor.";
  }
  else reply=cu.lang==="EN"?"Sorry, I did not understand. Could you ask in another way?":"Desculpe, não entendi. Pode perguntar de outra forma?";
  chat.turns.push({who:"customer",text:reply});
  return{reply,intents,critical:chat.critical.length>0,done:chat.done};
}
/* ---- V16.5 · NOC Live: mismo síntoma, causas distintas ---- */
const NOC=[
 {id:"wan",symptom:"12 postos sem ERP · HTTP 503",cause:"wan",timeline:[["09:05","12 hosts ↓"],["09:07","WAN1 perda 40%"],["09:12","operadora confirma degradação"]],
  metrics:{loss:"40%",p95:"2,8 s",hosts:"12/24 ↓"},recentChange:"sem mudança interna; obra na rua",
  commands:{ping:["Prueba alcance IP; no prueba que la aplicación responda.","Testa alcance IP; não prova que a aplicação responde.","Tests IP reachability; does not prove the app responds."],
   nslookup:["Prueba resolución; no prueba conectividad ni HTTP.","Testa resolução; não prova conectividade nem HTTP.","Tests resolution; proves neither connectivity nor HTTP."],
   curl:["Prueba HTTP real y reproduce el 503.","Testa HTTP real e reproduz o 503.","Tests real HTTP and reproduces the 503."]},team:"N2 Redes"},
 {id:"dns",symptom:"12 postos sem ERP · HTTP 503 no navegador",cause:"dns",timeline:[["09:05","nomes internos falham"],["09:07","gateway OK · DNS interno timeout"],["09:12","DNS externo responde"]],
  metrics:{loss:"0%",p95:"0,4 s",hosts:"24/24 ↑"},recentChange:"registro DNS alterado às 08:50",
  commands:{ping:["Prueba alcance IP; no prueba que la aplicación responda.","Testa alcance IP; não prova que a aplicação responde.","Tests IP reachability; does not prove the app responds."],
   nslookup:["Prueba resolución; no prueba conectividad ni HTTP.","Testa resolução; não prova conectividade nem HTTP.","Tests resolution; proves neither connectivity nor HTTP."],
   curl:["Prueba HTTP real y reproduce el 503.","Testa HTTP real e reproduz o 503.","Tests real HTTP and reproduces the 503."]},team:"N2 Infra"},
 {id:"power",symptom:"12 postos sem ERP · telas apagadas",cause:"power",timeline:[["09:05","SW1 e RTR ↓ juntos"],["09:07","UPS 0%"],["09:12","rack sem energia"]],
  metrics:{loss:"100%",p95:"—",hosts:"0/24 ↑"},recentChange:"queda de energia no prédio",
  commands:{ping:["Prueba alcance IP; no prueba que la aplicación responda.","Testa alcance IP; não prova que a aplicação responde.","Tests IP reachability; does not prove the app responds."],
   nslookup:["Prueba resolución; no prueba conectividad ni HTTP.","Testa resolução; não prova conectividade nem HTTP.","Tests resolution; proves neither connectivity nor HTTP."],
   curl:["Prueba HTTP real y reproduce el 503.","Testa HTTP real e reproduz o 503.","Tests real HTTP and reproduces the 503."]},team:"Facilities"}];
function gradeNoc(id,hypothesis,team){
  const n=NOC.find(x=>x.id===id);
  return{causeOk:hypothesis===n.cause,teamOk:team===n.team,passed:hypothesis===n.cause&&team===n.team};
}
return{STATES,TRANSITIONS,OPEN,fmt,priorityOf,makeCase,transition,addEvidence,critical,
 SCENARIOS,freshShift,activeCase,tick,respond,investigate,escalate,recover,verify,confirm,
 closeCase,reopen,dangerous,rubric,handover,finishShift,TICKET_CASES,gradeTicketText,
 gradeTicketFields,CUSTOMERS,freshChat,chatReply,NOC,gradeNoc};
})();

/* ---------- Estado persistente y vistas ---------- */
function opsState(){
  s.ops=s.ops||{};
  if(!s.ops.shift)s.ops.shift=Ops.freshShift("erp");
  if(!s.ops.chat)s.ops.chat=Ops.freshChat("internet");
  s.ops.ticket=s.ops.ticket||{mode:"guided",case:"erp",fields:["","","","","",""],text:"",result:null};
  s.ops.noc=s.ops.noc||{id:"wan",hypothesis:"",team:"",result:null,mode:"guided"};
  s.ops.msg=s.ops.msg||"";
  return s.ops;
}
const opsBtn=(text,action,value="",cls="soft")=>button(text,action,value,cls);
function caseCard(sh,c){
  const due=c.openedAt+c.slaFirst;
  return `<section class="card"><h2>${c.id} · ${c.priority} · ${esc(pair(c.title))}</h2>
  <p>${esc(c.site)} · ${esc(c.service)} · ${c.users} ${tr("usuarios","usuários","users")} · ${tr("estado","estado","state")}: <b>${c.state}</b> · ${tr("responsable","responsável","owner")}: ${esc(c.owner)}</p>
  <p>${tr("Abierto","Aberto","Opened")} ${Ops.fmt(c.openedAt)} · SLA ${tr("primera respuesta","primeira resposta","first response")} ${Ops.fmt(due)}${c.slaBreached?" · ⚠ "+tr("vencido","vencido","breached"):""} · ${tr("primera respuesta","primeira resposta","first response")}: ${c.firstResponseAt===null?"—":Ops.fmt(c.firstResponseAt)} · ${tr("resolución","resolução","resolution")}: ${c.resolvedAt===null?"—":Ops.fmt(c.resolvedAt)}</p>
  <p>${esc(c.symptom)}</p>
  ${c.evidence.length?`<ul>${c.evidence.map(e=>`<li><b>${esc(e.tool)}</b> ${Ops.fmt(e.at)} · ${esc(e.text)}</li>`).join("")}</ul>`:`<p>${tr("Sin evidencias todavía: investiga con una herramienta.","Sem evidências ainda: investigue com uma ferramenta.","No evidence yet: investigate with a tool.")}</p>`}
  ${c.critical.length?`<p role="alert">⚠ ${c.critical.map(x=>esc(x.consequence)).join(" ")}</p>`:""}
  </section>`;
}
function opsWorkshiftView(){
  const o=opsState(),sh=o.shift,c=Ops.activeCase(sh);
  if(sh.done){
    const r=sh.score;
    return title("WorkShift",tr("Turno cerrado","Plantão encerrado","Shift closed"))+
    `<section class="card"><h2>${tr("Rúbrica","Rubrica","Rubric")} · ${r.pct}% ${r.passed?"✓":"✗"}</h2>
     ${r.rows.map(x=>`<p>${x.id} ${x.priority} · ${x.state} · ${tr("primera respuesta","primeira resposta","first response")} ${x.firstResponse===null?"—":x.firstResponse+" min"} (SLA ${x.slaOk?"✓":"✗"}) · ${tr("resolución","resolução","resolution")} ${x.resolution===null?"—":x.resolution+" min"} · ${x.evidence} ${tr("evidencias","evidências","evidence")}</p>`).join("")}
     <h3>${tr("Entrega PT-BR","Passagem PT-BR","PT-BR handover")}</h3><p>${esc(sh.handover)}</p>
     <div class="actions">${opsBtn(tr("Nuevo turno ERP","Novo plantão ERP","New ERP shift"),"ops-new","erp","primary")}${opsBtn(tr("Variante VPN","Variante VPN","VPN variant"),"ops-new","vpn")}</div></section>`;
  }
  const queue=sh.cases.map(x=>opsBtn(`${x.id} ${x.priority} · ${x.state}${x.id===c.id?" ●":""}`,"ops-select",x.id,x.id===c.id?"primary":"soft")).join("");
  const tools=["terminal","monitor","ad","chat"].map(t=>opsBtn(t,"ops-tool",t)).join("");
  const teams=[...new Set(sh.cases.map(x=>x.team).concat(["N2 ERP","N2 Redes","SOC"]))].map(t=>opsBtn(tr("Escalar a ","Escalonar para ","Escalate to ")+t,"ops-escalate",t)).join("");
  return title("WorkShift",`${Ops.fmt(sh.clock)} · ${sh.paused?tr("reloj en pausa","relógio pausado","clock paused"):tr("reloj corriendo","relógio correndo","clock running")}`)+
  `<section class="card"><div class="actions">${queue}</div>
   <div class="actions">${opsBtn(sh.paused?tr("Reanudar reloj","Retomar relógio","Resume clock"):tr("Pausar reloj","Pausar relógio","Pause clock"),"ops-pause")}${opsBtn("+5 min","ops-tick","5")}${opsBtn("+15 min","ops-tick","15")}${opsBtn(tr("Responder al usuario","Responder ao usuário","Reply to user"),"ops-respond","","primary")}</div>
   ${o.msg?`<p role="status">${esc(o.msg)}</p>`:""}</section>`+
  caseCard(sh,c)+
  `<section class="card"><h2>${tr("Herramientas del caso","Ferramentas do caso","Case tools")}</h2><div class="actions">${tools}</div>
   <h2>${tr("Acciones","Ações","Actions")}</h2><div class="actions">${teams}
   ${opsBtn(tr("Recuperación parcial","Recuperação parcial","Partial recovery"),"ops-recover","partial")}
   ${opsBtn(tr("Recuperado","Recuperado","Recovered"),"ops-recover","full")}
   ${opsBtn(tr("Verificar servicio","Verificar serviço","Verify service"),"ops-verify")}
   ${opsBtn(tr("Confirmación del usuario","Confirmação do usuário","User confirmation"),"ops-confirm")}
   ${opsBtn(tr("Cerrar ticket","Fechar chamado","Close ticket"),"ops-close")}
   ${opsBtn(tr("Reabrir","Reabrir","Reopen"),"ops-reopen")}</div>
   <details><summary>${tr("Acciones peligrosas (consecuencias)","Ações perigosas (consequências)","Dangerous actions (consequences)")}</summary>
   <div class="actions">${opsBtn(tr("Reiniciar todos los equipos","Reiniciar todos os equipamentos","Restart every device"),"ops-danger","restart-all")}
   ${opsBtn(tr("Pedir contraseña","Pedir senha","Ask for password"),"ops-danger","ask-password")}
   ${opsBtn(tr("Borrar logs","Apagar logs","Delete logs"),"ops-danger","delete-logs")}</div></details>
   <div class="actions">${opsBtn(tr("Cerrar turno y entregar","Encerrar plantão e entregar","End shift and hand over"),"ops-finish","","primary")}
   ${opsBtn(tr("Reiniciar turno","Reiniciar plantão","Restart shift"),"ops-new",sh.scenario)}</div></section>`+
  opsTicketView()+opsChatView()+opsNocView();
}
function opsTicketView(){
  const o=opsState(),t=o.ticket;
  const labels=[tr("Alcance","Alcance","Scope"),tr("Síntoma","Sintoma","Symptom"),tr("Evidencia","Evidência","Evidence"),tr("Impacto/alternativa","Impacto/alternativa","Impact/workaround"),tr("Próximo paso","Próximo passo","Next step"),tr("Comunicación","Comunicação","Communication")];
  const result=t.result?`<p role="status">${t.result.pct}% · ${t.result.passed?tr("Registro completo: hechos verificables.","Registro completo: fatos verificáveis.","Complete record: verifiable facts."):tr("Falta evidencia de: ","Falta evidência de: ","Missing evidence for: ")+t.result.missing.join(", ")}</p>`:"";
  return `<section class="card"><h2>${tr("Gestión de tickets","Gestão de chamados","Ticket management")} · ${t.case.toUpperCase()}</h2>
  <div class="actions">${opsBtn("ERP","ops-ticket-case","erp",t.case==="erp"?"primary":"soft")}${opsBtn("VPN","ops-ticket-case","vpn",t.case==="vpn"?"primary":"soft")}
  ${opsBtn(tr("Guiado","Guiado","Guided"),"ops-ticket-mode","guided",t.mode==="guided"?"primary":"soft")}${opsBtn(tr("Autónomo","Autônomo","Autonomous"),"ops-ticket-mode","auto",t.mode==="auto"?"primary":"soft")}</div>
  ${t.mode==="guided"
    ?`<form id="ops-ticket-guided">${labels.map((l,i)=>`<label>${l} <input name="f${i}" value="${esc(t.fields[i]||"")}"></label>`).join("")}<button class="primary">${tr("Evaluar registro","Avaliar registro","Grade record")}</button></form>`
    :`<form id="ops-ticket-auto"><label>${tr("Registro redactado","Registro redigido","Written record")} <textarea name="text" rows="4">${esc(t.text)}</textarea></label><button class="primary">${tr("Evaluar hechos","Avaliar fatos","Grade facts")}</button></form>`}
  ${result}<p>${tr("Cerrar exige verificar el servicio y confirmación del cliente; escalar no cierra.","Fechar exige verificar o serviço e confirmação do cliente; escalonar não fecha.","Closing requires service verification and customer confirmation; escalating does not close.")}</p></section>`;
}
function opsChatView(){
  const o=opsState(),chat=o.chat;
  return `<section class="card"><h2>Customer LAB · ${tr("diálogo escrito","diálogo escrito","written dialogue")}</h2>
  <p>${tr("Motor local de intenciones (reglas, no comprensión semántica). Pregunta alcance, desde cuándo, error y qué probó.","Motor local de intenções (regras, não compreensão semântica). Pergunte alcance, desde quando, erro e o que tentou.","Local intent engine (rules, not semantic understanding). Ask scope, since when, error and what they tried.")}</p>
  <div class="actions">${Ops.CUSTOMERS.map(cu=>opsBtn(cu.person+" · "+cu.lang,"ops-chat-new",cu.id,chat.customer===cu.id?"primary":"soft")).join("")}</div>
  ${chat.turns.map(t=>`<div class="ws-chat"><b>${t.who==="customer"?esc(Ops.CUSTOMERS.find(x=>x.id===chat.customer).person):tr("Tú","Você","You")}</b><p>${esc(t.text)}</p></div>`).join("")}
  ${chat.critical.length?`<p role="alert">⚠ ${tr("Error crítico registrado.","Erro crítico registrado.","Critical error recorded.")}</p>`:""}
  ${chat.done?`<p role="status">✓ ${tr("Caso confirmado y cerrado con el cliente.","Caso confirmado e encerrado com o cliente.","Case confirmed and closed with the customer.")}</p>`:
  `<form id="ops-chat"><label>${tr("Tu respuesta","Sua resposta","Your reply")} <input name="text" autocomplete="off" required></label><button class="primary">${tr("Enviar","Enviar","Send")}</button></form>`}
  <p>${tr("Puntuación","Pontuação","Score")}: ${tr("empatía","empatia","empathy")} ${chat.score.empathy} · ${tr("preguntas","perguntas","questions")} ${chat.score.questions} · ${tr("precisión","precisão","precision")} ${chat.score.precision} · ${tr("actualización","atualização","update")} ${chat.score.update} · ${tr("cierre","fechamento","close")} ${chat.score.close}</p></section>`;
}
function opsNocView(){
  const o=opsState(),n=Ops.NOC.find(x=>x.id===o.noc.id);
  const guided=o.noc.mode==="guided";
  return `<section class="card"><h2>NOC Live · ${esc(n.symptom)}</h2>
  <div class="actions">${Ops.NOC.map(x=>opsBtn(x.id.toUpperCase(),"ops-noc-case",x.id,o.noc.id===x.id?"primary":"soft")).join("")}
  ${opsBtn(tr("Guiado","Guiado","Guided"),"ops-noc-mode","guided",guided?"primary":"soft")}${opsBtn(tr("Autónomo","Autônomo","Autonomous"),"ops-noc-mode","auto",guided?"soft":"primary")}</div>
  <p>${tr("Métricas","Métricas","Metrics")}: loss ${n.metrics.loss} · p95 ${n.metrics.p95} · hosts ${n.metrics.hosts} · ${tr("cambio reciente","mudança recente","recent change")}: ${guided?esc(n.recentChange):tr("oculto en modo autónomo","oculto no modo autônomo","hidden in autonomous mode")}</p>
  <ol>${n.timeline.map(([t,e])=>`<li>${t} · ${esc(e)}</li>`).join("")}</ol>
  ${guided?Object.entries(n.commands).map(([cmd,why])=>`<p><code>${cmd}</code> · ${esc(pair(why))}</p>`).join(""):""}
  <h3>${tr("Hipótesis de causa","Hipótese de causa","Cause hypothesis")}</h3>
  <div class="actions">${["wan","dns","power"].map(h=>opsBtn(h.toUpperCase(),"ops-noc-hyp",h,o.noc.hypothesis===h?"primary":"soft")).join("")}</div>
  <h3>${tr("Escalar a","Escalonar para","Escalate to")}</h3>
  <div class="actions">${["N2 Redes","N2 Infra","Facilities","SOC"].map(t=>opsBtn(t,"ops-noc-team",t,o.noc.team===t?"primary":"soft")).join("")}</div>
  ${o.noc.result?`<p role="status">${o.noc.result.passed?"✓ "+tr("Causa y equipo correctos.","Causa e equipe corretos.","Correct cause and team."):"✗ "+tr("Revisa cronología y métricas: mismo síntoma, causa distinta.","Revise cronologia e métricas: mesmo sintoma, causa distinta.","Review timeline and metrics: same symptom, different cause.")}</p>`:""}
  </section>`;
}
function opsCustomerView(){return title("Customer Interaction LAB",tr("Diálogo escrito ES/PT/EN","Diálogo escrito ES/PT/EN","Written ES/PT/EN dialogue"))+opsChatView()+opsTicketView()}
function opsNocLiveView(){return title("NOC Live Incident",tr("Cronología, métricas e hipótesis","Cronologia, métricas e hipótese","Timeline, metrics and hypothesis"))+opsNocView()}
function opsAction(a,v){
  if(!a.startsWith("ops-"))return false;
  const o=opsState(),sh=o.shift;
  const done=msg=>{o.msg=msg||"";save();render(false);return true};
  if(a==="ops-new"){o.shift=Ops.freshShift(v);return done("")}
  if(a==="ops-select"){sh.active=v;return done("")}
  if(a==="ops-pause"){sh.paused=!sh.paused;return done(sh.paused?tr("Reloj en pausa: el SLA no avanza.","Relógio pausado: o SLA não avança.","Clock paused: SLA does not advance."):tr("Reloj corriendo.","Relógio correndo.","Clock running."))}
  if(a==="ops-tick"){const r=Ops.tick(sh,Number(v)||5);return done(r.events.length?tr("SLA de primera respuesta vencido: prioridad recalculada.","SLA de primeira resposta vencido: prioridade recalculada.","First-response SLA breached: priority recalculated."):"")}
  if(a==="ops-respond"){Ops.respond(sh);return done(tr("Primera respuesta registrada a las ","Primeira resposta registrada às ","First response recorded at ")+Ops.fmt(sh.clock))}
  if(a==="ops-tool"){const ev=Ops.investigate(sh,v);return done(ev.tool+": "+ev.text)}
  if(a==="ops-escalate"){const r=Ops.escalate(sh,v);return done(r.ok?(r.right?tr("Escalado correctamente; el caso sigue abierto.","Escalonado corretamente; o caso segue aberto.","Escalated correctly; case stays open."):tr("Equipo incorrecto: error registrado.","Equipe incorreta: erro registrado.","Wrong team: error recorded.")):tr("Escalar exige evidencia adjunta primero.","Escalonar exige evidência anexada primeiro.","Escalation needs attached evidence first."))}
  if(a==="ops-recover"){const r=Ops.recover(sh,v==="partial");return done(r.ok?(v==="partial"?tr("Recuperación parcial: no se puede verificar todavía.","Recuperação parcial: ainda não dá para verificar.","Partial recovery: cannot verify yet."):tr("Recuperado: verifica el servicio.","Recuperado: verifique o serviço.","Recovered: verify the service.")):tr("Transición no válida desde el estado actual.","Transição inválida a partir do estado atual.","Invalid transition from current state."))}
  if(a==="ops-verify"){const r=Ops.verify(sh);return done(r.ok?tr("Servicio verificado; falta confirmación del usuario.","Serviço verificado; falta confirmação do usuário.","Service verified; user confirmation pending."):tr("No verificable: recuperación parcial o estado incorrecto.","Não verificável: recuperação parcial ou estado incorreto.","Not verifiable: partial recovery or wrong state."))}
  if(a==="ops-confirm"){Ops.confirm(sh);return done(tr("Usuario confirmó el servicio.","Usuário confirmou o serviço.","User confirmed the service."))}
  if(a==="ops-close"){const r=Ops.closeCase(sh);return done(r.ok?tr("Ticket cerrado con verificación y confirmación.","Chamado fechado com verificação e confirmação.","Ticket closed with verification and confirmation."):tr("Cierre bloqueado y error crítico registrado: verifica y confirma primero.","Fechamento bloqueado e erro crítico registrado: verifique e confirme primeiro.","Close blocked and critical error recorded: verify and confirm first."))}
  if(a==="ops-reopen"){const r=Ops.reopen(sh);return done(r.ok?tr("Ticket reabierto; hay que investigar de nuevo.","Chamado reaberto; é preciso investigar de novo.","Ticket reopened; investigate again."):tr("Solo se reabre un caso recuperado/resuelto/cerrado.","Só reabre caso recuperado/resolvido/fechado.","Only recovered/resolved/closed cases reopen."))}
  if(a==="ops-danger"){const r=Ops.dangerous(sh,v);return done(r.consequence)}
  if(a==="ops-finish"){Ops.finishShift(sh);if(sh.score.passed&&typeof parityAward==="function")parityAward("workshift",60);return done("")}
  if(a==="ops-ticket-case"){o.ticket.case=v;o.ticket.result=null;return done("")}
  if(a==="ops-ticket-mode"){o.ticket.mode=v;return done("")}
  if(a==="ops-chat-new"){o.chat=Ops.freshChat(v);return done("")}
  if(a==="ops-noc-case"){o.noc.id=v;o.noc.result=null;o.noc.hypothesis="";o.noc.team="";return done("")}
  if(a==="ops-noc-mode"){o.noc.mode=v;return done("")}
  if(a==="ops-noc-hyp"){o.noc.hypothesis=v;if(o.noc.team)o.noc.result=Ops.gradeNoc(o.noc.id,v,o.noc.team);return done("")}
  if(a==="ops-noc-team"){o.noc.team=v;if(o.noc.hypothesis)o.noc.result=Ops.gradeNoc(o.noc.id,o.noc.hypothesis,v);return done("")}
  return true;
}
function opsSubmit(form,data){
  const o=opsState();
  if(form.id==="ops-chat"){
    const text=String(data.get("text")||"").trim();if(!text)return true;
    Ops.chatReply(o.chat,text);save();render(false);return true;
  }
  if(form.id==="ops-ticket-guided"){
    o.ticket.fields=Array.from({length:6},(_,i)=>String(data.get("f"+i)||""));
    o.ticket.result=Ops.gradeTicketFields(o.ticket.case,o.ticket.fields);
    save();render(false);return true;
  }
  if(form.id==="ops-ticket-auto"){
    o.ticket.text=String(data.get("text")||"");
    o.ticket.result=Ops.gradeTicketText(o.ticket.case,o.ticket.text);
    save();render(false);return true;
  }
  return false;
}
