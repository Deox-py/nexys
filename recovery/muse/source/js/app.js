'use strict';
/* NExys standalone — recreación fiel (no copia exacta) de la academia web v13.
   Progreso en localStorage. Cargador de contenido: importa el JSON exportado
   desde Auditoría de la NExys web y lo fusiona sobre los datos base. */
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const DATA=window.NEXYS_DATA;

/* ---------- Estado ---------- */
const LS_KEY='nexys-standalone-v1', LS_CONTENT='nexys-standalone-content';
const seed={xp:100,studyMin:3,done:[],labsDone:[],quizBest:null,examBest:null,lang:'es',theme:'graphite',
  dailyGoal:30,chatBest:{'cuenta-bloqueada':85,'impresora':86},notes:{},bookmarks:[],diagnostic:null,imported:null};
let S;
try{ S=Object.assign({},seed,JSON.parse(localStorage.getItem(LS_KEY)||'{}')); }catch(e){ S={...seed}; }
const save=()=>localStorage.setItem(LS_KEY,JSON.stringify(S));
const level=()=>Math.floor(S.xp/100)+1;
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),3200);}
function award(xp,label){S.xp+=xp;save();renderSide();toast(`+${xp} XP · ${label} · Nivel ${level()}`);}

/* ---------- Cargador de contenido importado (Auditoría web) ---------- */
function importedContent(){ try{return JSON.parse(localStorage.getItem(LS_CONTENT)||'null');}catch(e){return null;} }
function applyImported(){
  const imp=importedContent(); if(!imp) return null;
  let applied=[];
  const mods=imp.modules||imp.modulos||(imp.content&&imp.content.modules);
  if(Array.isArray(mods)&&mods.length){ DATA.modules=mods; applied.push(mods.length+' módulos'); }
  const gloss=imp.glossary||imp.glosario||imp.terms||imp.terminos;
  if(Array.isArray(gloss)&&gloss.length){
    DATA.glossary=gloss.map(g=>Array.isArray(g)?g:[g.term||g.title||g.nombre||'',g.def||g.definition||g.definicion||g.what||'',g.example||g.ejemplo||g.cmd||'']);
    applied.push(gloss.length+' términos'); }
  const exam=imp.exam||imp.examen||imp.questions||imp.preguntas;
  if(Array.isArray(exam)&&exam.length){
    DATA.exam=exam.map(q=>({q:q.q||q.question||q.pregunta,opts:q.opts||q.options||q.opciones,a:q.a??q.answer??q.respuesta??0,area:q.area||'General'}));
    applied.push(exam.length+' preguntas de examen'); }
  if(imp.state||imp.estado||imp.progress){ const st=imp.state||imp.estado||imp.progress;
    if(typeof st.xp==='number')S.xp=st.xp; if(Array.isArray(st.milestones))S.done=[...new Set([...S.done,...st.milestones])];
    applied.push('progreso'); save(); }
  return applied;
}
const importedApplied=applyImported();

/* ---------- Navegación ---------- */
const ICONS={
 panel:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 route:'<circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M6 16.5v-4a3 3 0 0 1 3-3h6a3 3 0 0 0 3-3"/>',
 guided:'<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-4 10.5c.8.7 1 1.5 1 2.5h6c0-1 .2-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
 trophy:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a2 2 0 0 0 2 4h1M17 6h3a2 2 0 0 1-2 4h-1"/>',
 flask:'<path d="M10 3h4M10 3v6l-5.5 9A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-3L14 9V3"/><path d="M7.5 15h9"/>',
 shield:'<path d="M12 3l7 3v5c0 5-3.2 8.4-7 10-3.8-1.6-7-5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
 audit:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',
 brief:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
 chat:'<path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z"/><path d="M8.5 11h7M8.5 14h4"/>',
 monitor:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M9 20h6M12 16v4M6 12l3-3 2.5 2.5L15 8"/>',
 grad:'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5M22 9v5"/>',
 play:'<circle cx="12" cy="12" r="9"/><path d="M10 8.5l6 3.5-6 3.5z"/>',
 check:'<circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.5-5.5"/>',
 diagram:'<circle cx="5" cy="12" r="2.5"/><circle cx="19" cy="6" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M7.2 10.8 16.8 7.2M7.2 13.2l9.6 3.6"/>',
 cards:'<rect x="3" y="6" width="13" height="15" rx="2"/><path d="M8 6V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-1"/>',
 gear:'<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/>'};
const icon=n=>`<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICONS[n]||ICONS.panel}</svg>`;
const NAV=[
 ['panel','Panel','panel'],['camino','Camino a NOC','route'],['sesiones','Sesiones guiadas','guided'],
 ['dominar','Dominar (casos)','trophy'],['labs','Labs profundos','flask'],['modulos911','Módulos 9–11 a fondo','shield'],
 ['auditoria','Auditoría','audit'],['workshift','WorkShift','brief'],['customer','Customer LAB','chat'],
 ['noc','NOC Live Incident','monitor'],['examen','Examen final NOC','grad'],['hoy','Estudiar hoy','play'],
 ['listo','¿Listo para trabajar?','check'],['diagramas','Diagramas vivos','diagram'],
 ['tarjetitas','Tarjetitas interactivas','cards'],['rutas','Rutas','route'],['ajustes','Ajustes','gear']];
function renderNav(active){
  $('#nav').innerHTML=NAV.map(([id,label,ic])=>`<a class="nav-item ${id===active?'active':''}" href="#/${id}">${icon(ic)}<span>${label}</span></a>`).join('');
}
function renderSide(){
  const inLevel=S.xp%100;
  $('#sideLevel').innerHTML=`<div class="row"><span>Nivel ${level()}</span><span class="xp">⚡ ${S.xp} XP</span></div>
  <div class="bar"><i style="width:${inLevel}%"></i></div><small>${100-inLevel} XP para el siguiente nivel</small>`;
}
const allLessons=()=>DATA.modules.flatMap(m=>m.lessons.map(l=>({...l,module:m})));
const nextLesson=()=>allLessons().find(l=>!S.done.includes(l.id))||allLessons()[0];
const head=(eyebrow,title,lede)=>`<div class="eyebrow">${eyebrow}</div><h1>${title}</h1>${lede?`<p class="lede">${lede}</p>`:''}`;

