"use strict";
const fs=require("fs"),vm=require("vm"),assert=require("assert");
const src=fs.readFileSync(__dirname+"/../frontend/parity.js","utf8");
const ctx={console,globalThis:{}};
vm.createContext(ctx);vm.runInContext(src,ctx);
const D=ctx.globalThis.ParityData;
assert(D,"ParityData exported");
const checkOpts=(name,opts)=>{assert(opts.some(o=>o[3]===1),name+" has a correct option");
  opts.forEach(o=>{assert(o[0]&&o[1]&&o[2],name+" option trilingual ES/PT/EN")})};
assert.strictEqual(D.WS.length,9);D.WS.forEach(t=>checkOpts("WS "+t.pri,t.opts));
assert(D.WS.some(t=>t.opts.some(o=>o[4])),"WS critical errors exist");
assert.strictEqual(D.CUST.length,10);D.CUST.forEach(c=>checkOpts("CUST",c.opts));
assert.deepStrictEqual([...new Set(D.CUST.map(c=>c.lvl))],[1,2,3,4,5]);
Object.entries(D.NOCV).forEach(([id,v])=>{assert.strictEqual(v.steps.length,3,id);v.steps.forEach(st=>checkOpts("NOC "+id,st.opts))});
assert(D.GUIDED.length>=8);D.GUIDED.forEach(g=>checkOpts("GUIDED",g.opts));
Object.values(D.DIAGRAMS).forEach(d=>assert(d.steps.length>=4,"diagram steps"));
assert.strictEqual(D.DEEP.length,6);D.DEEP.forEach(d=>checkOpts("DEEP",d.opts));
assert.strictEqual(D.FINAL.length,20);
D.FBLOCKS.forEach(([id])=>assert.strictEqual(D.FINAL.filter(f=>f[0]===id).length,5,"block "+id));
D.FINAL.forEach(f=>checkOpts("FINAL",f[2]));
assert(D.FINAL.some(f=>f[2].some(o=>o[4])),"final critical errors exist");
assert.strictEqual(D.INTPT.length,6);D.INTPT.forEach(q=>checkOpts("INTPT",q.opts));
D.APPLY.forEach(a=>assert(a[0]&&a[1]&&a[2],"apply trilingual"));
console.log("Parity OK · WS9 CUST10 NOC3x3 GUIDED"+D.GUIDED.length+" DEEP6 FINAL20 INTPT6 · ES/PT/EN");

// Exercise the same transition handler used by the DOM, including a reload.
for (let l=0;l<3;l++){
 Object.assign(ctx,{s:{xp:0},save(){},render(){},icon:()=>"",title:()=>"",tr:(...a)=>a[l],lang:()=>l,pair:a=>a[l],bar:()=>"",button:(t,a)=>a+t,shuffled:a=>a});
 const act=(a,v="")=>ctx.parityAction("ws-"+a,String(v));
 const state=()=>ctx.s.parity.shift;
 const cases=vm.runInContext("wsCases",ctx);
 assert(!ctx.workshiftView().includes("ws-pick"));
 act("pick",0);assert.equal(state().phase,0);
 for(const j of [0,2]){act("see",j);act("pin",j)}
 act("check");assert.equal(state().phase,0);
 act("reset");
 for(const critical of [true,false,false]){
  for(let k=0;k<9;k++){
   const c=cases[k];assert.equal(state().step,k);
   for(const j of [0,1,2].filter(i=>i!==c[2])){
    act("see",j);assert(ctx.workshiftView().includes(c[1][j]));act("pin",j);
   }
   ctx.s=JSON.parse(JSON.stringify(ctx.s));
   act("check");assert(ctx.workshiftView().includes("ws-pick"));
   if(critical&&k===0){act("pick",2);assert(state().critical);assert.equal(state().phase,1)}
   act("pick",0);assert(ctx.workshiftView().includes(c[4]));
   if(critical){act("status",Number(!c[5]));assert.equal(state().phase,2)}
   act("status",Number(c[5]));assert(ctx.workshiftView().includes("ws-next"));
   act("next");
  }
  assert.equal(ctx.s.xp,critical?0:60);
  assert(ctx.workshiftView().includes("ws-reset"));act("reset");
 }
}
console.log("WorkShift: evidence, recovery, verification and XP passed in ES/PT/EN");

// Contrast of primary controls, including the dark-mode override.
const css=fs.readFileSync(__dirname+"/../frontend/styles.css","utf8");
const luminance=hex=>hex.match(/../g).reduce((n,h,i)=>{
 const u=parseInt(h,16)/255;
 return n+[.2126,.7152,.0722][i]*(u<=.04045?u/12.92:((u+.055)/1.055)**2.4);
},0);
for(const theme of ["graphite","violet","midnight","ocean","amber","light"]){
 const vars={};
 for(const [,sel,body] of css.matchAll(/(:root(?:\[data-theme="\w+"\]|:not\(\[data-theme="light"\]\))?)\{([^}]+)\}/g)){
  if(sel!==":root"&&sel!==':root[data-theme="'+theme+'"]'&&!(theme!=="light"&&sel.includes(":not")))continue;
  for(const [,k,v] of body.matchAll(/--([a-z-]+):#([a-f0-9]{6})/gi))vars[k]=v;
 }
 const [a,b]=[vars.violet,vars["primary-text"]].map(luminance).sort((a,b)=>b-a);
 assert((a+.05)/(b+.05)>=4.5,theme);
 console.log(theme,"primary contrast",((a+.05)/(b+.05)).toFixed(2));
}
