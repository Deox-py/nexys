'use strict';
/* Laboratorios diferenciados por herramienta. Cada lab tiene interfaz propia:
   terminales con prompt/historial, Administrador de tareas, AD, dashboard
   de monitoreo, impresora/Spooler y topología de red. */
window.Labs = (() => {
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const shuffle = arr => { const a=[...arr]; for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };

/* ================= Terminal genérica con personalidad por SO ================= */
function terminal(el, cfg){
  el.innerHTML = `<div class="mission"><b>Misión:</b> ${cfg.mission}</div>
  <div class="term ${cfg.kind}">
    <div class="term-bar"><span class="dots"><i style="background:#f2788a"></i><i style="background:#f5c15c"></i><i style="background:#4ade9e"></i></span><span>${cfg.title}</span></div>
    <div class="term-body" aria-live="polite"></div>
    <div class="term-input-row"><span class="prompt">${esc(cfg.prompt())}</span><input type="text" autocomplete="off" spellcheck="false" aria-label="Comando"></div>
  </div>
  <p class="small muted" style="margin-top:10px">Escribe <code>help</code> para ver comandos. Flechas ↑/↓ recorren el historial. Tab completa.</p>`;
  const body = el.querySelector('.term-body'), input = el.querySelector('input'), promptEl = el.querySelector('.prompt');
  const hist = []; let hi = -1;
  const print = (txt, cls) => { const d=document.createElement('div'); if(cls)d.className=cls; d.textContent=txt; body.appendChild(d); body.scrollTop=body.scrollHeight; };
  cfg.banner.forEach(l=>print(l));
  const done = new Set();
  const check = cmd => { cfg.goals.forEach(g=>{ if(!done.has(g.id) && g.test(cmd)){ done.add(g.id); print('✔ Objetivo cumplido: '+g.label); if(done.size===cfg.goals.length) cfg.onComplete(); }}); };
  function run(raw){
    const cmd = raw.trim(); print(cfg.prompt()+' '+cmd, 'prompt-line');
    if(!cmd) return;
    hist.unshift(cmd); hi=-1;
    if(cmd==='cls'||cmd==='clear'){ body.innerHTML=''; return; }
    const out = cfg.exec(cmd.toLowerCase(), cmd, print);
    if(out) out.split('\n').forEach(l=>print(l));
    promptEl.textContent = cfg.prompt();
    check(cmd.toLowerCase());
  }
  input.addEventListener('keydown', e=>{
    if(e.key==='Enter'){ run(input.value); input.value=''; }
    else if(e.key==='ArrowUp'){ e.preventDefault(); if(hi<hist.length-1){hi++;input.value=hist[hi];} }
    else if(e.key==='ArrowDown'){ e.preventDefault(); if(hi>0){hi--;input.value=hist[hi];} else {hi=-1;input.value='';} }
    else if(e.key==='Tab'){ e.preventDefault(); const v=input.value.toLowerCase(); const m=cfg.commands.find(c=>c.startsWith(v)&&c!==v); if(m) input.value=m; }
  });
  el.querySelector('.term').addEventListener('click', ()=>input.focus());
  setTimeout(()=>input.focus(), 60);
  return {print, run};
}

/* ================= CMD (Windows) ================= */
function cmdLab(el, onComplete){
  let dhcpFixed=false, cwd='C:\\Users\\Maick';
  const ipconfig = () => dhcpFixed ?
`Adaptador de Ethernet Ethernet:
   Dirección IPv4. . . . . . . . . : 192.168.1.74
   Máscara de subred . . . . . . . : 255.255.255.0
   Puerta de enlace predeterminada : 192.168.1.1
   Servidores DNS. . . . . . . . . : 192.168.1.1` :
`Adaptador de Ethernet Ethernet:
   Dirección IPv4 de configuración automática: 169.254.8.20
   Máscara de subred . . . . . . . : 255.255.0.0
   Puerta de enlace predeterminada :`;
  terminal(el, {
    kind:'cmd', title:'C:\\Windows\\system32\\cmd.exe — Símbolo del sistema',
    mission:'El PC de recepción “no tiene internet”. Diagnostica con <code>ipconfig</code>, recupera la IP con <code>ipconfig /renew</code>, verifica con <code>ping 192.168.1.1</code> y resuelve un nombre con <code>nslookup intranet.empresa.local</code>.',
    banner:['Microsoft Windows [Versión 10.0.22631.4167]','(c) Microsoft Corporation. Todos los derechos reservados.',''],
    prompt:()=>cwd+'>',
    commands:['ipconfig','ipconfig /renew','ipconfig /flushdns','ping','nslookup','tracert','dir','cd','cls','help','whoami','hostname'],
    goals:[
      {id:'diag',label:'Diagnosticar con ipconfig',test:c=>c==='ipconfig'||c==='ipconfig /all'},
      {id:'renew',label:'Recuperar IP con ipconfig /renew',test:c=>c.includes('/renew')},
      {id:'ping',label:'Verificar gateway con ping',test:c=>c.startsWith('ping 192.168.1.1')},
      {id:'dns',label:'Resolver nombre con nslookup',test:c=>c.startsWith('nslookup')}],
    onComplete,
    exec(c){
      if(c==='help') return 'Comandos: ipconfig [/renew|/flushdns] · ping <host> · nslookup <nombre> · tracert <host> · dir · cd · whoami · hostname · cls';
      if(c==='ipconfig'||c==='ipconfig /all') return ipconfig() + (dhcpFixed?'':'\n\n⚠ 169.254.x.x = APIPA: DHCP no respondió. Prueba ipconfig /renew.');
      if(c.includes('/renew')){ if(dhcpFixed) return 'Ya tienes concesión válida 192.168.1.74.'; dhcpFixed=true;
        return 'Configuración IP de Windows\n\nAdaptador Ethernet: concesión renovada.\n   Dirección IPv4: 192.168.1.74  ·  Gateway: 192.168.1.1  ·  DNS: 192.168.1.1\n✔ El servidor DHCP respondió esta vez (el switch había tardado en levantar el puerto).'; }
      if(c.includes('/flushdns')) return 'Se vació correctamente la caché de resolución de DNS.';
      if(c.startsWith('ping')){
        if(!dhcpFixed) return 'Haciendo ping: host de destino inaccesible.\n(Sin IP válida no hay ruta: primero ipconfig /renew.)';
        const host=c.split(/\s+/)[1]||'';
        if(host==='192.168.1.1') return `Haciendo ping a 192.168.1.1 con 32 bytes de datos:\nRespuesta desde 192.168.1.1: bytes=32 tiempo=1ms TTL=64\nRespuesta desde 192.168.1.1: bytes=32 tiempo=1ms TTL=64\nRespuesta desde 192.168.1.1: bytes=32 tiempo<1ms TTL=64\nRespuesta desde 192.168.1.1: bytes=32 tiempo=1ms TTL=64\n\nEstadísticas: enviados=4, recibidos=4, perdidos=0 (0%)`;
        if(host==='intranet.empresa.local') return 'Haciendo ping a intranet.empresa.local [192.168.1.10]:\nRespuesta desde 192.168.1.10: bytes=32 tiempo=2ms TTL=128\nRespuesta desde 192.168.1.10: bytes=32 tiempo=1ms TTL=128';
        return `Haciendo ping a ${host}:\nRespuesta: bytes=32 tiempo=18ms TTL=117\nRespuesta: bytes=32 tiempo=17ms TTL=117`; }
      if(c.startsWith('nslookup')){ if(!dhcpFixed) return '*** No se puede encontrar el servidor: sin DNS configurado (APIPA).';
        return 'Servidor:  router.empresa.local\nAddress:  192.168.1.1\n\nNombre:    intranet.empresa.local\nAddress:  192.168.1.10\n✔ DNS interno resuelve. Nombre e IP coinciden con el ticket.'; }
      if(c.startsWith('tracert')) return dhcpFixed ?
        'Traza a 8.8.8.8:\n  1     1 ms    1 ms    1 ms  192.168.1.1\n  2    12 ms   11 ms   12 ms  10.20.0.1\n  3    18 ms   17 ms   18 ms  8.8.8.8\nTraza completa.' : 'Sin ruta: primero recupera la IP.';
      if(c==='dir') return ` Directorio de ${cwd}\n\n16/12/2026  09:14    <DIR>          Documentos\n16/12/2026  09:14    <DIR>          Descargas\n16/12/2026  08:02             4.096 notas-ticket.txt`;
      if(c.startsWith('cd')){ const a=c.slice(2).trim();
        if(a==='..') cwd=cwd.split('\\').slice(0,-1).join('\\')||'C:\\';
        else if(a==='\\'||a==='/') cwd='C:\\';
        else if(a) cwd=cwd.replace(/\\$/,'')+'\\'+a;
        return ''; }
      if(c==='whoami') return 'empresa\\maick';
      if(c==='hostname') return 'PC-RECEPCION-04';
      return `'${c.split(' ')[0]}' no se reconoce como un comando interno o externo,\nprograma o archivo por lotes ejecutable. Escribe help.`;
    }
  });
}

/* ================= PowerShell ================= */
function psLab(el, onComplete){
  terminal(el, {
    kind:'ps', title:'Windows PowerShell — Administrador',
    mission:'La unidad Z: desapareció para Ventas. Fuerza políticas con <code>gpupdate /force</code>, revisa qué aplicó con <code>gpresult /r</code> y prueba el servidor de archivos con <code>Test-NetConnection srv-files -Port 445</code>.',
    banner:['Windows PowerShell','Copyright (C) Microsoft Corporation. Todos los derechos reservados.',''],
    prompt:()=>'PS C:\\Users\\maick>',
    commands:['gpupdate /force','gpresult /r','test-netconnection','get-service','get-process','resolve-dnsname','get-netipaddress','help','cls'],
    goals:[
      {id:'gpu',label:'Forzar GPO con gpupdate /force',test:c=>c.includes('gpupdate')},
      {id:'gpr',label:'Revisar políticas aplicadas',test:c=>c.includes('gpresult')},
      {id:'tnc',label:'Probar puerto SMB 445 del servidor',test:c=>c.includes('test-netconnection')}],
    onComplete,
    exec(c){
      if(c==='help') return 'Cmdlets: gpupdate /force · gpresult /r · Test-NetConnection <host> -Port <n> · Get-Service · Get-Process · Resolve-DnsName <nombre>';
      if(c.includes('gpupdate')) return 'Actualizando directiva...\n\nLa actualización de directiva de equipo se completó correctamente.\nLa actualización de directiva de usuario se completó correctamente.';
      if(c.includes('gpresult')) return `RESULTADO DE DIRECTIVA DE GRUPO
Equipo: PC-VENTAS-12 · Usuario: EMPRESA\\ana.ventas

GPO aplicadas (usuario):
  - Default Domain Policy
  - GPO-Unidades-Ventas      ← mapea Z: a \\\\srv-files\\Ventas
  - GPO-Fondo-Corporativo
GPO denegadas:
  - GPO-Prueba-Legacy (filtro de seguridad: no aplica a Ventas)

✔ La GPO de unidades SÍ aplica. Si Z: no aparece, el problema es alcance al servidor, no la política.`;
      if(c.includes('test-netconnection')) return `ComputerName     : srv-files
RemoteAddress    : 192.168.1.20
RemotePort       : 445
InterfaceAlias   : Ethernet
SourceAddress    : 192.168.1.74
TcpTestSucceeded : True

✔ SMB responde: con gpupdate la Z: debe reaparecer. Valida con la usuaria.`;
      if(c.includes('get-service')) return 'Status   Name               DisplayName\n------   ----               -----------\nRunning  Spooler            Cola de impresión\nRunning  Dhcp               Cliente DHCP\nStopped  Fax                Fax';
      if(c.includes('get-process')) return ' NPM(K)    PM(M)      CPU(s)   Id ProcessName\n ------    -----      ------   -- -----------\n    412      890      214,55 6120 chrome\n    180      340       48,10 4412 Teams\n     95      120       12,03 2210 explorer';
      if(c.includes('resolve-dnsname')) return 'Name           Type   IPAddress\n----           ----   ---------\nsrv-files      A      192.168.1.20';
      if(c.includes('get-netipaddress')) return 'InterfaceAlias : Ethernet\nIPAddress      : 192.168.1.74\nPrefixLength   : 24';
      return `El término '${c.split(' ')[0]}' no se reconoce como nombre de un cmdlet. Escribe help.`;
    }
  });
}

/* ================= Linux ================= */
function linuxLab(el, onComplete){
  let cwd='/home/maick', svcUp=false;
  terminal(el, {
    kind:'linux', title:'maick@srv-noc-01: ~ — bash',
    mission:'El servicio <code>nexys-agent</code> está caído. Revisa su estado con <code>systemctl status nexys-agent</code>, lee el log con <code>journalctl -u nexys-agent</code>, busca la causa y reinícialo con <code>sudo systemctl restart nexys-agent</code>.',
    banner:['Ubuntu 24.04.1 LTS srv-noc-01','Last login: Wed Dec 16 21:40:12 from 192.168.1.74',''],
    prompt:()=>`maick@srv-noc-01:${cwd.replace('/home/maick','~')}$`,
    commands:['systemctl status','journalctl -u','sudo systemctl restart','ls','cd','pwd','grep','tail','whoami','help','clear'],
    goals:[
      {id:'status',label:'Consultar estado del servicio',test:c=>c.includes('systemctl status')},
      {id:'journal',label:'Leer el journal del servicio',test:c=>c.includes('journalctl')},
      {id:'restart',label:'Reiniciar el servicio',test:c=>c.includes('systemctl restart')},
      {id:'verify',label:'Verificar que quedó active',test:c=>c.includes('systemctl status')&&svcUp}],
    onComplete,
    exec(c){
      if(c==='help') return 'Comandos: systemctl status|restart <svc> · journalctl -u <svc> · ls [-la] · cd · pwd · grep <txt> <archivo> · tail <archivo> · whoami';
      if(c.includes('systemctl status')) return svcUp ?
`● nexys-agent.service - Agente de monitoreo NExys
     Loaded: loaded (/etc/systemd/system/nexys-agent.service; enabled)
     Active: active (running) since Wed 2026-12-16 23:58:02 -03
   Main PID: 4213 (nexys-agent)
✔ Servicio recuperado y habilitado al arranque.` :
`● nexys-agent.service - Agente de monitoreo NExys
     Loaded: loaded (/etc/systemd/system/nexys-agent.service; enabled)
     Active: failed (Result: exit-code) since Wed 2026-12-16 23:41:17 -03
   Main PID: 3980 (code=exited, status=1/FAILURE)
→ Lee el journal: journalctl -u nexys-agent`;
      if(c.includes('journalctl')) return `dic 16 23:41:15 srv-noc-01 nexys-agent[3980]: Iniciando agente v2.4…
dic 16 23:41:16 srv-noc-01 nexys-agent[3980]: Leyendo /etc/nexys/agent.conf
dic 16 23:41:17 srv-noc-01 nexys-agent[3980]: ERROR: no se puede abrir /var/log/nexys/agent.log: Permission denied
dic 16 23:41:17 srv-noc-01 systemd[1]: nexys-agent.service: Main process exited, status=1
Causa: el directorio de logs quedó con dueño root tras el mantenimiento.
Arreglo: sudo chown -R nexys:nexys /var/log/nexys  y luego reiniciar.`;
      if(c.includes('chown')) return '✔ Propiedad corregida: /var/log/nexys ahora pertenece a nexys:nexys. Reinicia el servicio.';
      if(c.includes('systemctl restart')){ svcUp=true; return 'Reiniciando nexys-agent…\n✔ Sin errores. Verifica con systemctl status nexys-agent.'; }
      if(c==='pwd') return cwd;
      if(c.startsWith('cd')){ const a=c.slice(2).trim(); if(a==='..') cwd=cwd.split('/').slice(0,-1).join('/')||'/'; else if(a.startsWith('/')) cwd=a; else if(a) cwd=cwd.replace(/\/$/,'')+'/'+a; return ''; }
      if(c.startsWith('ls')) return cwd==='/var/log' ? 'auth.log  syslog  nexys/  nginx/' : 'documentos/  scripts/  notas.txt';
      if(c.startsWith('grep')) return 'dic 16 23:41:17 ERROR Permission denied /var/log/nexys/agent.log';
      if(c.startsWith('tail')) return 'dic 16 23:58:02 nexys-agent: heartbeat OK · hosts=42 · alertas=0';
      if(c==='whoami') return 'maick';
      return `bash: ${c.split(' ')[0]}: orden no encontrada. Escribe help.`;
    }
  });
}

/* ================= Administrador de tareas ================= */
function taskmgrLab(el, onComplete){
  let procs=[
    {name:'chrome.exe',user:'maick',cpu:18,ram:1890,disk:2,sys:false},
    {name:'Teams.exe',user:'maick',cpu:9,ram:640,disk:1,sys:false},
    {name:'actualizador-viejo.exe',user:'maick',cpu:61,ram:240,disk:38,sys:false,culprit:true},
    {name:'explorer.exe',user:'maick',cpu:3,ram:210,disk:0,sys:false},
    {name:'svchost.exe',user:'SYSTEM',cpu:4,ram:180,disk:1,sys:true},
    {name:'MsMpEng.exe',user:'SYSTEM',cpu:6,ram:320,disk:4,sys:true},
    {name:'Code.exe',user:'maick',cpu:7,ram:720,disk:2,sys:false},
    {name:'OneDrive.exe',user:'maick',cpu:2,ram:150,disk:6,sys:false}];
  let sortKey='cpu', killed=false;
  el.innerHTML=`<div class="mission"><b>Misión:</b> “El PC está lentísimo desde la mañana”. Ordena por CPU, identifica el proceso anómalo de usuario y finalízalo. No toques procesos del sistema.</div>
  <div class="win"><div class="win-bar">📊 Administrador de tareas — Procesos<span class="dots"><i style="background:#f5c15c"></i><i style="background:#4ade9e"></i><i style="background:#f2788a"></i></span></div>
  <div class="win-body">
    <div id="tmSummary" style="display:flex;gap:22px;flex-wrap:wrap;margin-bottom:14px"></div>
    <table><thead><tr>
      <th style="cursor:pointer" data-k="name">Nombre ⇅</th><th>Usuario</th>
      <th style="cursor:pointer" data-k="cpu">CPU ⇅</th><th style="cursor:pointer" data-k="ram">Memoria ⇅</th>
      <th style="cursor:pointer" data-k="disk">Disco ⇅</th><th></th></tr></thead>
    <tbody id="tmBody"></tbody></table>
    <div id="tmFb"></div>
  </div></div>`;
  const body=el.querySelector('#tmBody'), sum=el.querySelector('#tmSummary'), fb=el.querySelector('#tmFb');
  function render(){
    const cpu=Math.min(100,procs.reduce((a,p)=>a+p.cpu,0)), ram=procs.reduce((a,p)=>a+p.ram,0), disk=Math.min(100,procs.reduce((a,p)=>a+p.disk,0));
    const meter=(label,val,unit,pct)=>`<div style="min-width:170px;flex:1"><div class="small muted">${label} · <b style="color:var(--text)">${val}${unit}</b></div><div class="meter ${pct>85?'hot':pct>60?'warm':''}" style="margin-top:5px"><i style="width:${pct}%"></i></div></div>`;
    sum.innerHTML=meter('CPU total',cpu,'%',cpu)+meter('Memoria', (ram/1024).toFixed(1),' / 8 GB', ram/8192*100)+meter('Disco',disk,'%',disk);
    const sorted=[...procs].sort((a,b)=> sortKey==='name'? a.name.localeCompare(b.name) : b[sortKey]-a[sortKey]);
    body.innerHTML=sorted.map(p=>`<tr>
      <td><b>${p.name}</b>${p.sys?' <span class="pill">sistema</span>':''}</td><td>${p.user}</td>
      <td>${p.cpu}% <span class="meter ${p.cpu>50?'hot':p.cpu>15?'warm':''}" style="display:inline-block;vertical-align:middle;width:70px"><i style="width:${p.cpu}%"></i></span></td>
      <td>${p.ram} MB</td><td>${p.disk}%</td>
      <td><button class="btn ghost small" data-kill="${p.name}">Finalizar tarea</button></td></tr>`).join('');
    body.querySelectorAll('[data-kill]').forEach(b=>b.onclick=()=>{
      const p=procs.find(x=>x.name===b.dataset.kill);
      if(p.sys){ fb.innerHTML=`<div class="feedback bad"><b>Alto.</b> ${p.name} es del sistema: finalizarlo puede tumbar servicios o la sesión. Busca el proceso de <i>usuario</i> anómalo.</div>`; return; }
      procs=procs.filter(x=>x!==p);
      if(p.culprit && !killed){ killed=true;
        fb.innerHTML=`<div class="feedback good"><b>✔ Exacto.</b> <span class="mono">actualizador-viejo.exe</span> consumía 61% de CPU y 38% de disco en bucle. CPU y disco caen al instante. En el ticket: proceso, consumo, hora y validación con el usuario. Queda deshabilitar su arranque automático para que no vuelva mañana.</div>`;
        onComplete();
      } else fb.innerHTML=`<div class="feedback">Cerraste ${p.name}, pero el consumo alto sigue. Ordena por CPU y mira quién manda.</div>`;
      render();
    });
  }
  el.querySelectorAll('th[data-k]').forEach(th=>th.onclick=()=>{sortKey=th.dataset.k;render();});
  render();
}

/* ================= Active Directory ================= */
function adLab(el, onComplete){
  const users={
    'ana.ventas':{name:'Ana Ventas',ou:'OU=Ventas',groups:['GG_Ventas_RW','Usuarios del dominio'],locked:true,logon:'Hoy 08:57 · intentos fallidos: 9 desde MÓVIL-ANA (clave anterior)',mail:'ana.ventas@empresa.local'},
    'luis.almacen':{name:'Luis Almacén',ou:'OU=Almacén',groups:['GG_Almacen_RO','Usuarios del dominio'],locked:false,logon:'Hoy 07:31 · PC-ALMACEN-02',mail:'luis.almacen@empresa.local'},
    'maria.conta':{name:'María Contabilidad',ou:'OU=Contabilidad',groups:['GG_Conta_RW','GG_Facturacion','Usuarios del dominio'],locked:false,logon:'Hoy 08:12 · PC-CONTA-05',mail:'maria.conta@empresa.local'}};
  let sel='ana.ventas', unlocked=false;
  el.innerHTML=`<div class="mission"><b>Misión:</b> Ana (Ventas) no puede iniciar sesión tras cambiar su contraseña ayer. Revisa su ficha, encuentra la causa de los bloqueos y desbloquea la cuenta.</div>
  <div class="win"><div class="win-bar">🗂️ Usuarios y equipos de Active Directory — empresa.local<span class="dots"><i style="background:#f5c15c"></i><i style="background:#4ade9e"></i><i style="background:#f2788a"></i></span></div>
  <div class="ad-layout">
    <div class="ad-tree">
      <div class="node">🏢 empresa.local</div>
      <div class="node lvl1">📁 OU=Ventas</div>
      <div class="node lvl2" data-u="ana.ventas">👤 ana.ventas <span class="pill bad">bloqueada</span></div>
      <div class="node lvl1">📁 OU=Almacén</div>
      <div class="node lvl2" data-u="luis.almacen">👤 luis.almacen</div>
      <div class="node lvl1">📁 OU=Contabilidad</div>
      <div class="node lvl2" data-u="maria.conta">👤 maria.conta</div>
      <div class="node lvl1">📁 OU=Equipos</div>
      <div class="node lvl2">💻 PC-VENTAS-12</div>
      <div class="node lvl2">💻 PC-ALMACEN-02</div>
    </div>
    <div class="ad-detail" id="adDetail"></div>
  </div></div>`;
  const detail=el.querySelector('#adDetail');
  function render(){
    el.querySelectorAll('[data-u]').forEach(n=>n.classList.toggle('sel',n.dataset.u===sel));
    const u=users[sel];
    detail.innerHTML=`<h3 style="margin-top:0">${u.name} <span class="pill ${u.locked?'bad':'ok'}">${u.locked?'Cuenta bloqueada':'Cuenta activa'}</span></h3>
    <table>
      <tr><td class="muted" style="width:190px">Nombre de inicio</td><td class="mono">${sel}@empresa.local</td></tr>
      <tr><td class="muted">Ubicación (OU)</td><td class="mono">${u.ou},DC=empresa,DC=local</td></tr>
      <tr><td class="muted">Correo</td><td>${u.mail}</td></tr>
      <tr><td class="muted">Grupos</td><td>${u.groups.map(g=>`<span class="pill acc">${g}</span>`).join(' ')}</td></tr>
      <tr><td class="muted">Último inicio / eventos</td><td>${u.logon}</td></tr>
    </table>
    ${u.locked?`<div class="feedback bad" style="margin-top:16px"><b>Causa probable:</b> su móvil sigue intentando con la contraseña anterior (9 fallos). Si solo desbloqueas, se bloquea otra vez. Hay que actualizar la clave en el móvil.</div>
    <div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap">
      <button class="btn" id="adUnlock">Desbloquear cuenta</button>
      <button class="btn ghost" id="adReset">Restablecer contraseña…</button>
    </div>`:`<p class="muted small" style="margin-top:14px">Sin bloqueos. Esta cuenta no es el problema de hoy.</p>`}
    <div id="adFb"></div>`;
    const un=detail.querySelector('#adUnlock'), rs=detail.querySelector('#adReset'), fb=detail.querySelector('#adFb');
    if(un) un.onclick=()=>{ u.locked=false; unlocked=true;
      const node=el.querySelector('[data-u="ana.ventas"]'); node.innerHTML='👤 ana.ventas <span class="pill ok">activa</span>';
      render();
      detail.querySelector('#adFb').innerHTML=`<div class="feedback good"><b>✔ Cuenta desbloqueada.</b> Nota para el ticket: “Bloqueo por credencial anterior en móvil (9 intentos). Se desbloquea, usuaria actualiza clave en el móvil e inicia sesión OK. Validado con la usuaria.”</div>`;
      onComplete(); };
    if(rs) rs.onclick=()=>{ fb.innerHTML=`<div class="feedback">Restablecer la clave sin cazar el origen empeora el bucle: el móvil fallaría con otra clave más. Primero desbloquea y corrige el móvil; restablece solo si olvidó la nueva.</div>`; };
  }
  el.querySelectorAll('[data-u]').forEach(n=>n.onclick=()=>{sel=n.dataset.u;render();});
  render();
}

/* ================= Monitoreo tipo Zabbix ================= */
function monitorLab(el, onComplete){
  const hosts=[
    {name:'srv-files',ip:'192.168.1.20',st:'up',cpu:34,ram:58,note:'SMB OK'},
    {name:'srv-correo',ip:'192.168.1.21',st:'up',cpu:41,ram:66,note:'Cola SMTP: 3'},
    {name:'sw-planta2',ip:'192.168.1.2',st:'down',cpu:0,ram:0,note:'Sin respuesta ICMP desde 23:41'},
    {name:'pc-ventas-12',ip:'192.168.1.74',st:'warn',cpu:88,ram:91,note:'CPU alta sostenida'},
    {name:'srv-web',ip:'192.168.1.30',st:'up',cpu:22,ram:44,note:'HTTPS 200 · 180ms'},
    {name:'ap-sala-fondo',ip:'192.168.1.50',st:'warn',cpu:15,ram:30,note:'Señal media −78 dBm'}];
  let acked=false;
  el.innerHTML=`<div class="mission"><b>Misión:</b> Es tu turno NOC. Hay un host caído y dos en aviso. Identifica el problema raíz, correlaciona y registra tu acción. Reconocer sin investigar no vale.</div>
  <div class="win"><div class="win-bar">📡 Monitoreo — Panel de problemas (estilo Zabbix)<span class="dots"><i style="background:#f5c15c"></i><i style="background:#4ade9e"></i><i style="background:#f2788a"></i></span></div>
  <div class="win-body">
    <div class="host-grid">${hosts.map(h=>`<div class="host">
      <div><span class="dot ${h.st}"></span><b class="mono">${h.name}</b> <span class="pill ${h.st==='down'?'bad':h.st==='warn'?'warn':'ok'}">${h.st==='down'?'PROBLEM · Alta':h.st==='warn'?'Aviso':'OK'}</span></div>
      <div class="small muted mono" style="margin:5px 0">${h.ip}</div>
      <div class="small">${h.note}</div>
      ${h.st!=='down'?`<div class="small muted" style="margin-top:8px">CPU ${h.cpu}% · RAM ${h.ram}%</div>
      <div class="meter ${h.cpu>80?'hot':''}" style="margin-top:4px"><i style="width:${h.cpu}%"></i></div>`:''}
    </div>`).join('')}</div>
    <h3>Latencia del enlace principal (ms)</h3>
    <canvas class="chart" id="monChart" width="900" height="150"></canvas>
    <h3>Últimos eventos</h3>
    <table><thead><tr><th>Hora</th><th>Host</th><th>Evento</th><th>Severidad</th></tr></thead><tbody>
      <tr><td class="mono">23:41</td><td class="mono">sw-planta2</td><td>ICMP no responde (3/3)</td><td><span class="pill bad">Alta</span></td></tr>
      <tr><td class="mono">23:41</td><td class="mono">ap-sala-fondo</td><td>Señal degradada −78 dBm</td><td><span class="pill warn">Aviso</span></td></tr>
      <tr><td class="mono">23:36</td><td class="mono">pc-ventas-12</td><td>CPU &gt; 85% durante 5 min</td><td><span class="pill warn">Aviso</span></td></tr>
      <tr><td class="mono">23:20</td><td class="mono">srv-web</td><td>HTTPS recuperado</td><td><span class="pill ok">OK</span></td></tr>
    </tbody></table>
    <h3>Tu acción como NOC</h3>
    <div id="monOpts"></div><div id="monFb"></div>
  </div></div>`;
  const cv=el.querySelector('#monChart'), ctx=cv.getContext('2d');
  ctx.strokeStyle='#232b4d'; ctx.lineWidth=1;
  for(let i=1;i<4;i++){ctx.beginPath();ctx.moveTo(0,i*37);ctx.lineTo(900,i*37);ctx.stroke();}
  ctx.strokeStyle='#5fd4e6'; ctx.lineWidth=2.4; ctx.beginPath();
  const pts=[18,20,19,22,21,20,24,23,21,20,19,22,26,90,240,310,295,320,300,315];
  pts.forEach((v,i)=>{const x=i*(900/(pts.length-1)),y=145-Math.min(135,v/2.6); i?ctx.lineTo(x,y):ctx.moveTo(x,y);});
  ctx.stroke();
  ctx.fillStyle='#f2788a'; ctx.font='12px monospace'; ctx.fillText('23:41 salto de latencia → caída sw-planta2',560,26);
  const opts=shuffle([
    {t:'Reconocer (ack) todo y esperar al siguiente turno',ok:false,fb:'Ack sin investigar es esconder el problema. El switch sigue caído.'},
    {t:'Validar sw-planta2 (ping/consola), correlacionar el AP degradado como efecto, escalar a redes con hora y evidencia',ok:true,fb:'Correcto: raíz en el switch de planta 2; el AP cuelga de él. Escalas con hora 23:41, gráfico y alcance.'},
    {t:'Reiniciar srv-files porque es el más importante',ok:false,fb:'srv-files está OK. Reiniciar lo sano crea un segundo incidente.'},
    {t:'Borrar el host sw-planta2 del monitoreo para limpiar el panel',ok:false,fb:'Borrar el sensor no arregla la red; pierdes visibilidad y evidencia.'}]);
  const box=el.querySelector('#monOpts'), fb=el.querySelector('#monFb');
  box.innerHTML=opts.map((o,i)=>`<button class="opt" data-i="${i}">${o.t}</button>`).join('');
  box.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{
    const o=opts[+b.dataset.i];
    box.querySelectorAll('.opt').forEach(x=>x.disabled=true);
    b.classList.add(o.ok?'good':'bad');
    fb.innerHTML=`<div class="feedback ${o.ok?'good':'bad'}">${o.ok?'✔ ':'✘ '}${o.fb}</div>`;
    if(o.ok&&!acked){acked=true;onComplete();}
  });
}

/* ================= Impresora y Spooler ================= */
function printerLab(el, onComplete){
  let spooler='running', queue=[
    {doc:'Factura-1042.pdf',user:'ana.ventas',pages:3,st:'Error: atascado'},
    {doc:'Etiquetas-almacen.docx',user:'luis.almacen',pages:12,st:'En espera'},
    {doc:'Contrato-firmado.pdf',user:'maria.conta',pages:6,st:'En espera'}];
  el.innerHTML=`<div class="mission"><b>Misión:</b> La impresora de Ventas no imprime y la cola está congelada con un trabajo en error. Recupera el servicio sin perder los trabajos válidos de la cola.</div>
  <div class="win"><div class="win-bar">🖨️ HP LaserJet Ventas — Cola de impresión<span class="dots"><i style="background:#f5c15c"></i><i style="background:#4ade9e"></i><i style="background:#f2788a"></i></span></div>
  <div class="win-body">
    <div class="svc"><span style="font-size:20px">⚙️</span><div style="flex:1"><b>Print Spooler</b> <span class="pill" id="spState"></span><div class="small muted">Servicio de cola de impresión de Windows</div></div>
      <button class="btn ghost small" id="spStop">Detener</button>
      <button class="btn ghost small" id="spStart">Iniciar</button></div>
    <h3>Cola de trabajos</h3><div id="prQueue"></div>
    <div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap">
      <button class="btn" id="prTest">Imprimir página de prueba</button>
      <button class="btn ghost" id="prPurge">Purgar trabajo en error</button>
    </div><div id="prFb"></div>
  </div></div>`;
  const q=el.querySelector('#prQueue'), fb=el.querySelector('#prFb'), st=el.querySelector('#spState');
  function render(){
    st.textContent=spooler==='running'?'En ejecución':'Detenido';
    st.className='pill '+(spooler==='running'?'ok':'bad');
    q.innerHTML=queue.length?queue.map(j=>`<div class="queue-item"><span>📄</span><div style="flex:1"><b>${j.doc}</b><div class="small muted">${j.user} · ${j.pages} págs.</div></div><span class="pill ${j.st.includes('Error')?'bad':j.st==='Imprimiendo'?'acc':'warn'}">${j.st}</span></div>`).join('')
      :'<p class="muted">Cola vacía.</p>';
  }
  el.querySelector('#spStop').onclick=()=>{spooler='stopped';render();fb.innerHTML='<div class="feedback">Spooler detenido. Ahora puedes purgar el trabajo corrupto sin que la cola lo reintente.</div>';};
  el.querySelector('#spStart').onclick=()=>{spooler='running';render();
    if(!queue.some(j=>j.st.includes('Error'))) fb.innerHTML='<div class="feedback good">Spooler en ejecución y cola limpia. Imprime la página de prueba para validar.</div>';
    else fb.innerHTML='<div class="feedback bad">Arrancaste el Spooler con el trabajo corrupto aún en cola: vuelve a atascarse. Detén, purga, inicia.</div>';};
  el.querySelector('#prPurge').onclick=()=>{
    if(spooler==='running'){fb.innerHTML='<div class="feedback bad">Con el Spooler en ejecución el trabajo en error no se deja purgar. Detén el servicio primero.</div>';return;}
    queue=queue.filter(j=>!j.st.includes('Error'));render();
    fb.innerHTML='<div class="feedback">Trabajo corrupto purgado. Los trabajos válidos se conservan. Inicia el Spooler.</div>';};
  el.querySelector('#prTest').onclick=()=>{
    if(spooler!=='running'){fb.innerHTML='<div class="feedback bad">El Spooler está detenido: nada puede imprimir.</div>';return;}
    if(queue.some(j=>j.st.includes('Error'))){fb.innerHTML='<div class="feedback bad">La cola sigue bloqueada por el trabajo en error. Detén Spooler → purga → inicia → prueba.</div>';return;}
    queue.forEach(j=>j.st='Imprimiendo');render();
    setTimeout(()=>{queue=[];render();
      fb.innerHTML='<div class="feedback good"><b>✔ Página de prueba OK y cola drenada.</b> Ticket: “Cola bloqueada por trabajo corrupto; se detuvo Spooler, se purgó, se reinició servicio y se validó con página de prueba.”</div>';
      onComplete();},700);};
  render();
}

/* ================= Topología de red ================= */
function networkLab(el, onComplete){
  const nodes={
    pc:{icon:'💻',name:'PC Ventas',detail:'192.168.1.74/24 · Gateway 192.168.1.1 · DNS 192.168.1.1',st:'ok'},
    sw:{icon:'🔀',name:'Switch planta 2',detail:'24 puertos · VLAN 10 Ventas · Sin respuesta desde 23:41',st:'down'},
    router:{icon:'📡',name:'Router / Gateway',detail:'192.168.1.1 · NAT · DHCP activo',st:'ok'},
    srv:{icon:'🗄️',name:'srv-files',detail:'192.168.1.20 · SMB 445 OK',st:'ok'},
    internet:{icon:'🌐',name:'Internet',detail:'Enlace principal 300 Mbps · latencia 18 ms',st:'ok'}};
  let sel=null, answered=false;
  el.innerHTML=`<div class="mission"><b>Misión:</b> Toda la planta 2 perdió red a las 23:41, pero planta 1 navega. Toca cada nodo, localiza el punto de falla y elige la acción correcta.</div>
  <div class="win"><div class="win-bar">🕸️ Topología — Oficina central<span class="dots"><i style="background:#f5c15c"></i><i style="background:#4ade9e"></i><i style="background:#f2788a"></i></span></div>
  <div class="win-body">
    <div class="topo">
      ${['pc','sw','router','internet'].map((k,i)=>`${i?`<div class="link ${k==='sw'||(k==='router')?'bad':''}"></div>`:''}<div class="node-box" data-n="${k}"><div style="font-size:26px">${nodes[k].icon}</div><b class="small">${nodes[k].name}</b><div><span class="pill ${nodes[k].st==='down'?'bad':'ok'}">${nodes[k].st==='down'?'CAÍDO':'OK'}</span></div></div>`).join('')}
    </div>
    <div class="topo" style="padding-top:0"><div class="node-box" data-n="srv"><div style="font-size:26px">🗄️</div><b class="small">srv-files</b><div><span class="pill ok">OK</span></div></div><span class="small muted">← conectado al switch de planta 1 (sano)</span></div>
    <div id="netDetail"><p class="muted">Toca un nodo para ver su estado.</p></div>
    <h3>¿Cuál es la acción correcta?</h3><div id="netOpts"></div><div id="netFb"></div>
  </div></div>`;
  const det=el.querySelector('#netDetail');
  el.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{
    el.querySelectorAll('[data-n]').forEach(x=>x.classList.remove('sel')); b.classList.add('sel');
    const n=nodes[b.dataset.n];
    det.innerHTML=`<div class="feedback ${n.st==='down'?'bad':''}"><b>${n.icon} ${n.name}</b> — ${n.detail}</div>`;});
  const opts=shuffle([
    {t:'Reiniciar el router: es el centro de todo',ok:false,fb:'El router responde y planta 1 navega. Reiniciarlo tumba a los sanos.'},
    {t:'Escalar a redes: switch de planta 2 caído desde 23:41, planta 1 sana, alcance = toda la planta 2',ok:true,fb:'Exacto: falla localizada por alcance. Evidencia: hora, planta afectada, resto sano.'},
    {t:'Cambiar el cable de cada PC de planta 2',ok:false,fb:'40 cables no fallan a la vez a las 23:41. El punto común es el switch.'},
    {t:'Pedir a los usuarios que reinicien sus PCs',ok:false,fb:'Reiniciar clientes no revive el switch que los conecta.'}]);
  const box=el.querySelector('#netOpts'), fb=el.querySelector('#netFb');
  box.innerHTML=opts.map((o,i)=>`<button class="opt" data-i="${i}">${o.t}</button>`).join('');
  box.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const o=opts[+b.dataset.i];
    box.querySelectorAll('.opt').forEach(x=>x.disabled=true); b.classList.add(o.ok?'good':'bad');
    fb.innerHTML=`<div class="feedback ${o.ok?'good':'bad'}">${o.ok?'✔ ':'✘ '}${o.fb}</div>`;
    if(o.ok&&!answered){answered=true;onComplete();}});
}