/* ================= Panel (fiel a la captura v13) ================= */
function viewPanel(){
  const nl=nextLesson(), total=allLessons().length, doneCount=S.done.length;
  const pct=total?Math.round(100*doneCount/total):0;
  return `${head('Ciberseguridad · Redes · Linux · Service Desk','Hola, Maick. A experimentar.',
    'En NExys no memorizas definiciones: manipulas, rompes, diagnosticas y entiendes por qué funciona.')}
  <section class="hero">
    <span class="tag">Empezar la lección</span>
    <h2>${esc(nl.title)}</h2>
    <p class="next">Siguiente paso: ${esc(nl.module.title)} · módulo ${nl.module.num} · ${nl.mins} min · lab interactivo incluido</p>
    <div class="level-ring"><small>NIVEL</small><b>${level()}</b><span>${S.xp} XP</span></div>
    <div class="phases">
      <div class="phase"><div class="row"><span>Teoría</span><span>${doneCount}/${total}</span></div><div class="bar"><i style="width:${pct}%"></i></div></div>
      <div class="phase"><div class="row"><span>Práctica</span><span>${S.labsDone.length}/11 labs</span></div><div class="bar"><i style="width:${Math.round(100*S.labsDone.length/11)}%"></i></div></div>
      <div class="phase"><div class="row"><span>Evaluación</span><span>${S.examBest!=null?S.examBest+'%':'0/1'}</span></div><div class="bar"><i style="width:${S.examBest||0}%"></i></div></div>
    </div>
    <a class="btn" href="#/leccion/${nl.id}">▶ Empezar la lección</a>
    <span class="hero-meta">${pct}% del Camino a NOC · ${doneCount}/${total} lecciones</span>
  </section>
  <div class="grid c4">
    <div class="stat"><div class="k">⚡ XP total</div><div class="v">${S.xp} XP</div><div class="s">Nivel ${level()}</div></div>
    <div class="stat"><div class="k">◷ Tiempo de estudio</div><div class="v">${S.studyMin} min</div><div class="s">Meta diaria: ${S.dailyGoal} min</div></div>
    <div class="stat"><div class="k">⑂ Rutas activas</div><div class="v">1</div><div class="s">Networking → NOC N1</div></div>
    <div class="stat"><div class="k">🏆 Mejor nota</div><div class="v">${S.examBest!=null?S.examBest+'%':'—'}</div><div class="s">${S.examBest!=null?'Examen final NOC':'0 intentos'}</div></div>
  </div>
  <div class="grid c4">
    ${[['diagnostico','◎','Diagnóstico','Prueba tu nivel'],['examen','🎓','Examen','Primer simulacro'],
       ['enfoque','◉','Enfoque','25/5 · reto diario'],['referencias','📖','Referencias','Comandos y puertos']]
       .map(([id,ic,t,s])=>`<a class="tile" href="#/${id}"><div class="ic" style="font-size:19px">${ic}</div><b>${t}</b><span>${s}</span></a>`).join('')}
  </div>
  <div class="grid c4">
    ${[['camino','🎓','Academia','Fases y rutas N1 por evidencias'],['customer','🎧','Atención (PT)','Simulador de usuarios'],
       ['proyecto','🛠','Proyecto final','Red de oficina paso a paso'],['portafolio','📁','Portafolio','Constancias y evidencia']]
       .map(([id,ic,t,s])=>`<a class="tile" href="#/${id}"><div class="ic" style="font-size:19px">${ic}</div><b>${t}</b><span>${s}</span></a>`).join('')}
  </div>
  ${importedApplied?`<div class="feedback good" style="margin-top:22px">Contenido importado de la exportación de Auditoría web: ${importedApplied.join(', ')}.</div>`:''}`;
}

/* ================= Camino a NOC / módulos / lección ================= */
function moduleCard(m){
  const done=m.lessons.filter(l=>S.done.includes(l.id)).length;
  const pct=m.lessons.length?Math.round(100*done/m.lessons.length):0;
  return `<div class="card"><div class="module-head"><span class="mod-num">Módulo ${m.num}</span>
    <div style="flex:1"><b style="font-size:17px">${esc(m.title)}</b><div class="muted small">${esc(m.sub)} · ${done}/${m.lessons.length} lecciones</div>
    <div class="progress-line" style="margin-top:9px"><i style="width:${pct}%"></i></div></div>
    <span class="pill ${pct===100?'ok':'acc'}">${pct}%</span></div>
    ${m.lessons.map(l=>`<a class="lesson-row ${S.done.includes(l.id)?'done':''}" href="#/leccion/${l.id}">
      <span class="st">${S.done.includes(l.id)?'✓':''}</span>
      <span class="grow"><b>${esc(l.title)}</b><small>${l.mins} min · lab: ${labName(l.lab)} · teoría + práctica + evaluación</small></span>
      <span class="muted">›</span></a>`).join('')}</div>`;
}
const LAB_NAMES={cmd:'CMD Windows',ps:'PowerShell',linux:'Terminal Linux',taskmgr:'Administrador de tareas',
 ad:'Active Directory',monitor:'Monitoreo NOC',printer:'Impresora y Spooler',network:'Topología de red',
 workshift:'WorkShift',customer:'Customer LAB',noc:'NOC Live Incident'};
const labName=id=>LAB_NAMES[id]||id;
function viewCamino(){return head('Ruta principal · de cero a NOC N1','Camino a NOC',
  'Módulos 0–11 en orden: fundamentos, Windows, redes, AD/M365, Service Desk, Linux, monitoreo y SOC. Cada lección: comprender → experimentar → resolver → dominar.')
  +DATA.modules.map(moduleCard).join('');}
function viewModulos911(){return head('Profundización','Módulos 9–11 a fondo',
  'Automatización, SOC y preparación laboral: donde el soporte se convierte en especialidad.')
  +DATA.modules.filter(m=>['9','10','11'].includes(String(m.num))).map(moduleCard).join('');}

