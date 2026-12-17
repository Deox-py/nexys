# NExys — Changelog

## 0.3.0 — Verificación y entrega (2026-12-17, Milo)
- Versión sincronizada 0.3.0 en package.json, Cargo.toml, tauri.conf.json, versión visible en Ajustes y comprobaciones del workflow v14-study (MSI/APK).
- HTML offline independiente reproducible: `npm run build:offline` genera `dist/NExys-0.3.0-offline.html` con CSS/JS/SVG inline y sin referencias de red; job `offline-html` en Actions lo genera, verifica y sube con SHA256/COMMIT. Prueba `tests/offline-html.cjs` en npm test.
- Pendiente honesto: verificación visual en navegador real/dispositivo y compilación MSI/APK de esta revisión en Actions.

## 2026-12-17 — V17 adaptativo y V18 empleo (Milo)
- V17: registro por habilidad de intentos, errores, pistas, evidencia, autonomía, fecha y versión (`frontend/adaptive.js`, enganchado en quiz, labs y ayudas); teoría/guiada/autónoma/retención separadas, transferencia solo con caso o versión nuevos y orden barajado determinista.
- Revisiones 1/3/7/14/30 días con repaso temprano tras fallo, sin duplicar premios al restaurar; sesiones 15/30/60/120 (120 = 60 teoría + 45 práctica + 15 portugués) con pausa/reanudar y XP único.
- Recomendación explicada por prioridad (crítico, vencido, fallo, teoría, guiada, siguiente) y preparación por competencia con fallo crítico visible y siguiente ejercicio, en Repaso y Estadísticas.
- V18: hito 50% verificado (10 casos, mínimo 8 y críticas) separado de examen final y entrevista; entrevista PT-BR abierta con repreguntas por dimensión débil, rúbrica diagnóstico/comunicación/evidencia/límites, crítico por pedir senha/MFA y ejemplo solo tras el intento.
- Portafolio Markdown exportable anonimizado y etiquetado como simulaciones, CV PT-BR sin inventar competencias, guía de entrevista y registro local de postulaciones sin enviar datos (`frontend/employment.js`, en Carrera).
- Pruebas nuevas `tests/v17-adaptive.cjs` y `tests/v18-employment.cjs` en `npm test`, suite completa verde.

## V16 — Turno profesional simulado (2026-12-17)
- V16.1 expediente común (`frontend/operations.js`, estado en `s.ops`): 12 estados con transiciones válidas, prioridad razonada impacto×urgencia/alternativa, SLA primera respuesta, evidencias, responsable, próxima revisión; persistencia y recuperación probadas por serialización.
- V16.2 gestión de tickets ERP/VPN guiado (6 campos, datos preservados) y autónomo (registro redactado evaluado por hechos, no literal ni longitud), con evidencia faltante explicada; cerrar exige verificación + confirmación.
- V16.3 WorkShift cola con prioridades evolutivas (SLA vencido recalcula), reloj simulado con pausa, herramientas terminal/monitor/AD/chat sobre el mismo caso, primera respuesta vs resolución separados, entrega PT-BR y rúbrica.
- V16.4 Customer LAB diálogo escrito ES/PT/EN con motor local de intenciones, memoria de hechos, aclaración ante ambigüedad y puntuación empatía/preguntas/precisión/actualización/cierre.
- V16.5 NOC Live WAN/DNS/energía con mismo síntoma y causas distintas, cronología, métricas, cambio reciente, hipótesis, escalamiento y qué prueba/no prueba cada comando (guiado/autónomo).
- V16.6 consecuencias observables: cerrar sin validar bloqueado con error crítico, reiniciar todo/pedir contraseña/borrar logs con consecuencia registrada, recuperación parcial no verificable, reapertura.
- Caso de aceptación probado: 09:05 12 puestos Curitiba, SLA vence 09:20, HTTP 503 reproducible, N2 ERP acepta y sigue abierto, escalamiento erróneo, confirmación y reapertura; repetido con VPN 14:40. Test `tests/v16-operations.cjs` en npm test.
- Pendiente: verificación visual en app real y banco amplio de incidentes.

## V15.4–V15.6 — Contenido, idiomas y diseño (2026-12-17)
- V15.4: 74 preguntas auditadas (correcta más larga 52/74 → 33/74, mediana 1,50× → 1,06×), explicación por elección en 94 preguntas, prácticas barajadas, 4 variantes de transferencia, 10 procedimientos con permiso/impacto/reversión/comprobación, glosario 34 precisado; ping≠disponibilidad de app y escalamiento≠cierre reforzados. Test `tests/v154-content.cjs`.
- V15.5: 37 razonamientos y 9 explicaciones NOC en PT-BR/EN con frase profesional PT y apoyo ES; cobertura EN con `course.ops.js` 77,4% → 100% (921/921); fuentes en `context/FUENTES-TERMINOLOGIA.md`.
- V15.6: navegación canónica Inicio/Ruta/Biblioteca/Labs/WorkShift/Repaso/Carrera/Estadísticas/Ajustes conservando legacy, vista Estadísticas, acción principal, estados texto+icono, táctiles 44px, foco visible, movimiento reducido, contraste ≥4,5:1 verificado en 6 temas, barra inferior sin tapar campo activo. Test `tests/v156-design.cjs`.
- Pendiente: verificación visual en navegador real por Maick/Violet.

