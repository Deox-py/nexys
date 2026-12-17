"use strict";
const assert = require("node:assert/strict");
require("../frontend/labs.js");
require("../frontend/labs-office.js");
require("../frontend/labs-auto.js");
const { create, view, act, ids } = globalThis.Labs;

// Public fixtures also drive navigation and independent assessment tests.
function solution(id, seed = 0) {
  const odd = !!(seed % 2);
  const host = odd ? "portal.test" : "ejemplo.com";
  const gw = `192.168.${1 + Math.floor(seed / 2) % 90}.1`;
  const service = odd ? "WSearch" : "Spooler", unit = odd ? "nginx" : "cups";
  const office = ["Curitiba", "Londrina", "Recife"][Math.floor(seed / 2) % 3];
  const count = 12 + seed % 17;
  const fields = odd ? `14:10, ${office}, VPN, ${count}, VPN 809, P1` : `09:05, ${office}, ERP, ${count}, HTTP 503, P1`;
  const type = text => ["submit", text];
  const routes = {
    task: [odd ? "ram" : "cpu", "save", odd ? "sheet" : "video", "check"],
    windows: [type("ipconfig /all"), ...(odd ? [type("nslookup " + host), "dns"] : [type("ipconfig /renew")]),
      type("ping " + gw), type("nslookup " + host), type("ping " + host)],
    powershell: [type("Get-Service " + service), ...(odd ? [type("Start-Service WSearch -WhatIf")] : []), type("Start-Service -Name " + service), type("Get-Service " + service)],
    network: ["inspect", odd ? "outside" : "lookup", odd ? "route" : "dns", "gateway", "lookup", "test"],
    ad: [odd ? "portal" : "phone", "inspect", "source", "stop", "unlock", "test"],
    tickets: [odd ? "b" : "a", "check", type(fields), "notify", odd ? "vpn" : "erp"],
    mail: ["status", "web", odd ? "auth" : "online", "send", "sync"],
    printer: ["link", "scope", "queue", odd ? "cable" : "resume", "print", "confirm"],
    linux: [type("systemctl status " + unit), type("journalctl -u " + unit), type("sudo systemctl start " + unit),
      type(odd ? "curl -I http://localhost" : "lpstat -r")],
    monitor: ["impact", "events", "base", odd ? "soc" : "n2", "sample", "validate"],
    auto: [type("cat app.log"), type(odd ? 'grep -c "^10:.*ERROR" app.log' : "grep -c ERROR app.log"), type(odd ? "bash analizar.sh --hour 10" : "python3 analizar.py"), type("cat resumen.txt")]
  };
  return routes[id].map(row => typeof row === "string" ? [row, ""] : row);
}
const solve = (id, seed = 0) => solution(id, seed).reduce((s, row) => act(s, ...row), create(id, seed));
module.exports = {solution, solve};

