# Dependencias propietarias de Muse

| Dependencia | Función | ¿Fuera de Muse? | Alternativa independiente | Qué se pierde | Cambios necesarios |
|---|---|---|---|---|---|
| Hosting del artefacto (runtime web fullstack) | sirve la app y sus acciones | No | standalone HTML/CSS/JS (source/) o servidor propio | nada visible | reimplementar acciones como lógica local |
| Acciones del servidor (getstate, completemilestone, recordquiz, etc.) | progreso, XP, notas, plan | No | localStorage + export/import JSON | sync entre dispositivos | capa de persistencia local (hecha) |
| Base de datos del artefacto | guarda progreso de Maick | No | data/progreso-getstate.json + localStorage | historial servidor | sembrar estado inicial (hecho) |
| Constructor de apps (builder) | generó/edita la web por iteraciones v4–v14 | No | Codex/otro agente sobre source/ | edición conversacional | desarrollar sobre el código recreado |
| Sidebar/Library de Muse | acceso e icono NExys | No | acceso directo a index.html / app nativa futura | integración con Muse | empaquetado propio |
| Milo (agente) como tutor/integración | acompañamiento, auditorías | Parcial: Milo sigue en Muse | cualquier agente leyendo CODEX_HANDOFF.md | contexto conversacional | handoff documentado |
| Micro-IA en Customer LAB | cliente simulado inteligente | No existía aún («Próximamente») | motor offline de intenciones (actual) o API/local LLM | nada actual | adaptador opcional futuro |
| Exportación a archivo de Muse | descargar la app | Solo páginas estáticas | exportador de contenido en Auditoría | código fuente | ya añadido el exportador JSON |

Sin credenciales, tokens ni secretos en este paquete.
