# NExys-Muse-Export

Paquete de exportación/portabilidad de NExys (alternativas **C+E+F** ejecutadas;
A/B/D bloqueadas por la plataforma: el código fuente de la app de Muse no es
exportable). **Reconstrucción asistida fiel, no copia exacta del código original.**

## Uso rápido
1. Abrir `source/index.html` (sin servidor ni internet).
2. Para contenido íntegro: descargar el JSON de Auditoría de la web y seguir
   `academic-content/exportacion-auditoria/LEEME.md`.

## Estructura
```
source/            standalone recreada (HTML/CSS/JS, localStorage)
academic-content/  6 PDF + texto, mapa curricular, carpeta para JSON Auditoría
assets/            tokens de diseño Graphite Lavender
simulations/       especificaciones de labs/simuladores
data/              progreso real (getstate)
tests/             script de verificación
documentation/     inventario exhaustivo + tabla opciones A–F
screenshots/       capturas de verificación + referencia original
EXPORT_MANIFEST.json · DEPENDENCIES.md · MUSE_DEPENDENCIES.md
MIGRATION_GUIDE.md · VERIFICATION_REPORT.md · CODEX_HANDOFF.md
```