function viewLeccion(id){
  const l=allLessons().find(x=>x.id===id)||nextLesson();
  const done=S.done.includes(l.id);
  return `${head(`Módulo ${l.module.num} · ${esc(l.module.title)}`,esc(l.title),`${l.mins} min · lab ${labName(l.lab)} · ${done?'<span class="pill ok">Completada</span>':'<span class="pill acc">En curso</span>'}`)}
  <div class="card"><span class="pill acc">1 · Comprender</span><h3>Qué es</h3><p>${esc(l.what)}</p>
  <h3>Por qué importa en el trabajo</h3><p>${esc(l.why)}</p>
  <h3>Cómo funciona por dentro</h3><p>${esc(l.how)}</p>
  <div class="feedback bad"><b>Error típico:</b> ${esc(l.mistake)}</div></div>
  <div class="card"><span class="pill acc">2 · Experimentar</span><h3>Lab: ${labName(l.lab)}</h3>
  <ol style="margin:8px 0 4px 20px;color:#d6daf2">${l.steps.map(s=>`<li style="margin:5px 0">${esc(s)}</li>`).join('')}</ol>
  <div id="lessonLab"></div></div>
  <div class="card"><span class="pill acc">3 · Resolver</span><h3>Evaluación</h3><p><b>${esc(l.quiz.q)}</b></p>
  <div id="quizOpts"></div><div id="quizFb"></div></div>
  <div class="card"><span class="pill acc">4 · Dominar</span><h3>Tu nota de la lección</h3>
  <p class="muted small">Explícalo con tus palabras como si se lo contaras a un compañero de turno. Eso es dominar.</p>
  <textarea id="lessonNote" rows="3" style="width:100%;margin-top:10px" placeholder="Mi explicación…">${esc(S.notes[l.id]||'')}</textarea>
  <div style="margin-top:12px;display:flex;gap:10px;flex-wrap:wrap">
    <button class="btn ghost" id="saveNote">Guardar nota</button>
    <a class="btn ghost" href="#/camino">← Volver al Camino</a></div></div>`;
}
function mountLeccion(id){
  const l=allLessons().find(x=>x.id===id)||nextLesson();
  mountLab(l.lab,$('#lessonLab'),()=>completeLab(l.lab));
  const opts=Labs.shuffle(l.quiz.opts.map((t,i)=>({t,ok:i===l.quiz.a})));
  const box=$('#quizOpts'),fb=$('#quizFb');
  box.innerHTML=opts.map((o,i)=>`<button class="opt" data-i="${i}">${esc(o.t)}</button>`).join('');
  box.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{
    const o=opts[+b.dataset.i];
    box.querySelectorAll('.opt').forEach(x=>x.disabled=true);
    b.classList.add(o.ok?'good':'bad');
    fb.innerHTML=`<div class="feedback ${o.ok?'good':'bad'}">${o.ok?'✔ Correcto.':'✘ No exactamente.'} ${esc(l.quiz.fb)}
    ${o.ok&&!S.done.includes(l.id)?' <button class="btn small" id="finishLesson" style="margin-left:10px">Completar lección +25 XP</button>':''}</div>`;
    const fin=$('#finishLesson');
    if(fin)fin.onclick=()=>{S.done.push(l.id);S.studyMin+=l.mins;save();award(25,'Lección completada');router();};
  });
  $('#saveNote').onclick=()=>{S.notes[l.id]=$('#lessonNote').value;save();toast('Nota guardada');};
}
function completeLab(labId){
  if(!S.labsDone.includes(labId)){S.labsDone.push(labId);save();award(20,'Lab '+labName(labId)+' completado');}
  else toast('Lab ya completado antes: sin XP duplicado');
}
function mountLab(labId,el,onDone){
  const fn=Labs[labId];
  if(fn)fn(el,(...a)=>{completeLab(labId);if(onDone&&onDone!==completeLab)onDone(...a);});
  else el.innerHTML='<p class="muted">Lab no disponible.</p>';
}

/* ================= Labs profundos ================= */
function viewLabs(){
  return head('Laboratorios por herramienta','Labs profundos',
   'Cada lab imita su herramienta real: terminales con prompt e historial, Administrador de tareas, AD, monitoreo, impresora y topología. Nada de botones genéricos repetidos.')
  +`<div class="grid c3">${Object.keys(LAB_NAMES).map(id=>`<a class="tile" href="#/lab/${id}">
     <div class="ic">${icon(id==='customer'?'chat':id==='workshift'?'brief':id==='noc'||id==='monitor'?'monitor':'flask')}</div>
     <b>${labName(id)}</b><span>${S.labsDone.includes(id)?'✔ Completado · +20 XP ya otorgados':'Misión práctica con evidencia'}</span></a>`).join('')}</div>`;
}
function viewLab(id){return head('Laboratorio',labName(id),'')+'<div id="labMount"></div>';}

