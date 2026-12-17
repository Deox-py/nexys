"use strict";
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
/* ES/PT/EN: pair data may be [es,pt] or [es,pt,en]; EN falls back to ES
   for legacy pairs, and tr() accepts a third English string or dictionary. */
const EN_UI={"Inicio":"Home","Mi ruta":"My path","Laboratorios":"Labs","Repaso":"Review","Biblioteca":"Library","Carrera":"Career","Ajustes":"Settings","Más":"More","Academia completa":"Full academy","Sesiones guiadas":"Guided sessions","Módulos 9–11":"Modules 9–11","Examen final":"Final exam","Auditoría":"Audit","Diagramas vivos":"Live diagrams","Comparativas":"Comparisons","¿Listo para trabajar?":"Ready to work?","Plan de postulación":"Application plan","Entrevista PT":"PT interview","Perfil e idioma":"Profile and language","Nombre":"Name","Guardar":"Save","Tema":"Theme","Copias de progreso":"Progress backups","Exportar JSON":"Export JSON","Mostrar copia":"Show backup","Importar copia":"Import backup","Abrir archivo":"Open file","Historial conservado":"Preserved history","Nivel":"Level","Ver todos":"See all","Ver mapa":"See map","Ruta de aprendizaje":"Learning path","Dominio general":"Overall mastery","de la ruta":"of the path","Siguiente paso":"Next step","Continuar":"Continue","Abrir lección":"Open lesson","Ir a carrera":"Go to career","Repaso espaciado":"Spaced review","Sin repasos pendientes":"No reviews due","Evaluación":"Assessment","temas":"topics","Verificado":"Verified","En práctica":"In practice","Simulación":"Simulation","Fichas":"Cards","Procedimientos":"Procedures","Glosario":"Glossary","Buscar":"Search","Término":"Term","Prueba de redes":"Networking test","Cómo funciona":"How it works","Práctica":"Practice","Abrir laboratorio":"Open lab","Para practicar ahora":"Practice now","Programados":"Scheduled","Rendimiento":"Performance","respuestas correctas":"correct answers","Recomendaciones por errores":"Recommendations by errors","Todavía no hay errores registrados.":"No errors recorded yet.","Redes":"Networking","Entornos simulados por tipo. Usa solo datos ficticios.":"Simulated environments by type. Use fictional data only.","Redes y monitoreo":"Networking and monitoring","Windows y Active Directory":"Windows and Active Directory","Objetivo":"Goal","Enviar":"Send","Reiniciar caso":"Reset case","Otra variante":"Another variant","Resultado":"Result","Repetir":"Repeat","Cliente":"Customer","Cierre":"Close","Nueva variante":"New variant","Veredicto":"Verdict","Sin pistas":"No hints","Repetir examen":"Retake exam","Handover listo para entregar":"Handover ready to deliver"};
const tr=(es,pt,en)=>s.lang==="pt"?pt:s.lang==="en"?(en??EN_UI[es]??es):es;
const lang=()=>s.lang==="pt"?1:s.lang==="en"?2:0;
const contentLang=()=>lang();
const EN_CONTENT=()=>Object.assign({},globalThis.EN_COURSE,globalThis.EN_LABS,globalThis.EN_REF);
const pair=p=>p[lang()]??(lang()===2?(EN_CONTENT()[p[0]]??p[0]):p[0]);
const button=(text,action,value="",cls="primary")=>`<button type="button" class="${cls}" data-a="${action}" data-v="${esc(value)}">${text}</button>`;
const bar=n=>`<div class="track" aria-hidden="true"><i style="width:${Math.max(0,Math.min(100,n))}%"></i></div>`;
const title=(head,sub="")=>`<header><div><h1>${head}</h1>${sub?`<p>${sub}</p>`:""}</div><span class="xp">${icon("bolt",16)}${s.xp} XP</span></header>`;
const tile=(id,color="")=>`<span class="tile ${color}">${icon(id,21)}</span>`;
const lessons=Course.flatMap(m=>m.lessons);
const lesson=id=>lessons.find(l=>l.id===id);
const moduleOf=l=>Course.find(m=>m.lessons.includes(l));
const num=i=>String(i+1).padStart(2,"0");
const links=()=>({
  home:tr("Inicio","Início"),route:tr("Mi ruta","Minha trilha"),labs:tr("Laboratorios","Laboratórios"),
  review:tr("Repaso","Revisão"),learn:tr("Biblioteca","Biblioteca"),career:tr("Carrera","Carreira"),
  settings:tr("Ajustes","Ajustes"),menu:tr("Más","Mais"),academy:tr("Academia completa","Academia completa"),workshift:"WorkShift",customer:"Customer LAB",noclive:"NOC Live",guided:tr("Sesiones guiadas","Sessões guiadas"),deep911:tr("Módulos 9–11","Módulos 9–11"),finalexam:tr("Examen final","Exame final"),audit:tr("Auditoría","Auditoria"),diagrams:tr("Diagramas vivos","Diagramas vivos"),compare:tr("Comparativas","Comparativos"),ready:tr("¿Listo para trabajar?","Pronto para trabalhar?"),applyplan:tr("Plan de postulación","Plano de candidatura"),interviewpt:tr("Entrevista PT","Entrevista PT")
});
const native=window.__TAURI__?.core?.invoke;
const themes={
  graphite:{name:"Graphite Lavender",label:"Graphite Lavanda",en:"Graphite Lavender"},
  violet:{name:"Violet Night",label:"Noite Violeta",en:"Violet Night"},
  midnight:{name:"Midnight Blue",label:"Azul Noturno",en:"Midnight Blue"},
  ocean:{name:"Ocean Cyan",label:"Ciano Oceânico",en:"Ocean Cyan"},
  amber:{name:"Terminal Amber",label:"Terminal Âmbar",en:"Terminal Amber"},
  light:{name:"Lavender Light",label:"Lavanda Claro",en:"Lavender Light"}
};
const themeNames=id=>themes[id]? (s.lang==="pt"?themes[id].label:s.lang==="en"?themes[id].en:themes[id].name) : themes.graphite.name;
const theme=()=>{
  let saved; try { saved=localStorage.getItem("nexys-theme"); } catch { return "graphite"; }
  return Object.hasOwn(themes,saved)?saved:"graphite";
};
const applyTheme=()=>document.documentElement.dataset.theme=theme();
let s=Progress.fresh(),page="home",param="",status="",timer,feedback=null,stage=0,offline=false,fromLesson="",selectedTab="cards";
const store=Progress.storage({getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)},native,kind=>{status=kind;notice()});
function notice(){
  const texts={
    recovered:["Recuperamos una copia. Exporta tu progreso para conservarla.","Recuperamos uma cópia. Exporte seu progresso para preservá-la."],
    unreadable:["No pudimos leer tus datos. Revisa la copia antes de guardar.","Não foi possível ler seus dados. Verifique o backup antes de salvar."],
    local:["Solo se guardó la copia del navegador. Exporta un respaldo.","Só a cópia do navegador foi salva. Exporte um backup."],
    disk:["Guardado en disco. La copia rápida no está disponible.","Salvo em disco. A cópia rápida está indisponível."],
    pending:["Esperando confirmación del disco…","Aguardando confirmação do disco…"],
    failed:["No se guardaron los cambios. Exporta una copia ahora.","Alterações não salvas. Exporte uma cópia agora."]
  };
  $("#notice").textContent=texts[status]?pair(texts[status]):"";
}
function toast(msg){
  clearTimeout(timer);
  $("#toast").textContent=msg;
  timer=setTimeout(()=>$("#toast").textContent="",3200);
}
function save(){
  if(status==="unreadable") return;
  store.save(s);
}
let hubView="";
function sidebar(){
  const names=links(),current=hubView?"labs":({workshop:"route",lesson:"route",module:"route",lab:"labs",exam:"career",interview:"career",card:"learn",networkQuiz:"learn",workshift:"academy",customer:"academy",noclive:"academy",guided:"academy",deep911:"academy",finalexam:"academy",audit:"academy",diagrams:"academy",compare:"academy",ready:"academy",applyplan:"academy",interviewpt:"academy"})[page]||page;
  const nav=(id,mobile=false)=>button(icon(id)+`<span>${mobile&&id==="labs"?"Labs":names[id]}</span>`,"go",id,"navlink"+(current===id?" active":""));
  $("#sidebar").innerHTML=`<div class="brand">${brand}NExys</div>
    <nav aria-label="${tr("Principal","Principal")}">${["home","route","labs","review","learn","academy","career"].map(id=>nav(id)).join("")}</nav>
    <div class="foot"><div class="profile"><div class="flex"><span class="avatar">${esc(s.name.slice(0,1).toUpperCase())}</span>
      <div><b>${esc(s.name)}</b><small>${tr("Nivel","Nível")} ${Progress.level(s.xp)}</small></div></div>
      ${bar(s.xp%100)}<small>${s.xp%100} / 100 XP</small></div>
      ${nav("settings")}</div>
    <nav class="mobile" aria-label="${tr("Principal","Principal")}">${["home","route","labs","review","menu"].map(x=>nav(x,true)).join("")}</nav>`;
  document.querySelectorAll(".navlink.active").forEach(b=>b.setAttribute("aria-current","page"));
}
function suggested(){
  const group=Progress.unlocked(s)?lessons:Course.slice(0,5).flatMap(m=>m.lessons);
  const last=lesson(s.last);
  return last&&group.includes(last)&&!Progress.passed(s,last)?last:group.find(l=>!Progress.passed(s,l));
}
function routeRow(m,i){
  const n=Progress.count(s,m),max=m.lessons.length;
  return button(`${tile(n===max?"check":m.id,n===max?"teal":i%3===1?"blue":i%3===2?"teal":"")}
    <span class="grow"><b>${pair(m.title)}</b><small>${m.start}–${m.end}% · ${n}/${max} ${tr("temas","temas")}</small></span>
    <strong>${Math.floor(n*100/max)}%</strong>${icon("right",16)}`,"module",m.id,"row");
}
function labRow(id){
  const v=Labs.view(s.labs[id]||Labs.create(id),contentLang());
  return button(`${tile(labMark[id],s.portfolio[id]?"teal":"blue")}<span class="grow"><b>${esc(v.title)}</b><small>${v.done?tr("Verificado","Verificado"):v.steps?tr("En práctica","Em prática"):tr("Simulación","Simulação")}</small></span>${icon(v.done?"check":"right",17)}`,"lab",id,"row");
}
function home(){
  const pct=Progress.percent(s),l=suggested(),m=l&&moduleOf(l),due=Progress.due(s).length;
  const checkpoint=!l&&!Progress.unlocked(s);
  const next=l?pair(l.title):checkpoint?tr("Evaluación de empleabilidad","Avaliação de empregabilidade"):tr("Preparación profesional","Preparação profissional");
  const start=l?Course.indexOf(m):0;
  const selected=Math.min(start,Course.length-3);
  const labIds=[...new Set([l?.lab||"windows","windows","tickets","ad"])].slice(0,3);
  return title(tr("Hola, ","Olá, ")+esc(s.name),tr("Tu formación en soporte de TI","Sua formação em suporte de TI"))+
  `<div class="dashboard">
    <section class="hero card"><div class="heroText"><div class="eyebrow"><i></i>${tr("Siguiente paso","Próximo passo")}</div>
      <h2>${next}</h2><p>${m?`${num(start)} · ${pair(m.title)}`:"Service Desk N1 · Brasil"}</p>
      ${button((l?(s.last===l.id?tr("Continuar","Continuar"):tr("Abrir lección","Abrir aula")):tr("Ir a carrera","Ver carreira"))+icon("next",17),l?"lesson":"go",l?.id||"career")}
    </div><img src="workstation.svg" alt=""></section>
    <section class="card ringCard"><h2>${tr("Dominio general","Domínio geral")}</h2>
      <div class="ring" style="--value:${pct}%"><div><b>${pct}%</b><small>${tr("de la ruta","da trilha")}</small></div></div>
      ${button((Progress.unlocked(s)?tr("Preparación profesional","Preparação profissional"):tr("Evaluación al 50%","Avaliação aos 50%"))+icon("right",15),"go","career","link")}</section>
    <section class="card list"><div class="between"><h2>${tr("Ruta de aprendizaje","Trilha de aprendizado")}</h2>${button(tr("Ver mapa","Ver mapa"),"go","route","link")}</div>
      ${Course.slice(selected,selected+3).map((m,i)=>routeRow(m,selected+i)).join("")}</section>
    <section class="card list"><div class="between"><h2>${tr("Laboratorios","Laboratórios")}</h2>${button(tr("Ver todos","Ver todos"),"go","labs","link")}</div>${labIds.map(labRow).join("")}</section>
    </div>
    ${button(tile("review","teal")+`<span class="grow"><b>${tr("Repaso espaciado","Revisão espaçada")}</b><small>${due?due+tr(" temas para practicar"," temas para praticar"):tr("Sin repasos pendientes","Nenhuma revisão pendente")}</small></span>`+icon("right"),"go","review","card row reminder")}`;
}
function route(){
  const n=Progress.percent(s);
  return title(links().route,tr("Dominio demostrado","Domínio demonstrado")+" · "+n+"%")+
    `<section class="card list">${bar(n)}<p>${tr("Cada tema exige acertar su evaluación y verificar el laboratorio asociado. Los temas que comparten laboratorio usan la misma evidencia.","Cada tema exige acertar a avaliação e verificar o laboratório associado. Temas com o mesmo laboratório compartilham a evidência.")}</p>
    ${Course.map((m,i)=> (i===5?button(tile("career","teal")+`<b>50% · ${tr("Evaluación de empleabilidad","Avaliação de empregabilidade")}</b>`+icon(Progress.unlocked(s)?"check":"right"),"go","career","row milestone"):"")+routeRow(m,i)).join("")}</section>`;
}
function moduleView(){
  const m=Course.find(v=>v.id===param);
  return back("route")+title(pair(m.title),m.start+"–"+m.end+"%")+
    `<section class="card list">${m.lessons.map((l,i)=>button(`<span class="tile">${num(i)}</span><span class="grow"><b>${pair(l.title)}</b>
      <small>${Progress.learned(s,l)?"✓ ":""}${tr("Evaluación","Avaliação")} · ${Progress.practiced(s,l)?"✓ ":""}Lab</small></span>${icon(Progress.passed(s,l)?"check":"right")}`,"lesson",l.id,"row")).join("")}</section>`;
}
function menu(){
  return title(links().menu)+`<div class="card list">${["learn","academy","career","settings"].map(k=>button(tile(k)+links()[k],"go",k,"row")).join("")}</div>`;
}
const back=(key,t=links()[key],v=key,a="go")=>button(icon("back",16)+esc(t),a,v,"link back");
function workshopView(){
  if(!param)return title(tr("Taller de redes","Oficina de redes","Network workshop · ES/PT"))+"<nexys-network></nexys-network>";
  const label=tr("Volver a la lección","Voltar à lição","Back to lesson");
  const exit=button(icon("back",16)+label,"lesson",param,"link back");
  return exit+title(tr("Taller de redes","Oficina de redes","Network workshop · ES/PT"))+
    "<nexys-network></nexys-network>"+button(label,"lesson",param,"soft");
}
const views={workshop:workshopView,home,route,module:moduleView,menu,lesson:lessonView,labs:labIndex,lab:labView,review:reviewView,learn:library,card:cardView,
  networkQuiz:networkQuiz,career:careerView,exam:examView,interview:interviewView,settings:settingsView,academy:parityHome,workshift:workshiftView,customer:customerView,noclive:nocliveView,guided:guidedView,deep911:deep911View,finalexam:finalexamView,audit:auditView,diagrams:diagramsView,compare:compareView,ready:readyView,applyplan:applyPlanView,interviewpt:interviewPtView,automation:automationView};
