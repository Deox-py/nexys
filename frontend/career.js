"use strict";

// Workplace exercises use Brazilian Portuguese in both interface languages.
const workplacePT = [
  ["Triagem e SLA",
   "Registre horário, alcance e impacto. Cruze impacto com urgência na matriz da empresa. SLA define prazos de atendimento ou solução. Avise antes do vencimento.",
   "A filial inteira parou de faturar. Um gerente também quer trocar o mouse, mas tem outro funcionando. Qual chamado vem primeiro?",
   ["Troca do mouse pela hierarquia", "Faturamento pelo impacto e urgência", "O que entrou primeiro, sempre"], 1,
   "O prazo de resposta termina em 5 minutos e a falha continua. O que fazer?",
   ["Aguardar a correção", "Encerrar e abrir outro chamado", "Atualizar o cliente e acionar a equipe responsável agora"], 2],
  ["Windows e suporte remoto",
   "Peça autorização antes da sessão remota. Confirme a impressora selecionada, conexão, fila e erros. Use drivers homologados e valide com uma página de teste.",
   "Só uma pessoa não imprime. Os colegas usam a mesma impressora. Qual o primeiro teste?",
   ["Conferir a impressora e a fila local", "Reiniciar o servidor de impressão", "Substituir o equipamento"], 0,
   "Você precisa entrar no computador da pessoa. Como iniciar?",
   ["Usar a conta de um colega", "Explicar a ação, obter consentimento e usar a ferramenta aprovada", "Pedir a senha por mensagem"], 1],
  ["Active Directory e MFA",
   "Uma conta bloqueada é diferente de uma conta sem permissão. Valide a identidade pelo procedimento oficial. Use apenas ações delegadas ao N1 e nunca solicite senha ou código MFA.",
   "Alguém pede desbloqueio por chat. Você ainda não confirmou a identidade. Como proceder?",
   ["Confiar na foto", "Solicitar o código MFA", "Validar a identidade pelo canal aprovado"], 2,
   "O login funciona, mas uma pasta restrita dá acesso negado. Próximo passo?",
   ["Registrar o recurso e solicitar aprovação ao responsável", "Redefinir a senha", "Adicionar o usuário ao grupo de administradores"], 0],
  ["Microsoft 365 e VPN",
   "Compare o aplicativo com sua versão web. Confira conta, conectividade e alcance da falha. Para recursos internos verifique a VPN e a resolução de nomes antes de alterar configurações.",
   "Outlook na web funciona e só o aplicativo local não sincroniza. Onde investigar primeiro?",
   ["No servidor DHCP da filial", "Na conexão e no perfil do Outlook local", "Na licença de todos os usuários"], 1,
   "O navegador abre sites públicos. A intranet exige VPN e o cliente mostra desconectado. O que testar?",
   ["Trocar o DNS corporativo por um público", "Reinstalar o Windows", "Conectar pela VPN aprovada e testar a intranet novamente"], 2],
  ["Chamado final · Redes e comunicação",
   "No laboratório, inspecione a configuração antes de renovar. Verifique gateway, DNS e acesso pelo nome. Registre sintomas e evidências sem presumir a causa raiz.",
   "Uma estação recebeu 169.254.137.42 sem gateway. O que isso sugere?",
   ["O servidor DNS está fora do ar", "Não há concessão DHCP utilizável", "Toda a filial perdeu internet"], 1,
   "A rede voltou após a renovação. Qual mensagem enviar?",
   ["Renovamos a configuração e testamos a conexão. Pode confirmar se o sistema voltou a abrir?", "O servidor caiu com certeza.", "Fechado sem validação."], 0],
  ["DNS avançado",
   "Compare o acesso por IP com consultas ao DNS configurado. Um registro ausente difere de uma consulta sem resposta.",
   "Gateway responde e a consulta de nome expira. O que verificar?", ["Servidor DNS configurado e alcance", "Toner", "Layout do teclado"], 0,
   "O DNS responde NXDOMAIN para um único nome. O que conferir?", ["Cabo de energia", "Grafia e registro do nome", "Senha do Windows"], 1],
  ["Escalonamento N2",
   "Registre o erro exato, horário, alcance, passos já realizados e resultado de cada teste. Mantenha o cliente informado.",
   "A correção exige privilégio fora do N1. Como agir?", ["Alterar por conta própria", "Encaminhar com evidências", "Encerrar sem aviso"], 1,
   "O que ajuda o N2 a reproduzir o erro?", ["Apenas a prioridade", "A senha do cliente", "Passos, horários e resultados sem segredos"], 2],
  ["Linux e serviços",
   "Em Linux com systemd, systemctl status mostra o estado do serviço. journalctl -u filtra eventos por unidade. Consulte antes de intervir.",
   "Qual comando consulta o estado do serviço cups?", ["systemctl stop cups", "systemctl status cups", "pwd"], 1,
   "Onde consultar eventos da unidade?", ["journalctl -u cups", "ls", "whoami"], 0],
  ["Monitoramento",
   "Correlacione alertas com impacto real e mudanças recentes. Compare com a linha de base antes e depois da intervenção.",
   "Vinte alertas chegam da mesma filial ao mesmo tempo. O que procurar?", ["Uma dependência comum", "Vinte falhas independentes por padrão", "Uma troca de senha"], 0,
   "Como validar recuperação?", ["Silenciar alertas", "Aguardar a troca de turno", "Comparar métricas e testar o serviço com o usuário"], 2],
  ["Incidentes de segurança",
   "Em caso de suspeita, siga o plano de resposta, preserve evidências e avise a equipe de segurança pelo canal oficial.",
   "O usuário relata uma mensagem suspeita. Qual orientação inicial?", ["Abrir o anexo", "Não interagir e reportar pelo canal oficial", "Repassar a todos"], 1,
   "A pessoa informa que já enviou dados. O que registrar?", ["Horário, escopo e ações sem copiar segredos, com escalonamento imediato", "A senha no ticket", "Nada até aparecer outro caso"], 0]
];


