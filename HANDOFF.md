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

## Verificación de competencias

Se corrigió la aceptación de aciertos importados sin respaldo. En el protocolo 2, Assessment.verified reproduce los eventos de cada laboratorio acreditado. Las decisiones están vinculadas a un intento y una posición. El historial anterior continúa disponible sin sustituir esta prueba. La práctica y el examen se contabilizan por separado. Se hicieron pruebas negativas de relleno de tickets, reenvíos y evidencias ajenas. Las pruebas de contenido, motores, N1, inglés heredado, Academia y renderizado inicial pasaron localmente. Se volvió a validar el progreso instalado en modo lectura. Falta contrastar la compilación en Actions.

## Entrega experimental a Violet · 17/12/2026

- Publicados `b7f7613` (evidencias), `041fad9` (variantes) y `c41d70d6dd96a359a4406f53ef898bd4b19bcec5` (workflow y examen offline). SHA de compilación confirmado en remoto.
- [Actions · Windows y Android](https://github.com/Deox-py/nexys/actions/runs/50039758775) activado. Primero se ejecuta QA. Si pasa, comienzan MSI, APK y Rust. Este cambio documental no dispara otra compilación.
- Pendiente para Violet verificar resultados, SHA y hashes de ambos artefactos, actualización MSI, firma experimental y prueba en emulador. Falta validación física. Respaldar el progreso antes de cambiar de APK. Sin publicación estable.