/* ================= Sesiones / Dominar / Hoy / Listo ================= */
function viewSesiones(){
  const nl=nextLesson();
  return head('Estudio guiado','Sesiones guiadas','Sesiones de 25 minutos con objetivo único y evidencia al final. Sin maratones: constancia diaria.')
  +`<div class="grid c3">
    ${[['Sesión de hoy',nl.title,`#/leccion/${nl.id}`,'25 min · teoría + lab'],
       ['Repaso espaciado','Tarjetitas de los temas vistos','#/tarjetitas','15 min · información visible'],
       ['Turno simulado','WorkShift: cola, SLA y documentación','#/workshift','20 min · práctica laboral'],
       ['Atención al usuario','Customer LAB en ES/PT','#/customer','15 min · comunicación'],
       ['Incidente en vivo','NOC Live Incident paso a paso','#/noc','20 min · criterio NOC'],
       ['Simulacro','Examen final NOC cronometrado','#/examen','15 preguntas · por áreas']]
      .map(([t,s,href,m])=>`<a class="tile" href="${href}"><b>${t}</b><span>${esc(s)}</span><div class="small muted" style="margin-top:8px">${m}</div></a>`).join('')}
  </div>
  <div class="card"><h3 style="margin-top:0">Plan semanal</h3>
  <table><thead><tr><th>Día</th><th>Meta</th><th>Foco</th></tr></thead><tbody>
  ${['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'].map((d,i)=>`<tr><td>${d}</td><td>${[30,30,30,30,30,60,0][i]} min</td><td>${['Lección nueva','Lab','Lección nueva','Customer/WorkShift','Repaso','Simulacro + portafolio','Descanso'][i]}</td></tr>`).join('')}
  </tbody></table></div>`;
}
function viewDominar(){
  const cases=[
   ['La planta sin red a las 23:41','noc','Correlación y escalación NOC'],
   ['Cuenta bloqueada en bucle','ad','AD: causa raíz antes de desbloquear'],
   ['Cola de impresión congelada','printer','Spooler sin perder trabajos válidos'],
   ['PC lentísimo desde la mañana','taskmgr','Evidencia con números, no opiniones'],
   ['Sin internet en recepción','cmd','APIPA → DHCP → verificación'],
   ['Correo de “soporte” pidiendo la clave','customer','Phishing: reconocer y reportar']];
  return head('Casos para dominar','Dominar (casos)','Dominar no es repetir la lección: es resolver el caso desconocido, justificar y documentar. Estos casos mezclan herramientas.')
  +`<div class="grid c2">${cases.map(([t,lab,s])=>`<a class="tile" href="#/lab/${lab}"><b>${t}</b><span>${s}</span>
     <div style="margin-top:9px"><span class="pill ${S.labsDone.includes(lab)?'ok':'acc'}">${S.labsDone.includes(lab)?'✔ Resuelto':'Pendiente'}</span></div></a>`).join('')}</div>`;
}
function viewHoy(){
  const nl=nextLesson();
  return head('Hoy','Estudiar hoy',`Meta diaria: ${S.dailyGoal} minutos. Hoy llevas ${S.studyMin} min acumulados en total.`)
  +`<div class="card"><h3 style="margin-top:0">Tu bloque de hoy</h3>
  <ol style="margin-left:20px;color:#d6daf2">
    <li style="margin:7px 0"><b>Lección:</b> ${esc(nl.title)} (${nl.mins} min)</li>
    <li style="margin:7px 0"><b>Lab:</b> ${labName(nl.lab)} dentro de la lección</li>
    <li style="margin:7px 0"><b>Cierre:</b> escribe tu nota de dominar y marca la evaluación</li></ol>
  <a class="btn" href="#/leccion/${nl.id}" style="margin-top:14px">▶ Empezar ahora</a>
  <a class="btn ghost" href="#/enfoque" style="margin-left:10px">Usar temporizador Enfoque</a></div>`;
}
function viewListo(){
  const total=allLessons().length, pct=Math.round(100*S.done.length/total);
  const checks=[
   ['Camino a NOC completado al 80%+',pct>=80,`${pct}% (${S.done.length}/${total} lecciones)`],
   ['Labs diferenciados completados (8+)',S.labsDone.length>=8,`${S.labsDone.length}/11 labs`],
   ['Examen final NOC ≥ 70%',(S.examBest||0)>=70,S.examBest!=null?S.examBest+'%':'Sin intentos'],
   ['Customer LAB aprobado ES/PT',Object.keys(S.chatBest).length>=2,Object.entries(S.chatBest).map(([k,v])=>k+': '+v+'%').join(' · ')||'Sin casos'],
   ['Notas de dominar escritas (5+)',Object.values(S.notes).filter(n=>n&&n.trim().length>20).length>=5,Object.values(S.notes).filter(n=>n&&n.trim()).length+' notas']];
  const ready=checks.every(c=>c[1]);
  return head('Preparación laboral','¿Listo para trabajar?',
   ready?'Evidencia suficiente para postular a Service Desk/NOC N1. A pulir portafolio y entrevista.':'Todavía no: esto es lo que falta, sin maquillaje. Cada ítem es evidencia verificable.')
  +`<div class="card">${checks.map(([t,ok,s])=>`<div class="settings-row"><div><b>${ok?'✔':'○'} ${t}</b><div class="small muted">${esc(s)}</div></div>
     <span class="pill ${ok?'ok':'warn'}">${ok?'Listo':'Pendiente'}</span></div>`).join('')}
     <p class="muted" style="margin-top:16px">Criterio: poder estudiar solo con NExys y adquirir las competencias para postular a NOC N1 / Service Desk N1.</p></div>`;
}

/* ================= WorkShift / Customer / NOC ================= */
function viewWorkshift(){return head('Simulador de turno','WorkShift','Cola de tickets con SLA, prioridades y opciones barajadas. Documenta como si otro turno retomara tu caso.')+'<div id="wsMount"></div>';}
function viewCustomer(){return head('Atención al usuario','Customer LAB','Chat con usuarios en español y portugués, con traducción de apoyo. Saluda, diagnostica, resuelve y cierra.')+'<div id="custMount"></div>';}
function viewNoc(){return head('Operación en vivo','NOC Live Incident','Un incidente realista paso a paso: alerta, validación, escalación, comunicación y cierre.')+'<div id="nocMount"></div>';}

/* ================= Examen / Diagnóstico / Enfoque ================= */
function quizRunner(el,questions,onFinish){
  let i=0,score=0;const byArea={};
  function render(){
    if(i>=questions.length){onFinish(score,questions.length,byArea);return;}
    const q=questions[i],opts=Labs.shuffle(q.opts.map((t,j)=>({t,ok:j===q.a})));
    el.innerHTML=`<div class="card"><div style="display:flex;justify-content:space-between"><span class="pill acc">${esc(q.area||'General')}</span><span class="muted small">Pregunta ${i+1}/${questions.length} · aciertos ${score}</span></div>
    <div class="progress-line" style="margin:14px 0"><i style="width:${100*i/questions.length}%"></i></div>
    <p><b>${esc(q.q)}</b></p><div id="qOpts">${opts.map((o,j)=>`<button class="opt" data-j="${j}">${esc(o.t)}</button>`).join('')}</div><div id="qFb"></div></div>`;
    el.querySelectorAll('#qOpts .opt').forEach(b=>b.onclick=()=>{
      const o=opts[+b.dataset.j];
      byArea[q.area]=byArea[q.area]||{ok:0,total:0};byArea[q.area].total++;if(o.ok){score++;byArea[q.area].ok++;}
      el.querySelectorAll('#qOpts .opt').forEach(x=>x.disabled=true);b.classList.add(o.ok?'good':'bad');
      el.querySelector('#qFb').innerHTML=`<div class="feedback ${o.ok?'good':'bad'}">${o.ok?'✔ Correcto.':'✘ Incorrecto.'} <button class="btn small" id="qNext" style="margin-left:10px">${i+1<questions.length?'Siguiente':'Ver resultado'}</button></div>`;
      el.querySelector('#qNext').onclick=()=>{i++;render();};
    });
  }
  render();
}
function viewExamen(){return head('Evaluación','Examen final NOC','15 preguntas por áreas: redes, AD/Windows, Service Desk, Linux, NOC y SOC. Opciones barajadas en cada intento.')
  +`<div id="examMount"><div class="card"><p>Mejor nota registrada: <b>${S.examBest!=null?S.examBest+'%':'sin intentos'}</b>. Aprobar: 70%.</p>
  <button class="btn" id="startExam" style="margin-top:14px">▶ Empezar examen</button></div></div>`;}
function mountExamen(){
  $('#startExam').onclick=()=>quizRunner($('#examMount'),Labs.shuffle(DATA.exam),(score,total,byArea)=>{
    const pct=Math.round(100*score/total);
    if(S.examBest==null||pct>S.examBest){S.examBest=pct;save();}
    award(pct>=70?50:15,'Examen final NOC');
    $('#examMount').innerHTML=`<div class="card"><h3 style="margin-top:0">Resultado: ${score}/${total} · ${pct}% ${pct>=70?'<span class="pill ok">Aprobado</span>':'<span class="pill warn">A reforzar</span>'}</h3>
    <table><thead><tr><th>Área</th><th>Aciertos</th></tr></thead><tbody>
    ${Object.entries(byArea).map(([a,v])=>`<tr><td>${esc(a)}</td><td>${v.ok}/${v.total}</td></tr>`).join('')}</tbody></table>
    <p class="muted" style="margin-top:14px">${pct>=70?'Nivel N1 defendible en entrevista.':'Repasa las áreas flojas en el Camino y reintenta: las opciones se barajan, memorizar posiciones no sirve.'}</p>
    <a class="btn ghost" href="#/camino">Volver al Camino</a></div>`;
  });
}
function viewDiagnostico(){return head('Nivel inicial','Diagnóstico','Cinco preguntas rápidas para ubicarte. Sin nota que castigue: solo ruta recomendada.')
  +'<div id="diagMount"><div class="card"><button class="btn" id="startDiag">▶ Empezar diagnóstico</button></div></div>';}
function mountDiagnostico(){
  const qs=[
   {q:'¿Qué hace el comando ipconfig?',opts:['Muestra la configuración IP del equipo','Borra archivos','Instala programas','Cambia la contraseña'],a:0,area:'Redes'},
   {q:'169.254.x.x significa…',opts:['IP pública','DHCP no respondió','VPN','Servidor sano'],a:1,area:'Redes'},
   {q:'¿Para qué sirve una OU en AD?',opts:['Guardar fotos','Organizar objetos y aplicar políticas','Acelerar Wi-Fi','Backups'],a:1,area:'AD'},
   {q:'En Linux, los logs viven en…',opts:['/home','/var/log','/etc/passwd','/tmp'],a:1,area:'Linux'},
   {q:'Prioridad de una caída que detiene a toda una planta:',opts:['P4','P3','P1','Sin prioridad'],a:2,area:'Service Desk'}];
  $('#startDiag').onclick=()=>quizRunner($('#diagMount'),qs,(score,total)=>{
    S.diagnostic={score,total,at:new Date().toISOString()};save();
    const ruta=score<=2?'Empieza en el Módulo 0 y avanza en orden: es tu ruta.':score<=4?'Módulos 0–1 rápido y entra fuerte en redes (Módulo 2).':'Puedes saltar a redes/AD y usar los módulos 0–1 como repaso.';
    $('#diagMount').innerHTML=`<div class="card"><h3 style="margin-top:0">Diagnóstico: ${score}/${total}</h3><p>${ruta}</p>
    <a class="btn" href="#/camino" style="margin-top:14px">Ir al Camino a NOC</a></div>`;
  });
}
let focusTimer=null;
function viewEnfoque(){return head('Concentración','Enfoque','Pomodoro 25/5 con reto diario. Estudiar poco y diario gana a maratón mensual.')
  +`<div class="card" style="text-align:center;padding:38px">
    <div id="focusClock" class="mono" style="font-size:64px;font-weight:700">25:00</div>
    <p class="muted" id="focusLabel">Bloque de enfoque listo</p>
    <div style="margin-top:20px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
      <button class="btn" id="focusStart">▶ Iniciar 25 min</button>
      <button class="btn ghost" id="focusBreak">Descanso 5 min</button>
      <button class="btn ghost" id="focusStop">Detener</button></div>
    <div class="feedback" style="text-align:left;margin-top:26px"><b>Reto diario:</b> completa la siguiente lección del Camino y escribe tu nota de dominar. Meta: ${S.dailyGoal} min.</div></div>`;}
function mountEnfoque(){
  let left=25*60;
  const clock=$('#focusClock'),label=$('#focusLabel');
  const draw=()=>clock.textContent=`${String(Math.floor(left/60)).padStart(2,'0')}:${String(left%60).padStart(2,'0')}`;
  const run=(mins,text)=>{clearInterval(focusTimer);left=mins*60;label.textContent=text;draw();
    focusTimer=setInterval(()=>{left--;draw();if(left<=0){clearInterval(focusTimer);label.textContent='✔ Bloque completado. Descansa y registra tu avance.';S.studyMin+=mins;save();award(10,'Bloque de enfoque');}},1000);};
  $('#focusStart').onclick=()=>run(25,'Enfocado: una sola lección, sin pestañas extra');
  $('#focusBreak').onclick=()=>run(5,'Descanso: agua, ventana, sin pantalla');
  $('#focusStop').onclick=()=>{clearInterval(focusTimer);left=25*60;draw();label.textContent='Detenido';};
}

/* ================= Referencias / Tarjetitas / Diagramas ================= */
function viewReferencias(){
  return head('Biblioteca offline','Referencias','Comandos, puertos y conceptos con información visible desde el principio. Busca por término.')
  +`<div class="card"><input type="text" id="refSearch" placeholder="Buscar: DNS, spooler, systemctl…" style="width:100%"></div>
  <div class="grid c3" id="refGrid"></div>`;
}
function mountReferencias(){
  const grid=$('#refGrid'),input=$('#refSearch');
  const render=q=>{
    const items=DATA.glossary.filter(g=>!q||(g[0]+' '+g[1]+' '+g[2]).toLowerCase().includes(q.toLowerCase()));
    grid.innerHTML=items.length?items.map(g=>`<div class="flash"><h3>${esc(g[0])}</h3><p>${esc(g[1])}</p>
      ${g[2]?`<div class="cmd" style="margin-top:10px">${esc(g[2])}</div>`:''}</div>`).join('')
      :'<p class="muted">Sin resultados. Prueba “DNS” o “SLA”.</p>';};
  input.oninput=()=>render(input.value);render('');
}
function viewTarjetitas(){
  return head('Conocimiento visible','Tarjetitas interactivas','Nada de respuesta oculta: la información está a la vista. Lee, manipula el ejemplo y luego practica en el lab.')
  +`<div class="grid c3">${DATA.glossary.slice(0,12).map(g=>`<div class="flash"><span class="pill acc">Ficha</span>
     <h3 style="margin-top:10px">${esc(g[0])}</h3><p>${esc(g[1])}</p>
     ${g[2]?`<div class="cmd" style="margin-top:10px">${esc(g[2])}</div>`:''}</div>`).join('')}</div>
  <div class="card"><h3 style="margin-top:0">Calculadora de subredes</h3>
  <p class="muted small">Mueve el prefijo y observa bloque, hosts útiles y máscara.</p>
  <label style="margin-top:14px">Prefijo: /<span id="cidrVal">24</span></label>
  <input type="range" id="cidr" min="16" max="30" value="24">
  <div id="cidrOut" class="mono" style="margin-top:12px;color:var(--cyan)"></div></div>`;
}
function mountTarjetitas(){
  const r=$('#cidr'),out=$('#cidrOut'),val=$('#cidrVal');
  const draw=()=>{const p=+r.value,bits=32-p,block=Math.pow(2,bits);
    const mask=[0,1,2,3].map(i=>{const b=Math.max(0,Math.min(8,p-i*8));return 256-Math.pow(2,8-b);}).join('.');
    val.textContent=p;
    out.textContent=`/${p} → máscara ${mask} · bloque de ${block} direcciones · ${Math.max(0,block-2)} hosts útiles`;};
  r.oninput=draw;draw();
}
function viewDiagramas(){
  return head('Visual e interactivo','Diagramas vivos','Toca cada paso: el diagrama responde y explica. Así se aprende un proceso, manipulándolo.')
  +`<div class="diagram"><h3 style="margin-top:0">DHCP · DORA: cómo un PC obtiene su IP</h3>
    <div class="flow" id="doraFlow">
      ${['Discover','Offer','Request','Ack'].map((s,i)=>`${i?'<span class="arrow">→</span>':''}<button class="step" data-step="${i}"><b>${s}</b><div class="small muted">${['Cliente busca','Servidor ofrece','Cliente pide','Servidor confirma'][i]}</div></button>`).join('')}
    </div><div id="doraFb"><p class="muted">Toca un paso para ver qué viaja por la red.</p></div></div>
  <div class="diagram"><h3 style="margin-top:0">Viaje de un paquete: de tu PC a internet</h3>
    <div class="flow" id="pktFlow">
      ${['PC','Switch','Gateway','Proveedor','Servidor'].map((s,i)=>`${i?'<span class="arrow">→</span>':''}<button class="step" data-step="${i}"><b>${s}</b></button>`).join('')}
    </div><div id="pktFb"><p class="muted">Toca cada salto.</p></div></div>
  <div class="diagram"><h3 style="margin-top:0">Latencia en vivo (simulada)</h3>
    <canvas class="chart" id="diagChart" width="900" height="150"></canvas>
    <p class="small muted">Enlace principal: la línea salta cuando algo cambia. En NOC, la hora del salto es media investigación.</p></div>`;
}
function mountDiagramas(){
  const dora=[
   '<b>Discover:</b> el cliente grita en broadcast “¿hay un servidor DHCP?”. Aún no tiene IP: usa 0.0.0.0 → 255.255.255.255.',
   '<b>Offer:</b> el servidor ofrece una IP libre con máscara, gateway, DNS y tiempo de concesión.',
   '<b>Request:</b> el cliente acepta esa oferta en broadcast (así los demás servidores retiran las suyas).',
   '<b>Ack:</b> el servidor confirma. El cliente configura la IP y empieza a renovar antes de que venza la concesión. Sin respuesta en todo el proceso → APIPA 169.254.x.x.'];
  document.querySelectorAll('#doraFlow .step').forEach(b=>b.onclick=()=>{
    document.querySelectorAll('#doraFlow .step').forEach(x=>x.classList.remove('on'));b.classList.add('on');
    $('#doraFb').innerHTML=`<div class="feedback">${dora[+b.dataset.step]}</div>`;});
  const pkt=[
   '<b>PC:</b> crea el paquete con IP destino y lo entrega en trama Ethernet al switch (MAC del gateway si el destino es externo).',
   '<b>Switch:</b> conmuta por MAC dentro de la VLAN. No decide rutas IP.',
   '<b>Gateway/router:</b> lee la IP destino, consulta su tabla de rutas, hace NAT y reenvía hacia el proveedor.',
   '<b>Proveedor:</b> transporta por su red y entrega a internet; aquí se mide la latencia del enlace.',
   '<b>Servidor:</b> recibe en su puerto (ej. 443), responde y el camino se recorre de vuelta.'];
  document.querySelectorAll('#pktFlow .step').forEach(b=>b.onclick=()=>{
    document.querySelectorAll('#pktFlow .step').forEach(x=>x.classList.remove('on'));b.classList.add('on');
    $('#pktFb').innerHTML=`<div class="feedback">${pkt[+b.dataset.step]}</div>`;});
  const cv=$('#diagChart');if(!cv)return;const ctx=cv.getContext('2d');
  let data=Array.from({length:60},()=>18+Math.random()*8),tick=0;
  const draw=()=>{ctx.clearRect(0,0,900,150);ctx.strokeStyle='#232b4d';
    for(let i=1;i<4;i++){ctx.beginPath();ctx.moveTo(0,i*37);ctx.lineTo(900,i*37);ctx.stroke();}
    ctx.strokeStyle='#5fd4e6';ctx.lineWidth=2.4;ctx.beginPath();
    data.forEach((v,i)=>{const x=i*(900/59),y=145-Math.min(135,v);i?ctx.lineTo(x,y):ctx.moveTo(x,y);});ctx.stroke();};
  draw();
  const iv=setInterval(()=>{if(!document.body.contains(cv)){clearInterval(iv);return;}
    tick++;data.push(tick%45>38?90+Math.random()*40:18+Math.random()*8);data.shift();draw();},500);
}

/* ================= Rutas / Academia extra ================= */
function viewRutas(){
  const routes=[
   ['Service Desk N1','Tickets, Windows, AD, M365, atención ES/PT. Puerta de entrada recomendada.','camino',true],
   ['NOC N1','Redes, monitoreo Zabbix, runbooks, turnos 12×36. Tu ruta principal.','camino',true],
   ['SOC N1','Logs, SIEM, phishing, respuesta a incidentes. Especialización tras NOC/Service Desk.','modulos911',false],
   ['Infraestructura Jr','Servidores, virtualización, backups. Alternativa de entrada.','camino',false]];
  return head('Mapa profesional','Rutas','Estrategia: entrar por Service Desk N1 o NOC N1 y especializarte hacia SOC/ciberseguridad.')
  +`<div class="grid c2">${routes.map(([t,s,href,active])=>`<a class="tile" href="#/${href}"><b>${t}</b><span>${s}</span>
    <div style="margin-top:10px"><span class="pill ${active?'ok':'acc'}">${active?'Ruta activa':'Ruta futura'}</span></div></a>`).join('')}</div>`;
}
function viewProyecto(){
  return head('Proyecto final','Red de oficina paso a paso','Diseña y documenta la red de una oficina de 12 personas: direccionamiento, DHCP/DNS, Wi-Fi, impresora, monitoreo y respaldo. Es tu pieza de portafolio.')
  +`<div class="card"><ol style="margin-left:20px;color:#d6daf2">
   ${['Define subred /24, gateway y rango DHCP con reservas para servidor e impresora.',
      'Documenta DNS interno: srv-files, intranet, impresora.',
      'Planifica Wi-Fi: banda, canales 1/6/11 y cobertura por sala.',
      'Crea grupos AD por área y permisos NTFS por grupo, nunca por persona.',
      'Configura monitoreo: hosts, triggers de disco/latencia y runbook de enlace caído.',
      'Escribe el plan de respaldo y prueba una restauración. Sin prueba, no hay respaldo.']
     .map(s=>`<li style="margin:9px 0">${s}</li>`).join('')}</ol>
   <div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap">
     <a class="btn" href="#/lab/network">Practicar topología</a>
     <a class="btn ghost" href="#/lab/monitor">Practicar monitoreo</a>
     <a class="btn ghost" href="#/portafolio">Ver portafolio</a></div></div>`;
}
function viewPortafolio(){
  const evid=[
   ['Lecciones completadas',S.done.length+'/'+allLessons().length],
   ['Labs diferenciados',S.labsDone.length+'/11'],
   ['Examen final NOC',S.examBest!=null?S.examBest+'%':'Sin intentos'],
   ['Customer LAB',Object.entries(S.chatBest).map(([k,v])=>k+' '+v+'%').join(' · ')||'Sin casos'],
   ['Notas de dominar',Object.values(S.notes).filter(n=>n&&n.trim()).length+' notas'],
   ['XP / Nivel',S.xp+' XP · Nivel '+level()]];
  return head('Evidencia','Portafolio','Lo que puedes mostrar en una entrevista: progreso verificable, labs y notas con tus palabras.')
  +`<div class="grid c3">${evid.map(([t,s])=>`<div class="stat"><div class="k">${t}</div><div class="v" style="font-size:19px">${esc(s)}</div></div>`).join('')}</div>
  <div class="card"><h3 style="margin-top:0">Exportar evidencia</h3>
  <p class="muted">Descarga tu progreso completo en JSON para adjuntarlo a tu CV o dárselo a otra IA para auditoría.</p>
  <button class="btn" id="exportEvidence" style="margin-top:14px">⬇ Exportar progreso JSON</button></div>`;
}
function downloadJSON(obj,name){
  const blob=new Blob([JSON.stringify(obj,null,2)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
function mountPortafolio(){
  $('#exportEvidence').onclick=()=>downloadJSON({app:'NExys standalone',exportedAt:new Date().toISOString(),state:S,
    lessonsDone:S.done,labsDone:S.labsDone},'nexys-progreso.json');
}

/* ================= Auditoría ================= */
function viewAuditoria(){
  const imp=importedContent();
  return head('Transparencia','Auditoría',
   'Estado real de esta recreación standalone, exportación de progreso e importación del contenido exportado desde la NExys web.')
  +`<div class="card"><h3 style="margin-top:0">Estado</h3>
   <table><tbody>
   <tr><td class="muted" style="width:240px">Versión</td><td>Standalone (recreación fiel de la web v13, no copia exacta del código)</td></tr>
   <tr><td class="muted">Progreso</td><td>${S.xp} XP · Nivel ${level()} · ${S.done.length}/${allLessons().length} lecciones · ${S.labsDone.length}/11 labs</td></tr>
   <tr><td class="muted">Contenido importado</td><td>${imp?('Sí: '+(importedApplied||[]).join(', ')+' · '+(S.imported||'')):'No. Usando contenido base recreado. Importa abajo el JSON de Auditoría de la web cuando esté disponible.'}</td></tr>
   <tr><td class="muted">Almacenamiento</td><td>localStorage de este navegador (sin servidor)</td></tr>
   </tbody></table></div>
  <div class="card"><h3 style="margin-top:0">Exportar</h3>
   <p class="muted">Progreso + notas + resultados en un JSON, listo para Violet/Codex o tu portafolio.</p>
   <button class="btn" id="auditExport" style="margin-top:14px">⬇ Exportar auditoría JSON</button></div>
  <div class="card"><h3 style="margin-top:0">Importar contenido de la NExys web</h3>
   <p class="muted">Cuando la exportación completa de Auditoría (web) esté disponible, importa aquí su JSON: módulos, glosario, examen y progreso se fusionan sobre esta app sin tocar tu avance local salvo que el archivo traiga progreso.</p>
   <div style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap;align-items:center">
     <input type="file" id="auditImport" accept=".json,application/json">
     <button class="btn ghost" id="auditClearImport">Quitar contenido importado</button></div>
   <div id="auditFb"></div></div>
  <div class="card"><h3 style="margin-top:0">Prueba WorkShift</h3>
   <p class="muted">Estrategia “clicar siempre la primera opción” sobre opciones barajadas (200 rondas simuladas):</p>
   <div id="wsTest" class="mono" style="margin-top:10px;color:var(--cyan)"></div></div>`;
}
function mountAuditoria(){
  $('#auditExport').onclick=()=>downloadJSON({app:'NExys standalone',kind:'auditoria',exportedAt:new Date().toISOString(),
    state:S,coverage:{lessons:S.done.length+'/'+allLessons().length,labs:S.labsDone.length+'/11'},
    importedContent:!!importedContent()},'nexys-auditoria-standalone.json');
  $('#auditImport').onchange=e=>{
    const f=e.target.files[0];if(!f)return;
    f.text().then(txt=>{
      try{const obj=JSON.parse(txt);
        localStorage.setItem(LS_CONTENT,JSON.stringify(obj));
        S.imported=f.name+' · '+new Date().toLocaleString();save();
        $('#auditFb').innerHTML='<div class="feedback good">✔ Contenido importado. Recargando la app para fusionarlo…</div>';
        setTimeout(()=>location.reload(),900);
      }catch(err){$('#auditFb').innerHTML='<div class="feedback bad">✘ Archivo no válido: no es JSON legible.</div>';}
    });};
  $('#auditClearImport').onclick=()=>{localStorage.removeItem(LS_CONTENT);S.imported=null;save();
    $('#auditFb').innerHTML='<div class="feedback">Contenido importado eliminado. Recargando con el contenido base…</div>';
    setTimeout(()=>location.reload(),900);};
  const t=window.__workshiftFirstOptionTest(200);
  $('#wsTest').textContent=`${t.estrategia}: ${t.aciertos}/${t.total} aciertos (${t.pct}%) → ${t.aprueba?'APRUEBA (mal)':'no aprueba ✔'}`;
}

/* ================= Ajustes ================= */
function viewAjustes(){
  return head('Preferencias','Ajustes','Idioma, tema y meta diaria. Se guardan en este navegador.')
  +`<div class="card">
   <div class="settings-row"><div><b>Idioma de la interfaz</b><div class="small muted">Español / Português (contenido principal en ES; Customer LAB incluye PT)</div></div>
     <select id="setLang"><option value="es" ${S.lang==='es'?'selected':''}>Español</option><option value="pt" ${S.lang==='pt'?'selected':''}>Português</option></select></div>
   <div class="settings-row"><div><b>Tema Graphite Lavender</b><div class="small muted">Graphite (fiel a la captura) o Violet (más violeta)</div></div>
     <select id="setTheme"><option value="graphite" ${S.theme==='graphite'?'selected':''}>Graphite Lavender</option><option value="violet" ${S.theme==='violet'?'selected':''}>Violet</option></select></div>
   <div class="settings-row"><div><b>Meta diaria de estudio</b><div class="small muted">Minutos por día</div></div>
     <input type="number" id="setGoal" min="5" max="240" step="5" value="${S.dailyGoal}" style="width:100px"></div>
   <div class="settings-row"><div><b>Reiniciar progreso</b><div class="small muted">Borra XP, lecciones y labs de esta copia standalone</div></div>
     <button class="btn danger" id="setReset">Reiniciar</button></div>
  </div>`;
}
function mountAjustes(){
  $('#setLang').onchange=e=>{S.lang=e.target.value;save();toast(S.lang==='pt'?'Idioma: Português (Customer LAB)':'Idioma: Español');};
  $('#setTheme').onchange=e=>{S.theme=e.target.value;save();applyTheme();toast('Tema aplicado');};
  $('#setGoal').onchange=e=>{S.dailyGoal=Math.max(5,+e.target.value||30);save();toast('Meta diaria: '+S.dailyGoal+' min');};
  $('#setReset').onclick=()=>{if(confirm('¿Reiniciar todo el progreso de esta copia?')){localStorage.removeItem(LS_KEY);location.reload();}};
}
function applyTheme(){document.body.classList.toggle('violet',S.theme==='violet');}

/* ================= Router ================= */
const VIEWS={panel:viewPanel,camino:viewCamino,sesiones:viewSesiones,dominar:viewDominar,labs:viewLabs,
 modulos911:viewModulos911,auditoria:viewAuditoria,workshift:viewWorkshift,customer:viewCustomer,noc:viewNoc,
 examen:viewExamen,hoy:viewHoy,listo:viewListo,diagramas:viewDiagramas,tarjetitas:viewTarjetitas,rutas:viewRutas,
 ajustes:viewAjustes,diagnostico:viewDiagnostico,enfoque:viewEnfoque,referencias:viewReferencias,
 proyecto:viewProyecto,portafolio:viewPortafolio};
const MOUNTS={auditoria:mountAuditoria,examen:mountExamen,diagnostico:mountDiagnostico,enfoque:mountEnfoque,
 referencias:mountReferencias,tarjetitas:mountTarjetitas,diagramas:mountDiagramas,ajustes:mountAjustes,
 portafolio:mountPortafolio,
 workshift:()=>mountLab('workshift',$('#wsMount')),
 customer:()=>Labs.customer($('#custMount'),(id,pct)=>{S.chatBest[id]=Math.max(S.chatBest[id]||0,pct);save();completeLab('customer');}),
 noc:()=>mountLab('noc',$('#nocMount'))};
function router(){
  clearInterval(focusTimer);
  const parts=(location.hash||'#/panel').replace(/^#\//,'').split('/');
  const route=parts[0]||'panel', arg=parts[1];
  renderNav(route==='leccion'?'camino':route==='lab'?'labs':route);
  renderSide(); applyTheme();
  const main=$('#main');
  if(route==='leccion'){main.innerHTML=viewLeccion(arg);mountLeccion(arg);}
  else if(route==='lab'){main.innerHTML=viewLab(arg);mountLab(arg,$('#labMount'));}
  else if(VIEWS[route]){main.innerHTML=VIEWS[route]();if(MOUNTS[route])MOUNTS[route]();}
  else{main.innerHTML=viewPanel();}
  main.scrollTop=0;window.scrollTo(0,0);
}
window.addEventListener('hashchange',router);
router();
