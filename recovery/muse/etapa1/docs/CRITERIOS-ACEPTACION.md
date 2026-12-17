# Criterios de aceptación — Etapa 1

| # | Criterio | Evidencia | Estado |
|---|---|---|---|
| 1 | Original intacto (SHA256) y contenido citado con `sourceLessonId` | sha256 verificado antes/después; test de SHA en suite | ✅ |
| 2 | IDs estables según Etapa 0, únicos, en `registro-ids.json` | 22 entidades; tests de unicidad/formato/secuencia | ✅ |
| 3 | Modelo independiente WebView/DOM con las 6 claves pedidas | `modelo/leccion-modelo.json` | ✅ |
| 4 | Paridad ES/PT total (todo `{es,pt}` completo) | test recursivo, 0 incompletos | ✅ |
| 5 | DORA completo y en orden | test + log del simulador | ✅ |
| 6 | Apagar DHCP no quita concesión válida | test dedicado | ✅ |
| 7 | T1=50% unicast, T2=87.5% broadcast, expiración→APIPA sin gw/DNS | tests dedicados | ✅ |
| 8 | DNS caído: ping IP ok, nombre/nslookup fallan | tests dedicados | ✅ |
| 9 | Gateway caído: LAN ok, internet no | tests dedicados | ✅ |
| 10 | Comandos ipconfig/ping/nslookup según estado | `sim.js` + terminal demo | ✅ |
| 11 | Práctica guiada con pistas + autónoma aleatoria sin pistas | demo, sección Resolver | ✅ |
| 12 | Ticket con rúbrica y competencias sin XP | demo + modelo | ✅ |
| 13 | Demo autónoma sin servidor/CDN, responsive, Graphite Lavender | `demo/index.html`+`sim.js`+`app.js` | ✅ |
| 14 | Tests Node sin dependencias en verde | `node tests/test_etapa1.js` → 48/48 | ✅ |
| 15 | Render en navegador real | Playwright sin CDN (300 s timeout); smoke stub DOM 11/11 | ⚠️ pendiente |
| 16 | Ticket no aprobable con relleno ni sin evidencias (P0 Violet) | `test_etapa1_1.js`: antes 7/7 y 5/7, ahora puertas duras | ✅ |
| 17 | Autónoma no acreditable sin investigar ni por descarte (P0 Violet) | envío bloqueado sin evidencia; un envío; fallo sin revelar; pista=asistida | ✅ |
| 18 | Controles de avería ocultos en evaluación autónoma/ticket | `controlsVisible` + smoke demo | ✅ |
| 19 | Paridad modelo↔demo automática | `verificar_paridad.js` 60 OK; mutación exit 1 | ✅ |
| 20 | Terminal ES/PT completa | 34=34 claves; salidas PT testeadas | ✅ |
| 21 | Regresiones ejecutables desde el repo | layout `recovery/muse/` simulado en limpio | ✅ |