/* ================= WorkShift: turno de Service Desk ================= */
const WORKSHIFT_TICKETS=[
 {id:'INC-1041',title:'Ventas no puede imprimir facturas',user:'ana.ventas',impact:'Área (12 personas)',urgency:'Bloquea facturación',sla:38,
  desc:'La impresora de Ventas no imprime desde las 09:02. Cola con un trabajo en error; el resto de la red funciona.',
  steps:[
   {q:'Primera acción técnica:',opts:[
     {t:'Reiniciar el Print Spooler tras purgar el trabajo corrupto',ok:true},
     {t:'Reinstalar Windows en el PC de Ana',ok:false},
     {t:'Cambiar la contraseña de Ana',ok:false},
     {t:'Escalar a redes sin probar nada',ok:false}]},
   {q:'Prioridad correcta:',opts:[
     {t:'P4: puede esperar a mañana',ok:false},
     {t:'P2: área bloqueada en proceso crítico',ok:true},
     {t:'Sin prioridad hasta que llame el gerente',ok:false},
     {t:'P1: caída de toda la empresa',ok:false}]},
   {q:'Cierre correcto:',opts:[
     {t:'Cerrar con “resuelto”',ok:false},
     {t:'Validar página de prueba con Ana y documentar causa/acción',ok:true},
     {t:'Cerrar y que reabra si sigue',ok:false},
     {t:'Pasarlo a otro turno sin nota',ok:false}]}]},
 {id:'INC-1042',title:'Cuenta bloqueada por tercera vez hoy',user:'luis.almacen',impact:'1 usuario',urgency:'Bloquea su trabajo',sla:52,
  desc:'Luis cambió su contraseña ayer. Hoy su cuenta se bloqueó tres veces; desbloquean y vuelve a caer.',
  steps:[
   {q:'Causa más probable:',opts:[
     {t:'El monitor está fallando',ok:false},
     {t:'Un dispositivo reintenta con la clave anterior',ok:true},
     {t:'El dominio se cayó',ok:false},
     {t:'Falta RAM en su PC',ok:false}]},
   {q:'Acción correcta:',opts:[
     {t:'Desbloquear en bucle cada vez que llame',ok:false},
     {t:'Desactivar la política de bloqueo',ok:false},
     {t:'Localizar el origen, actualizar la credencial guardada y desbloquear',ok:true},
     {t:'Crear otra cuenta y borrar la suya',ok:false}]},
   {q:'Nota del ticket:',opts:[
     {t:'“Desbloqueado otra vez”',ok:false},
     {t:'Origen, intentos, acción y validación de inicio de sesión',ok:true},
     {t:'“Era culpa del usuario”',ok:false},
     {t:'Sin nota, fue rápido',ok:false}]}]},
 {id:'INC-1043',title:'Planta 2 sin red',user:'supervisor.planta2',impact:'Planta completa (40 personas)',urgency:'Producción detenida',sla:14,
  desc:'Desde las 23:41 nadie en planta 2 tiene red. Planta 1 navega y el servidor de archivos responde.',
  steps:[
   {q:'Interpretación del alcance:',opts:[
     {t:'40 cables fallaron a la vez',ok:false},
     {t:'Punto común de planta 2: probablemente su switch',ok:true},
     {t:'Internet del proveedor cayó para todos',ok:false},
     {t:'Cada PC necesita reinicio',ok:false}]},
   {q:'Prioridad y SLA:',opts:[
     {t:'P1: impacto total de planta, producción detenida',ok:true},
     {t:'P3: se revisa en horario de oficina',ok:false},
     {t:'P4: sin impacto',ok:false},
     {t:'Sin SLA por ser de noche',ok:false}]},
   {q:'Escalación a redes incluye:',opts:[
     {t:'“No hay red, revisen”',ok:false},
     {t:'Hora de inicio, alcance, qué sigue sano y pruebas realizadas',ok:true},
     {t:'Solo el nombre del supervisor',ok:false},
     {t:'Tu opinión sobre el turno anterior',ok:false}]}]},
 {id:'REQ-1044',title:'Acceso a carpeta de Contabilidad',user:'maria.conta',impact:'1 usuario',urgency:'Necesita cerrar el mes',sla:240,
  desc:'María, nueva en Contabilidad, necesita acceso a \\\\srv-files\\Contabilidad como el resto de su equipo.',
  steps:[
   {q:'Forma correcta de dar acceso:',opts:[
     {t:'Permiso directo con control total a María',ok:false},
     {t:'Añadirla al grupo GG_Conta_RW con aprobación de su jefatura',ok:true},
     {t:'Compartir la sesión de una compañera',ok:false},
     {t:'Copiar la carpeta a un USB',ok:false}]},
   {q:'Tipo de ticket:',opts:[
     {t:'Incidente P1',ok:false},
     {t:'Solicitud de servicio (acceso nuevo)',ok:true},
     {t:'Problema raíz',ok:false},
     {t:'Cambio de emergencia',ok:false}]},
   {q:'Antes de cerrar:',opts:[
     {t:'Nada, ya está en el grupo',ok:false},
     {t:'María valida que abre la carpeta; documentas grupo y aprobador',ok:true},
     {t:'Borras el ticket',ok:false},
     {t:'Le das también acceso a Ventas por si acaso',ok:false}]}]}
];
function workshiftLab(el, onComplete){
  let current=null, step=0, score=0, answered=0, timer=null, slaLeft=0;
  el.innerHTML=`<div class="mission"><b>Turno WorkShift:</b> atiende la cola. Cada ticket tiene SLA en cuenta atrás y pasos con opciones <b>barajadas</b>: clicar siempre la primera opción no gana. Prioriza, actúa y documenta.</div>
  <div class="card" style="margin-top:16px"><h3 style="margin-top:0">Cola entrante</h3>
  <table><thead><tr><th>Ticket</th><th>Asunto</th><th>Impacto</th><th>SLA</th><th></th></tr></thead>
  <tbody>${WORKSHIFT_TICKETS.map((t,i)=>`<tr class="ticket-row"><td class="mono">${t.id}</td><td><b>${t.title}</b><div class="small muted">${t.user} · ${t.urgency}</div></td><td>${t.impact}</td><td class="sla ${t.sla<30?'bad':t.sla<90?'warn':'ok'}">${t.sla} min</td><td><button class="btn ghost small" data-open="${i}">Atender</button></td></tr>`).join('')}</tbody></table>
  <div id="wsArea"></div></div>`;
  const area=el.querySelector('#wsArea');
  function openTicket(i){
    current=WORKSHIFT_TICKETS[i]; step=0; slaLeft=current.sla*60;
    clearInterval(timer);
    timer=setInterval(()=>{slaLeft=Math.max(0,slaLeft-1);const s=el.querySelector('#wsSla');if(s)s.textContent=`SLA restante ${String(Math.floor(slaLeft/60)).padStart(2,'0')}:${String(slaLeft%60).padStart(2,'0')}`;},1000);
    renderStep();
  }
  function renderStep(){
    if(step>=current.steps.length){
      clearInterval(timer);
      const total=WORKSHIFT_TICKETS.reduce((a,t)=>a+t.steps.length,0);
      area.innerHTML=`<div class="feedback good"><b>✔ Ticket ${current.id} atendido.</b> Aciertos del turno: ${score}/${answered} pasos. ${answered>=total?'Turno completo: cola atendida.':`Te quedan ${WORKSHIFT_TICKETS.length-1} tickets en cola.`}</div>`;
      if(answered>=total) onComplete(score,total);
      return;
    }
    const s=current.steps[step], opts=shuffle(s.opts);
    area.innerHTML=`<div style="border-top:1px solid var(--border);margin-top:18px;padding-top:16px">
      <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px"><b class="mono">${current.id}</b><span class="sla warn" id="wsSla"></span></div>
      <h3 style="margin:8px 0 4px">${current.title}</h3><p class="muted">${current.desc}</p>
      <p style="margin-top:14px"><b>Paso ${step+1}/${current.steps.length}.</b> ${s.q}</p>
      <div id="wsOpts">${opts.map((o,i)=>`<button class="opt" data-i="${i}">${o.t}</button>`).join('')}</div>
      <div id="wsFb"></div></div>`;
    const fb=area.querySelector('#wsFb');
    area.querySelectorAll('#wsOpts .opt').forEach(b=>b.onclick=()=>{
      const o=opts[+b.dataset.i]; answered++; if(o.ok)score++;
      area.querySelectorAll('#wsOpts .opt').forEach(x=>x.disabled=true);
      b.classList.add(o.ok?'good':'bad');
      fb.innerHTML=`<div class="feedback ${o.ok?'good':'bad'}">${o.ok?'✔ Correcto.':'✘ No es la mejor acción.'} <button class="btn small" id="wsNext" style="margin-left:10px">Siguiente paso</button></div>`;
      fb.querySelector('#wsNext').onclick=()=>{step++;renderStep();};
    });
  }
  el.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openTicket(+b.dataset.open));
}
/* Prueba automática: estrategia "siempre la primera opción" tras barajar.
   Debe quedar muy por debajo de aprobar. */
