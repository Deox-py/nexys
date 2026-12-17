// Run with node tests/n1.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const nodes = {};
let copy, disk = '{"xp":20}';
const ctx = vm.createContext({
  document: { querySelector: s => nodes[s] ??= { addEventListener() {} }, querySelectorAll: () => [] },
  window: { __TAURI__: {core: {invoke: async (cmd,v) => cmd === 'load_progress' ? disk : disk = v.state}} },
  localStorage: {getItem: () => copy, setItem: (_,v) => copy=v}, assert
});
for (const name of ['career','app']) {
  const source = fs.readFileSync(__dirname+'/../frontend/'+name+'.js','utf8');
  new vm.Script(source);
  vm.runInContext(source.split('(async function init()')[0],ctx);
}
vm.runInContext(`(async () => {
  toast = renderSidebar = () => {};
  await loadState();
  assert.equal(state.xp,20);
  viewPanel();
  assert.match($("#main").innerHTML,/0%/);
  runCommand("ipconfig /foo",()=>{});
  assert.equal(state.xp,20);
  const cmds = ["ipconfig /all","ipconfig /renew","ping 192.168.1.1","nslookup ejemplo.com","ping ejemplo.com"];
  const answers = [[1,2],[0,1],[2,0],[1,2],[1,0],[0,1],[1,2],[1,0],[0,2],[1,0]];
  for (const [i,[a,b]] of answers.entries()) {
    viewCareer();
    assert.equal(n1Count(state),i);
    assert.equal(n1Check(state,i+1,a,b),"locked");
    assert.equal(n1Check(state,i,(a+1)%3,b),"retry");
    assert.equal(n1Check(state,i,a,(b+1)%3),"retry");
    if(i===4) {
      assert.equal(n1Check(state,i,a,b,cmds),"lab");
      state.quizBest=6;
      assert.equal(n1Check(state,i,a,b,cmds),"lab");
      cmds.forEach(cmd=>runCommand(cmd,()=>{}));
      assert.equal(state.labSolved,true);
      state.quizBest=5;
      assert.equal(n1Check(state,i,a,b,cmds),"lab");
      state.quizBest=6;
      assert.equal(n1Check(state,i,a,b,[...cmds].reverse()),"commands");
      assert.doesNotMatch(n1Summary(),/postularte\./);
    }
    assert.equal(n1Check(state,i,a,b,cmds),"ok");
    assert.equal(addXp(20,"n1v1-"+i),true);
    assert.equal(addXp(20,"n1v1-"+i),false);
    if(i===4) assert.match(n1Summary(),/Ya puedes/);
  }
  await saveQueue;
  state = defaultState();
  await loadState();
  assert.equal(n1Count(state),10);
  viewCareer();
  assert.match($("#main").innerHTML,/100%/);
})()`,ctx).then(async () => {
  disk='{"xp":20}';
  await vm.runInContext('loadState()',ctx);
  assert.equal(vm.runInContext('n1Count(state)',ctx),10);
  console.log('N1 tests passed');
}).catch(e=>{console.error(e);process.exitCode=1});
