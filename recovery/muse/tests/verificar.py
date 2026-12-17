#!/usr/bin/env python3
"""Verificación de la standalone: archivos, sintaxis JS, rutas, persistencia, barajado."""
import os, re, subprocess, sys
base=os.path.join(os.path.dirname(__file__),'..','source')
ok=True
for f in ['index.html','styles.css','js/app.js','js/data.js','js/labs.js']:
    e=os.path.exists(os.path.join(base,f)); print(('OK ' if e else 'FALTA ')+f); ok&=e
for f in ['js/app.js','js/data.js','js/labs.js']:
    r=subprocess.run(['node','--check',os.path.join(base,f)],capture_output=True,text=True)
    print(('OK sintaxis ' if r.returncode==0 else 'ERROR sintaxis ')+f); ok&=r.returncode==0
app=open(os.path.join(base,'js/app.js'),encoding='utf-8').read()
print('localStorage:', 'localStorage' in app)
print('importador JSON:', 'Importar' in app)
labs=open(os.path.join(base,'js/labs.js'),encoding='utf-8').read()+app
print('barajado opciones:', bool(re.search(r'shuffle|baraj',labs,re.I)))
print('RESULTADO:', 'OK' if ok else 'REVISAR'); sys.exit(0 if ok else 1)
