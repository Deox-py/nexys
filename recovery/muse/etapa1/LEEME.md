# NExys V14 — Etapa 1.2: lección modelo redes/IP/DNS/DHCP (corrección pedagógica)

Etapa 0 aprobada con observaciones por Violet; Etapa 1 autorizada (una sola lección modelo, sin migrar las otras 40).

## Abrir la demostración
Descomprime el ZIP y abre `demo/index.html` en el navegador (doble clic). No necesita servidor ni internet.

## Contenido
- `validador/validar_exportacion.py` — validador corregido (pares ES/PT, `correct` en rango, correspondencia quiz↔enLecciones).
- `tests/regresiones_validador.py` — regresiones reproducibles (antes exit 0 → ahora exit 1 en los 3 defectos).
- `modelo/leccion-modelo.json` — modelo de datos independiente de WebView/DOM (contenido/presentación/simulación/evaluación/progreso separados).
- `modelo/registro-ids.json` — IDs estables asignados sin modificar la exportación original.
- `demo/` — demostración autónoma ES/PT con simulador causal DHCP/DNS/gateway (`sim.js`) y motor de evaluación con evidencias registradas (`evaluacion.js`), ambos JS puro sin DOM.
- `tests/test_etapa1.js` — 48 aserciones Node sin dependencias.
- `docs/` — especificación, modelo de datos, estados/transiciones, decisiones/limitaciones, criterios de aceptación e informe para Violet.

## Verificar
```bash
python3 validador/validar_exportacion.py <nexys-contenido-academico-2026-12-17.json>
python3 tests/regresiones_validador.py
node tests/test_etapa1.js
node tests/test_etapa1_1.js
node tests/test_etapa1_2.js
python3 tests/test_layout_repo.py
node tests/verificar_paridad.js
node tests/smoke_demo.js
```
La exportación original permanece intacta (SHA256 2c6b354de75b73611b09ccb2ff07d0980a42536d24fff3a678ab65f41eaef210).
