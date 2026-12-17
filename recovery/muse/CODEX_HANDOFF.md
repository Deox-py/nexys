# CODEX_HANDOFF — NExys

## Qué es esto
Paquete de transferencia de NExys, academia interactiva de Maick (Camino a NOC →
Service Desk/NOC N1 → SOC). La web original vive en Muse (slug `nexora`, v14) y
**su código fuente no es exportable** (app fullstack; export rechazado). Esto es
**reconstrucción asistida (C+E+F)**, no el código original.

## Cómo ejecutar
Abrir `source/index.html` en el navegador. Sin build ni servidor.
Progreso en localStorage, sembrado con el estado real de Maick (100 XP).

## Arquitectura source/
- `index.html` shell+sidebar · `styles.css` Graphite Lavender
- `js/data.js` módulos/glosario/examen (contenido base recreado)
- `js/labs.js` 11 labs con interfaz propia · `js/app.js` router/vistas/estado/importador
- Rutas hash: panel, camino, sesiones, dominar, labs, modulos, auditoria, workshift,
  customer, noc, examen, hoy, listo, diagramas, tarjetitas, rutas, ajustes… (32 rutas)

## Pieza que falta (prioridad 1)
Maick debe descargar **Auditoría → Exportar todo el contenido (.json)** de la web
y dejarlo en `academic-content/exportacion-auditoria/`. Integrarlo (importador en
Auditoría de la standalone o fusión en data.js) para paridad de contenido íntegro:
41 lecciones, 163 fichas, 142 términos, Customer LAB ES/PT/EN.

## Reglas de Maick
- No eliminar funcionalidades ni revertir cambios sin consultarle.
- Labs con interfaz propia por herramienta; nada de plantilla genérica de botones.
- WorkShift/examen: opciones barajadas; primera opción nunca debe aprobar.
- Fichas con información visible, separadas de la práctica.
- Destino nativo sin WebView/Electron; web solo como transferencia.
- Avisar al terminar una etapa para auditoría de Violet (ChatGPT) y autoauditoría.

## Verificación
`tests/verificar.py` + VERIFICATION_REPORT.md. Capturas en screenshots/.
Inventario y límites: documentation/INVENTARIO.md y OPCIONES-A-F.md.
Dependencias Muse: MUSE_DEPENDENCIES.md. Migración: MIGRATION_GUIDE.md.
