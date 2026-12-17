# Informe de verificación

## Ejecutado en esta misión (copia limpia en /tmp)
- `tests/verificar.py`: OK — archivos presentes, sintaxis JS válida (node --check
  en app/data/labs), localStorage presente, importador JSON presente, barajado presente.
- JSON válidos: EXPORT_MANIFEST.json y data/progreso-getstate.json (json.tool).
- Servida con servidor local: index.html HTTP 200 (1127 B), js/app.js HTTP 200,
  título «NExys — Aprende tecnología experimentando».
- Persistencia: localStorage getItem/setItem en app.js; progreso sembrado desde getstate real.

## Verificado previamente (recreación standalone, misma source/)
- Chrome headless: capturas Panel, lab CMD, Administrador de tareas, Monitoreo, AD, WorkShift
  (en screenshots/, junto a referencia-original.png de la web real).
- jsdom: 32 rutas renderizan sin errores JS; lab CMD completado con comandos reales
  (ipconfig→APIPA, /renew→192.168.1.74, ping, nslookup; 4/4 objetivos).
- Anti-primera-opción WorkShift: 23–25% en 300 rondas simuladas (no aprueba);
  examen primera opción ≈13–27%.
- Exportador web: JSON ~1,6 MB validado por el constructor (41 lecciones/117 secciones/
  189 preguntas, 163 fichas, 142 términos, 12 módulos).

## Parcialmente recuperado
- Contenido de lecciones/glosario/examen en source/: recreado (34 lecciones, 20 términos,
  15 preguntas) hasta integrar el JSON de Auditoría que Maick debe descargar.
- Customer LAB standalone: 3 casos ES/PT (web: 10, ES/PT/EN). PT de interfaz parcial.
- Sin sincronización multi-dispositivo (localStorage por navegador).

## No recuperable
- Código fuente original de la web de Muse (export rechazado; lectura directa prohibida).
- Lógica ejecutable exacta de la interfaz original; Milo/micro-IA (no existía aún).
- Historial de versiones del artefacto como código (solo existe dentro de Muse).

## Errores/limitaciones conocidas
- Si se borran datos del navegador, el progreso local se pierde: exportar desde Auditoría.
- La paridad total de contenido depende de una sola pieza pendiente: el JSON de Maick.
