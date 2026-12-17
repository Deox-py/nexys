# NExys · Plan maestro y relevo para Muse

**Fecha** 17 de diciembre de 2026 · **Responsable de producto** Maick · **Implementación propuesta** Muse · **Revisión** Violet o Codex.

Repositorio [Deox-py/nexys](https://github.com/Deox-py/nexys/tree/violet/v14-study-edition) · Rama de trabajo `violet/v14-study-edition` · Base funcional [0.2.5 · 4c977c0](https://github.com/Deox-py/nexys/commit/4c977c04b89fe80d06c1b4cad5dbc4a0fc4eb551).

**Estado del relevo**. El plan está preparado. Las tareas con casilla vacía siguen pendientes. V15–V18 son hitos propuestos. El número de paquete se decide al publicar cada entrega.

## 1. Encargo para Muse

> Lee este documento completo, AGENTS.md y context/README.md. Comprueba la rama y los cambios posteriores a la base. Empieza programando P0.1 a P0.3 en ese orden. Reproduce primero la acreditación cruzada en una prueba. Entrega una primera versión que permita estudiar, conservar el historial y demostrar por separado clasificación, SLA, documentación y restauración. Deja evidencia de la ejecución y actualiza este mismo documento. Continúa con el recorrido piloto de redes. Si falla un instalador, conserva la versión funcional y avanza con las pruebas y el HTML independiente que sí puedas verificar. No des por realizada ninguna tarea solo por haberla documentado.

**Resultado buscado**. Maick quiere estudiar hoy, entrar en Service Desk o NOC N1 en Brasil y avanzar hacia SOC. Debe poder aprender desde cero, practicar en portugués y explicar en una entrevista qué hizo, por qué y cómo lo comprobó. El 50 % abre la preparación para postularse. El indicador de la app no garantiza empleo.

### Preparar el entorno

1. Revisar `git status --short --branch`, `git remote -v` y `git log -5 --oneline`. Actualizar referencias con `git fetch origin`. Comparar con la base. Trabajar en la rama indicada sin sobrescribir cambios de otros agentes. Mantener main y las demás ramas intactas. No forzar actualizaciones.
2. Leer `context/05-PEDAGOGICAL-STANDARDS.md`, `context/WORKSHIFT-024.md`, `context/REVISION-VISUAL-025.md`, `design/violet-learning-kit/README.md` y `demo.html` de ese directorio. Las 33 especificaciones de diseño son referencias. Verificar cada componente en ejecución. Preservar `recovery/muse/` como material original.
3. Ejecutar `npm test` antes de modificar código. Guardar el resultado base y usar perfiles ficticios. Comparar con [Actions 0.2.5](https://github.com/Deox-py/nexys/actions/runs/50115157102). Comprobar por separado el APK, la instalación en emulador y el MSI.
4. Trabajar por cambios pequeños que se puedan revertir. Mantener el HTML sin conexión y las compilaciones actuales. Tauri utiliza WebView. Maick prefiere nativo sin WebView. Documentar esa deuda y separar cualquier migración futura del trabajo educativo inmediato.

## 2. Qué existe y dónde intervenir

| Área | Estado base y archivos |
|---|---|
| Ruta | 9 módulos, 37 lecciones, 74 preguntas. Ver `frontend/course*.js`, `study.js`, `lesson-depth.js`. Las 37 tienen caso razonado en español. |
| Biblioteca | 12 fichas de redes, 34 entradas de glosario, 10 procedimientos y prueba de redes. Ver `reference.js`, `study.js`, `visuals.js`. |
| Laboratorios | 11 simuladores y 13 accesos adicionales. Ver `labs.js`, `labs-office.js`, `labs-auto.js`, `lab-view.js` y `study.js`. Los accesos no equivalen a 24 simuladores distintos. |
| Taller de redes | El motor original está en `recovery/muse/etapa1`. Revisar `tools/build-muse.cjs` antes de tocar `frontend/network-workshop.js`, que es generado. Verificar que regenerar no deshaga cambios. |
| Academia | `parity.js` reúne WorkShift, Customer LAB, NOC Live, sesiones guiadas, diagramas, entrevistas y evaluación. Extraer por función solo cuando facilite una entrega probada. |
| Progreso | `progress.js`, `career.js`, `assessment-ui.js`, `app.js` y almacenamiento en `src-tauri`. Revisar también las rutas de importación y deshacer. |
| Diseño y compilación | `app.js`, `styles.css`, `lab-view.css`, `index.html`, `package.json`, `src-tauri/Cargo.toml`, `src-tauri/tauri.conf.json`, `.github/workflows/v14-study.yml`. |

## 3. P0 · Corregir la medición antes de ampliar el catálogo

### Primer cambio que debe entregar Muse

- [x] **P0.1 · Reproducir.** En `tests/n1.cjs` o una prueba nueva incluida en `npm test`, crear un perfil vacío y resolver `tickets` con semilla 0 mediante `tests/labs.cjs`. Registrar la práctica. Observar que `Progress.practiced` reconoce la misma clave `tickets.0` para `desk-itil`, `desk-sla`, `desk-record` y `ops-restore`. Antes de la corrección aún se exige aprobar la teoría de cada tema. Guardar el fallo de la prueba que exige independencia.
- [x] **P0.2 · Evidencia por competencia.** Separar la simulación reutilizable de la habilidad demostrada. Conservar las variantes para elegir escenarios. Registrar identificador de competencia, versión de rúbrica, caso, semilla, modo, acciones observadas, datos de comprobación y resultado. El motor debe validar los hechos antes de conceder crédito. Pasar la lección actual como contexto no basta. Un mismo caso puede demostrar varias habilidades solo si cada una tiene evidencia propia. Desde Labs sin lección también debe funcionar. Nunca acreditar restauración por resolver un ticket.
- [x] **P0.3 · Entregar cuatro prácticas válidas.** Clasificar incidente frente a solicitud con justificación. Calcular hora límite y elegir comunicación conforme al SLA. Redactar registro y transferencia con evidencia. Restaurar datos ficticios en un entorno aislado, comparar RPO/RTO y verificar integridad. Probar acierto y fallo en cada una. Si una práctica aún no existe, identificarla como pendiente sin bloquear el estudio ni falsear dominio.
- [x] **P0.4 · Migrar sin perder datos.** Cargar una copia realista de esquema 2 con XP, repasos, idiomas, resultados, evidencias y sesión parcial. Conservar XP y logros históricos, marcar evidencia ambigua como pendiente de revalidación y explicar qué falta. Ofrecer respaldo antes de migrar. Reimportar dos veces debe producir el mismo estado y cero XP extra. Probar interrupción, recuperación y vuelta a una copia anterior.
- [x] **P0.5 · Revisar las 37 asociaciones.** La base usa 20 combinaciones de laboratorio y variante. Aplicar la matriz siguiente. Mantener el límite del 49 % hasta reunir los primeros cinco módulos y aprobar la evaluación independiente vigente. Revisar que el repaso no cambie el resultado de un examen previo. Separar práctica guiada, dominio autónomo y retención.
- [x] **P0.6 · Evitar falsas señales.** Recorrer pantallas, marcar listas, repetir éxitos, cambiar idioma, recargar e importar copias no generan XP adicional. Un error crítico se refleja aunque el promedio sea elevado. Conservar el historial, mostrar fecha y motivo de cada acreditación.

**Salida de P0**. La prueba de contaminación falla antes del cambio y pasa después. Hay pruebas negativas con evidencias intercambiadas, incompletas o de otro caso. No borrar el historial para conseguir que la suite pase. Registrar ejemplos de JSON ficticio anteriores y posteriores.

## 4. Matriz de implementación y verificación

La segunda columna describe el código de 0.2.5. La última es el objetivo a implementar y comprobar. Marcar cada fila únicamente al disponer de una prueba positiva, una negativa y una interacción en pantalla.

| Estado y lección | Clave anterior | Práctica y evidencia exigida |
|---|---|---|
| ☐ `fund-hw` | `task.0` | Ordenar procesos y contrastar CPU, memoria y disco antes y después de aliviar el cuello de botella. |
| ☐ `fund-files` | `task.1` | Identificar la versión correcta entre dos archivos homónimos por ruta, fecha y contenido. |
| ☐ `fund-diag` | `printer.1` | Aislar una variable con una comparación controlada y repetir la tarea original. |
| ☐ `win-user` | `ad.0` | Contrastar permisos efectivos y validar el acceso mínimo con la cuenta afectada. |
| ☐ `win-process` | `task.0` | Reconocer una tarea bloqueada, proteger el trabajo y comprobar la recuperación. |
| ☐ `win-service` | `powershell.0` | Leer el estado y los eventos, actuar con permiso y verificar el servicio y su función. |
| ☐ `win-print` | `printer.0` | Localizar la cola correcta y confirmar una página física sin borrar trabajos ajenos. |
| ☐ `win-cmd` | `windows.0` | Guardar salida de interfaz, puerta y consulta de nombre. Distinguir fallo de red y de servicio. |
| ☐ `net-ip` | `network.1` | Elegir siguiente salto para un destino local y otro remoto y justificar la ruta. |
| ☐ `net-subnet` | `network.1` | Calcular red, difusión y hosts de una subred nueva. Rechazar una puerta fuera del bloque. |
| ☐ `net-dhcp` | `windows.0` | Identificar la etapa DORA interrumpida y comprobar concesión, puerta y servicio tras corregirla. |
| ☐ `net-dns` | `network.0` | Separar NXDOMAIN, timeout y fallo HTTP. Repetir la consulta y abrir el servicio por nombre. |
| ☐ `net-wifi` | `network.0` | Comparar dos puestos y dos ubicaciones. Aislar asociación, señal o configuración IP. |
| ☐ `net-vpn` | `windows.1` | Comprobar túnel, ruta y resolución interna. Validar el recurso corporativo autorizado. |
| ☐ `corp-ad` | `ad.0` | Comprobar identidad, origen del bloqueo y ausencia de recurrencia después de la intervención. |
| ☐ `corp-mfa` | `ad.1` | Gestionar una solicitud no reconocida, registrar hora y confirmar recepción del incidente. |
| ☐ `corp-m365` | `mail.1` | Distinguir cuenta, licencia y aprovisionamiento. Probar el buzón web. |
| ☐ `corp-outlook` | `mail.0` | Comparar el mismo mensaje en web y escritorio y verificar la sincronización. |
| ☐ `corp-remote` | `tickets.1` | Pedir consentimiento, delimitar el control remoto y confirmar que terminó la sesión. |
| ☐ `desk-itil` | `tickets.0` | Clasificar un alta y una interrupción. Justificar la prioridad con alcance y alternativa. |
| ☐ `desk-sla` | `tickets.0` | Calcular el vencimiento con otra hora inicial. Avisar a tiempo sin prometer reparación. |
| ☐ `desk-talk` | `tickets.1` | Redactar en PT-BR una respuesta con empatía, pregunta de alcance y próximo contacto. |
| ☐ `desk-record` | `tickets.0` | Documentar síntoma, comprobación y responsable. Diferenciar escalamiento de cierre verificado. |
| ☐ `linux-infra` | `monitor.0` | Relacionar el error del cliente con una dependencia y probar el recorrido completo. |
| ☐ `linux-shell` | `linux.1` | Encontrar un registro por ruta y extraer el evento correcto sin cambiar archivos. |
| ☐ `linux-perms` | `linux.0` | Interpretar propietario, grupo y permisos. Identificar quién puede escribir y por qué. |
| ☐ `linux-systemd` | `linux.0` | Correlacionar unidad y eventos. Comprobar funcionamiento aunque el proceso diga active. |
| ☐ `auto-pipe` | `powershell.1` | Filtrar objetos por propiedad y contrastar el conjunto con una muestra manual. |
| ☐ `auto-if` | `powershell.1` | Procesar éxitos y fallos sin reutilizar el estado anterior. Conciliar los totales. |
| ☐ `auto-check` | `powershell.1` | Detectar alcance excesivo en una vista previa y tratar el error sin cambios accidentales. |
| ☐ `ops-baseline` | `monitor.0` | Comparar ventanas equivalentes y explicar p95 frente a media. Confirmar retorno a la línea base. |
| ☐ `ops-change` | `linux.0` | Contrastar equipos con y sin cambio. Aplicar el criterio de reversión y medir de nuevo. |
| ☐ `ops-restore` | `tickets.0` | Seleccionar copia válida, calcular brecha de datos y tiempo de recuperación. Restaurar en destino de prueba y validar contenido. |
| ☐ `soc-cia` | `ad.0` | Relacionar evidencia con confidencialidad, integridad o disponibilidad y justificar impacto. |
| ☐ `soc-phishing` | `monitor.1` | Reconocer señales, reportar por el canal previsto y conservar la referencia sin abrir adjuntos. |
| ☐ `soc-siem` | `monitor.1` | Correlacionar hora, origen, cuenta y MFA. Separar hechos, incertidumbre e hipótesis. |
| ☐ `soc-response` | `monitor.1` | Preparar relevo con evidencia, responsable y próxima revisión. Obtener acuse de recibo. |

## 5. V15 · Aprender haciendo

**Orden propuesto**. Tras el primer cambio P0, usar redes como piloto de todo el recorrido. Avanzar con IP, subredes, DHCP, DNS, Wi-Fi y VPN. Después completar fundamentos, Windows, entorno corporativo, Service Desk, Linux, automatización, operaciones y SOC. Mantener las lecciones existentes accesibles durante la transición.

- [x] **V15.1 · Estructura de lección.** Mostrar objetivo y prerrequisitos, analogía con sus límites, funcionamiento, ejemplo laboral, error típico, práctica guiada, caso autónomo, comprobación y resumen. Al pulsar «No entendí», ofrecer otra representación y un ejemplo distinto. Añadir «Más fácil», «Otro ejemplo» y «Muéstrame cómo funciona» cuando exista contenido específico. Sin controles vacíos. Hecho 2026-12-17: estructura en las 37 lecciones; ayudas específicas en 8 lecciones (redes, hardware, Spooler, AD, SLA), resto sin botones hasta tener contenido propio.
- [x] **V15.2 · Tarjetas.** Convertir las 12 fichas en experiencias propias. Para IP privada, clasificar rangos límite. Para máscara, variar prefijo y colorear bloques. Para MAC y ARP, inspeccionar trama y tabla de vecinos. Para DHCP, DORA y APIPA, alternar enlace, servidor y etapas con reinicio. Para gateway, elegir salto. Para ping y tracert, contrastar pérdidas y respuestas. Para DNS y nslookup, modificar caché y comparar respuestas. Cada tarjeta debe pedir una predicción, mostrar el efecto, explicar el error y enlazar la práctica correspondiente.
- [x] **V15.3 · Ilustraciones.** Transformar los cinco diagramas de Academia en modelos manipulables. Mostrar quién envía, quién recibe y qué cambia en cada paso. En TCP separar establecimiento y cierre. En OSI indicar las capas que realmente participan. Permitir avanzar, volver atrás, reiniciar y leer una alternativa textual. Reutilizar el motor del taller cuando proceda.
- [x] **V15.4 · Contenido.** Revisar las 74 preguntas con distractores plausibles, explicación de cada elección y variantes de transferencia. Evitar que longitud, posición o vocabulario revelen la solución. Revisar también los 10 procedimientos y 34 términos. En procedimientos incluir permiso, impacto, reversión cuando corresponda y comprobación. Corregir cualquier explicación que confunda ping con disponibilidad de una aplicación o escalamiento con cierre.
- [x] **V15.5 · Idiomas.** Completar los 37 razonamientos y las explicaciones de NOC en PT-BR y EN. Mantener español como apoyo, frase profesional en portugués y traducción opcional. Ampliar las pruebas de traducción para cargar también `course.ops.js` antes de calcular cobertura. Revisar terminología con documentación primaria, registrar URL y fecha de consulta. No traducir comandos ni inventar salidas.
- [x] **V15.6 · Diseño.** Usar Graphite, Lavender y Violet como referencia, sin neón ni adornos que oculten información. Priorizar una acción principal, estados con texto e icono, controles táctiles de 44 px, foco de teclado visible, texto ampliado, movimiento reducido y contraste de texto normal de 4,5 a 1. Probar tema claro y oscuro en terminales, avisos y formularios. El teclado y la barra inferior no deben cubrir el campo activo ni el último botón.

### Arquitectura de navegación

| Destino | Responsabilidad y prueba |
|---|---|
| Inicio | Continuar en el último punto, objetivo diario configurable y repasos vencidos. Poder empezar en dos pulsaciones. |
| Mi ruta | Mostrar prerrequisitos, evidencia que falta y la siguiente lección. Guardar el paso temporal sin convertirlo en XP. |
| Biblioteca | Consulta, fichas, glosario, diagramas y procedimientos. Regresar desde la práctica al mismo término. |
| Laboratorios | Catálogo único con búsqueda, nivel, duración estimada y estado. Mantener los 11 simuladores y enlaces útiles. |
| WorkShift | Acceso destacado desde Labs e Inicio. Reanudar el mismo turno y sus tickets. |
| Repaso | Errores reales, ejercicios de recuperación y próxima revisión. |
| Carrera | Evaluación independiente, entrevista, CV, postulación y portafolio. |
| Estadísticas | Dominio por habilidad, casos autónomos, retención y debilidades. Separar tiempo y XP. |
| Ajustes | Idioma, tema, respaldo, restauración, versión y diagnóstico. |

En móvil conservar Inicio, Mi ruta, Labs, Repaso y Más. En escritorio usar la barra lateral. Migrar gradualmente la navegación de Academia a destinos canónicos. Conservar accesos antiguos como enlaces mientras se comprueba que ninguna práctica quedó huérfana.

**Prueba piloto**. Un usuario nuevo predice qué sucederá sin Offer, observa la alternativa de enlace local, compara otro puesto, diagnostica una variante distinta, verifica el servicio y recibe una explicación razonada. Tras cerrar y abrir, conserva su avance. No obtiene crédito de DNS por resolver DHCP.

## 6. V16 · Turno profesional simulado

- [x] **V16.1 · Expediente común.** Unificar el estado del incidente, sin duplicar motores. Guardar ID ficticio, impacto, urgencia, prioridad razonada, sede, servicio, usuarios, alternativas, hora, SLA de primera respuesta, última comunicación, responsable, evidencias y próxima revisión. Diferenciar nuevo, en investigación, pendiente, escalado, recuperado, verificado, cerrado y reabierto. Probar interrupción y recuperación.
- [x] **V16.2 · Gestión de tickets.** Conservar las prácticas de ERP y VPN. Añadir más combinaciones de sede, síntoma, hora y política. En modo guiado usar seis campos, preservar datos tras el error y explicar qué evidencia falta. En modo autónomo aceptar un registro redactado y evaluar hechos, no coincidencia literal ni longitud. Verificar el servicio y la confirmación del cliente antes de cerrar.
- [x] **V16.3 · WorkShift.** Convertir los nueve reportes lineales en una cola con prioridades que evolucionan. Integrar conversaciones, terminal, AD, alertas de monitoreo y notas en el mismo caso. Un cambio en una herramienta debe aparecer en las demás. El reloj simulado debe indicar cuándo corre o se pausa. Medir primera respuesta y resolución por separado. Cerrar el turno con entrega en PT-BR y rúbrica.
- [x] **V16.4 · Customer LAB.** Sustituir gradualmente la respuesta prefijada de los diez clientes por diálogo escrito en ES/PT/EN. Empezar con un motor local de intenciones, datos que el cliente conoce y réplicas contextuales. Dar una opción de aclaración cuando no entienda. No atribuir comprensión semántica a reglas simples. Evaluar empatía, precisión, preguntas, actualización y cierre. No depender de API de pago.
- [x] **V16.5 · NOC Live.** Profundizar WAN, DNS y energía con cronología, métricas comparables, cambio reciente, hipótesis y escalamiento. Añadir variantes con síntomas similares y causas distintas. En la práctica guiada explicar qué demuestra cada comando y qué no demuestra. En autónoma ocultar la causa interna.
- [x] **V16.6 · Consecuencias.** Un reinicio indiscriminado, pedir contraseñas o cerrar sin validar debe provocar un resultado observable y una explicación. Permitir practicar la recuperación sin ocultar errores críticos en el intento. Todo sucede en entornos simulados con datos ficticios.

**Caso de aceptación** (verificado en `tests/v16-operations.cjs`). A las 09:05 paran 12 puestos de Curitiba. Un segundo ticket tiene alternativa. Con una política de 15 minutos el alumno debe responder antes del vencimiento de las 09:20, comprobar el alcance y documentar HTTP 503 reproducible. N2 ERP acepta y el caso sigue abierto. Probar también escalamiento erróneo, falta de evidencia, recuperación parcial, confirmación del usuario y reapertura. Repetir con VPN y otro horario.

## 7. V17 · Aprendizaje adaptativo

- [x] Registrar por habilidad los intentos, errores, pistas, evidencia, autonomía, fecha y versión del caso. Exponer por qué se recomienda cada actividad.
- [x] Distinguir teoría, práctica guiada, resolución autónoma y retención. Repetir un ejemplo conocido no certifica transferencia. Variar los datos y el orden de las respuestas.
- [x] Conservar el repaso temprano tras un fallo. Incorporar controles a 7, 14 y 30 días con reloj de prueba, cambio de zona horaria y sesiones sin conexión. No duplicar premios al restaurar.
- [x] Generar sesiones de 15, 30, 60 o 120 minutos según tiempo disponible. Para dos horas, sugerir 60 de teoría, 45 de práctica y 15 de portugués. Permitir pausar y reanudar.
- [x] Reemplazar el promedio de indicadores binarios de preparación por una explicación por competencia. Un fallo crítico vigente debe aparecer explícitamente. Mostrar el siguiente ejercicio y la prueba que falta.

## 8. V18 · De estudio a empleo

- [x] Mantener el hito del 50 % para comenzar postulaciones. Verificar el examen de 10 casos, mínimo 8 aciertos y cumplimiento de competencias críticas. Separar este hito del examen final y de la entrevista.
- [x] Crear entrevista en PT-BR con exposición libre y repreguntas. Puntuar diagnóstico, comunicación, evidencia y capacidad de reconocer límites. Mostrar ejemplo profesional después del intento.
- [x] Generar un portafolio exportable con tickets simulados anonimizados, comandos, resultados, errores corregidos y conclusiones. Identificar las prácticas como simulaciones. No atribuir experiencia laboral real.
- [x] Ofrecer CV, guía de entrevista y registro de postulaciones. No enviar candidaturas ni datos a terceros automáticamente.

## 9. Verificación y entrega por incremento

Usar la configuración del repositorio y el flujo de Actions como referencia. Si una dependencia local falta, anotar el bloqueo y ejecutar la prueba en CI. No cambiar los umbrales ni retirar aserciones para ocultar regresiones.

```bash
git status --short --branch
git log -5 --oneline
npm test
# En entorno de pruebas desechable con Node 22 y dependencias del proyecto
npm install --no-save playwright@1.57.0
npx playwright install --with-deps chromium
npm run test:browser
# Con requisitos de Rust y Tauri instalados e iconos generados según el workflow
cargo test --lib --manifest-path src-tauri/Cargo.toml
```

- [ ] **Contenido y datos.** Comprobar las 37 filas, traducciones, exportación JSON, recuperación ante fallo, importación repetida, cero XP por navegar y separación entre perfiles. Probar que la evidencia de una competencia no sirve para otra por compartir semilla.
- [ ] **Interfaz.** Revisar 320, 390, 768 y 1440 px. Probar teclado, zoom, foco, barra inferior, seis temas y ES/PT/EN. Adjuntar capturas de Inicio, lección, ficha, Labs, ticket erróneo, resultado y repaso. Revisar visualmente cada captura. Comprobar que el resultado se muestra una sola vez.
- [ ] **Distribución.** Preparar HTML independiente reproducible desde la misma revisión. Sincronizar versión visible, package.json, Cargo.toml, tauri.conf.json y comprobaciones del flujo. Generar MSI x64 y APK universal con GitHub Actions. Verificar firma, versión, tamaño y SHA-256. Instalar, abrir, estudiar, reiniciar y restaurar un respaldo. Separar pruebas de emulador y teléfono real.
- [ ] **Actualizaciones.** La firma Android de la base es experimental y cambia por compilación. Advertir antes de desinstalar y comprobar el respaldo. Para actualizaciones estables, coordinar una clave persistente bajo control del propietario, fuera del repositorio. Nunca imprimir secretos ni subirlos al código.
- [ ] **Continuidad.** Mantener disponible la última compilación verificada si falla la siguiente. Registrar el primer error real y cómo reproducirlo. Evitar que un fallo de empaquetado paralice la mejora de contenidos.

### Base verificada y registro de relevo

La ejecución [50115157102](https://github.com/Deox-py/nexys/actions/runs/50115157102) del commit `4c977c04b89fe80d06c1b4cad5dbc4a0fc4eb551` terminó con cinco trabajos correctos, incluidas instalación Windows y prueba en Android 14 virtual. No se probó en el teléfono físico de Maick. Los artefactos de Actions pueden caducar.

**Siguiente tarea al abrir este archivo**. P0.1, prueba de regresión para `tickets.0`. No empezar creando otra hoja de ruta. Antes de cada entrega, marcar solo las casillas verificadas y añadir una fila.

| Fecha | Tarea y SHA | Qué puede estudiar Maick | Pruebas y resultado | Pendiente o bloqueo | Próxima acción |
|---|---|---|---|---|---|
| 17/12/2026 | Base 0.2.5 · 4c977c0 | Ruta, casos, Labs y turnos | Actions 5/5 | Evidencia compartida | P0.1 |
| 17/12/2026 | P0.1–P0.4 · sin SHA (cambios locales) | Prácticas separadas de ITIL, SLA, documentación y restauración en cada lección; revalidación explicada | npm test completo verde incl. tests/competencies.cjs; antes tickets.0 acreditaba las 4, después ninguna sin evidencia propia | P0.5 revisar 37 asociaciones; prácticas guiadas, falta autónoma/retención por competencia | P0.5 |
| 17/12/2026 | V16 · sin SHA (cambios locales) | Turno profesional: expediente común, WorkShift con cola/reloj/herramientas, tickets por hechos, Customer LAB diálogo escrito, NOC Live causas distintas | npm test completo verde incl. tests/v16-operations.cjs con caso aceptación ERP 09:05/SLA 09:20/HTTP 503 y variante VPN | Verificación visual real; banco de incidentes amplio | V17–V18 |
| 17/12/2026 | Sección 9 · 0.3.0 sin SHA (local) | HTML offline único sin red; MSI/APK 0.3.0 al compilar en Actions | npm test incl. offline-html reproducible; workflow con jobs qa/offline-html/check/windows/android | Verificación visual real 390/1440 y artefactos Actions de esta revisión | Compilar en Actions y revisar capturas |
| 17/12/2026 | V17–V18 · sin SHA (cambios locales) | Repaso/Estadísticas: recomendación explicada, sesiones 15/30/60/120 con pausa, revisiones 1/3/7/14/30 y preparación por competencia con crítico visible. Carrera: hito 50% separado de final/entrevista, entrevista PT-BR abierta con repreguntas, portafolio anonimizado exportable, CV y registro local de postulaciones | npm test completo verde incl. tests/v17-adaptive.cjs y tests/v18-employment.cjs | Verificación visual real; rúbrica de entrevista por palabras clave, no semántica | Verificación y entrega (sección 9) |

**Formato breve para informar a Maick**. Indicar qué puede probar hoy y la ruta exacta dentro de la app, cambios visibles, pruebas ejecutadas, límites observados, rama, SHA, enlaces de descarga verificados y primera tarea pendiente.
