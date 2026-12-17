# Exportación de Auditoría — PENDIENTE de Maick

La NExys web (v14) tiene en **Auditoría → «Exportar todo el contenido (.json)»**
un exportador legítimo (~1,6 MB): 41 lecciones / 117 secciones / 189 preguntas,
163 fichas, 142 términos de glosario, 12 módulos Camino a NOC, labs por ruta,
WorkShift, Customer LAB (ES/PT/EN), NOC Live, procedimientos y progreso completo,
con manifiesto de conteos dentro del JSON.

**Acción de Maick:** descargar ese JSON y colocarlo en esta carpeta
(`academic-content/exportacion-auditoria/`). Después:
1. Abrir `source/index.html` → Auditoría → Importar contenido de la NExys web
   (el importador ya fusiona módulos/glosario/examen/progreso), o
2. Entregárselo a Codex/Milo para integrarlo en `source/js/data.js` y regenerar el ZIP.

Sin ese archivo, el contenido de lecciones de `source/` es recreado (34 lecciones),
no el texto íntegro de la web. Esta es la única pieza que falta para paridad de contenido.
