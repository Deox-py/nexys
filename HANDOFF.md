# NExys V13.1 · Estado de estabilización

Única rama de entrega `codex/nexys-v13-1`. La versión instalada conserva Tauri. El trabajo de V14 y la recuperación de Muse están fuera de esta rama. No hay autorización de publicación estable.

| Referencia | Evidencia |
| --- | --- |
| `6584fab` | V13 recuperable desde `backup/v13-6584fab`. |
| `2434c1d` | Línea inicial N1. Su prueba original pasa en esa versión. |
| `7f25d27` | Base oficial revisada. Incluye Academia y automatización. No se fusionaron ramas. |
| `c26107c` | WIP con lecciones, regresiones y matriz de 15 vacantes. |
| `340645ad03ef9e447a813793f86ad70bef1d6150` | Segundo commit confirmado en GitHub y en el repositorio local. 9 módulos, 37 temas, 74 preguntas, 11 motores y vistas adaptables. |

## Controles del segundo commit

Se ejecutaron en Windows las pruebas de contenido, motores, N1, traducciones heredadas, Academia, navegación inicial y Playwright sin conexión. Los seis recorridos ES/PT de 1440, 390 y 320 píxeles cubren también la apertura de automatización. Los 10 valores de semilla por motor no equivalen a diez diagnósticos. Se leyó en memoria el progreso instalado y ambas copias de respaldo. El ciclo de lectura y serialización conservó los campos históricos. No se cambiaron ni publicaron datos del usuario.

## Pendientes del siguiente bloque

El workflow de `340645a` solo responde a push en main o inicio manual. No hay compilación de ese SHA. Se está preparando una ejecución experimental en esta rama, con pruebas antes del empaquetado. La revisión adicional detectó que era posible importar una matriz de aciertos sin prueba del intento. Cerrar esa brecha antes de certificar el hito del 50 %, comprobar tickets y variantes, actualizar los informes y verificar los artefactos. La fuente del último SHA es `git log -1 --format=%H` y debe coincidir con el SHA del run en GitHub.
