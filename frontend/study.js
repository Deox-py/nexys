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
    $("#feedback"+i).innerHTML=`<p class="${good[i]?'ok':'warn'}">${good[i]?tr("✓ Correcto.","✓ Correto."):tr("Revisa esta decisión.","Revise esta decisão.")} ${esc(pair(q.feedback))}</p>`;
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
function lessonView(){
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
  return back("route",pair(m.title),m.id,"module")+title(pair(l.title))+
  `<div class="split">
    <section class="card"><div class="eyebrow">${tr("Concepto","Conceito")}</div><p class="intro">${esc(pair(l.what))}</p>
      ${part(tr("Para qué sirve","Para que serve"),l.why)}${part(tr("Cómo funciona","Como funciona"),l.how)}
    </section>
    <section class="card">${part(tr("En el día a día","No dia a dia"),l.daily)}${part(tr("En el trabajo","No trabalho"),l.job)}</section>
  </div>
  ${["net-ip","net-dhcp","net-dns","net-subnet"].includes(param)?`<section class="card learning-component">
    <h2>${tr("Taller de redes","Oficina de redes","Network workshop · ES/PT")}</h2>
    <p>${tr("Investiga una avería con ipconfig, ping y nslookup. Aplica una corrección y verifica el resultado antes de cerrar el ticket.","Investigue uma falha com ipconfig, ping e nslookup. Corrija e verifique o resultado antes de fechar o chamado.","Troubleshoot a simulated outage and verify your fix. Available in Spanish and Portuguese.")}</p>
    ${button(tr("Abrir taller","Abrir oficina","Open workshop"),"workshop")}
  </section>`:""}
  ${interactive}
  ${ptCard}
  <div id="diagram">${diagram(l.id,stage,offline)}</div>
  <section class="card"><h2>${tr("Procedimiento","Procedimento")}</h2>
    <ol>${l.steps.map(step=>`<li>${esc(pair(step))}</li>`).join("")}</ol>
    <div class="callout"><b>${tr("Error frecuente","Erro frequente")}</b> · ${esc(pair(l.mistake))}</div>
    ${part(tr("Práctica guiada","Prática guiada"),l.practice)}
    <div class="actions">${button(icon("labs")+esc(Labs.view(Labs.create(l.lab),contentLang()).title),"lab",l.lab)}
    <small id="learn-status">${Progress.practiced(s,l)?tr("Laboratorio verificado","Laboratório verificado")+" ✓":""}
    ${Progress.learned(s,l)?tr("Evaluación","Avaliação")+" ✓":""}</small></div>
  </section>`+lessonDepth(l)+quizView(l.quiz)+sessionSummary;
}
function refreshDiagram(){
  $("#diagram").innerHTML=diagram(page==="lesson"?param:$("#diagram").dataset.diagram,stage,offline);
  $("#diagram button").focus({preventScroll:true});
}
function labIndex(){
  const groups=[
    [tr("Redes y monitoreo","Redes e monitoramento"),["network","monitor"]],
    [tr("Windows y Active Directory","Windows e Active Directory"),["windows","powershell","ad","printer"]],
    ["Service Desk",["task","tickets","mail"]],
    ["Linux",["linux"]],[tr("Automatización","Automação","Automation"),["auto"]]];
  return title(links().labs,tr("Entornos simulados por tipo. Usa solo datos ficticios.","Ambientes simulados por tipo. Use apenas dados fictícios."))+
    groups.map(([name,ids])=>`<section class="card list"><h2>${name}</h2>${ids.map(labRow).join("")}</section>`).join("");
}
function labView(){
  return (fromLesson?back("route",pair(lesson(fromLesson).title),fromLesson,"lesson"):back("labs"))+sandbox(s.labs[param],false);
}
function sandbox(state,exam){
  const v=Labs.view(state,contentLang());
  const prompt=({windows:"C:\\Users\\N1>",powershell:"PS C:\\Suporte>",linux:"n1@host:~$",auto:"logs $"})[state.id];
  const action=(a,i)=>button(esc(a.label),"act",a.id,"soft");
  const done=exam&&state.policyViolation?`<p class="callout warn" role="alert">${tr("Decisión incorrecta. Puedes continuar el diagnóstico, pero este caso ya no acredita dominio en el intento actual.","Decisão incorreta. Continue o diagnóstico, mas este caso não comprova domínio nesta tentativa.","Incorrect decision. You may continue, but this case can no longer earn credit on this attempt.")}</p>`:v.done?`<div class="callout success"><b>${tr("Verificado","Verificado")} ✓</b><p>${esc(v.evidence)}</p></div>`:"";
  return (exam?`<h2>${esc(v.title)}</h2>`:title(esc(v.title),tr("Simulación local","Simulação local")+" · "+v.steps+tr(" acciones"," ações")))+
    `<section class="card sandbox">
     <div class="eyebrow">${tr("Objetivo","Objetivo")}</div><p class="intro">${esc(v.goal)}</p><p>${esc(v.context)}</p>
     ${labScene(state,v,contentLang())}
     ${prompt?`<div class="shellTitle ${state.id}">${esc(prompt)} · ${esc(v.title)} ${state.id==="powershell"?tr("· Spooler gestiona la cola de impresión","· Spooler gerencia a fila de impressão","· Spooler manages print jobs"):""}</div>`:""}
     <div class="terminal ${state.id}" aria-live="polite">${prompt?(state.commandHistory||[]).map(line=>`<div class="history">${esc(prompt)} ${esc(line)}</div>`).join(""):""}${v.lines.map((l,i)=>`<div class="${i===v.lines.length-1&&v.error?"warn":""}">${esc(l)}</div>`).join("")}</div>
     ${v.placeholder?`<form id="command" class="command"><input aria-label="${esc(v.placeholder)}" name="text" placeholder="${esc(v.placeholder)}" maxlength="220" spellcheck="false" autocomplete="off" autocapitalize="off" required><button class="primary">${tr("Enviar","Enviar")}</button></form>`:""}
     <div class="actions">${v.actions.filter(a=>state.id!=="task"||!["cpu","ram"].includes(a.id)).map(action).join("")}</div>${done}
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
      const xp=Progress.recordLab(s,now);
      if(xp)toast("+"+xp+" XP");
    }
  }
  save();render(false);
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
  const tabs={cards:tr("Fichas","Fichas"),procedures:tr("Procedimientos","Procedimentos"),glossary:tr("Glosario","Glossário")};
  return title(links().learn)+`<div class="actions">${Object.entries(tabs).map(([k,n])=>button(n,"tab",k,k===selectedTab?"primary":"soft")).join("")}
    ${button(tr("Prueba de redes","Prova de redes"),"go","networkQuiz","link")}</div>
    <input id="search" type="search" placeholder="${tr("Buscar","Buscar")}" aria-label="${tr("Buscar","Buscar")}">
    ${selectedTab==="glossary"?`<div class="glossaryGrid">${Reference.glossary.map(c=>`<article class="card glossaryCard searchable"><span class="eyebrow">${tr("Término","Termo")}</span><h2>${esc(pair(c.title))}</h2><p>${esc(pair(c.what))}</p></article>`).join("")}</div>`:
    `<div class="card list">${Reference[selectedTab].map(c=>selectedTab==="cards"?
      button(`<span class="grow"><b>${esc(pair(c.title))}</b><small>${esc(pair(c.what))}</small></span>${icon("right")}`,"card",c.id,"row searchable"):
      `<details class="searchable"><summary>${esc(pair(c.title))}</summary>${c.what?`<p>${esc(pair(c.what))}</p>`:
        [["why","Objetivo","Objetivo"],["how","Pasos","Passos"],["verify","Verificación","Verificação"],["risk","Riesgo","Risco"]].map(([key,es,pt])=>`<p><b>${tr(es,pt)}</b> · ${esc(pair(c[key]))}</p>`).join("")}</details>`).join("")}</div>`}`;
}
function cardView(){
  const c=Reference.cards.find(c=>c.id===param);
  const id=["dora","dhcp","apipa"].includes(param)?"net-dhcp":param==="dns"?"net-dns":"";
  return back("learn")+title(pair(c.title))+`<section class="card"><p class="intro">${esc(pair(c.what))}</p>
  <h3>${tr("Cómo funciona","Como funciona")}</h3><p>${esc(pair(c.how))}</p><h3>${tr("Práctica","Prática")}</h3><p>${esc(pair(c.practice))}</p>
  ${button(tr("Abrir laboratorio","Abrir laboratório"),"lab","windows")}</section><div id="diagram" data-diagram="${id}">${diagram(id,stage,offline)}</div>`;
}
function networkQuiz(){
  return back("learn")+title(tr("Prueba de redes","Prova de redes"),tr("Aprobación","Aprovação")+" · 6/8")+quizView(Reference.quiz);
}
function studyAction(a,v){
  if(a==="retry"){render(false);$("#assessment").scrollIntoView()}
  else if(a==="tab"){selectedTab=v;render(false)}
  else if(a==="act")labAction(v);
  else if(a==="variant"||a==="reset"){
    s.labs[param]=Labs.create(param,s.labs[param].seed+(a==="variant"?1:0));
    save();render(false);
  }else return false;
  return true;
}
