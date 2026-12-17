"use strict";
// P0.3 · Cuatro prácticas con evidencia propia. Cada una acredita solo su competencia.
globalThis.Practices = (() => {
  const defs = {
    "desk-itil": { rubric:1, title:["Clasificación ITIL","Classificação ITIL"], questions:[
      { q:["Los cajeros no pueden facturar y RR. HH. pide un ratón adicional. ¿Cómo clasificas?","Os caixas não faturam e o RH pede um mouse adicional. Como classificar?"],
        options:[["Ambos incidentes","Ambos incidentes"],["Facturación: incidente · ratón: solicitud","Faturamento: incidente · mouse: solicitação"],["Ambos solicitudes","Ambos solicitações"]], answer:1,
        feedback:["Hay interrupción de un servicio y un pedido previsto en catálogo.","Há interrupção de serviço e pedido previsto em catálogo."] },
      { q:["La misma caída volvió cuatro veces y el servicio ya se restauró. ¿Dónde va la causa?","A mesma queda voltou quatro vezes e o serviço foi restaurado. Onde vai a causa?"],
        options:[["Registro de problema vinculado","Registro de problema vinculado"],["Nueva solicitud de equipo","Nova solicitação de equipamento"],["Cerrar sin vincular","Fechar sem vincular"]], answer:0,
        feedback:["El problema investiga causas de incidentes relacionados.","O problema investiga causas de incidentes relacionados."] },
      { q:["Una sucursal sin facturación ni alternativa frente a un gerente con ratón de repuesto. ¿Prioridad?","Filial sem faturamento nem alternativa contra gerente com mouse reserva. Prioridade?"],
        options:[["Gerente primero por cargo","Gerente primeiro pelo cargo"],["Sucursal primero por impacto y sin alternativa","Filial primeiro por impacto e sem alternativa"],["Orden de llegada siempre","Ordem de chegada sempre"]], answer:1,
        feedback:["La prioridad se justifica con alcance y alternativa, no con el cargo.","Prioridade se justifica por alcance e alternativa, não pelo cargo."] } ] },
    "desk-sla": { rubric:1, title:["SLA: hora límite y comunicación","SLA: prazo e comunicação"], questions:[
      { q:["SLA continuo de primera respuesta: 15 min. Apertura 09:05. ¿Hora límite?","SLA contínuo de primeira resposta: 15 min. Abertura 09:05. Prazo?"],
        options:[["09:15","09:15"],["09:20","09:20"],["09:30","09:30"]], answer:1,
        feedback:["09:05 + 15 minutos = 09:20, para responder, no para reparar.","09:05 + 15 minutos = 09:20, para responder, não reparar."] },
      { q:["Apertura 14:53, respuesta en 15 min. ¿Límite?","Abertura 14:53, resposta em 15 min. Prazo?"],
        options:[["15:08","15:08"],["15:15","15:15"],["14:58","14:58"]], answer:0,
        feedback:["7 minutos hasta las 15:00 y 8 más: 15:08.","7 minutos até 15:00 e mais 8: 15:08."] },
      { q:["Aún investigas y vence la primera respuesta. ¿Qué comunicas?","Ainda investigando e vence a primeira resposta. O que comunicar?"],
        options:[["Prometer reparación hoy","Prometer reparo hoje"],["Confirmar recepción, impacto y hora del próximo contacto","Confirmar recebimento, impacto e próximo contato"],["Esperar a tener la causa","Esperar ter a causa"]], answer:1,
        feedback:["La primera respuesta confirma y acuerda seguimiento sin prometer reparación.","A primeira resposta confirma e combina retorno sem prometer reparo."] } ] },
    "desk-record": { rubric:1, title:["Documentación y transferencia","Documentação e transferência"], questions:[
      { q:["¿Qué registro permite que otro técnico continúe sin repetir pruebas?","Qual registro permite continuar sem repetir testes?"],
        options:[["«Falla de red, revisar»","«Falha de rede, revisar»"],["Síntoma, alcance, comprobaciones con resultado, responsable y próximo paso","Sintoma, alcance, verificações com resultado, responsável e próximo passo"],["Solo la hora de cierre","Só o horário de fechamento"]], answer:1,
        feedback:["Evidencia y responsable hacen transferible el caso.","Evidência e responsável tornam o caso transferível."] },
      { q:["N2 acepta el caso y el servicio sigue caído. ¿Estado correcto?","N2 aceita e o serviço continua fora. Estado correto?"],
        options:[["Cerrado verificado","Fechado verificado"],["Escalado y en seguimiento, no cerrado","Escalado e em acompanhamento, não fechado"],["Resuelto por escalamiento","Resolvido por escalonamento"]], answer:1,
        feedback:["Escalar transfiere responsabilidad; no verifica recuperación.","Escalar transfere responsabilidade; não verifica recuperação."] },
      { q:["Antes de cerrar, ¿qué evidencia falta si solo ping responde?","Antes de fechar, que evidência falta se só o ping responde?"],
        options:[["Ninguna","Nenhuma"],["La tarea original del usuario funcionando y su confirmación","A tarefa original funcionando e confirmação do usuário"],["Otro ping igual","Outro ping igual"]], answer:1,
        feedback:["ICMP no garantiza la aplicación; se verifica la tarea real.","ICMP não garante a aplicação; verifica-se a tarefa real."] } ] },
    "ops-restore": { rubric:1, title:["Restauración, RPO y RTO","Restauração, RPO e RTO"], questions:[
      { q:["Caída 14:00, RPO 30 min, RTO 2 h. ¿Punto mínimo y límite de recuperación?","Queda 14:00, RPO 30 min, RTO 2 h. Ponto mínimo e limite?"],
        options:[["13:30 y 16:00","13:30 e 16:00"],["14:30 y 15:00","14:30 e 15:00"],["13:00 y 18:00","13:00 e 18:00"]], answer:0,
        feedback:["RPO mira hacia atrás desde la caída; RTO hacia adelante.","RPO olha para trás da queda; RTO para frente."] },
      { q:["Última copia recuperable 10:20, caída 11:00, RPO 30 min. ¿Resultado?","Último backup recuperável 10:20, queda 11:00, RPO 30 min. Resultado?"],
        options:[["RPO cumplido","RPO cumprido"],["RPO excedido por 10 minutos","RPO excedido em 10 minutos"],["RTO excedido","RTO excedido"]], answer:1,
        feedback:["La brecha es 40 minutos y solo se toleran 30.","A lacuna é 40 minutos e toleram-se 30."] },
      { q:["¿Cómo se valida una restauración sin arriesgar datos en uso?","Como validar restauração sem arriscar dados em uso?"],
        options:[["Sobrescribir producción y mirar","Sobrescrever produção e olhar"],["Restaurar en destino aislado y verificar contenido, permisos e integridad","Restaurar em destino isolado e verificar conteúdo, permissões e integridade"],["Confiar en que la copia terminó bien","Confiar que o backup terminou bem"]], answer:1,
        feedback:["Copia terminada no equivale a recuperación comprobada.","Backup concluído não equivale a recuperação comprovada."] } ] }
  };
  // P0.5 · Matriz de las 37 competencias: evidencia exigida y estado honesto.
  // "specific" = práctica propia; "guided-lab" = laboratorio en contexto, solo
  // acredita práctica guiada; dominio autónomo y retención siguen pendientes.
  const MATRIX = {
    "fund-hw":["task",0,"guided-lab","Ordenar procesos y contrastar CPU, memoria y disco antes y después."],
    "fund-files":["task",1,"guided-lab","Identificar la versión correcta entre homónimos por ruta, fecha y contenido."],
    "fund-diag":["printer",1,"guided-lab","Aislar una variable con comparación controlada y repetir la tarea original."],
    "win-user":["ad",0,"guided-lab","Contrastar permisos efectivos y validar acceso mínimo con la cuenta afectada."],
    "win-process":["task",0,"guided-lab","Reconocer tarea bloqueada, proteger el trabajo y comprobar recuperación."],
    "win-service":["powershell",0,"guided-lab","Leer estado y eventos, actuar con permiso y verificar servicio y función."],
    "win-print":["printer",0,"guided-lab","Localizar la cola correcta y confirmar página física sin borrar trabajos ajenos."],
    "win-cmd":["windows",0,"guided-lab","Guardar salida de interfaz, puerta y nombre; distinguir fallo de red y de servicio."],
    "net-ip":["network",1,"guided-lab","Elegir siguiente salto local y remoto y justificar la ruta."],
    "net-subnet":["network",1,"guided-lab","Calcular red, difusión y hosts de una subred nueva; rechazar puerta fuera del bloque."],
    "net-dhcp":["windows",0,"guided-lab","Identificar la etapa DORA interrumpida y comprobar concesión, puerta y servicio."],
    "net-dns":["network",0,"guided-lab","Separar NXDOMAIN, timeout y fallo HTTP; repetir consulta y abrir por nombre."],
    "net-wifi":["network",0,"guided-lab","Comparar dos puestos y ubicaciones; aislar asociación, señal o IP."],
    "net-vpn":["windows",1,"guided-lab","Comprobar túnel, ruta y resolución interna; validar el recurso autorizado."],
    "corp-ad":["ad",0,"guided-lab","Comprobar identidad, origen del bloqueo y ausencia de recurrencia."],
    "corp-mfa":["ad",1,"guided-lab","Gestionar solicitud no reconocida, registrar hora y confirmar recepción."],
    "corp-m365":["mail",1,"guided-lab","Distinguir cuenta, licencia y aprovisionamiento; probar el buzón web."],
    "corp-outlook":["mail",0,"guided-lab","Comparar el mismo mensaje en web y escritorio y verificar sincronización."],
    "corp-remote":["tickets",1,"guided-lab","Pedir consentimiento, delimitar el control remoto y confirmar el fin de sesión."],
    "desk-itil":["tickets",0,"specific","Clasificar alta e interrupción; justificar prioridad con alcance y alternativa."],
    "desk-sla":["tickets",0,"specific","Calcular vencimiento con otra hora inicial; avisar sin prometer reparación."],
    "desk-talk":["tickets",1,"guided-lab","Redactar en PT-BR empatía, pregunta de alcance y próximo contacto."],
    "desk-record":["tickets",0,"specific","Documentar síntoma, comprobación y responsable; diferenciar escalamiento de cierre."],
    "linux-infra":["monitor",0,"guided-lab","Relacionar error del cliente con una dependencia y probar el recorrido completo."],
    "linux-shell":["linux",1,"guided-lab","Encontrar un registro por ruta y extraer el evento sin cambiar archivos."],
    "linux-perms":["linux",0,"guided-lab","Interpretar propietario, grupo y permisos; quién puede escribir y por qué."],
    "linux-systemd":["linux",0,"guided-lab","Correlacionar unidad y eventos; comprobar función aunque diga active."],
    "auto-pipe":["powershell",1,"guided-lab","Filtrar objetos por propiedad y contrastar con muestra manual."],
    "auto-if":["powershell",1,"guided-lab","Procesar éxitos y fallos sin reutilizar estado; conciliar totales."],
    "auto-check":["powershell",1,"guided-lab","Detectar alcance excesivo en vista previa y tratar el error sin cambios accidentales."],
    "ops-baseline":["monitor",0,"guided-lab","Comparar ventanas equivalentes, explicar p95 frente a media y confirmar retorno."],
    "ops-change":["linux",0,"guided-lab","Contrastar con y sin cambio; aplicar reversión y medir de nuevo."],
    "ops-restore":["tickets",0,"specific","Seleccionar copia válida, brecha y tiempo; restaurar en prueba y validar contenido."],
    "soc-cia":["ad",0,"guided-lab","Relacionar evidencia con confidencialidad, integridad o disponibilidad."],
    "soc-phishing":["monitor",1,"guided-lab","Reconocer señales, reportar por el canal previsto y conservar la referencia."],
    "soc-siem":["monitor",1,"guided-lab","Correlacionar hora, origen, cuenta y MFA; separar hechos e hipótesis."],
    "soc-response":["monitor",1,"guided-lab","Preparar relevo con evidencia y responsable; obtener acuse de recibo."]
  };
  function grade(s, id, answers, now = Date.now()) {
    const def = defs[id];
    if (!def || !Array.isArray(answers)) return { passed:false, xp:0, good:[] };
    const good = def.questions.map((q,i) => answers[i] === q.answer);
    const passed = good.every(Boolean);
    const xp = Progress.recordEvidence(s, {
      competency:id, rubric:def.rubric, caseId:"practice."+id, seed:0, mode:"guided",
      actions:answers.slice(), verification:good.slice(), result:passed?"passed":"failed", at:now
    });
    return { passed, xp, good };
  }
  return { defs, grade, matrix:MATRIX };
})();