function render(top=true) {
  applyTheme();
  document.documentElement.lang=tr("es","pt-BR","en");
  sidebar();
  $("#main").dataset.view=page;
  $("#main").innerHTML=(hubView?back("labs"):"")+views[page]();
  $("#main").setAttribute("aria-busy","false");
  if(top){ $("#main").focus({preventScroll:true});window.scrollTo(0,0) }
  notice();
}
function go(view,value=""){
  if(view!==hubView)hubView="";
  page=view;param=value;feedback=null;stage=0;offline=false;
  if(page==="lesson"){s.last=param;save()}
  if(page==="lab"){
    const required=fromLesson?Progress.variant(lesson(fromLesson)):null;
    if(!s.labs[param]||(required!==null&&s.labs[param].seed%2!==required))s.labs[param]=Labs.create(param,required||0);
  }
  render();
}
function settingsView(){
  return title(links().settings,"NExys V14 · 0.2.5")+
   `<section class="card"><h2>${tr("Perfil e idioma","Perfil e idioma")}</h2><form id="profile" class="actions">
    <label>${tr("Nombre","Nome")} <input required maxlength="30" name="name" value="${esc(s.name)}"></label>
    <button class="soft">${tr("Guardar","Salvar")}</button></form>
    <div class="actions">${button("Español","language","es",s.lang==="es"?"primary":"soft")}${button("Português (BR)","language","pt",s.lang==="pt"?"primary":"soft")}${button("English","language","en",s.lang==="en"?"primary":"soft")}</div>
    </section><section class="card"><h2>${tr("Tema visual","Tema visual","Appearance")}</h2>
    <p>${tr("Selecciona una paleta para escritorio y móvil.","Selecione uma paleta para desktop e celular.")}</p>
    <div class="theme-grid">${Object.keys(themes).map(id=>{
      const active=theme()===id;
      return `<button type="button" class="theme-option ${active?"active":""}" data-a="theme" data-v="${id}" aria-pressed="${active}">
        <span class="theme-preview theme-preview-${id}" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="theme-meta"><b>${esc(themeNames(id))}</b><small>${active?tr("Activo","Ativo","Active"):tr("Aplicar","Aplicar","Apply")}</small></span>
      </button>`;
    }).join("")}</div></section>
   <section class="card"><h2>${tr("Copias de progreso","Cópias de progresso")}</h2>
    <p>${native?tr("En este dispositivo y en el archivo local de NExys.","Neste dispositivo e no arquivo local do NExys."):tr("Guardado en este navegador.","Salvo neste navegador.")} ${tr("Exporta antes de cambiar de teléfono o reinstalar. La copia puede contener texto de las prácticas.","Exporte antes de trocar de celular ou reinstalar. A cópia pode conter texto das práticas.")}</p>
    <div class="actions">${button(tr("Exportar JSON","Exportar JSON"),"export")}${button(tr("Mostrar copia","Mostrar cópia"),"show","","soft")}</div>
    <p id="export-status" role="status"></p>
    <label>JSON <textarea id="json" rows="4" spellcheck="false" placeholder="${tr("Pega aquí tu copia","Cole sua cópia aqui")}"></textarea></label>
    <label>${tr("Abrir archivo","Abrir arquivo")} <input id="file" type="file" accept=".json,application/json"></label>
    <div class="actions">${button(tr("Importar copia","Importar cópia"),"import","","soft")}${store.before()?button(tr("Recuperar antes de importar","Desfazer importação"),"undo","","link"):""}</div>
    <p id="error" role="alert"></p>
   </section>
   <section class="card"><h2>${tr("Historial conservado","Histórico preservado")}</h2>
    <p>${tr("Redes","Redes")} · ${s.quizBest??"–"}/8 · #1042 ${s.labSolved?"✓":"–"} · N1 v1 · ${Object.keys(s.done).filter(k=>k.startsWith("n1v1-")&&s.done[k]).length}/10 · ${s.studyMinutes} min</p></section>`;
}
async function backup(a){
  const json=$("#json"),err=$("#error");
  try{
    if(a==="show"||a==="export"){
      json.value=JSON.stringify(s);
      json.focus();json.select();
      if(a==="show")return;
      if(native)$("#export-status").textContent=await native("export_progress",{state:json.value});
      else{
        const el=document.createElement("a");
        el.href=URL.createObjectURL(new Blob([json.value],{type:"application/json"}));
        el.download="nexys-"+Date.now()+".json";el.click();
        setTimeout(()=>URL.revokeObjectURL(el.href),5000);
      }
    }else {
      const raw=a==="undo"?store.before():json.value;
      const next=Progress.parse(raw);
      if(!confirm(tr("¿Restaurar esta copia? Se conservará una copia anterior.","Restaurar esta cópia? Uma cópia anterior será preservada.")+" ("+next.xp+" XP)"))return;
      s=store.restore(s,raw);resetAcademy();fromLesson="";status="";save();go("home");
    }
  }catch{err.textContent=tr("Operación fallida. Comprueba el JSON, la versión y el espacio disponible.","Falha na operação. Verifique o JSON, a versão e o espaço disponível.")}
}
document.addEventListener("click",event=>{
  const b=event.target.closest("button[data-a]");
  if(!b)return;
  if(!b.isConnected || b.disabled)return;
  const {a,v}=b.dataset;
  if(a==="jump"){const el=$("#"+v);el.tabIndex=-1;el.focus({preventScroll:true});el.scrollIntoView({block:"start"});return}
  if(a==="hub"){hubView=v;return go(v,v==="interview"?"0":"")}
  if(a==="workshop")return go("workshop",param);
  if(a==="go")return go(v);
  if(a==="language"){s.lang=v;save();return render(false)}
  if(a==="theme"){localStorage.setItem("nexys-theme",v);return render(false)}
  if(a==="lab"){fromLesson=page==="lesson"?param:"";return go(a,v)}
  if(["module","lesson","card","interview"].includes(a))return go(a,v);
  if(["show","export","import","undo"].includes(a))return backup(a);
  if(a==="diagram"){stage=Number(v);return refreshDiagram()}
  if(!parityAction(a,v)&&!studyAction(a,v))careerAction(a,v);
});
document.addEventListener("change",async e=>{
  if(e.target.id==="server"){offline=!e.target.checked;stage=0;refreshDiagram()}
  if(e.target.id==="cidr-range"){updatePrefix(e.target)}
  if(e.target.id==="file"){

    const f=e.target.files[0];
    if(!f)return;
    try{
      if(f.size>2000000)throw Error();
      $("#json").value=await f.text();$("#error").textContent="";
    }catch{$("#error").textContent=tr("No se pudo abrir el archivo.","Não foi possível abrir o arquivo.")}
  }
});
document.addEventListener("submit",e=>{
  e.preventDefault();
  const form=e.target, data=new FormData(form);
  if(form.id==="ticket-entry"){
    const vals=Array.from({length:6},(_,j)=>String(data.get("f"+j)).trim());
    labAction("submit",vals.join(","));
    const retry=$("#ticket-entry");
    if(retry)vals.forEach((v,j)=>retry.elements.namedItem("f"+j).value=v);
    return;
  }
  if(form.id==="profile"){
    s.name=String(data.get("name")).trim().slice(0,30)||s.name;save();render(false);toast(tr("Perfil guardado","Perfil salvo"));
  }else if(form.id==="command")labAction("submit",data.get("text"));
  else if(form.id==="quiz")gradeQuiz(data);
  else if(form.id==="practice-form")gradePractice(data);
});
function updatePrefix(input){
    const prefix=Number(input.value);
    const octets=[0,0,0,0];
    for(let i=0;i<4;i++){
      const remaining=prefix-i*8;
      if(remaining>=8)octets[i]=255;
      else if(remaining>0)octets[i]=256-(1<<(8-remaining));
    }
    const mask=octets.join(".");
    const block=32-prefix;
    const addresses=2**block;
    const hosts=prefix===32?1:prefix===31?2:Math.max(0,addresses-2);
    $("#cidr-prefix").textContent="/"+prefix;
    $("#cidr-mask").textContent=mask;
    $("#cidr-addresses").textContent=addresses.toLocaleString(document.documentElement.lang);
    $("#cidr-hosts").textContent=hosts.toLocaleString(document.documentElement.lang);
  }

