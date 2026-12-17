"use strict";
// P0.3 · Cuatro prácticas con evidencia propia. Cada una acredita solo su competencia.
globalThis.Practices = (() => {
  const defs = {
    "desk-itil": { rubric:1, title:["Clasificación ITIL","Classificação ITIL"], questions:[
      { q:["Los cajeros no pueden facturar y RR. HH. pide un ratón adicional. ¿Cómo clasificas?","Os caixas não faturam e o RH pede um mouse adicional. Como classificar?"],
        options:[["Ambos son incidentes de servicio", "Ambos são incidentes de serviço"],["Facturación: incidente · ratón: solicitud","Faturamento: incidente · mouse: solicitação"],["Ambos son solicitudes de catálogo", "Ambos são solicitações de catálogo"]], answer:1,
        feedback:["Hay interrupción de un servicio y un pedido previsto en catálogo.","Há interrupção de serviço e pedido previsto em catálogo."], optionWhy: [["El ratón adicional no es interrupción de un servicio.", "O mouse adicional não é interrupção de um serviço.", "The extra mouse is not a service interruption."], ["Facturación caída es incidente; el ratón, solicitud de catálogo.", "Faturamento fora é incidente; o mouse, solicitação de catálogo.", "Billing down is an incident; the mouse, a catalog request."], ["Los cajeros sin facturar sí sufren una interrupción.", "Os caixas sem faturar sofrem sim uma interrupção.", "Checkouts unable to bill do suffer an interruption."]] },
      { q:["La misma caída volvió cuatro veces y el servicio ya se restauró. ¿Dónde va la causa?","A mesma queda voltou quatro vezes e o serviço foi restaurado. Onde vai a causa?"],
        options:[["Registro de problema vinculado","Registro de problema vinculado"],["Nueva solicitud de equipo de repuesto", "Nova solicitação de equipamento reserva"],["Cerrar los incidentes sin vincular", "Fechar os incidentes sem vincular"]], answer:0,
        feedback:["El problema investiga causas de incidentes relacionados.","O problema investiga causas de incidentes relacionados."], optionWhy: [["El problema vinculado investiga la causa de los incidentes.", "O problema vinculado investiga a causa dos incidentes.", "The linked problem investigates the incidents' cause."], ["Pedir equipo no analiza por qué volvió la caída.", "Pedir equipamento não analisa por que a queda voltou.", "Requesting equipment does not analyze why the outage returned."], ["Cerrar sin vincular pierde el patrón de recurrencia.", "Fechar sem vincular perde o padrão de recorrência.", "Closing unlinked loses the recurrence pattern."]] },
      { q:["Una sucursal sin facturación ni alternativa frente a un gerente con ratón de repuesto. ¿Prioridad?","Filial sem faturamento nem alternativa contra gerente com mouse reserva. Prioridade?"],
        options:[["Gerente primero por su cargo directivo", "Gerente primeiro pelo cargo diretivo"],["Sucursal primero por impacto y sin alternativa","Filial primeiro por impacto e sem alternativa"],["Orden de llegada, siempre sin excepción", "Ordem de chegada, sempre sem exceção"]], answer:1,
        feedback:["La prioridad se justifica con alcance y alternativa, no con el cargo.","Prioridade se justifica por alcance e alternativa, não pelo cargo."], optionWhy: [["El cargo no manda: el gerente tiene ratón de repuesto.", "O cargo não manda: o gerente tem mouse reserva.", "Rank does not rule: the manager has a spare mouse."], ["Sucursal sin facturar ni alternativa: impacto mayor primero.", "Filial sem faturar nem alternativa: maior impacto primeiro.", "Branch unable to bill with no workaround: biggest impact first."], ["El orden de llegada ignora impacto y alternativas.", "A ordem de chegada ignora impacto e alternativas.", "Arrival order ignores impact and workarounds."]] } ] },
    "desk-sla": { rubric:1, title:["SLA: hora límite y comunicación","SLA: prazo e comunicação"], questions:[
      { q:["SLA continuo de primera respuesta: 15 min. Apertura 09:05. ¿Hora límite?","SLA contínuo de primeira resposta: 15 min. Abertura 09:05. Prazo?"],
        options:[["09:15","09:15"],["09:20","09:20"],["09:30","09:30"]], answer:1,
        feedback:["09:05 + 15 minutos = 09:20, para responder, no para reparar.","09:05 + 15 minutos = 09:20, para responder, não reparar."], optionWhy: [["09:15 solo suma 10 minutos a la apertura de las 09:05.", "09:15 soma só 10 minutos à abertura das 09:05.", "09:15 adds only 10 minutes to the 09:05 opening."], ["09:05 más 15 minutos de primera respuesta: 09:20.", "09:05 mais 15 minutos de primeira resposta: 09:20.", "09:05 plus 15 minutes of first response: 09:20."], ["09:30 suma 25 minutos, más que el SLA de respuesta.", "09:30 soma 25 minutos, mais que o SLA de resposta.", "09:30 adds 25 minutes, more than the response SLA."]] },
      { q:["Apertura 14:53, respuesta en 15 min. ¿Límite?","Abertura 14:53, resposta em 15 min. Prazo?"],
        options:[["15:08","15:08"],["15:15","15:15"],["14:58","14:58"]], answer:0,
        feedback:["7 minutos hasta las 15:00 y 8 más: 15:08.","7 minutos até 15:00 e mais 8: 15:08."], optionWhy: [["14:53 más 15 minutos cruza la hora: 15:08.", "14:53 mais 15 minutos cruza a hora: 15:08.", "14:53 plus 15 minutes crosses the hour: 15:08."], ["15:15 redondea; el SLA cuenta minutos exactos.", "15:15 arredonda; o SLA conta minutos exatos.", "15:15 rounds; the SLA counts exact minutes."], ["14:58 solo suma 5 minutos a la apertura.", "14:58 soma só 5 minutos à abertura.", "14:58 adds only 5 minutes to the opening."]] },
      { q:["Aún investigas y vence la primera respuesta. ¿Qué comunicas?","Ainda investigando e vence a primeira resposta. O que comunicar?"],
        options:[["Prometer la reparación para hoy mismo", "Prometer o reparo para hoje mesmo"],["Confirmar recepción, impacto y próximo contacto", "Confirmar recebimento, impacto e próximo contato"],["Esperar a conocer la causa raíz", "Esperar conhecer a causa raiz"]], answer:1,
        feedback:["La primera respuesta confirma y acuerda seguimiento sin prometer reparación.","A primeira resposta confirma e combina retorno sem prometer reparo."], optionWhy: [["Prometer reparación hoy sin causa es prometer de más.", "Prometer reparo hoje sem causa é prometer demais.", "Promising a fix today without a cause overpromises."], ["Confirmar recepción, impacto y próximo contacto cumple la respuesta.", "Confirmar recebimento, impacto e próximo contato cumpre a resposta.", "Confirming receipt, impact and next contact meets the response."], ["Esperar la causa incumple el plazo de primera respuesta.", "Esperar a causa descumpre o prazo de primeira resposta.", "Waiting for the cause misses the first-response deadline."]] } ] },
    "desk-record": { rubric:1, title:["Documentación y transferencia","Documentação e transferência"], questions:[
      { q:["¿Qué registro permite que otro técnico continúe sin repetir pruebas?","Qual registro permite continuar sem repetir testes?"],
        options:[["«Falla de red, revisar cuando se pueda»", "«Falha de rede, revisar quando der»"],["Síntoma, pruebas con resultado y responsable", "Sintoma, testes com resultado e responsável"],["Solo la hora de cierre del ticket", "Só o horário de fechamento do chamado"]], answer:1,
        feedback:["Evidencia y responsable hacen transferible el caso.","Evidência e responsável tornam o caso transferível."], optionWhy: [["«Falla de red» no dice síntoma, alcance ni pruebas hechas.", "«Falha de rede» não diz sintoma, alcance nem testes feitos.", "“Network fault” states no symptom, scope or tests done."], ["Síntoma, pruebas con resultado y responsable: transferible.", "Sintoma, testes com resultado e responsável: transferível.", "Symptom, tests with results and owner: transferable."], ["La hora de cierre no permite continuar el diagnóstico.", "O horário de fechamento não permite continuar o diagnóstico.", "The closing time does not let diagnosis continue."]] },
      { q:["N2 acepta el caso y el servicio sigue caído. ¿Estado correcto?","N2 aceita e o serviço continua fora. Estado correto?"],
        options:[["Cerrado y verificado con el usuario", "Fechado e verificado com o usuário"],["Escalado y en seguimiento, no cerrado","Escalado e em acompanhamento, não fechado"],["Resuelto por el hecho de escalar", "Resolvido pelo fato de escalonar"]], answer:1,
        feedback:["Escalar transfiere responsabilidad; no verifica recuperación.","Escalar transfere responsabilidade; não verifica recuperação."], optionWhy: [["El servicio sigue caído: no hay cierre verificado.", "O serviço continua fora: não há fechamento verificado.", "The service is still down: no verified closure."], ["Escalado y en seguimiento: escalar no es cerrar.", "Escalonado e em acompanhamento: escalonar não é fechar.", "Escalated and followed up: escalating is not closing."], ["Escalar transfiere responsabilidad; no resuelve el servicio.", "Escalonar transfere responsabilidade; não resolve o serviço.", "Escalating transfers ownership; it does not fix the service."]] },
      { q:["Antes de cerrar, ¿qué evidencia falta si solo ping responde?","Antes de fechar, que evidência falta se só o ping responde?"],
        options:[["Ninguna, el ping basta para cerrar", "Nenhuma, o ping basta para fechar"],["La tarea original funcionando y confirmada", "A tarefa original funcionando e confirmada"],["Otro ping igual al anterior realizado", "Outro ping igual ao anterior realizado"]], answer:1,
        feedback:["ICMP no garantiza la aplicación; se verifica la tarea real.","ICMP não garante a aplicação; verifica-se a tarefa real."], optionWhy: [["Ping responde ICMP, no que la aplicación del usuario funcione.", "Ping responde ICMP, não que o aplicativo do usuário funcione.", "Ping answers ICMP, not that the user's application works."], ["Falta la tarea original funcionando y la confirmación del usuario.", "Falta a tarefa original funcionando e a confirmação do usuário.", "The original task working and user confirmation are missing."], ["Otro ping repite la misma prueba insuficiente.", "Outro ping repete o mesmo teste insuficiente.", "Another ping repeats the same insufficient test."]] } ] },
    "ops-restore": { rubric:1, title:["Restauración, RPO y RTO","Restauração, RPO e RTO"], questions:[
      { q:["Caída 14:00, RPO 30 min, RTO 2 h. ¿Punto mínimo y límite de recuperación?","Queda 14:00, RPO 30 min, RTO 2 h. Ponto mínimo e limite?"],
        options:[["13:30 y 16:00","13:30 e 16:00"],["14:30 y 15:00","14:30 e 15:00"],["13:00 y 18:00","13:00 e 18:00"]], answer:0,
        feedback:["RPO mira hacia atrás desde la caída; RTO hacia adelante.","RPO olha para trás da queda; RTO para frente."], optionWhy: [["13:30 es 30 minutos antes de la caída; 16:00, 2 h después.", "13:30 é 30 minutos antes da queda; 16:00, 2h depois.", "13:30 is 30 minutes before the outage; 16:00, 2 h after."], ["14:30 mira hacia adelante: eso no es el punto de copia.", "14:30 olha para frente: isso não é o ponto de backup.", "14:30 looks forward: that is not the backup point."], ["13:00 y 18:00 duplican ambos objetivos sin motivo.", "13:00 e 18:00 duplicam ambas as metas sem motivo.", "13:00 and 18:00 double both targets for no reason."]] },
      { q:["Última copia recuperable 10:20, caída 11:00, RPO 30 min. ¿Resultado?","Último backup recuperável 10:20, queda 11:00, RPO 30 min. Resultado?"],
        options:[["RPO cumplido sin pérdida de datos", "RPO cumprido sem perda de dados"],["RPO excedido por 10 minutos","RPO excedido em 10 minutos"],["RTO excedido por la caída", "RTO excedido pela queda"]], answer:1,
        feedback:["La brecha es 40 minutos y solo se toleran 30.","A lacuna é 40 minutos e toleram-se 30."], optionWhy: [["La brecha es 40 minutos; el RPO tolera 30: no se cumple.", "A lacuna é 40 minutos; o RPO tolera 30: não se cumpre.", "The gap is 40 minutes; RPO tolerates 30: not met."], ["RPO excedido por 10 minutos: 40 frente a 30 tolerados.", "RPO excedido em 10 minutos: 40 contra 30 tolerados.", "RPO exceeded by 10 minutes: 40 versus 30 tolerated."], ["El RTO mide el tiempo de recuperación, no la copia.", "O RTO mede o tempo de recuperação, não o backup.", "RTO measures recovery time, not the backup."]] },
      { q:["¿Cómo se valida una restauración sin arriesgar datos en uso?","Como validar restauração sem arriscar dados em uso?"],
        options:[["Sobrescribir producción y comprobar después", "Sobrescrever produção e conferir depois"],["Restaurar en destino aislado y verificar integridad", "Restaurar em destino isolado e verificar integridade"],["Confiar en que la copia terminó bien","Confiar que o backup terminou bem"]], answer:1,
        feedback:["Copia terminada no equivale a recuperación comprobada.","Backup concluído não equivale a recuperação comprovada."], optionWhy: [["Sobrescribir producción arriesga los datos en uso.", "Sobrescrever produção arrisca os dados em uso.", "Overwriting production risks the data in use."], ["Destino aislado y verificar integridad prueba la restauración.", "Destino isolado e verificar integridade prova a restauração.", "An isolated target and integrity check prove the restore."], ["Copia terminada no equivale a recuperación comprobada.", "Backup concluído não equivale a recuperação comprovada.", "A finished backup is not a proven recovery."]] } ] }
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
