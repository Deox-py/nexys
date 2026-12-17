# Informe para Violet — NExys V14 Etapa 1 (lección modelo `cero-internet`)

Fecha: 2026-12-17 · Alcance: Fase B, Etapa 1. Sin GitHub, sin ZIP, sin tocar
`validador/` ni `tests/regresiones*` (otro agente; aparecieron en el árbol
durante el trabajo y no fueron modificados).

## Implementado
- **Modelo** `modelo/leccion-modelo.json` (56 KB): claves
  `meta / contenido / presentacion / simulacion / evaluacion / progreso`,
  independiente de WebView/DOM. Original conservado verbatim y citado con
  `sourceLessonId: "cero-internet"` (2 secciones, diagramTitle, 4 nodos,
  5 pasos, 4 preguntas); apoyo `osi` y `subnetting` citado en `meta.apoyo`.
  Teoría nueva progresiva: 5 secciones (IP/máscara, gateway, DHCP/DORA,
  DNS, diagnóstico ordenado) + 5 errores frecuentes + glosario.
- **IDs** `modelo/registro-ids.json`: 22 entidades según
  `nexys-v14-etapa0/IDENTIFICADORES.md`; `cero-internet` conservado,
  `sec-cero-internet-01..07`, `q-cero-internet-01..08`, 5 `comp-*`,
  `sim-dhcp-dns-gateway`, `diag-cero-internet-sim`. Original no reescrito.
- **Simulación** `demo/sim.js` (236 líneas, JS puro sin DOM, exportable a
  Node): DORA completo; apagar DHCP no quita concesión vigente; T1=50%
  unicast, T2=87.5% rebind broadcast, expiración→APIPA 169.254.73.20/16
  sin gateway/DNS con reintento; DNS caído (ping IP ok, nombre falla);
  gateway caído (LAN ok, internet no); `ipconfig`/`ping`/`nslookup` según
  estado; `diagnose()` para retroalimentación razonada.
- **Demo** `demo/index.html` + `app.js` (420 líneas): autónoma sin
  servidor/CDN, Graphite Lavender oscuro violeta/azul, responsive, selector
  ES/PT, 6 objetivos (Comprender→Dominar, no plantilla rígida), diagrama
  interactivo PC—DHCP/DNS—Gateway—Internet con estado vivo y viaje de un
  clic, reloj acelerado con barra de lease y marcas T1/T2, terminal con
  comandos, práctica guiada con 3 pistas progresivas, práctica autónoma
  aleatoria sin pistas (DNS/gateway/APIPA/sana), ticket con rúbrica /7 y
  evaluación por 5 competencias con evidencia (sin XP).
- **Tests** `tests/test_etapa1.js` (Node, sin dependencias).
- **Docs**: ESPECIFICACION, MODELO-DATOS, ESTADOS-TRANSICIONES,
  DECISIONES-LIMITACIONES, CRITERIOS-ACEPTACION y este informe.

## Evidencias / pruebas (exactas)
- `node tests/test_etapa1.js` → **48 pasan, 0 fallan (48 aserciones)**:
  DORA ordenado, concesión sobrevive a caída DHCP, T1/T2/expiración→APIPA,
  renovación T1 y rebind T2 exitosos, recuperación desde APIPA, DNS≠IP,
  gateway/LAN, paridad ES/PT (**219 pares {es,pt}, 0 incompletos**), IDs
  únicos/estables/formato, evaluación (correct en rango, competencias con
  criterios/evidencias, mapeo pregunta→competencia), SHA fuente.
- `node --check` OK en `demo/sim.js`, `demo/app.js`, `tests/test_etapa1.js`.
- Smoke test con stub DOM mínimo (Node): render ES 10 006 bytes con las
  6 secciones, botón Conectar produce IP 192.168.1.50 y log DHCP_ACK en
  terminal, cambio ES→PT→ES correcto.
- SHA256 del original antes y después:
  `2c6b354de75b73611b09ccb2ff07d0980a42536d24fff3a678ab65f41eaef210` (intacto).