window.__workshiftFirstOptionTest=function(rounds){
  rounds=rounds||200; let wins=0,total=0;
  for(let r=0;r<rounds;r++) WORKSHIFT_TICKETS.forEach(t=>t.steps.forEach(s=>{total++; if(shuffle(s.opts)[0].ok)wins++;}));
  return {estrategia:'siempre primera opción',aciertos:wins,total,pct:+(100*wins/total).toFixed(1),aprueba:(100*wins/total)>=70};
};

/* ================= Customer LAB (chat) ================= */
const CUSTOMER_CASES=[
 {id:'cuenta-bloqueada',title:'Cuenta bloqueada',lang:'ES',who:'Ana · Ventas',
  turns:[
   {them:'Hola, no puedo entrar a mi cuenta, dice que está bloqueada y tengo que facturar ya 😖',tr:'',opts:[
     {t:'Hola Ana, soy Maick de soporte. Te ayudo ahora: ¿cambiaste tu contraseña recientemente?',ok:true},
     {t:'Eso no es conmigo, llama a otro número.',ok:false},
     {t:'Pásame tu contraseña y entro yo.',ok:false}]},
   {them:'Sí, la cambié ayer. En el PC entraba bien hasta hoy.',opts:[
     {t:'Probablemente tu móvil sigue intentando con la clave anterior. Lo reviso y te desbloqueo.',ok:true},
     {t:'Entonces formatea el PC.',ok:false},
     {t:'Espera a mañana, se arregla solo.',ok:false}]},
   {them:'¡Ya entró! ¿Qué hago para que no pase otra vez?',opts:[
     {t:'Actualiza la contraseña en tu móvil y en Teams; si vuelve, me escribes con la hora exacta.',ok:true},
     {t:'Nada, cruza los dedos.',ok:false},
     {t:'No cambies nunca más la contraseña.',ok:false}]}]},
 {id:'impresora',title:'Impresora que no imprime',lang:'PT',who:'Carlos · Almacém',
  turns:[
   {them:'Bom dia, a impressora do armazém parou de imprimir e tenho etiquetas para hoje.',tr:'Buenos días, la impresora del almacén dejó de imprimir y tengo etiquetas para hoy.',opts:[
     {t:'Bom dia, Carlos. Vou verificar a fila de impressão agora. É só você ou todo o armazém?',ok:true},
     {t:'Compra outra impressora.',ok:false},
     {t:'Reinicia tudo e me liga depois.',ok:false}]},
   {them:'É todo o armazém. Na fila tem um trabalho com erro desde cedo.',tr:'Es todo el almacén. En la cola hay un trabajo con error desde temprano.',opts:[
     {t:'Entendido: vou parar o Spooler, limpar o trabalho com erro e reiniciar o serviço.',ok:true},
     {t:'Apaga a fila inteira sem olhar.',ok:false},
     {t:'Isso é problema da rede, tchau.',ok:false}]},
   {them:'Voltou a imprimir! Obrigado.',tr:'¡Volvió a imprimir! Gracias.',opts:[
     {t:'Ótimo! Vou registrar a causa no chamado. Se travar de novo, anote a hora e me avise.',ok:true},
     {t:'De nada, não me ligue mais.',ok:false},
     {t:'Da próxima vez imprime em casa.',ok:false}]}]},
 {id:'phishing',title:'Correo sospechoso',lang:'ES',who:'María · Contabilidad',
  turns:[
   {them:'Me llegó un correo de “soporte” pidiendo mi clave urgente o me bloquean la cuenta. ¿Lo respondo?',opts:[
     {t:'No lo respondas ni hagas clic. Suena a phishing: repórtalo con el botón de correo sospechoso.',ok:true},
     {t:'Sí, responde rápido antes de que te bloqueen.',ok:false},
     {t:'Reenvíalo a todo el equipo para avisar.',ok:false}]},
   {them:'El remitente dice soporte@micros0ft-seguridad.com. ¿Eso es de Microsoft?',opts:[
     {t:'No: el dominio es falso (micros0ft con cero). Microsoft no pide claves por correo.',ok:true},
     {t:'Sí, parece oficial.',ok:false},
     {t:'Da igual el dominio si el logo se ve bien.',ok:false}]},
   {them:'Ya lo reporté. ¿Y si alguien ya hizo clic?',opts:[
     {t:'Que avise de inmediato: cambiamos su clave, revisamos sesiones y lo escalamos a seguridad.',ok:true},
     {t:'Que no diga nada.',ok:false},
     {t:'Que formatee y listo, sin avisar.',ok:false}]}]}
];
function customerLab(el, onComplete){
  let current=null, turn=0, score=0;
  el.innerHTML=`<div class="mission"><b>Customer LAB:</b> atiende usuarios por chat en ES/PT. Elige la respuesta profesional: saluda, diagnostica, resuelve y cierra con siguiente paso. Nunca pidas contraseñas.</div>
  <div class="tabs">${CUSTOMER_CASES.map((c,i)=>`<button class="tab" data-case="${i}">${c.title} (${c.lang})</button>`).join('')}</div>
  <div id="custArea"></div>`;
  const area=el.querySelector('#custArea');
  function start(i){
    current=CUSTOMER_CASES[i]; turn=0; score=0;
    area.innerHTML=`<div class="chat"><div class="chat-head"><div class="avatar">${current.who[0]}</div>
      <div><b>${current.who}</b><div class="small muted">en línea · caso: ${current.title}</div></div></div>
      <div class="chat-body" id="custBody"></div><div class="chat-opts" id="custOpts"></div></div>`;
    nextTurn();
  }
  function addMsg(text,me,tr){
    const body=area.querySelector('#custBody'), d=document.createElement('div');
    d.className='msg '+(me?'me':'them'); d.innerHTML=esc(text)+(tr?`<span class="tr">${esc(tr)}</span>`:'');
    body.appendChild(d); body.scrollTop=body.scrollHeight;
  }
  function nextTurn(){
    const optsBox=area.querySelector('#custOpts');
    if(turn>=current.turns.length){
      const pct=Math.round(100*score/current.turns.length);
      optsBox.innerHTML=`<div class="feedback ${pct>=66?'good':'bad'}"><b>Caso cerrado: ${score}/${current.turns.length} respuestas profesionales (${pct}%).</b> ${pct>=66?'Atención aprobada.':'Repite el caso buscando: saludo + diagnóstico + cierre con siguiente paso.'}</div>`;
      if(pct>=66) onComplete(current.id,pct);
      return;
    }
    const t=current.turns[turn];
    addMsg(t.them,false,t.tr);
    const opts=shuffle(t.opts);
    optsBox.innerHTML=`<div class="small muted" style="margin-bottom:4px">Tu respuesta:</div>`+opts.map((o,i)=>`<button class="opt" data-i="${i}">${o.t}</button>`).join('');
    optsBox.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{
      const o=opts[+b.dataset.i]; if(o.ok)score++;
      addMsg(o.t,true); turn++; optsBox.innerHTML='<p class="muted small">Escribiendo…</p>';
      setTimeout(nextTurn,650);
    });
  }
  el.querySelectorAll('[data-case]').forEach(b=>b.onclick=()=>start(+b.dataset.case));
  start(0);
}

