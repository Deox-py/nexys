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
