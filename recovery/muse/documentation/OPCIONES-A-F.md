# Tabla comparativa de alternativas de exportación

| Opción | Viabilidad | Fidelidad | Dependencia Muse | Código recuperado | Funcionalidades | Limitaciones | Estado |
|---|---|---|---|---|---|---|---|
| A. Exportación completa del proyecto | ❌ No: `artifact.export` rechazado (app fullstack, no web_static); leer el fuente directo está prohibido | — | total | ninguno | — | bloqueo de plataforma | No ejecutable |
| B. Exportación a GitHub del original | ❌ No hay mecanismo para volcar el fuente del artefacto a un repo | — | total | ninguno | — | mismo bloqueo; no se sobrescribió ningún repo | No ejecutable |
| C. Web autónoma standalone | ✅ Ejecutada | Alta visual/funcional, contenido parcial | ninguna al ejecutar | recreado, no original | 32 rutas, 11 labs, simuladores | texto de lecciones recreado hasta integrar JSON | **En este paquete (source/)** |
| D. Exportación modular del código original | ❌ Mismo bloqueo que A | — | total | ninguno | — | no hay acceso a módulos originales | No ejecutable |
| E. Exportación estructurada portable | ✅ Ejecutada | Contenido íntegro vía JSON Auditoría + PDF/txt | solo para descargar el JSON | datos, no lógica | 41 lecciones etc. en JSON | Maick aún no entregó el JSON | **En este paquete (academic-content/, data/)** |
| F. Paquete de transferencia técnica | ✅ Ejecutada | Reconstrucción asistida documentada | ninguna | recreado + especificaciones | inventario, tokens, specs, pruebas | no es el código original | **Este paquete completo** |

Seleccionada: **C+E+F**. A/B/D bloqueadas por la plataforma, no por falta de intento:
la exportación a archivo solo existe para páginas estáticas y NExys es una app
interactiva con datos y comportamiento fuera de la página.
