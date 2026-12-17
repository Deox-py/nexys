# NExys — Changelog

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