## Errores encontrados
- Ninguno en tests. Durante el desarrollo no hubo fallos que corregir en la
  lógica; el único ajuste fue de diseño: DNS y gateway comparten
  192.168.1.1 (router doméstico) pero se apagan por separado, por lo que
  con gateway caído `nslookup` sigue respondiendo (documentado y testeado).

## Limitaciones
- Sin jsdom ni navegador headless en el entorno: **falta prueba en navegador
  real** (layout, clics, responsive visual). Verificación hecha: sintaxis,
  tests de lógica y stub DOM.
- Simplificaciones didácticas: lease 120 s simulados, un cliente/servidor,
  sin relay/options avanzadas, DNS sin caché/TTL detallado (solo mención),
  sin IPv6/NAT/latencia. Detalle en DECISIONES-LIMITACIONES.md.
- La demo incrusta el contenido visible (file:// bloquea fetch del JSON):
  riesgo de deriva modelo↔demo si se edita uno sin el otro.
- Progreso de la demo solo en memoria; esquema persistente definido, no
  implementado. Rúbrica de ticket automática por heurística.

## Cambios vs original
- Se conserva todo el contenido de `cero-internet`; se añade teoría
  progresiva (máscara, gateway, DORA/T1/T2/APIPA en profundidad, DNS,
  diagnóstico con comandos), simulador, prácticas, ticket y competencias.
- Las 4 preguntas originales se mantienen; se suman 4 autónomas sobre
  concesión/T1, DNS y gateway. Ninguna funcionalidad original eliminada.
- `practice: "cero-internet"` del original se materializa como
  `sim-dhcp-dns-gateway`.

## Pendiente (fuera de esta etapa)
1. Prueba visual en navegador real / WebView.
2. Persistencia de progreso según esquema y migración de más lecciones.
3. Decidir si la demo debe cargar el JSON (servidor local) para eliminar la
   duplicación de contenido.

---

# Etapa 1.1 — Corrección pedagógica obligatoria (auditoría de Violet sobre 72488e2)

Violet reprodujo las 48 pruebas y las 7 regresiones, y encontró dos P0 con
pruebas negativas independientes. Esta entrega los corrige sin tocar la
exportación original, `main`, Codex V13.1 ni las otras 40 lecciones.

## P0-1 · Evaluación de tickets (antes: 7/7 con relleno+ping+dns; 5/7 sin evidencias)
- Nuevo motor puro `demo/evaluacion.js` (sin DOM, Node+navegador): la
  evidencia es el **registro de comandos ejecutados en el intento actual**
  y sus resultados (`recordCommand`), nunca texto libre autodeclarado. El
  campo de evidencias de la demo es de solo lectura y se rellena solo.
- Coherencia por incidente: p. ej. DNS exige IP válida/ping por IP OK +
  nslookup o ping por nombre fallando; gateway exige LAN OK + gateway/IP
  externa fallando; APIPA exige ipconfig 169.254 + fallo de ruta.
- Anti-relleno: diversidad léxica, palabra dominante, bigramas repetidos y
  relleno conocido; la causa debe coincidir con el incidente, citar
  evidencia realmente registrada (citar evidencia inventada se rechaza) y
  las negaciones no cuentan como evidencia OK («no resuelve» ≠ resuelve).
- **Puertas duras**: sin evidencias registradas, con evidencia incoherente
  o sin verificación posterior (comando OK tras aplicar la corrección) el
  ticket **no aprueba aunque el resto sume 7/7**. La rúbrica /7 se conserva
  como desglose, no como compensación.

## P0-2 · Práctica autónoma (antes: acreditar probando opciones sin comandos)
- Sin investigación previa registrada el envío se **bloquea** (no cierra el
  intento ni revela nada) indicando completar el diagnóstico ordenado.
- Justificación obligatoria validada contra la evidencia del intento.
- **Un solo envío** cierra el intento; no hay retroalimentación opción a
  opción. Si falla, **no se revela la causa** y la siguiente variante es un
  incidente distinto (`nextIncident`), para no reintentar conociendo la
  respuesta. Segundo envío sobre el mismo intento no acredita.
- Pedir pista marca **práctica asistida**: puede completarse, no acredita
  competencia y toca otro incidente para demostrar autonomía.
- Durante la evaluación autónoma (y el ticket) se **ocultan los
  interruptores de avería** DHCP/DNS/gateway y el estado del diagrama.

## P1 · Calidad técnica
- `tests/regresiones_validador.py`: la ruta por defecto del JSON ya no
  depende de `~/workspace`; busca junto al repo (`recovery/muse/`,
  `recovery/muse/etapa0/`) y luego en el workspace. Verificado simulando
  el layout del repo en un directorio limpio.
- `tests/verificar_paridad.js`: compara modelo canónico vs contenido
  incrustado en la demo (preguntas ES/PT/opciones/correct/explicación/
  competencia, competencias, títulos de teoría, pesos de rúbrica, valores
  del simulador). Al estrenarla detectó **20 divergencias reales** de
  redacción demo↔modelo; la demo se sincronizó desde el modelo y ahora da
  **60 comparaciones exactas OK**; una mutación de una palabra la hace
  fallar (exit 1), demostrado.
- Terminal ES/PT: `sim.js` acepta idioma en `ipconfig`/`ping`/`nslookup`
  con tabla de cadenas de paridad completa (34 claves ES = 34 PT); la demo
  pasa el idioma activo. Antes la terminal respondía siempre en español.
- Modelo: `evaluacion.reglasEtapa11` documenta las reglas (224 pares
  ES/PT, 0 incompletos) y `versionModelo: v14-etapa1.1`.

## Pruebas (comandos reproducibles, desde la raíz de la etapa o del repo)
```bash
node tests/test_etapa1.js            # 48 pasan, 0 fallan (las de la Etapa 1)
node tests/test_etapa1_1.js          # 33 pasan, 0 fallan (negativas P0/P1)
node tests/verificar_paridad.js      # PARIDAD MODELO<->DEMO: OK (60)
node tests/smoke_demo.js             # Smoke demo: 11 pasan, 0 fallan
python3 tests/regresiones_validador.py   # REGRESIONES: OK (7 casos)
```
`test_etapa1_1.js` incluye la lógica anterior de 72488e2 y demuestra el
antes/después en la misma corrida: relleno+ping+dns = 7/7 antes, no
aprueba ahora; evidencias vacías = 5/7 antes, puerta dura ahora; probar
opciones acreditaba antes, ahora el envío sin evidencia se bloquea y un
fallo cierra sin revelar. Si se revierte la corrección, la suite falla.
El smoke con stub DOM recorre la demo real: autónoma bloqueada sin
comandos, autónoma legítima acreditada, ticket de relleno rechazado,
ticket sin verificación rechazado y ticket legítimo aprobado.

## Limitaciones honestas
- La validación de causa/justificación sigue siendo heurística (conceptos
  de evidencia ES/PT + anti-relleno), no comprensión semántica: un texto
  bien construido pero falso en matices podría pasar; la puerta dura es la
  evidencia registrada, que no se puede falsear desde la UI.
- Verificación visual con Playwright: **no lograda en este entorno**.
  Intentado el 2026-12-17: Playwright 1.66.0 instaló en venv, pero
  `playwright install chromium` agotó 300 s sin respuesta del CDN
  (cdn.playwright.dev, timeouts de 30 s en cada reintento) y el Chromium
  gestionado de Muse no arranca como navegador genérico (política de
  arranque propia). Sin capturas; la verificación de la demo es el smoke
  con stub DOM (11/11) + tests de lógica. Pendiente: navegador real.
- Progreso solo en memoria; sin persistencia (igual que Etapa 1).
- La demo sigue incrustando contenido (file://); la paridad automática es
  ahora la red de seguridad, con alcance declarado en el script.
