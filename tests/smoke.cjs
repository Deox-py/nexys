"use strict";
const fs = require("fs"), vm = require("vm"), assert = require("assert");
const scripts = ["course.js","course.network.js","course.desk.js","course.ops.js","lab-view.js","reference.js","labs.js","labs-office.js","labs-auto.js","career.js","adaptive.js","employment.js","progress.js","visuals.js","lesson-depth.js","practices.js","network-cards.js","lesson-structure.js","study.js","assessment-ui.js","parity.js","operations.js","i18n-en-course.js","i18n-en-labs.js","i18n-en-ref.js","app.js"];
async function smoke(lang) {
  const els = {};
  const mk = () => ({ innerHTML:"", textContent:"", dataset:{}, style:{}, focus(){}, setAttribute(){}, querySelector(){return null} });
  const store = new Map([["nexys-progress-v1", JSON.stringify({schema:2,revision:1,name:"Maick",lang,xp:0,done:{},cards:{},quizBest:null,labSolved:false,studyMinutes:0,errors:{},attempts:0,correct:0,portfolio:{},variants:{},labs:{},exam:null,results:[],passes:0,last:""})]]);
  const ctx = {
    console, setTimeout, setInterval: () => 0, confirm: () => true,
    localStorage: { getItem:k=>store.get(k)??null, setItem:(k,v)=>store.set(k,v) },
    document: {
      documentElement:{dataset:{},lang:""}, hidden:false,
      querySelector:q=>els[q]||(els[q]=mk()), querySelectorAll:()=>[],
      addEventListener(){}, createElement:()=>mk()
    },
    window:{ scrollTo(){}, addEventListener(){} },
    URL, Blob, FormData: class {}
  };
  ctx.globalThis = ctx; ctx.window.__TAURI__ = undefined;
  vm.createContext(ctx);
  for (const f of scripts) vm.runInContext(fs.readFileSync(__dirname+"/../frontend/"+f,"utf8"), ctx, {filename:f});
  await new Promise(r=>setTimeout(r,30));
  const html = els["#main"].innerHTML;
  assert.ok(html.length > 200, lang+" home render");
  // Navigate key views via exposed go()
  for (const view of ["route","labs","learn","academy","automation","audit","settings","career"]) {
    vm.runInContext(`go(${JSON.stringify(view)})`, ctx);
    assert.ok(els["#main"].innerHTML.length > 100, lang+" "+view);
    assert.ok(!/undefined|\[object Object\]/.test(els["#main"].innerHTML), lang+" "+view+" clean");
  }
  vm.runInContext(`go("lesson","fund-hw")`, ctx);
  assert.ok(els["#main"].innerHTML.includes(lang==="en"?"Lesson glossary":lang==="pt"?"Glossário da aula":"Glosario de la lección"), lang+" lesson glossary");
  vm.runInContext(`go("lesson","net-subnet")`, ctx);
  assert.ok(els["#main"].innerHTML.includes("cidr-range"), lang+" subnet calculator");
  assert.ok(els["#main"].innerHTML.includes("session-summary"), lang+" session summary");
  vm.runInContext(`go("settings")`, ctx);
  assert.ok(els["#main"].innerHTML.includes("theme-preview-ocean"), lang+" theme selector");
  assert.equal((els["#main"].innerHTML.match(/theme-preview-/g)||[]).length >= 6, true, lang+" six theme previews");
  vm.runInContext(`go("lab","auto")`, ctx);
  assert.ok(els["#main"].innerHTML.length > 100, lang+" auto lab");
  const run=code=>vm.runInContext(code,ctx);
  run('go("labs")');
  const hub=els["#main"].innerHTML;
  assert.equal((hub.match(/data-a="hub"/g)||[]).length,13);
  for(const id of ctx.Labs.ids)assert(hub.includes('data-a="lab" data-v="'+id+'"'));
  for(const c of ctx.Reference.cards){
    run('go("card","'+c.id+'")');
    assert.equal((els["#main"].innerHTML.match(/data-a="predict"/g)||[]).length,2);
    run('studyAction("predict","0")');
    assert(els["#reason"].textContent.length>20);
  }
  for(const id of Object.keys(ctx.ParityData.DIAGRAMS)){
    run('go("diagrams");parityAction("diag-pick","'+id+'")');
    for(let k=0;k<4;k++){
      assert(els["#main"].innerHTML.includes(ctx.ParityData.DIAGRAMS[id].steps[k][run("lang()")]));
      run('parityAction("diag-next","")');
    }
  }
  for(const m of ctx.Course)for(const l of m.lessons){
    run('go("lesson","'+l.id+'")');
    const content=els["#main"].innerHTML;
    assert(content.includes("walk-count")&&content.includes("glossaryCard")&&!content.includes("undefined"),l.id);
  }
  assert.equal(run("Object.keys(fieldCases).length"),37);
  for(let seed=0;seed<2;seed++){
    let t=ctx.Labs.create("tickets",seed);
    for(const a of [seed?"b":"a","check","submit","notify",seed?"vpn":"erp"]){
      const html=ctx.incidentDesk(t,ctx.Labs.view(t,run("lang()")));
      assert(html.includes(a==="submit"?'id="ticket-entry"':'data-v="'+a+'"'),a);
      t=ctx.Labs.act(t,a,seed?"14:10, Curitiba, VPN, 13, VPN 809, P1":"09:05, Curitiba, ERP, 12, HTTP 503, P1");
    }
    assert(ctx.Labs.view(t,0).done);
  }
  run('go("customer")');
  assert(els["#main"].innerHTML.includes("Customer LAB"));
  run('go("workshift")');
  assert(els["#main"].innerHTML.includes("INC-501"));
  run('go("noclive")');
  assert(els["#main"].innerHTML.includes("NOC Live"));
  return html.length;
}
(async () => {
  for (const lang of ["es","pt","en"]) console.log("smoke", lang, "OK · home", await smoke(lang), "chars");
})().catch(e => { console.error(e); process.exit(1); });