## 2026-12-17 — V15.1/V15.2/V15.3: lecciones, tarjetas y diagramas (Milo)
- V15.1: estructura de lección en las 37 (objetivo, prerrequisitos, analogía con límites donde hay contenido específico, funcionamiento, ejemplo laboral, error típico, práctica guiada, caso autónomo, comprobación y resumen) y botones No entendí/Más fácil/Otro ejemplo/Muéstrame cómo funciona solo en 8 lecciones con datos propios, ES/PT/EN, sin XP por explorar.
- V15.2: tarjetas restantes IP privada con rangos límite 172.15–172.32, máscara/prefijo con bloques coloreados y gateway dentro/fuera, MAC/ARP con trama y tabla de vecinos, ping/tracert con pérdidas e ICMP filtrado; predicción, efecto, explicación y enlace a práctica.
- V15.3: diagramas manipulables con TCP establecimiento/cierre separados, OSI con capas participantes y no participantes, quién envía/recibe/qué cambia, avanzar/retroceder/reiniciar y alternativa textual completa.
- Pruebas nuevas v151/v152/v153 en npm test.

## 2026-12-17 — P0.5/P0.6 + piloto V15 redes (Milo)
- Matriz de las 37 competencias en código (`Practices.matrix`): laboratorio, variante, evidencia exigida y estado honesto; 4 con práctica específica y 33 como laboratorio guiado en contexto, sin falsear dominio autónomo ni retención.
- Panel de evidencia en cada lección: estado guiada/autónoma/retención/repaso/crítico, requisito y historial con fecha y motivo.
- Falsas señales cerradas con pruebas: repetir, recargar, importar y cambiar idioma no dan XP; límite 49% sin cinco módulos + evaluación independiente; el repaso no altera exámenes previos; error crítico visible aunque el promedio sea alto.
- Piloto V15: tarjetas interactivas DHCP DORA/APIPA, DNS caché/NXDOMAIN/timeout, subnetting con bits/CIDR /31 /32 y gateway/salto, con predicción, efecto, explicación y enlace a práctica; en Biblioteca → Redes V15 y en las lecciones de red, ES/PT/EN, sin XP por explorar.
- Prueba nueva `tests/p05-p06-v15.cjs` en `npm test`.

## 2026-12-17 — P0: evidencia por competencia (Milo)
- Corregida la acreditación cruzada: resolver `tickets.0` ya no acredita ITIL, SLA, documentación ni restauración; cada competencia exige evidencia propia (id, rúbrica, caso, semilla, modo, acciones, verificación, resultado).
- Cuatro prácticas separadas accesibles en su lección con acierto/fallo y explicación ES/PT.
- Migración de esquema 2 a 3: XP y logros históricos conservados, evidencia ambigua marcada para revalidación, reimportación idempotente sin XP extra.
- Prueba nueva `tests/competencies.cjs` en `npm test`.

## 2026-12-17 — Temas visuales Violet
- Añadidas seis paletas persistentes inspiradas en las referencias: Graphite Lavender, Violet Night, Midnight Blue, Ocean Cyan, Terminal Amber y Lavender Light.
- Selector visual con previsualización, estado activo y compatibilidad ES/PT/EN.

## 2026-12-17 — Learning Kit Violet: primera unidad redes
- Integrados en las lecciones reales componentes de comparación DNS/DHCP, contraste de diagnóstico DNS/IP y calculadora CIDR /0–/32 con /31 y /32 tratados explícitamente.
- Conservados los diagramas DORA, laboratorios simulados, evaluaciones con explicaciones, ES/PT/EN y la persistencia local existente.

## 2026-12-16 — Instalador único MSI (Milo)
- Solo instalador MSI en Windows (sin NSIS) y desinstalación estándar MSI (fragmento WiX retirado tras fallos de empaquetado). Versión 0.2.0.

## 2026-12-16 — Fusión academia web → app nativa (Milo)
- Porteo total de la academia web a la nativa Rust/Tauri; la web queda congelada como referencia.
- Ruta principal Camino a NOC (27 temas), evaluación de empleabilidad al 50% y examen final por bloques (80% global, 75% por bloque, errores críticos reprueban).
- 11 laboratorios separados por tipo: redes/monitoreo, Windows/AD, Service Desk, Linux y automatización (Python/Bash/PowerShell para logs).
- WorkShift (9 tickets P1–P3 con rúbrica y handover PT), Customer Interaction LAB (10 escenarios, niveles 1–5, personalidades, traducción), NOC Live Incident (variantes WAN/DNS/energía).
- Sesiones guiadas con predicción y «No entendí», diagramas vivos (DNS, DORA, subnetting, OSI, TCP), comparativas SD/NOC/SOC y DNS/DHCP/gateway.
- Módulos 9–11 a fondo con práctica evaluable, entrevista PT, semáforo «¿Listo para trabajar?» por evidencias y plan de postulación Brasil/Curitiba.
- Biblioteca: fichas de conocimiento, procedimientos y glosario visual en tarjetas (34 términos); glosario trilingüe por lección.
- Idiomas ES/PT/EN reales: cobertura EN del contenido legacy 713/713; selector en rueda de Ajustes junto a temas Graphite Lavender y Violet.
- Persistencia JSON versionada atómica con respaldos rotativos y export/import; diseño SQLite-ready documentado (SQLite real pendiente de verificación de build).
- Pruebas: parity, labs (11 simuladores), i18n y smoke render ES/PT/EN en verde.
- Pendientes honestos: SQLite real y sincronización entre dispositivos.

## 2026-12-16 — Update desde copia de Codex (Milo)
- Integración de la copia de trabajo de Codex: ruta, progreso inmediato, corrección de XP por comando inválido y guardado protegido.

## 2026-12-16 — Knowledge Cards (Violet)
- 12 fichas con contenido propio y simulador DORA; sin XP por navegar. Compilación #13 verde.
