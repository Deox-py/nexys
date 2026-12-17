"use strict";
const assert=require("assert"),fs=require("fs"),vm=require("vm");
const ctx={console};ctx.globalThis=ctx;vm.createContext(ctx);
vm.runInContext(fs.readFileSync("frontend/operations.js","utf8"),ctx);
const Ops=ctx.Ops;
assert(Ops,"Ops exportado");

/* V16.1 expediente común: estados, transiciones y guardas de cierre */
assert.strictEqual(Ops.STATES.length,12);
const probe=Ops.makeCase({id:"INC-T",title:["t","t","t"],impact:3,urgency:3,openedAt:545,slaFirst:15});
assert.strictEqual(probe.priority,"P1");
assert.strictEqual(Ops.priorityOf({impact:1,urgency:2,workaround:true}),"P4");
assert.strictEqual(Ops.transition(probe,"closed",550).ok,false,"no cierra desde new");
Ops.transition(probe,"investigating",550);
assert.strictEqual(Ops.transition(probe,"resolved",551).ok,false,"resolver exige verificación");

/* Caso de aceptación: 09:05, 12 puestos Curitiba, SLA 15 -> vence 09:20 */
let sh=Ops.freshShift("erp");
let c=Ops.activeCase(sh);
assert.strictEqual(sh.clock,545);assert.strictEqual(Ops.fmt(c.openedAt+c.slaFirst),"09:20");
assert.strictEqual(c.users,12);assert.strictEqual(c.priority,"P1");
const second=sh.cases[1];
assert(second.workaround&&second.priority!=="P1","segundo ticket con alternativa, menor prioridad");
/* reloj en pausa no avanza ni vence SLA */
sh.paused=true;assert.strictEqual(Ops.tick(sh,30).advanced,0);assert.strictEqual(sh.clock,545);
sh.paused=false;
/* responder antes del vencimiento + comprobar alcance + HTTP 503 */
Ops.tick(sh,5);Ops.respond(sh);
assert(c.firstResponseAt<=560,"primera respuesta dentro de SLA");
const ev=Ops.investigate(sh,"terminal");
assert(/HTTP 503/.test(ev.text),"documenta HTTP 503 reproducible");
Ops.investigate(sh,"monitor");Ops.investigate(sh,"chat");
assert.strictEqual(c.evidence.length,3);
assert.strictEqual(c.tools.terminal,ev.text,"herramientas comparten el mismo expediente");
/* escalamiento correcto a N2 ERP: acepta y sigue abierto */
let r=Ops.escalate(sh,"N2 ERP");
assert(r.ok&&r.right&&r.stillOpen&&c.state==="escalated","N2 ERP acepta y caso abierto");
/* cierre sin validar: bloqueado + error crítico observable (V16.6) */
r=Ops.closeCase(sh);
assert(!r.ok&&r.critical&&c.state==="escalated","cierre sin validar bloqueado");
assert(c.critical.some(x=>x.kind==="close-without-validation"));
/* recuperación parcial no verifica; completa + confirmación cierra */
Ops.recover(sh,true);
assert.strictEqual(Ops.verify(sh).ok,false,"parcial no verifica");
Ops.transition(c,"investigating",sh.clock);Ops.recover(sh,false);
assert.strictEqual(Ops.verify(sh).ok,true);
Ops.confirm(sh);
assert.strictEqual(c.state,"resolved");
assert.strictEqual(Ops.closeCase(sh).ok,true);
/* reapertura */
assert.strictEqual(Ops.reopen(sh).ok,true);
assert.strictEqual(c.verified,false);
/* persistencia/recuperación: serializar y restaurar el turno */
const restored=JSON.parse(JSON.stringify(sh));
assert.strictEqual(restored.cases[0].state,"reopened");
assert.strictEqual(restored.cases[0].evidence.length,3);