if (require.main === module) {
  const type = (s, value) => act(s, "submit", value);
  const isDone = state => view(state, 0).done;
  const replay = (s, ...rows) => rows.reduce((state, row) =>
    Array.isArray(row) ? act(state, ...row) : type(state, row), s);
  function checkUI(s) {
    const es = view(s, 0), pt = view(s, 1), en = view(s, 2);
    assert.equal(es.done, en.done); assert.ok(en.title && en.goal && en.context);
    assert.equal(es.done, pt.done);
    assert.notEqual(es.goal, pt.goal);
    assert.notEqual(es.context, pt.context);
    assert.deepEqual(es.actions.map(a => a.id), pt.actions.map(a => a.id));
    for (const v of [es, pt]) {
      assert.equal(new Set(v.actions.map(a => a.id)).size, v.actions.length);
      assert.equal(v.steps, s.steps);
      assert.equal(!!v.evidence, v.done);
      assert.ok(v.actions.length || v.placeholder);
      for (const copy of [v.title, v.context, v.goal, ...v.lines, ...v.actions.map(a => a.label)]) {
        assert.ok(typeof copy === "string" && copy.trim() && !/undefined|\[object Object\]|NaN/.test(copy), String(copy));
      }
    }
  }
  const seeds = [0, 1, 2, 3, 4, 5, 24, 99, 120, 63902];
  assert.equal(ids.length, 11);
  for (const id of ids) for (const seed of seeds) {
    let s = create(id, seed);
    const steps = solution(id, seed);
    for (const [key, value] of steps) {
      checkUI(s);
      const before = JSON.stringify(s), v = view(s, 0);
      assert.equal(v.done, false, id + " premature");
      assert.ok(key === "submit" ? v.placeholder : v.actions.some(a => a.id === key), key);
      const next = act(s, key, value);
      assert.equal(JSON.stringify(s), before);
      assert.equal(next.error, false, id + " " + seed + " " + view(next, 0).lines.join(" / "));
      s = JSON.parse(JSON.stringify(next));
    }
    checkUI(s);
    assert.equal(isDone(s), true, id);
    assert.equal(s.steps, steps.length);
    assert.deepEqual(solve(id, seed), s);
    assert.equal(act(create(id, seed), "__unknown__").error, true);
  }
  // Invalid input cannot establish any of the network evidence or enter the snapshot.
  let s = create("windows");
  for (const cmd of ["ipconfig /foo", "ipconfig /all extra", "ipconfig /renew /x", "ping 192.168.1.1 | x", "arp -z",
    "nslookup ejemplo.com false", "ping ejemplo.com\nipconfig", "", "x".repeat(221)]) {
    s = type(s, cmd);
    assert.equal(s.error, true, cmd);
    assert.equal(!!s.inspected, false);
    assert.equal(isDone(s), false);
    assert.equal(s.log.length <= 4, true);
  }
  assert.equal(type(s, "ipconfig /renew").error, true);
  assert.equal(isDone(replay(s, "IPCONFIG  ", "IPCONFIG  /RENEW", "nslookup ejemplo.com",
    "tracert -d 192.168.1.1", "ping ejemplo.com")), true);
  const released = type(solve("windows"), "ipconfig /release");
  assert.equal(isDone(released), false);
  assert.ok(!released.router && !released.name && !released.host && !released.inspected);
  assert.equal(isDone(replay(released, "ipconfig /renew", "ping ejemplo.com")), false);
  assert.equal(isDone(replay(released, ...solution("windows"))), true);
  assert.equal(isDone(replay(create("windows", 1), "ipconfig /release", "ipconfig /all", "ipconfig /renew", ...solution("windows", 1))), true);
  assert.equal(isDone(replay(create("network"), ["inspect"], ["lookup"], ["auto"], ["test"], ["lookup"], ["gateway"])), true);
  assert.equal(isDone(replay(create("network", 1), ["inspect"], ["outside"], ["auto"], ["test"], ["lookup"], ["gateway"])), true);
  assert.equal(isDone(replay(create("network"), "ipconfig /all", "nslookup ejemplo.com", ["dns"], "ping ejemplo.com",
    "nslookup ejemplo.com 192.168.1.1", "ping 192.168.1.1")), false, "An explicit server does not validate the configured resolver.");
  const neighbor = replay(create("network"), "ping 192.168.1.1", "arp -a");
  assert.equal(!!neighbor.router, false);
  assert.match(view(neighbor, 0).lines.at(-1), /8c-16-45/);
  assert.equal(type(neighbor, "ipconfig /release").arp, false);
  assert.equal(isDone(replay(create("powershell"), "Get-Service | Where-Object Status -eq Stopped",
    "Get-Service Spooler | Start-Service -PassThru", "gsv")), true);
  assert.equal(isDone(replay(create("powershell"), 'Get-Service | Where-Object { $_.Status -eq "Stopped" }',
    "Start-Service Spooler -WhatIf", "Get-Service")), false);
  for (const [seed, service, quote] of [[0, "Spooler", '"'], [1, "WSearch", "'"]]) {
    const condition = `if ((Get-Service $name).Status -eq ${quote}Stopped${quote}) { Start-Service $name }`;
    const assignment = `$name = ${quote}${service}${quote}`;
    const session = replay(create("powershell", seed), assignment, "Get-Service $name");
    assert.equal(type(session, condition + " extra").error, true);
    assert.equal(type(session, condition).running, true);
    assert.equal(isDone(replay(session, condition, "Get-Service $name", condition)), true);
  }
  assert.equal(isDone(replay(create("linux"), "journalctl -u cups.service", "systemctl is-active cups",
    "sudo systemctl restart cups", "lpstat -t")), true);
  for (const [id, step] of [["printer","purge"], ["ad","unlock"], ["ad","code"], ["tickets","close"],
    ["mail","delete"], ["monitor","mute"], ["task","force"]]) {
    const state = act(create(id), step);
    assert.equal(state.error, true);
    assert.equal(isDone(state), false);
  }
  s = replay(create("tickets"), ["a"], ["check"]);
  for (const note of ["09:05, Curitiba, ERP, 12, HTTP 503, P3", "09:05, Curitiba, ERP, 99, HTTP 503, P1", "sensitive"]) {
    const result = type(s, note);
    assert.equal(result.error, true);
    assert.ok(!result.registered && !JSON.stringify(result).includes(note));
  }
  // The correct action sequence of another fault must not pass by substitution.
  // A route can deliberately be a superset (e.g. a safe preview is always useful).
  for (const id of ids) {
    const passes = seed => isDone(replay(create(id, seed), ...solution(id, 1 - seed)));
    assert.ok(!(passes(0) && passes(1)), id + " indistinguishable variants");
  }
  assert.equal(isDone(replay(create("powershell", 1), "Get-Service WSearch",
    "Start-Service WSearch", "Get-Service WSearch")),false,"WSearch requires a preview or guard");
  const logs = replay(create("auto", 1), "cat app.log", "grep -c ERROR app.log");
  assert.equal(view(logs).lines.at(-1),"23");
  assert.equal(isDone(replay(logs, "bash analyze.sh", "cat summary.txt")), false, "Old errors outside shift");
  const filtered=type(logs,'grep -c "^10:.*ERROR" app.log');
  assert.equal(view(filtered).lines.at(-1),"17");
  assert.equal(isDone(replay(filtered,"bash analyze.sh", "cat summary.txt")),false,"Script must preserve selection");
  assert.equal(isDone(replay(filtered,"powershell analisar.ps1 --hour 10","cat resumo.txt")),true);
  for (const seed of seeds) {
    const [choose, gather, register, notify, assign] = solution("tickets",seed);
    const selected = replay(create("tickets",seed),choose);
    assert.equal(isDone(replay(selected,register,notify,assign)),false,"No evidence gathering");
    const scoped = replay(selected,gather);
    const fields = register[1].split(", ");
    const invalid = ["x,x,x,x,x,x", "P1 HTTP 503 ERP VPN Curitiba Redes P1",
      fields.join(" "), fields.join(",") + ",extra", fields.slice().reverse().join(","),
      solution("tickets",seed+1)[2][1], solution("tickets",seed+2)[2][1],
      ...fields.map((_,i)=>fields.map((v,j)=>i===j?v+" xyz":v).join(","))];
    for (const note of invalid) {
      const rejected = type(scoped,note);
      assert.ok(rejected.error && !rejected.registered && !JSON.stringify(rejected).includes(note));
      const forged = replay(rejected,notify,assign);
      assert.ok(!view(forged).done && !view(forged).evidence);
    }
    const registered = replay(scoped,register);
    assert.equal(isDone(replay(registered,assign)),false, "Communication required");
    assert.equal(isDone(replay(registered,notify,["close"])),false,"Escalation required");
    assert.equal(isDone(replay(registered,notify,solution("tickets",seed+1)[4])),false,"Wrong team");
  }
  assert.throws(() => view({...s, log:[{}]}));
  console.log("Labs OK · 11 simulators × 10 seeds × 2 locales, alternate paths and invalidation");
}
