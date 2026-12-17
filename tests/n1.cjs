"use strict";
// Replaces the 2434c1d pre-module harness. No user progress is read.
const assert=require("node:assert/strict");
const {solve,solution}=require("./labs.cjs");
for (const f of ["course","course.network","course.desk","course.ops","reference","progress","career"]) require("../frontend/"+f+".js");
const P=Progress,A=Assessment;
const json=JSON.stringify;
function migrateAndValidate(){
  const original={lang:"pt",xp:180,studyMinutes:19,labSolved:true,quizBest:7,cards:{dns:{interval:3,due:500}},done:{lessonTheory:true,"n1v1-0":true}};
  const s=P.parse(json(original));
  for(const [k,v] of Object.entries(original))assert.deepEqual(s[k],v);
  assert.equal(P.percent(s),0);assert.equal(P.level(s.xp),2);
  assert.equal(A.start(s,3),false);
  for(const raw of ["", "{", "null", "[]",'{"xp":0,"__proto__":{}}',...[
    {xp:-1},{xp:"10"},{xp:5,schema:99},{xp:1,results:[null]},{xp:0,cards:{abc:null}},
    {xp:1,exam:{answers:[true],seed:0,lab:Labs.create("ad")}},
    {xp:0,labs:{windows:{id:"windows",seed:0,steps:0,error:false,log:[],commandHistory:"bad"}}}
  ].map(o=>json(o))])assert.throws(()=>P.parse(raw));
  assert.deepEqual(P.parse(json(s)),s);
}
async function persistence(){
  const mem=new Map(),updates=[];
  let disk='{"xp":15,"revision":1}';
  const local={getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)};
  const bridge=async(cmd,args)=>{
    if(cmd==="load_progress")return disk;
    await new Promise(r=>setTimeout(r,3));
    disk=args.state;updates.push(JSON.parse(disk).revision);
  };
  const store=P.storage(local,bridge),s=await store.load();
  assert.equal(s.xp,15);
  s.xp=40;store.save(s);s.xp=75;store.save(s);
  assert.equal(JSON.parse(mem.get(P.key)).xp,75);
  assert.equal((await P.storage(local,bridge).load()).xp,75);
  await store.flush();assert.deepEqual(updates,[2,3]);
  assert.equal(JSON.parse(disk).xp,75);
  const next=store.restore(s,'{"xp":10,"lang":"es"}');
  await store.save(next);assert.equal((await store.load()).xp,10);
  assert.equal(P.parse(store.before()).xp,75);
  assert.throws(()=>store.restore(next,"{"));
  mem.set(P.key,"{");disk="broken";
  assert.equal((await store.load()).xp,75);
  const failures=[];
  const fallback=P.storage(local,async()=>{throw Error("offline")},x=>failures.push(x));
  assert.equal(await fallback.save(s),true);
  assert.ok(failures.includes("local"));
  const fail=P.storage({setItem(){throw Error("quota")}},null,x=>failures.push(x));
  assert.equal(await fail.save(s),false);assert.ok(failures.includes("failed"));
}
function labs(){
  let s=P.fresh(),win=Labs.create("windows");
  for(const cmd of ["ipconfig /foo","ping ejemplo.com foo","ipconfig /renew x","ipconfig /all /all"]){
    win=Labs.act(win,"submit",cmd);assert.equal(win.error,true);assert.equal(P.recordLab(s,win),0);
  }
  win=solve("windows");assert.equal(P.recordLab(s,win),40);assert.equal(P.recordLab(s,win),0);
  const down=Labs.act(win,"dhcpDown");
  assert.ok(Labs.view(down).done && Labs.view(down).scene.hasIP);
  const renew=Labs.act(down,"submit","ipconfig /renew");assert.ok(renew.error && Labs.view(renew).done);
  const expired=Labs.act(renew,"expire");assert.equal(Labs.view(expired).done,false);
  assert.equal(Labs.view(expired).scene.local,"169.254.137.42");
  const up=Labs.act(expired,"dhcpUp");assert.equal(Labs.view(up).done,false);
  const fixed=solution("windows").reduce((l,a)=>Labs.act(l,...a),up);
  assert.equal(Labs.view(fixed).done,true);
  const released=Labs.act(fixed,"submit","ipconfig /release");
  assert.equal(Labs.view(released).done,false);assert.equal(s.labSolved,true);
  assert.equal(P.recordLab(s,released),0);
  const auto=Labs.act(Labs.create("auto"),"submit","cat app.log");
  assert.equal(Labs.act(auto,"submit","Select-String -Path app.log -Pattern ERROR /bad").error,true);
  assert.equal(Labs.view(Labs.act(solve("auto"),"submit","bash analyze.sh")).done,false);
  assert.equal(s.xp,40);
}
function complete(s,modules){
  for(const m of modules)for(const l of m.lessons){
    P.grade(s,l,l.quiz.map(q=>q.answer),0);
    P.recordLab(s,solve(l.lab,P.variant(l)),0,l.id);
    assert.equal(P.passed(s,l),true,l.id);
  }
}
function exam(){
  let s=P.fresh();
  complete(s,Course.slice(0,5));assert.equal(P.percent(s),49);
  let previous;
  for(let run=0;run<4;run++){
    assert.ok(A.start(s,10+run));
    assert.equal(A.submit(s,true),false);
    const clean=s.exam.lab;
    s.exam.lab=previous||solve("windows",clean.seed);
    assert.equal(A.submit(s,true),false,"No credit for old lab");
    s.exam.lab=clean;
    for(let i=0;i<6;i++){
      if(run===0&&i===2)A.act(s,"code");
      const l=s.exam.lab;
      if(run===1&&[3,4].includes(i)){assert.ok(A.submit(s,null));continue}
      for(const row of solution(l.id,l.seed))A.act(s,...row);
      assert.equal(Labs.view(s.exam.lab).done,true);
      if(i===0)previous=s.exam.lab;
      s=P.parse(json(s));
      assert.ok(A.submit(s,true));s=P.parse(json(s));
    }
    for(let i=6;i<10;i++){
      const q=A.question(s.exam,i,0);
      assert.equal(q.answer,A.question(s.exam,i,1).answer);
      assert.ok(A.submit(s,{attempt:s.exam.attempt,index:i,choice:q.answer}));
    }
    const r=s.results[0];
    assert.ok(A.verified(r));
    s=P.parse(json(s));
    assert.equal(A.score(r.answers).percent,[90,80,100,100][run]);
    assert.equal(P.unlocked(s),run>0);
    assert.equal(P.percent(s),run?50:49);
    if(run===1)s.baselineXp=s.xp;
    if(run>1)assert.equal(s.xp,s.baselineXp);
    assert.equal(r.evidence[0].seed,20+run*2);
  }
  complete(s,Course.slice(5));
  assert.equal(P.percent(s),100);
  for(const i of A.critical){
    const a=Array(10).fill(true);a[i]=false;
    assert.equal(A.score(a).passed,false);
  }
  assert.equal(A.score(Array.from({length:10},(_,i)=>A.critical.includes(i))).passed,false);
  assert.equal(A.score(Array(10).fill(true)).passed,true);
  assert.equal(P.due(s,24*3600*1000).length,37);
  assert.equal(Reference.cards.length,12);assert.equal(Reference.glossary.length,34);
  assert.equal(Reference.procedures.length,10);assert.equal(Reference.quiz.length,8);
}
function negativeCases(){
  let s=P.fresh();
  complete(s,Course);
  assert.equal(P.percent(s),49,"Practice cannot certify autonomy");
  s.results=[{seed:3,time:50,answers:Array(10).fill(true)}];
  s=P.parse(json(s));
  assert.equal(s.results.length,1,"Keep historical scores");
  assert.equal(P.unlocked(s),false,"A standalone score does not demonstrate competency");
  const savedXP=s.xp;
  assert.ok(A.start(s,52));
  const first=s.exam.attempt;
  assert.equal(A.start(s,53),false);
  const practice=solve("windows",s.exam.lab.seed);
  s.exam.lab={...practice,attempt:first};
  assert.equal(A.submit(s,true),false,"No event trace despite matching id, seed and attempt");
  assert.throws(()=>P.parse(json(s)));
  s.exam.lab={...Labs.create("windows",104),attempt:first};
  for(let i=0;i<6;i++){
    const l=s.exam.lab;
    for(const row of solution(l.id,l.seed)){
      if(i===5 && row[0]==="submit"){
        const fake="HTTP 503 P1 VPN 809 ERP arbitrary text";
        A.act(s,"submit",fake);
        assert.equal(s.exam.lab.registered,undefined);
        assert.equal(json(s).includes(fake),false);
      }
      A.act(s,...row);
      s=P.parse(json(s));
    }
    assert.ok(A.submit(s,true));
  }
  assert.equal(s.exam.answers[5],false,"Guessing ticket values before entering the right record fails");
  for(let i=6;i<10;i++){
    const value=A.question(s.exam,i,0).answer;
    const submit=choice=>A.submit(s,{attempt:first,index:i,choice});
    assert.equal(A.submit(s,{attempt:"stale",index:i,choice:value}),false);
    assert.equal(submit(99),false);
    assert.ok(submit(i===6?(value+1)%3:value));
    for(const option of [0,1,2])assert.equal(submit(option),false,"A previous question cannot be submitted twice");
  }
  assert.equal(s.results[0].answers[6],false);
  assert.equal(P.unlocked(s),false);
  assert.equal(s.xp,savedXP);
  const tamper=fn=>{
    const edited=JSON.parse(json(s));fn(edited.results[0]);
    assert.throws(()=>P.parse(json(edited)));
  };
  tamper(r=>{r.evidence[0].attempt="stale"});
  tamper(r=>{r.evidence[0].events.pop()});
  tamper(r=>{r.evidence[0].pt="P1 DNS DHCP"});
  tamper(r=>{r.answers[6]=true});
  tamper(r=>{delete r.evidence});
  const old=s.results[0];
  assert.ok(A.start(s,52),"A repeated seed is a different attempt");
  assert.notEqual(s.exam.attempt,first);
  s.exam.evidence=[old.evidence[0]];
  assert.equal(A.submit(s,true),false);
  assert.throws(()=>P.parse(json(s)));
}
(async()=>{migrateAndValidate();await persistence();labs();exam();negativeCases();console.log("N1 OK · V13, import/export, leases, 90/80/100/100, 37 reviews, stale answers, rejected tickets and evidence replay")})().catch(e=>{console.error(e);process.exitCode=1});
