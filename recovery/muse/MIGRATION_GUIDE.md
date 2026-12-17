# Guía de migración nativa (Windows / Android / Linux)

Destino preferido de Maick: **nativo de verdad, sin WebView/Electron/Chromium embebido**
como arquitectura definitiva. La standalone web es mecanismo de recuperación/transferencia.

## Qué reutilizar tal cual
- Contenido: JSON de Auditoría (fuente de verdad) + PDF/txt de academic-content/.
- Modelo de progreso: data/progreso-getstate.json (XP, hitos, plan, prefs).
- Especificaciones de simuladores: simulations/ESPECIFICACIONES.md.
- Tokens visuales: assets/design-tokens.md. Capturas: screenshots/.

## Rutas nativas a evaluar por Codex
- **Windows**: C#/.NET + WPF/XAML (como Deoxys Agents) o WinUI 3; SQLite local
  para progreso (sustituye localStorage); terminales simuladas como controles propios.
- **Android**: Kotlin + Jetpack Compose; Room/SQLite; mismo JSON de contenido.
- **Linux** (posterior): Avalonia (.NET, comparte código con Windows) o GTK/Qt.
- Núcleo compartido: motor académico (estados comprender/experimentar/resolver/dominar,
  SRS, rúbricas, barajado anti-primera-opción) como biblioteca sin UI + tests.

## Orden sugerido
1. Integrar JSON de Auditoría en source/ y validar paridad de contenido.
2. Extraer motor académico + datos a JSON/SQLite con pruebas de aceptación (tests/).
3. Shell nativo Windows con Panel/Camino a NOC/labs prioritarios.
4. Android reutilizando núcleo y contenido. Linux si viable.
5. Sync opcional posterior (archivo export/import primero; nube solo si Maick lo pide).

## No hacer
- No envolver la web en Electron/WebView2/Tauri como destino final sin autorización.
- No rediseñar ni simplificar durante la migración: paridad primero, mejora después.