/* ================= NOC Live Incident ================= */
function nocLab(el, onComplete){
  const steps=[
   {clock:'23:41',title:'Alerta: sw-planta2 sin respuesta ICMP',body:'Zabbix marca PROBLEM (Alta). Planta 2 completa sin red; planta 1 normal. El gráfico de latencia saltó a las 23:41.',
    opts:[{t:'Validar alcance: ping al switch, revisar si planta 1 sigue sana y correlacionar eventos de la misma hora',ok:true},
          {t:'Reiniciar el router principal de inmediato',ok:false},
          {t:'Reconocer la alerta y seguir mirando el panel',ok:false}]},
   {clock:'23:44',title:'Validación',body:'Ping al switch: sin respuesta. Router y srv-files responden. AP de planta 2 degradado (cuelga de ese switch).',
    opts:[{t:'Concluir raíz probable en sw-planta2 y preparar escalación a redes con evidencia',ok:true},
          {t:'Declarar caída del proveedor de internet',ok:false},
          {t:'Pedir a 40 usuarios que reinicien sus PCs',ok:false}]},
   {clock:'23:47',title:'Comunicación',body:'Producción pregunta cuánto falta. Aún no hay causa física confirmada (¿energía, hardware, enlace?).',
    opts:[{t:'Comunicar impacto, hora de inicio, que redes ya está escalado y próxima actualización en 15 min',ok:true},
          {t:'Prometer que en 5 minutos está resuelto',ok:false},
          {t:'No decir nada hasta resolver',ok:false}]},
   {clock:'00:05',title:'Redes confirma: fuente del switch muerta',body:'Se cambia la fuente, el switch levanta y los hosts vuelven. Zabbix pasa a OK.',
    opts:[{t:'Verificar servicios con usuarios clave, cerrar con línea de tiempo y lección aprendida',ok:true},
          {t:'Cerrar el incidente sin validar con nadie',ok:false},
          {t:'Borrar las alertas del historial',ok:false}]}];
  let i=0,score=0;
  el.innerHTML=`<div class="mission"><b>NOC Live Incident:</b> incidente en vivo, paso a paso con reloj. Decide como analista NOC N1: validar, correlacionar, escalar, comunicar y cerrar con evidencia.</div><div id="nocArea"></div>`;
  const area=el.querySelector('#nocArea');
  function render(){
    if(i>=steps.length){
      area.innerHTML=`<div class="card"><h3 style="margin-top:0">Incidente cerrado · ${score}/${steps.length} decisiones correctas</h3>
      <table><thead><tr><th>Hora</th><th>Evento</th></tr></thead><tbody>
      <tr><td class="mono">23:41</td><td>Alerta sw-planta2 (Zabbix, severidad Alta)</td></tr>
      <tr><td class="mono">23:44</td><td>Validación y correlación: raíz en planta 2</td></tr>
      <tr><td class="mono">23:47</td><td>Escalación a redes + comunicación a producción</td></tr>
      <tr><td class="mono">00:05</td><td>Causa: fuente del switch. Servicio restaurado y validado</td></tr></tbody></table>
      <div class="feedback good" style="margin-top:14px">Lección aprendida: switch sin redundancia de fuente = punto único de falla de planta. Propuesta: fuente redundante o switch de respaldo y alerta de energía.</div></div>`;
      onComplete(score,steps.length); return;
    }
    const s=steps[i], opts=shuffle(s.opts);
    area.innerHTML=`<div class="card"><div style="display:flex;gap:12px;align-items:center"><span class="pill bad mono">${s.clock}</span><h3 style="margin:0">${s.title}</h3></div>
    <p class="muted" style="margin-top:10px">${s.body}</p>
    <div id="nocOpts">${opts.map((o,j)=>`<button class="opt" data-j="${j}">${o.t}</button>`).join('')}</div><div id="nocFb"></div></div>`;
    const fb=area.querySelector('#nocFb');
    area.querySelectorAll('#nocOpts .opt').forEach(b=>b.onclick=()=>{
      const o=opts[+b.dataset.j]; if(o.ok)score++;
      area.querySelectorAll('#nocOpts .opt').forEach(x=>x.disabled=true);
      b.classList.add(o.ok?'good':'bad');
      fb.innerHTML=`<div class="feedback ${o.ok?'good':'bad'}">${o.ok?'✔ Decisión correcta.':'✘ Esa acción empeora o retrasa el incidente.'} <button class="btn small" id="nocNext" style="margin-left:10px">Continuar</button></div>`;
      fb.querySelector('#nocNext').onclick=()=>{i++;render();};
    });
  }
  render();
}

return {cmd:cmdLab, ps:psLab, linux:linuxLab, taskmgr:taskmgrLab, ad:adLab,
        monitor:monitorLab, printer:printerLab, network:networkLab,
        workshift:workshiftLab, customer:customerLab, noc:nocLab, shuffle};
})();