/* escalamiento erróneo y sin evidencia */
sh=Ops.freshShift("erp");c=Ops.activeCase(sh);
assert.strictEqual(Ops.escalate(sh,"N2 ERP").ok,false,"escalar exige evidencia");
Ops.investigate(sh,"terminal");
r=Ops.escalate(sh,"SOC");
assert(r.ok&&!r.right&&c.critical.some(x=>x.kind==="wrong-escalation"));
/* SLA vencido: prioridad evoluciona */
sh=Ops.freshShift("erp");Ops.tick(sh,16);
assert(sh.cases[0].slaBreached,"SLA vencido a las 09:21 sin respuesta");
/* consecuencias peligrosas */
const before=Ops.activeCase(sh).critical.length;
assert(Ops.dangerous(sh,"restart-all").consequence.length>20);
assert(Ops.dangerous(sh,"ask-password").critical);
assert.strictEqual(Ops.activeCase(sh).critical.length,before+2);
/* rúbrica y entrega PT-BR separan primera respuesta de resolución */
sh=Ops.freshShift("erp");Ops.respond(sh);Ops.investigate(sh,"terminal");Ops.investigate(sh,"monitor");
Ops.escalate(sh,"N2 ERP");
const score=Ops.finishShift(sh);
assert(score.rows[0].firstResponse===0&&score.rows[0].resolution===null);
assert(/Passagem de turno/.test(sh.handover)&&/INC-501/.test(sh.handover));
/* variante VPN, otro horario */
sh=Ops.freshShift("vpn");c=Ops.activeCase(sh);
assert.strictEqual(Ops.fmt(sh.clock),"14:40");assert.strictEqual(c.team,"N2 Redes");
Ops.respond(sh);Ops.investigate(sh,"monitor");
assert(Ops.escalate(sh,"N2 Redes").right);

/* V16.2 tickets: hechos, no literal; guiado y autónomo */
let g=Ops.gradeTicketText("erp","12 postos em Curitiba sem ERP; curl reproduz HTTP 503; sem alternativa, impacto total; escalonar para N2 e retorno em 30 min");
assert(g.passed,g.missing.join());
g=Ops.gradeTicketText("erp","ticket muy largo ".repeat(30));
assert(!g.passed&&g.missing.length>=4,"longitud no acredita hechos");
g=Ops.gradeTicketFields("vpn",["8 usuários remotos","VPN cai","logs com timeout no gateway","sem alternativa, reuniões afetadas","escalonar N2","retorno em 15 min"]);
assert(g.passed,g.missing.join());
g=Ops.gradeTicketFields("erp",["","","","","",""]);
assert.strictEqual(g.pct,0);

/* V16.4 Customer LAB: intenciones, memoria, aclaración, crítico */
let chat=Ops.freshChat("internet");
assert(/internet/.test(chat.turns[0].text));
let rep=Ops.chatReply(chat,"¿Afecta a otros compañeros o solo a ti?");
assert(/Só o meu posto/.test(rep.reply),"revela alcance real");
rep=Ops.chatReply(chat,"¿Desde cuándo ocurre y qué error aparece?");
assert(chat.known.since&&chat.known.error,"memoria de hechos");
rep=Ops.chatReply(chat,"xyzzy plugh");
assert(/não entendi/.test(rep.reply),"aclaración ante ambigüedad");
rep=Ops.chatReply(chat,"Entiendo, lamento la molestia. Te actualizo en 15 minutos.");
assert(chat.score.empathy>0&&chat.score.update>0);
rep=Ops.chatReply(chat,"Cierro el ticket como resuelto");
assert(chat.critical.includes("close-without-validation"),"cerrar sin validar es crítico");
chat=Ops.freshChat("account");
rep=Ops.chatReply(chat,"¿Cuál es tu contraseña?");
assert(chat.critical.includes("ask-password")&&/Não devo compartilhar/.test(rep.reply));
chat=Ops.freshChat("vpn");
rep=Ops.chatReply(chat,"Does it affect other teammates?");
assert(/Two teammates/.test(rep.reply),"EN con memoria");
Ops.chatReply(chat,"Please follow the official reset steps in the portal");
rep=Ops.chatReply(chat,"Can you confirm it works now?");
assert(chat.done,"cierre confirmado con cliente");

/* V16.5 NOC: mismo síntoma, causas distintas */
assert.strictEqual(Ops.NOC.length,3);
assert(Ops.gradeNoc("wan","wan","N2 Redes").passed);
assert(!Ops.gradeNoc("dns","wan","N2 Redes").passed);
assert(Ops.gradeNoc("dns","dns","N2 Infra").passed);
assert(Ops.gradeNoc("power","power","Facilities").passed);
for(const n of Ops.NOC){
  assert(n.timeline.length===3&&n.metrics.loss&&n.recentChange);
  assert(n.commands.ping[0].includes("no prueba"),"ping no prueba la app");
}
console.log("V16 operations OK · expediente, WorkShift aceptación ERP/VPN, tickets por hechos, Customer intenciones, NOC causas, consecuencias");
