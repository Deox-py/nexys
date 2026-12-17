// Reproduce la auditoría con dos directorios de frontend extraídos de Git.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const [v13, n1] = process.argv.slice(2);
for (const [directory,old] of [[v13,true],[n1,false]]) {
  const source=fs.readFileSync(directory+'/app.js','utf8').split('(async function init()')[0];
  let local, disk = '{"xp":10}', timer;
  const ctx=vm.createContext({
    window:{__TAURI__:{core:{invoke:async (cmd,arg)=>cmd==="load_progress"?disk:disk=arg.state}}},
    localStorage:{setItem:(k,v)=>local=v,getItem:()=>local},
    document:{querySelector:()=>({})},
    setTimeout:(fn,ms)=>{timer=ms},clearTimeout(){},
    assert,old
  });
  vm.runInContext(source,ctx);
  vm.runInContext('toast=renderSidebar=()=>{}; runCommand("ipconfig /foo",()=>{}); assert.equal(state.xp,old?15:0);',ctx);
  if(old){
    assert.equal(timer,400);
    assert.equal(JSON.parse(local).xp,15);
    assert.equal(JSON.parse(disk).xp,10);
    vm.runInContext('assert.equal(dueCards().length,12); assert.equal(levelOf(20+15+50+30+15+10+40),1)',ctx);
  }
  vm.runInContext('["ipconfig /all","ipconfig /renew","ping 192.168.1.1","nslookup ejemplo.com","ping ejemplo.com","ipconfig /release"].forEach(c=>runCommand(c,()=>{})); assert.ok(lab.broken && state.labSolved);',ctx);
  console.log(directory,'OK');
}