document.addEventListener("input",e=>{
  if(e.target.id==="cidr-range")updatePrefix(e.target);
  if(e.target.id==="lab-find"){
    const normalize=x=>x.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
    const query=normalize(e.target.value.trim());
    let count=0;
    document.querySelectorAll(".hub-grid section").forEach(group=>{
      let matches=0;
      group.querySelectorAll("button").forEach(b=>{
        b.hidden=!normalize(group.querySelector("h2").textContent+" "+b.textContent+" "+b.dataset.v).includes(query);
        if(!b.hidden)matches++;
      });
      group.hidden=!matches;count+=matches;
    });
    $("#hub-empty").hidden=count>0;
  }
  if(e.target.matches(".walk input")){
    const list=e.target.closest(".walk");
    list.nextElementSibling.textContent=list.querySelectorAll(":checked").length+" / "+list.children.length;
  }
  if(e.target.id==="search"){
    const term=e.target.value.toLowerCase().trim();
    document.querySelectorAll(".searchable").forEach(el=>el.hidden=!el.textContent.toLowerCase().includes(term));
  }
});
(async()=>{
  s=await store.load();render();
  let start=Date.now();
  const time=()=>{
    if(!start)return;
    const minutes=Math.floor((Date.now()-start)/60000);
    if(minutes>0){s.studyMinutes+=minutes;start+=minutes*60000;save()}
  };
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden){time();start=0}else start=Date.now();
  });
  window.addEventListener("pagehide",time);
  setInterval(time,60000);
})();
