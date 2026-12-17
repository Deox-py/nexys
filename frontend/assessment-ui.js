"use strict";
function rubric(result){
  const score=result&&Assessment.score(result.answers);
  return `<section class="card list"><h2>${result?tr("Resultado","Resultado")+" · "+score.percent+"%":tr("Criterios de evaluación","Critérios de avaliação")}</h2>
   ${score?`<p class="${score.passed?"ok":"warn"}">${score.passed?tr("Evaluación aprobada","Avaliação aprovada"):tr("Falta dominio general o una competencia crítica.","Falta domínio geral ou uma competência crítica.")}</p>`:""}
   ${Assessment.labels.map((label,i)=>{
     const key=Assessment.ids[i];
     const txt=result?(result.answers[i]?tr("Demostrada","Demonstrada"):tr("Pendiente","Pendente")):"";
     return `<div class="row"><span class="grow"><b>${pair(label)}</b><small>${Assessment.critical.includes(i)?tr("Crítica","Crítica"):""} ${txt}</small></span>
       ${result?.answers[i]?icon("check"):key?button(tr("Practicar","Praticar"),"lab",key,"link"):
       button(tr("Ensayar","Treinar"),"interview",[0,9,12,4][i-6],"link")}</div>`;
   }).join("")}</section>`;
}
function careerView(){
  const passed=Progress.unlocked(s),ready=Progress.ready(s),last=s.results.find(Assessment.verified);
  const legacy=s.results.filter(r=>r.protocol!==2);
  const next=suggested();
  const heading=passed?tr("Preparación profesional","Preparação profissional"):tr("Evaluación de empleabilidad","Avaliação de empregabilidade");
  return title(heading,"Service Desk N1 · Brasil")+
    `<section class="card"><h2>${passed?tr("Hito del 50% aprobado","Marco de 50% aprovado"):tr("Prueba práctica independiente","Prova prática independente")}</h2>
      <p>${tr("Completa los primeros cinco módulos. Para alcanzar el 50% resuelve al menos 8 de 10 casos y todas las competencias críticas. Cada intento usa nuevos escenarios sin reutilizar los logros del curso.","Conclua os cinco primeiros módulos. Para chegar a 50%, resolva pelo menos 8 dos 10 casos e todas as competências críticas. Cada tentativa usa novos cenários sem reaproveitar conquistas do curso.")}</p>
      <p>${tr("Verifica antes de intervenir. Pedir un código MFA, actuar sin permiso, elegir una reparación equivocada o registrar datos incorrectos invalida el caso, aunque lo corrijas. Las decisiones se entregan una sola vez.","Verifique antes de intervir. Pedir código MFA, agir sem permissão, escolher um reparo errado ou registrar dados incorretos reprova o caso, mesmo que você corrija depois. Cada decisão é enviada uma única vez.","Verify before intervening. Requesting an MFA code, acting without permission, selecting the wrong repair or submitting inaccurate records fails the case even after correction. Each decision is final.")}</p>
      ${legacy.length||s.previousExam?`<details><summary>${tr("Historial anterior","Histórico anterior","Earlier records")}</summary>
        <p>${tr("Conservamos los resultados previos y tus XP. Para acreditar autonomía necesitas un nuevo intento con acciones verificables.","Preservamos os resultados anteriores e seus XP. Para demonstrar autonomia é necessária uma nova tentativa com ações verificáveis.","Previous results and XP are preserved. Demonstrating autonomy requires a fresh attempt with verifiable actions.")}</p>
        ${legacy.map(r=>`<p>${new Date(r.time).toLocaleDateString(document.documentElement.lang)} · ${Assessment.score(r.answers).percent}%</p>`).join("")}</details>`:""}
      <div class="actions">${ready?button(s.exam?tr("Continuar prueba","Continuar prova"):last?tr("Nuevo intento","Nova tentativa"):tr("Comenzar evaluación","Iniciar avaliação"),"start"):
      button(icon("lock")+tr("Continuar la ruta","Continuar a trilha"),"lesson",next.id)}
      ${button(tr("Simular entrevista","Simular entrevista"),"interview",Math.floor(Math.random()*20),"soft")}</div></section>`+
    (passed?professional():"")+
    (last?.evidence?`<section class="card"><h2>${tr("Resolución autónoma","Resolução autônoma","Independent work")}</h2>
      ${last.evidence.map((item,i)=>item?`<details><summary>${pair(Assessment.labels[i])} · ${item.steps} ${tr("acciones","ações","actions")}</summary><p>${esc(item[s.lang]||item.es)}</p></details>`:"").join("")}</section>`:"")+
    (globalThis.Employment?Employment.view():"")+(last?`<h2>${tr("Último intento","Última tentativa")} · ${new Date(last.time).toLocaleDateString(document.documentElement.lang)}</h2>`:"")+rubric(last);
}
function professional(){
  return `<div class="split"><section class="card"><h2>${tr("Puestos y búsquedas","Cargos e buscas")}</h2>
    <p>${tr("Busca estas expresiones en portugués y comprueba estudios, experiencia, turnos y ubicación en cada oferta.","Pesquise estes termos e confira escolaridade, experiência, escala e localização em cada vaga.")}</p>
    <ul lang="pt-BR"><li>Auxiliar de Suporte N1 Curitiba</li><li>Help Desk Júnior · Suporte de TI</li><li>Service Desk N1 remoto</li><li>Técnico de Suporte · Analista de Suporte Júnior</li></ul>
    <p>${tr("SOC N1 requiere práctica adicional de monitorización y respuesta.","SOC N1 exige prática adicional de monitoramento e resposta.")}</p>
    </section><section class="card"><h2>${tr("Currículum en portugués","Currículo em português")}</h2>
    <p>${tr("Incluye solo las prácticas que puedas explicar. Identifícalas como proyectos simulados y separa tu experiencia laboral.","Inclua apenas práticas que saiba explicar. Identifique os projetos simulados e separe a experiência profissional.")}</p>
    <blockquote lang="pt-BR">Projeto de estudo · NExys. Diagnóstico de conectividade, validação de identidade e registro de chamados com evidências em ambiente simulado.</blockquote>
    ${button(tr("Ensayar entrevista","Treinar entrevista"),"interview","0","soft")}</section></div>
    <section class="card"><h2>${tr("Portafolio de laboratorios","Portfólio de laboratórios")}</h2>
    <p>${tr("Práctica asistida · última evidencia por variante","Prática guiada · última evidência por variante","Guided practice · last evidence per variant")}</p>
    ${Object.entries(s.variants).map(([key,item])=>{const id=key.split(".")[0];return `<details><summary>${esc(Labs.view(Labs.create(id),contentLang()).title)} · ${new Date(item.time).toLocaleDateString(document.documentElement.lang)}</summary>
    <p>${esc((item[s.lang]||item.es))}</p>${button(tr("Practicar de nuevo","Praticar novamente"),"lab",id,"link")}</details>`}).join("")}</section>`;
}
function choices(q,a){
  return `<section class="card"><div class="eyebrow">${esc(q.title)}</div><h2>${esc(q.q)}</h2>
    ${shuffled(q.options.map((_,i)=>i)).map(i=>button(esc(q.options[i]),a,
      a==="decision"?JSON.stringify({attempt:s.exam.attempt,index:s.exam.answers.length,choice:i}):i,"choice option")).join("")}</section>`;
}
function interviewView(){
  const i=Number(param),q=Assessment.interview(i,contentLang());
  return back("career")+title(tr("Entrevista técnica","Entrevista técnica"),tr("Explica tu decisión en voz alta antes de elegir. Cambia a PT-BR para practicar en portugués.","Explique sua decisão em voz alta antes de escolher."))+
    (feedback===null?choices(q,"reply"):`<section class="card"><h2>${esc(q.q)}</h2>
      <p class="${feedback===q.answer?"ok":"warn"}">${feedback===q.answer?tr("Buena decisión","Boa decisão"):tr("Revisa tu respuesta","Revise a resposta")}</p>
      <p>${esc(q.options[q.answer])}</p><p>${esc(q.feedback)}</p>
      ${button(tr("Otra pregunta","Outra pergunta"),"interview",(i+1)%20)}</section>`);
}
function examView(){
  const e=s.exam,i=e.answers.length;
  const header=back("career")+title(pair(Assessment.labels[i]),tr("Caso","Caso")+" "+(i+1)+"/10"+
    (Assessment.critical.includes(i)?tr(" · Competencia crítica"," · Competência crítica"):""));
  return header+bar(10*i)+(i<6?sandbox(e.lab,true):choices(Assessment.question(e,i,contentLang()),"decision"));
}
function careerAction(a,v){
  if(a==="reply"){feedback=Number(v);render(false);return}
  if(a==="start"){
    const seed=s.results.length?(s.results[0].seed+1)%100000:Math.floor(Math.random()*100000);
    if(!s.exam&&!Assessment.start(s,seed))return;
    save();go("exam");return;
  }
  if(!s.exam||!["decision","skip","submitExam"].includes(a))return;
  if(a==="skip"&&!confirm(tr("¿Dejar este caso sin aprobar?","Deixar este caso sem aprovação?")))return;
  const val=a==="skip"?null:a==="decision"?JSON.parse(v):true;
  if(Assessment.submit(s,val)){save();go(s.exam?"exam":"career")}
}
