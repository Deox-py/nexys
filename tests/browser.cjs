"use strict";
// Run with Playwright and Chromium installed. Set NEXYS_BROWSER for a custom
// browser binary, and NEXYS_SHOTS for optional screenshots outside the repo.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");
const index = pathToFileURL(path.join(__dirname, "../frontend/index.html")).href;
const edge = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const executablePath = process.env.NEXYS_BROWSER || (fs.existsSync(edge) ? edge : undefined);
const shots = process.env.NEXYS_SHOTS;
if (shots) fs.mkdirSync(shots, {recursive:true});
const sizes = [[1440, 960], [390, 844], [320, 680]];
const errors = [];
const modules = ["fund", "win", "net", "corp", "desk", "linux", "auto", "ops", "soc"];
const labs = ["task", "windows", "powershell", "network", "ad", "tickets", "mail", "printer", "linux", "monitor", "auto"];
const academy = ["workshift","customer","noclive","guided","diagrams","compare","deep911","finalexam","ready","applyplan","interviewpt","automation","audit"];

async function exercise(browser, [width, height], language) {
  const mobile = width < 500;
  const pt = language === "pt";
  const tag = width + "-" + language;
  const context = await browser.newContext({
    viewport: {width, height}, hasTouch: mobile, isMobile: mobile,
    offline: true, reducedMotion: "reduce", locale: pt ? "pt-BR" : "es"
  });
  const p = await context.newPage();
  p.setDefaultTimeout(5000);
  const fail = message => errors.push(tag + " " + message);
  p.on("pageerror", e => fail(e.stack || e.message));
  p.on("request", r => { if (/^https?:/.test(r.url())) fail("Remote request " + r.url()); });
  p.on("requestfailed", r => fail("Failed resource " + r.url()));
  const main = p.locator("#main");
  const button = (a,v) => '[data-a="' + a + '"]' + (v == null ? "" : '[data-v="' + v + '"]');
  const ui = (a,v) => main.locator(button(a,v));
  const tap = async locator => {
    await locator.evaluate(el => el.scrollIntoView({block:"center", behavior:"instant"}));
    if (mobile) await locator.tap();
    else await locator.click();
  };
  const click = (a,v) => tap(ui(a,v));
  const snapshot = async name => {
    if (shots) await p.screenshot({path:path.join(shots,tag + "-" + name + ".png"), animations:"disabled"});
  };
  const audit = async name => {
    const info = await p.evaluate(() => ({
      size: document.documentElement.scrollWidth,
      viewport: window.innerWidth,
      title: document.querySelector("#main h1")?.textContent.trim(),
      body: document.querySelector("#main").innerText
    }));
    if (!info.title || /\b(undefined|NaN)\b|\[object Object\]|�/.test(info.body)) fail(name + " invalid render");
    if (info.size > width + 1 || info.viewport !== width) {
      const offenders = await p.evaluate(w => [...document.querySelectorAll("#main *")]
        .filter(el=>el.getBoundingClientRect().right > w + 1)
        .slice(0,4).map(el=>el.nodeName+"."+el.className), width);
      fail(name + " " + info.size + "px content at " + info.viewport + "px. " + offenders.join(", "));
    }
  };
  const nav = async id => {
    const direct = p.locator("#sidebar " + button("go",id) + ":visible");
    if (mobile && !(await direct.count())) {
      await tap(p.locator("#sidebar " + button("go","menu") + ":visible"));
      await click("go",id);
    } else await tap(direct);
    await audit(id);
  };
  const xp = async expected => assert.equal((await main.locator(".xp").innerText()).trim(),expected + " XP",tag);
  const command = async text => {
    await p.locator("#command input").fill(text);
    await tap(p.locator("#command button"));
  };
  // Select by submitted value, never by shuffled presentation order.
  const quiz = async success => {
    for (const [i,value] of [success ? 1 : 0, 0].entries()) {
      await tap(p.locator('#quiz [name="q' + i + '"][value="' + value + '"]'));
    }
    await tap(p.locator("#quiz button"));
    assert.equal(await p.locator("#quiz button").isDisabled(),true);
    assert.match(await p.locator("#result").innerText(),success ? /2\/2/ : /1\/2/);
    assert.equal(await p.locator("#quiz .ok").count(),success ? 2 : 1);
  };
  try {
    const start = Date.UTC(2030,0,1,14);
    await p.clock.setFixedTime(start);
    await p.goto(index);
    await p.locator('#main[aria-busy="false"] h1').waitFor();
    assert.equal(await p.evaluate(() => navigator.onLine),false);
    await nav("settings");
    await click("language",language);
    assert.equal(await p.locator("html").getAttribute("lang"),pt?"pt-BR":"es");
    await nav("home");
    await xp(0);
    assert.match(await main.locator("h1").innerText(),pt ? /Olá/ : /Hola/);
    const preview=async name=>snapshot("review-"+name);
    if(width===390&&language==="es"){
      for(const theme of ["light","graphite","violet","midnight","ocean","amber"]){
        await nav("settings"); await click("theme",theme);
        await nav("labs"); await click("lab","tickets"); await audit("ticket-"+theme);
      }
      await nav("settings"); await click("theme","graphite");
      await nav("home");
    }
    await preview("home");
    await nav("labs");
    await preview("labs");
    await click("lab","tickets");
    await click("act","a");await click("act","check");
    await audit("ticket-form");
    const entry=main.locator("#ticket-entry");
    for(const [j,val] of ["09:05","Curitiba","ERP","12","HTTP 502","P1"].entries())await entry.locator("input").nth(j).fill(val);
    await tap(entry.locator("button"));
    assert.equal(await entry.locator("input").nth(2).inputValue(),"ERP");
    await preview("entry");
    await entry.locator("input").nth(4).fill("HTTP 503");
    await tap(entry.locator("button"));
    await click("act","notify");
    assert.equal(await ui("act","erp").count(),1);
    await click("reset");
    await nav("labs");
    await click("hub","customer");
    await preview("customer");
    await nav("route");
    await click("module","net");
    await click("lesson","net-dns");
    await click("jump","example");
    await tap(main.locator("#example summary").first());
    await audit("reasoning");
    await preview("reasoning");
    await nav("home");
    await snapshot("home");
    await nav("route");
    await snapshot("route");
    assert.deepEqual(await ui("module").evaluateAll(bs=>bs.map(b=>b.dataset.v)),modules);
    for (const id of modules) {
      await click("module",id);
      await audit("module/" + id);
      assert.ok(await ui("lesson").count() >= 3);
      await tap(ui("lesson").first());
      await audit("lesson/" + id);
      assert.ok(await p.locator("#quiz fieldset").count() >= 2);
      await tap(main.locator(".back"));
      await tap(main.locator(".back"));
    }
    await click("module","net");
    await click("lesson","net-dhcp");
    await click("workshop");
    await audit("network workshop");
    const workshop = p.locator("nexys-network");
    assert.equal(await workshop.getAttribute("lang"),language);
    await tap(workshop.locator("#btn-guided"));
    await workshop.locator("#term-in").fill("ipconfig");
    await workshop.locator("#term-in").press("Enter");
    assert.match(await workshop.locator("#term").innerText(),/192\.168\.1\.50/);
    await snapshot("workshop");
    await tap(ui("lesson","net-dhcp").first());
    await click("diagram","1");
    await click("diagram","2");
    assert.match(await p.locator("#diagram").innerText(),/Offer/);
    await tap(p.locator("#server"));
    await click("diagram","1");
    await click("diagram","5");
    assert.match(await p.locator("#diagram").innerText(),/APIPA/);
    await xp(0);
    await nav("learn");
    assert.ok(await ui("card").count()>=12);
    await p.locator("#search").fill("DHCP");
    assert.ok(await main.locator(".searchable:visible").count() > 0);
    await tap(main.locator(".searchable:visible").first());
    await audit("reference");
    await click("predict","0");
    assert.ok((await main.locator("#reason").innerText()).length>20);
    await click("predict","1");
    await tap(main.locator(".back"));
    for (const group of ["procedures","glossary"]) {
      await click("tab",group);
      if (group === "procedures") await tap(main.locator("details summary").first());
      else assert.ok(await main.locator(".glossaryCard").count() > 0);
      await audit(group);
    }
    await click("go","networkQuiz");
    assert.equal(await p.locator("#quiz fieldset").count(),8);
    await audit("networkQuiz");
    await nav("career");
    assert.equal(await ui("start").count(),0);
    await tap(ui("interview").first());
    await tap(ui("reply").first());
    await audit("interview");
    await nav("academy");
    for (const item of academy) {
      await click("go",item);
      await audit("academy/" + item);
      if(item==="workshift"){
        assert.equal(await ui("ws-pick").count(),0);
        for(const j of ["0","1"]){await click("ws-see",j);await click("ws-pin",j)}
        await audit("shift-evidence");
        await click("ws-check"); await click("ws-pick","0");
        await click("ws-status","1");assert.equal(await ui("ws-next").count(),0);
        await click("ws-status","0");await click("ws-next");
        await audit("shift-next");
      }
      await nav("academy");
    }
    await nav("labs");
    assert.deepEqual((await ui("lab").evaluateAll(bs=>bs.map(b=>b.dataset.v))).sort(), labs.slice().sort());
    for (const id of labs) {
      await click("lab",id);
      await audit("lab/" + id);
      if (id === "task") await snapshot("task");
      await tap(main.locator(".back"));
    }
    await main.locator("#lab-find").fill("tickets");
    assert.equal(await ui("lab","tickets").isVisible(),true);
    await main.locator("#lab-find").fill("");
    assert.equal(await ui("hub").count(),13);
    for(const [id,action] of [["customer","cust-pick"],["noclive","noc-pick"],["guided","g-pick"],["deep911","deep-pick"],["interviewpt","i-pick"]]){
      await click("hub",id);
      if(id==="noclive")await click("noc-var","wan");
      await click(action,"1");
      await audit("feedback/"+id);
      assert.equal(await main.locator(".review-answer").count(),1);
      await click("continue-case");
      await tap(main.locator(".back").first());
    }
    await click("hub","diagrams");await click("diag-pick","subnet");
    await click("diag-jump","2");await audit("subnet");
    await tap(main.locator(".back").first());
    await click("hub","workshop");
    assert.equal(await main.locator("nexys-network").count(),1);
    await tap(main.locator(".back").first());
    await click("lab","windows");
    await command("ipconfig /foo");
    assert.equal(await main.locator(".terminal .warn").count(),1);
    await command("ipconfig /renew");
    await xp(0);
    assert.equal(await main.locator(".success").count(),0);
    const solve = async () => {
      for (const cmd of ["ipconfig /all","ipconfig /renew","ping 192.168.1.1","nslookup ejemplo.com","ping ejemplo.com"]) await command(cmd);
      assert.equal(await main.locator(".success").count(),1);
      await xp(40);
    };
    await solve();
    if (shots) {
      await p.locator("#toast").waitFor({state:"hidden", timeout:10000});
      await main.locator(".success").evaluate(el=>el.scrollIntoView({block:"center", behavior:"instant"}));
      await snapshot("lab");
    }
    await command("ipconfig /release");
    assert.equal(await main.locator(".success").count(),0);
    await solve();
    await click("reset");
    await solve();
    await nav("route");
    await click("module","fund");
    await click("lesson","fund-hw");
    await quiz(false);
    await nav("review");
    await xp(40);
    const due = async n => assert.match(await main.locator("h2").first().innerText(),new RegExp("· " + n + "$"));
    await due(0);
    await p.clock.setFixedTime(start + 601000);
    await nav("review");
    await due(1);
    await snapshot("review");
    await tap(ui("lesson","fund-hw").first());
    await quiz(true);
    await xp(65);
    await click("retry");
    await xp(65);
    await quiz(true);
    await nav("review");
    await xp(65);
    await due(0);
    await p.clock.setFixedTime(start + 86400000 + 602000);
    await nav("review");
    await due(1);
    await p.reload();
    await p.locator('#main[aria-busy="false"] h1').waitFor();
    await xp(65);
    assert.equal(await p.locator("html").getAttribute("lang"),pt?"pt-BR":"es");
    await nav("settings");
    await click("show");
    const data = JSON.parse(await p.locator("#json").inputValue());
    assert.equal(data.xp,65);
    assert.equal(data.errors["fund-hw"],1);
    assert.ok(data.portfolio.windows.es && data.portfolio.windows.pt);
    assert.equal(data.cards["fund-hw"].interval,1);
    // Exercise the real import path in an isolated browser context, not the user's storage.
    await p.locator("#json").fill("{");
    await click("import");
    assert.ok(await p.locator("#error").innerText());
    await xp(65);
    await p.locator("#json").fill(JSON.stringify({...data,name:"QA restored"}));
    p.once("dialog", dialog=>dialog.accept());
    await click("import");
    assert.match(await main.locator("h1").innerText(), /QA restored/);
    await nav("settings");
    p.once("dialog", dialog=>dialog.accept());
    await click("undo");
    assert.ok((await main.locator("h1").innerText()).includes(data.name));
    await xp(65);
    console.log(tag + " completed offline navigation, labs, XP, review and backup");
  } catch (e) {
    await snapshot("failure").catch(()=>{});
    fail(e.stack || e.message);
  } finally { await context.close(); }
}

(async () => {
  const browser = await chromium.launch({headless:true, executablePath});
  try {
    for (const language of ["es","pt"]) {
      await Promise.all(sizes.map(size=>exercise(browser,size,language)));
    }
  } finally { await browser.close(); }
  assert.equal(errors.length,0,errors.join("\n"));
})().catch(e=>{ console.error(e); process.exitCode=1; });
