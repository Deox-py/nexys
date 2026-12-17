"use strict";
// All outcomes are derived from a completed assessment or a verified sandbox.
globalThis.Progress = (() => {
  const key = "nexys-progress-v1", day = 86400000;
  const fresh = () => ({
    schema:3, revision:0, name:"Maick", lang:"es", xp:0, done:{}, cards:{},
    quizBest:null, labSolved:false, studyMinutes:0, errors:{}, attempts:0,
    correct:0, portfolio:{}, variants:{}, labs:{}, exam:null, results:[], passes:0, last:"", competencies:{}, awardHistory:[], adaptive:{attempts:[],reviews:{},session:null,sessions:[]}, employment:{interview:{index:0,answers:[],done:false},cv:{role:"",summary:"",skills:"",links:""},applications:[],checklist:{}}
  });
  const object = v => v && typeof v === "object" && !Array.isArray(v);
  const natural = v => Number.isSafeInteger(v) && v >= 0 && v < Number.MAX_SAFE_INTEGER;
  function parse(raw) {
    if (typeof raw !== "string" || raw.length > 2000000) throw Error("size");
    const a = JSON.parse(raw, (k,v) => {
      if (["__proto__","constructor","prototype"].includes(k)) throw Error("invalid key");
      return v;
    });
    if (!object(a) || !natural(a.xp) || ![undefined,1,2,3].includes(a.schema)) throw Error("format");
    const s = {...fresh(),...a,schema:3};
    if (!["es","pt","en"].includes(s.lang) || typeof s.name !== "string" || typeof s.last !== "string"
      || ![s.revision,s.passes,s.attempts,s.correct,s.studyMinutes].every(natural)
      || s.correct>s.attempts || ![s.done,s.cards,s.errors,s.portfolio,s.variants,s.labs].every(object)
      || !Object.values(s.errors).every(natural) || !Object.values(s.done).every(v=>typeof v==="boolean")
      || (s.quizBest!==null && !(natural(s.quizBest) && s.quizBest<=8))
      || !Array.isArray(s.results) || !s.results.every(r=>object(r)&&natural(r.seed)&&Array.isArray(r.answers)&&r.answers.length===10&&r.answers.every(v=>typeof v==="boolean")&&natural(r.time))
      || !Object.values(s.cards).every(v=>object(v)&&Number.isFinite(v.due))
      || typeof s.labSolved!=="boolean") throw Error("shape");
    if (s.ops && !object(s.ops)) throw Error("operations");
    if (s.parity && (!object(s.parity)||!object(s.parity.done)||!object(s.parity.checks)||!object(s.parity.scores))) throw Error("academy");
    if(!s.name.trim()) s.name="Maick";
    for (const [key,p] of [...Object.entries(s.portfolio),...Object.entries(s.variants)]) {
      const [id,variantId]=key.split(".");
      if (!Labs.ids.includes(id) || !object(p) || !natural(p.seed) || !natural(p.time) ||
          ![p.es,p.pt].every(v=>typeof v==="string"&&v.trim()) ||
          (variantId!==undefined && key!==id+"."+p.seed%2)) throw Error("evidence");
    }
    function validLab(id,l) {
      if (!object(l) || !Labs.ids.includes(id) || l.id!==id || !natural(l.seed) || (l.commandHistory!==undefined&&(!Array.isArray(l.commandHistory)||l.commandHistory.length>8||!l.commandHistory.every(x=>typeof x==="string"&&x.length<=220)))) throw Error("lab");
      Labs.view(l,0);
      Labs.view(l,1);
    }
    for (const [id,l] of Object.entries(s.labs)) validLab(id,l);
    if (s.exam!==null) {
      const e=s.exam;
      if (!object(e)||!natural(e.seed)||!Array.isArray(e.answers)||e.answers.length>=10||!e.answers.every(v=>typeof v==="boolean")) throw Error("exam");
      if (e.answers.length<6) {
        validLab(Assessment.ids[e.answers.length],e.lab);
        if(e.lab.seed!==Assessment.variant(e,e.answers.length)) throw Error("case mismatch");
      }
      if(e.protocol===undefined||e.protocol===1){s.previousExam=e;s.exam=null}
      else {
        if(!Assessment.verified(e)||!Array.isArray(e.events)) throw Error("exam evidence");
        if(e.answers.length<6){
          const lab=Assessment.replay(e,e.answers.length,e.events);
          if(!lab||lab.steps!==e.lab.steps||e.lab.attempt!==e.attempt)throw Error("attempt mismatch");
          // Reconstruct operational state from this attempt, never imported flags.
          e.lab=lab;
        }else if(e.lab!==null||e.events.length)throw Error("unexpected lab");
      }
    }
    const seen=new Set(s.exam?[s.exam.attempt]:[]);
    for(const r of s.results){
      // Older builds saved a score but no reproducible chain of actions.
      if(r.protocol===undefined||r.protocol===1)continue;
      if(!Assessment.verified(r)||seen.has(r.attempt))throw Error("invalid or reused exam");
      seen.add(r.attempt);
    }
    if (s.awardHistory!==undefined && (!Array.isArray(s.awardHistory) || !s.awardHistory.every(a=>object(a)&&typeof a.id==="string"&&natural(a.points)&&natural(a.at)&&typeof a.reason==="string"))) throw Error("award history");
    if (!Array.isArray(s.awardHistory)) s.awardHistory=[];
    if (!object(s.competencies)) throw Error("competencies");
    for (const [id,c] of Object.entries(s.competencies)) {
      if (!object(c) || !Array.isArray(c.evidence) || !natural(c.attempts||0)) throw Error("competency");
      for (const e of c.evidence)
        if (!object(e) || e.competency!==id || typeof e.id!=="string" || !natural(e.rubric)
          || typeof e.caseId!=="string" || !natural(e.seed) || typeof e.mode!=="string"
          || !Array.isArray(e.actions) || !("verification" in e)
          || !["passed","failed","historical-ambiguous"].includes(e.result) || !natural(e.at))
          throw Error("competency evidence");
    }
    if (s.adaptive!==undefined && (!object(s.adaptive)||!Array.isArray(s.adaptive.attempts)||!object(s.adaptive.reviews)||!Array.isArray(s.adaptive.sessions))) throw Error("adaptive");
    if (s.employment!==undefined && (!object(s.employment)||!object(s.employment.interview)||!Array.isArray(s.employment.applications))) throw Error("employment");
    migrateCompetencies(s);
    // Preserve old achievements, including n1v1-* and the old quiz record, separately.
    // An old pass is not equivalent to a fresh, independent practical exam.
    return s;
  }
  const lessons=()=>Course.flatMap(m=>m.lessons);
  function competency(s,id){
    if(!object(s.competencies))s.competencies={};
    return s.competencies[id] ||= {attempts:0,evidence:[],revalidate:false};
  }
  // P0.4: la evidencia antigua por variante compartida es ambigua: se conserva
  // como histórica y se marca para revalidación, sin acreditar ninguna competencia.
  function migrateCompetencies(s){
    if(!object(s.competencies))s.competencies={};
    for(const key of Object.keys(s.variants||{})){
      const [lab,v]=key.split(".");
      for(const l of lessons().filter(x=>x.lab===lab && String(variant(x))===v)){
        const c=competency(s,l.id);
        const hid="historical."+key;
        if(c.evidence.some(e=>e.result==="passed"))continue;
        if(!c.evidence.some(e=>e.id===hid))
          c.evidence.push({id:hid,competency:l.id,rubric:0,caseId:key,seed:Number(v)||0,
            mode:"historical",actions:[],verification:"ambiguous-shared-variant",
            result:"historical-ambiguous",at:s.variants[key].time||0});
        c.revalidate=true;
      }
    }
  }
  function recordEvidence(s,e){
    const c=competency(s,e.competency);
    c.attempts++;
    const entry={...e,id:e.competency+"."+e.caseId+"."+e.seed+"."+c.attempts};
    c.evidence.push(entry);
    if(e.result!=="passed")return 0;
    c.revalidate=false;
    return award(s,"practice."+e.competency,40,"practice."+e.competency,e.at);
  }
  function award(s,id,points,reason=id,at=Date.now()) {
    if (s.done[id]===true) return 0;
    s.done[id]=true;
    s.xp+=points;
    if(!Array.isArray(s.awardHistory))s.awardHistory=[];
    s.awardHistory.push({id,points,at,reason});
    return points;
  }
  // P0.6 · Historial visible: fecha y motivo de cada acreditación.
  const history=s=>[...(s.awardHistory||[])].sort((a,b)=>a.at-b.at);
  const criticalErrors=(s,id)=>{const c=s.competencies?.[id];if(!c)return[];
    const lastPass=Math.max(0,...c.evidence.filter(e=>e.result==="passed").map(e=>e.at));
    return c.evidence.filter(e=>e.critical===true&&e.at>lastPass);};
  function answer(s,key,ok) {
    s.attempts++;
    if (ok) s.correct++;
    else s.errors[key]=(s.errors[key]||0)+1;
  }
  function grade(s,l,answers,now=Date.now()) {
    const good=l.quiz.map((q,i)=>q.answer===answers[i]);
    good.forEach(ok=>answer(s,l.id,ok));
    const success=good.every(Boolean);
    const card=s.cards[l.id];
    if (!success || !card || card.due<=now) {
      const interval=success?Math.min(45,Math.max(1,Math.round((card?.interval||0)*2))):0;
      s.cards[l.id]={interval,due:now+(success?interval*day:600000)};
    }
    const xp=success?award(s,"learn."+l.id,25):0;
    globalThis.Adaptive?.record(s,{skill:l.id,mode:"theory",ok:success,hints:0,
      evidence:good.filter(Boolean).length+"/"+good.length,autonomy:success?0.6:0.3,
      version:1,caseId:"quiz."+l.id,error:success?"":"quiz",at:now});
    return {good,success,xp};
  }
  function recordLab(s,lab,now=Date.now(),lessonId="") {
    const v=Labs.view(lab,0);
    if (!v.done) return 0;
    s.portfolio[lab.id]={time:now,seed:lab.seed,es:v.evidence,pt:Labs.view(lab,1).evidence,en:Labs.view(lab,2).evidence};
    const key=lab.id+"."+lab.seed%2;
    s.variants[key]=s.portfolio[lab.id];
    if(lab.id==="windows"&&lab.seed%500===0) s.labSolved=true;
    // P0.2: el crédito es de la competencia en contexto, nunca de la variante compartida.
    const target=lessons().find(l=>l.id===lessonId && l.lab===lab.id && variant(l)===lab.seed%2);
    if(target){ globalThis.Adaptive?.record(s,{skill:target.id,mode:"guided",ok:true,hints:0,
      evidence:v.evidence,autonomy:0.5,version:1,caseId:lab.id+"."+lab.seed,at:now});
      return recordEvidence(s,{competency:target.id,rubric:1,caseId:lab.id,
      seed:lab.seed,mode:"guided",actions:(lab.log||[]).slice(-20),
      verification:v.evidence,result:"passed",at:now});}
    return award(s,"practice."+key,40);
  }
  const learned=(s,l)=>s.done["learn."+l.id]===true;
  function variant(l) {
    if (l.id.startsWith("soc-") && l.lab==="monitor") return 1;
    if (l.id.startsWith("auto-") && l.lab==="powershell") return 1;
    return ["fund-files","fund-diag","net-ip","net-subnet","net-vpn","corp-mfa","corp-m365","corp-remote","desk-talk","linux-shell"].includes(l.id)?1:0;
  }
  const practiced=(s,l)=>!!s.competencies?.[l.id]?.evidence?.some(e=>e.competency===l.id&&e.result==="passed");
  function competencyState(s,l,now=Date.now()){
    const c=s.competencies?.[l.id];
    if(criticalErrors(s,l.id).length) return "critical";
    if(practiced(s,l)){
      const passedAt=Math.max(...c.evidence.filter(e=>e.result==="passed").map(e=>e.at));
      if(c.evidence.some(e=>e.result==="passed"&&e.mode==="retention")) return "retained";
      if(s.cards[l.id]?.due<=now && passedAt<s.cards[l.id].due) return "review";
      return c.evidence.some(e=>e.result==="passed"&&e.mode==="autonomous")?"demonstrated":"guided";
    }
    if(c?.revalidate) return "revalidate";
    if(learned(s,l)) return "theory";
    if(c?.attempts||s.last===l.id) return "studying";
    return "not-started";
  }
  const passed=(s,l)=>learned(s,l)&&practiced(s,l);
  const count=(s,m)=>m.lessons.filter(l=>passed(s,l)).length;
  const ready=s=>Course.slice(0,5).every(m=>count(s,m)===m.lessons.length);
  const unlocked=s=>ready(s)&&s.results.some(r=>Assessment.verified(r)&&Assessment.score(r.answers).passed);
  function percent(s) {
    const all=Course.reduce((v,m)=>v+(m.end-m.start)*count(s,m)/m.lessons.length,0);
    const first=Course.slice(0,5).reduce((v,m)=>v+(m.end-m.start)*count(s,m)/m.lessons.length,0);
    return Math.floor(unlocked(s)?all:Math.min(49,first));
  }
  const due=(s,now=Date.now())=>Course.flatMap(m=>m.lessons).filter(l=>s.cards[l.id]?.due<=now);
  function storage(local,invoke,notice=()=>{}) {
    let queue=Promise.resolve(), rev=0, lastLocal;
    const read=k=>{try{return local.getItem(k)}catch{return null}};
    async function load(){
      const values=[read(key),read(key+".bak")];
      let failed=false;
      if (invoke) {
        try{ values.push(await invoke("load_progress")); }
        catch {failed=true}
      }
      const candidates=[];
      for(const raw of values) if(raw!=null) {
        try{candidates.push(parse(raw))}catch{failed=true}
      }
      candidates.sort((a,b)=>b.revision-a.revision || b.xp-a.xp || b.studyMinutes-a.studyMinutes);
      const s=candidates[0]||fresh();
      rev=s.revision;
      if(failed) notice(candidates.length?"recovered":"unreadable");
      return s;
    }
    function save(s) {
      s.revision=rev=Math.max(s.revision,rev)+1;
      const snap=JSON.stringify(s);
      let cached=false;
      try {
        const old=read(key);
        if (old) {
          try { if(old!==lastLocal)parse(old);local.setItem(key+".bak",old); } catch {}
        }
        local.setItem(key,snap);
        lastLocal=snap;
        cached=true;
      } catch {}
      if(!invoke){notice(cached?"ok":"failed");return Promise.resolve(cached)}
      if(!cached) notice("pending");
      const index=rev;
      queue=queue.then(async()=>{
        try{
          await invoke("save_progress",{state:snap});
          if(index===rev) notice(cached?"ok":"disk");
          return true;
        }catch{
          if(index===rev) notice(cached?"local":"failed");
          return cached;
        }
      });
      return queue;
    }
    function restore(current,incoming) {
      const next=parse(incoming);
      rev=Math.max(rev,current.revision);
      // Keep an explicit undo copy even after subsequent automatic saves.
      local.setItem(key+".before-import",JSON.stringify(current));
      return next;
    }
    return {load,save,restore,before:()=>read(key+".before-import"),flush:()=>queue};
  }
  return {fresh,parse,storage,key,grade,learned,passed,variant,practiced,competencyState,recordEvidence,count,answer,recordLab,award,history,criticalErrors,ready,
    unlocked,percent,due,level:xp=>1+Math.floor(xp/100)};
})();
