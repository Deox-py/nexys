#!/usr/bin/env node
// Genera un HTML único offline de NExys: CSS y JS inline, sin red.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.join(__dirname,'..'),front=path.join(root,'frontend');
const out=process.argv[2]||path.join(root,'dist','NExys-0.3.0-offline.html');
let html=fs.readFileSync(path.join(front,'index.html'),'utf8');
html=html.replace(/<link rel="stylesheet" href="([^"]+)">/g,(m,f)=>`<style>\n${fs.readFileSync(path.join(front,f),'utf8')}\n</style>`);
html=html.replace(/<script src="([^"]+)"><\/script>/g,(m,f)=>`<script>\n${fs.readFileSync(path.join(front,f),'utf8').replace(/<\/script/gi,'<\\/script')}\n</script>`);
const svg=path.join(front,'workstation.svg');
if(fs.existsSync(svg)){const uri='data:image/svg+xml;base64,'+fs.readFileSync(svg).toString('base64');html=html.split('workstation.svg').join(uri);}
if(/<script src=|<link[^>]+href=/.test(html))throw new Error('Quedan referencias externas');
fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,html);
console.log(out,html.length,'bytes','sha256',crypto.createHash('sha256').update(html).digest('hex'));