const workplaceES = [
  ["Triaje y SLA","Registra alcance, hora e impacto. Usa la matriz de urgencia e impacto. Comunica avances antes de que venza el plazo.",
  "Una sucursal no factura y un gerente quiere otro ratón. Tiene uno de repuesto. ¿Qué atiendes primero?",["El ratón por la jerarquía","Facturación por su impacto y urgencia","Siempre el primero que se registró"],1,
  "Faltan cinco minutos para el plazo de respuesta y la falla persiste. ¿Qué haces?",["Esperar la solución","Cerrar y crear otro ticket","Actualizar al cliente y activar al equipo responsable"],2],
  ["Windows y soporte remoto","Pide permiso antes de la sesión. Comprueba impresora, conexión y cola. Usa controladores aprobados y valida la impresión.",
  "Solo una persona no puede imprimir. Sus compañeros sí. ¿Qué revisas primero?",["Impresora elegida y cola local","Reiniciar el servidor","Cambiar la impresora"],0,
  "Necesitas entrar al equipo del usuario. ¿Cómo empiezas?",["Usar la cuenta de un compañero","Explicar, pedir consentimiento y usar la herramienta aprobada","Pedir la contraseña por mensaje"],1],
  ["Active Directory y MFA","Distingue bloqueo de falta de acceso. Valida la identidad por el canal oficial y respeta la delegación del N1. Nunca solicites contraseñas ni códigos.",
  "Alguien pide un desbloqueo por chat. ¿Qué haces?",["Confiar en la foto","Solicitar su código MFA","Validar por un canal aprobado"],2,
  "Puede iniciar sesión, pero una carpeta restringida deniega el acceso. ¿Qué sigue?",["Registrar el recurso y solicitar aprobación al responsable","Restablecer su contraseña","Hacerlo administrador"],0],
  ["Microsoft 365 y VPN","Compara el cliente y la web. Verifica la cuenta, el alcance, la conectividad, la VPN y la resolución de nombres.",
  "Outlook web funciona. Solo la aplicación local no sincroniza. ¿Por dónde empiezas?",["DHCP de la sucursal","Conexión y perfil de Outlook local","Licencias de toda la empresa"],1,
  "Abre sitios públicos, la intranet exige VPN y el cliente está desconectado. ¿Qué pruebas?",["Cambiar el DNS por uno público","Reinstalar Windows","Conectar la VPN aprobada y probar la intranet"],2],
  ["Redes y comunicación","Inspecciona antes de renovar, comprueba puerta de enlace y nombres. Documenta los síntomas y la solución sin inventar una causa.",
  "Una estación tiene 169.254.137.42 sin puerta de enlace. ¿Qué sugiere?",["DNS caído","Falta una concesión DHCP utilizable","Toda la sede está sin conexión"],1,
  "La red volvió después de renovar. ¿Qué mensaje envías?",["Renovamos la configuración y probamos la conexión. ¿Puedes confirmar si abre el sistema?","El servidor se cayó con certeza","Cerrado sin validar"],0],
  ["DNS avanzado","Compara la conexión por IP con las consultas DNS. Un nombre inexistente difiere de la ausencia de respuesta.",
  "La puerta de enlace responde y la consulta DNS expira. ¿Qué verificas?",["Servidor DNS configurado y alcance","Tóner","Teclado"],0,
  "El DNS responde NXDOMAIN para un nombre. ¿Qué verificas?",["Cable de alimentación","Ortografía y registro del nombre","Contraseña de Windows"],1],
  ["Escalamiento N2","Registra error, hora, alcance, pasos y resultados. Mantén al cliente informado.",
  "La corrección exige permisos fuera del N1. ¿Qué haces?",["Aplicar el cambio por tu cuenta","Derivar con evidencias","Cerrar sin avisar"],1,
  "¿Qué ayuda al N2 a reproducir el problema?",["Solo la prioridad","Contraseña del cliente","Pasos, horarios y resultados sin secretos"],2],
  ["Linux y servicios","En Linux con systemd, systemctl status muestra el estado y journalctl -u filtra eventos por unidad. Consulta antes de actuar.",
  "¿Cómo consultas el estado de cups?",["systemctl stop cups","systemctl status cups","pwd"],1,
  "¿Dónde consultas los eventos de la unidad?",["journalctl -u cups","ls","whoami"],0],
  ["Monitorización","Relaciona alertas con impacto y cambios recientes. Compara con una línea base antes y después.",
  "Llegan veinte alertas simultáneas de una sede. ¿Qué buscas?",["Una dependencia común","Veinte fallos independientes por defecto","Un cambio de contraseña"],0,
  "¿Cómo validas la recuperación?",["Silenciar alertas","Esperar el cambio de turno","Comparar métricas y probar con el usuario"],2],
  ["Incidentes de seguridad","Ante una sospecha sigue el plan de respuesta, conserva evidencias y comunica por el canal oficial.",
  "El usuario recibe un mensaje sospechoso. ¿Qué indicas?",["Abrir el adjunto","Evitar interactuar e informar por el canal oficial","Reenviar a todos"],1,
  "El usuario ya envió información. ¿Qué registras?",["Hora, alcance y acciones sin copiar secretos, con escalamiento inmediato","La contraseña en el ticket","Nada hasta otro caso"],0]
];
globalThis.Assessment=(()=>{
  const ids=["windows","network","ad","mail","printer","tickets"];
  const labels=[
    ["Conectividad y DHCP","Conectividade e DHCP"],["Resolución DNS","Resolução DNS"],
    ["Identidad y cuenta bloqueada","Identidade e conta bloqueada"],["Outlook","Outlook"],
    ["Impresión","Impressão"],["Registro de tickets","Registro de chamados"],
    ["Priorización y SLA","Priorização e SLA"],["Atención en portugués","Atendimento em português"],
    ["Escalamiento","Escalonamento"],["Entrevista técnica","Entrevista técnica"]
  ];
  const critical=[0,1,2,5,6,7,8];
  const variant=(e,i)=>i<2?e.seed*2:e.seed+i;
  function score(answers){
    const percent=answers.filter(Boolean).length*10;
    return {percent,passed:answers.length===10 && percent>=80 && critical.every(i=>answers[i]===true)};
  }
  function start(s,seed){
    if(!Progress.ready(s)||s.exam||!Number.isSafeInteger(seed)||seed<0||seed>99999) return false;
    const attempt=seed+"-"+Date.now()+"-"+Math.random().toString(36).slice(2);
    s.exam={seed,protocol:2,attempt,answers:[],evidence:[],decisions:[],events:[],lab:{...Labs.create(ids[0],seed*2),attempt}};
    return true;
  }
  // Practice can be retried freely. In an independent case a wrong operational
  // decision cannot be erased by selecting the other action afterwards.
  const decisions={
    ad:["phone","portal","unlock","code","reset"],
    mail:["online","auth","delete"],
    printer:["resume","cable","purge"],
    tickets:["a","b","promise","close","erp","vpn","submit"]
  };
  function step(lab,action,input){
    const next=Labs.act(lab,action,input);
    if(next.error && decisions[lab.id]?.includes(action)) next.policyViolation=true;
    return next;
  }
  function act(s,action,input=""){
    const e=s.exam,lab=e.lab;
    const next=step(lab,action,input);
    // Never copy arbitrary failed text into a backup. An empty rejected
    // submission replays the failure without exposing the original input.
    e.events.push([action,action==="submit"&&!next.error?input.trim().replace(/\s+/g," "):""]);
    e.lab=next;
    return next;
  }
  function replay(e,i,events){
    if(!Array.isArray(events))return null;
    let lab={...Labs.create(ids[i],variant(e,i)),attempt:e.attempt};
    for(const row of events){
      if(!Array.isArray(row)||row.length!==2)return null;
      const [action,input]=row;
      if(typeof input!=="string"||input.length>220||typeof action!=="string")return null;
      if(action!=="submit" && (input!==""||!Labs.view(lab,0).actions.some(a=>a.id===action)))return null;
      lab=step(lab,action,input);
      if(lab.error && input!=="")return null;
    }
    return lab;
  }
  // A local backup is not a signed certificate. Replay checks internal
  // consistency even when a user imports a JSON from another device.
  function verified(e){
    if(e?.protocol!==2||typeof e.attempt!=="string"||!e.attempt||!Array.isArray(e.answers)||
       !Number.isInteger(e.seed)||e.seed<0||e.seed>99999||e.answers.length>10||
       !Array.isArray(e.evidence)||e.evidence.length!==Math.min(6,e.answers.length)||
       !Array.isArray(e.decisions)||e.decisions.length!==Math.max(0,e.answers.length-6))return false;
    return e.answers.every((answer,i)=>{
      if(typeof answer!=="boolean")return false;
      if(i>=6){
        const d=e.decisions[i-6],q=question(e,i,0);
        return d?.attempt===e.attempt && d.index===i && Number.isInteger(d.choice) &&
          d.choice>=0 && d.choice<q.options.length && answer===(d.choice===q.answer);
      }
      const p=e.evidence[i];
      if(!answer)return p===null;
      if(p?.attempt!==e.attempt||p.seed!==variant(e,i)||p.id!==ids[i])return false;
      const lab=replay(e,i,p.events);
      if(!lab || !lab.steps || lab.steps!==p.steps || lab.policyViolation || !Labs.view(lab,0).done)return false;
      return ["es","pt","en"].every((key,n)=>p[key]===Labs.view(lab,n).evidence);
    });
  }
  const enText=t=>globalThis.EN_REF?.[t]??t;
  function interview(index,lang){
    const row=(lang===1?workplacePT:workplaceES)[Math.floor(index/2)%10], q=index%2?5:2;
    const base={title:row[0],q:row[q],options:row[q+1],answer:row[q+2],feedback:row[1]};
    if(lang!==2)return base;
    return {title:enText(base.title),q:enText(base.q),options:base.options.map(enText),answer:base.answer,feedback:enText(base.feedback)};
  }
  function question(e,i,lang){
    if(i===7) {
      const pt=[
        ["Não consigo emitir notas e minha equipe está parada. Vocês esqueceram meu chamado?",
          ["Estamos verificando. Entendo o impacto na equipe. Atualizo você em 15 minutos, mesmo sem solução.","A rede já voltou com certeza. Vou encerrar.","Aguarde sem abrir outro chamado. Não temos prazo de retorno."],0],
        ["Meu acesso travou de novo. Quer que eu mande o código pelo chat?",
          ["Sim, para agilizar a liberação.","Não compartilhe o código. Vou orientar a validação pelo canal oficial e acompanhar o teste de acesso.","Use a conta do seu colega enquanto resolvo."],1],
        ["O Outlook voltou a abrir. Já posso trabalhar?",
          ["O servidor caiu, mas está resolvido.","Vou fechar agora. Se falhar, abra outro.","Vamos confirmar se as novas mensagens chegam e se você consegue enviar um teste? Fico aqui até validar."],2]
      ][e.seed%3];
      return {title:"Atendimento · PT-BR",q:pt[0],options:pt[1],answer:pt[2],
        feedback:lang===1?"Acolha, preserve a identidade e combine uma verificação ou retorno.":lang===2?"Acknowledge the impact, protect identity and agree how to verify the result or follow up.":"Reconoce el impacto, protege la identidad y acuerda cómo comprobar el resultado o dar seguimiento."};
    }
    const index=i===6?e.seed%2:i===8?12+Math.floor(e.seed/2)%2:[2,3,4,5,6,7,8,9,10,11][e.seed%10];
    return interview(index,lang);
  }
  function submit(s,value,now=Date.now()){
    const e=s.exam;
    if(!e || !Progress.ready(s) || !verified(e)) return false;
    const i=e.answers.length;
    let ok;
    if(i<ids.length){
      if(value!==true && value!==null)return false;
      const lab=replay(e,i,e.events);
      if(value!==null && (!lab||!lab.steps||lab.steps!==e.lab.steps||e.lab.id!==lab.id||
          e.lab.seed!==lab.seed||e.lab.attempt!==e.attempt||!Labs.view(lab,0).done||!Labs.view(e.lab,0).done))return false;
      ok=value!==null && !lab.policyViolation && !e.lab.policyViolation;
      e.evidence.push(ok?{id:lab.id,seed:lab.seed,steps:lab.steps,attempt:e.attempt,events:e.events,
        es:Labs.view(lab,0).evidence,pt:Labs.view(lab,1).evidence,en:Labs.view(lab,2).evidence}:null);
      e.events=[];
    }else{
      const q=question(e,i,0);
      if(value?.attempt!==e.attempt||value.index!==i||!Number.isInteger(value.choice)||
         value.choice<0||value.choice>=q.options.length)return false;
      ok=value.choice===q.answer;
      e.decisions.push({attempt:e.attempt,index:i,choice:value.choice});
    }
    Progress.answer(s,"exam."+i,ok);
    e.answers.push(ok);
    const next=e.answers.length;
    if(next===10){
      const result={time:now,protocol:e.protocol,attempt:e.attempt,answers:e.answers,seed:e.seed,evidence:e.evidence,decisions:e.decisions};
      s.results.unshift(result);
      if(score(result.answers).passed) {
        s.passes++;
        Progress.award(s,"assessment.n1",100);
      }
      s.exam=null;
    }else e.lab=next<ids.length?{...Labs.create(ids[next],variant(e,next)),attempt:e.attempt}:null;
    return true;
  }
  return {ids,labels,critical,score,variant,start,act,replay,verified,question,submit,interview};
})();
