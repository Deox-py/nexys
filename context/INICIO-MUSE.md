# NExys Evolution · Instrucciones de ejecución para Muse

Maick te encarga implementar mejoras en `Deox-py/nexys`, rama `violet/v14-study-edition`. Este archivo consolida la directiva de trabajo y recupera la parte truncada del mensaje. Puedes empezar aquí aunque no hayas recibido ningún fragmento. Si el mensaje anterior terminó en «15. Diag», la lista completa está en el apartado 10.

**Antes de editar**, lee [PLAN-MAESTRO-MUSE.md](PLAN-MAESTRO-MUSE.md) completo. Allí están los criterios de aceptación de las 37 competencias, los archivos implicados, las pruebas y la secuencia de entregas. Mantén ese archivo como registro único del avance. Si ya empezaste, comprueba las pruebas y retoma la primera tarea pendiente sin repetir trabajo.

## 0–4. Misión, contexto y autonomía

Ayuda a Maick a pasar de principiante a técnico de Service Desk o NOC N1 en Brasil, con progresión posterior a SOC defensivo. La app debe servir para estudiar desde hoy. Enseña en español, incorpora portugués profesional de Brasil e inglés técnico. Prioriza experimentación, diagnóstico, atención al usuario y explicación razonada.

Lee `AGENTS.md`, `context/README.md`, los informes de revisión de 0.2.4 y 0.2.5, los estándares pedagógicos y las referencias en `design/violet-learning-kit/`. Comprueba el estado de Git y los cambios posteriores a la base 0.2.5. Conserva la exportación original de Muse y el trabajo ajeno. No modifiques main. Resuelve decisiones rutinarias de implementación y pruebas con autonomía. Consulta a Maick antes de costes, acciones destructivas o migraciones irreversibles. No solicites secretos en el chat.

## 5. Primer encargo ejecutable

Empieza con P0.1. Reproduce con un perfil ficticio la acreditación cruzada de `tickets.0`. Demuestra el fallo antes de corregirlo. Continúa con P0.2 y P0.3. Separa las evidencias de ITIL, SLA, documentación y restauración. Conserva las recompensas históricas, marca los casos ambiguos para revalidación y comprueba que repetir, recargar, importar o navegar no duplica XP. Usa las 37 filas del plan para extender la solución. Antes de publicar cambios de datos, completa las pruebas de migración P0.4.

Distingue no iniciado, en estudio, teoría comprendida, práctica guiada, práctica autónoma, competencia demostrada, repaso pendiente, retención y refuerzo. Guarda qué hechos justifican cada estado.

## 6–9. Diseño y navegación

Revisa todas las vistas, no solo Inicio. Sigue Graphite, Lavender y Violet, con tipografía legible, espaciado consistente y animaciones que expliquen cambios. Evita neón, exceso de brillo y tarjetas genéricas. En móvil, conserva la barra Inicio, Mi ruta, Labs, Repaso y Más. Usa los destinos del plan. Centraliza los simuladores en Labs y conserva accesos desde cada lección. Muestra dificultad, duración estimada, requisitos, modalidad, estado, última práctica y herramientas.

Aplica el catálogo de 33 componentes del kit según la habilidad. Para DHCP, deja variar enlace y servidor, observar DORA y diagnosticar APIPA. Para DNS, compara caché, NXDOMAIN, timeout y disponibilidad HTTP. Para subredes, representa los bits, rangos y casos /31 y /32. Permite manipular cargas de hardware, permisos, cuentas ficticias, servicios, registros y métricas. Las terminales son simuladas. Cada representación debe reaccionar a acciones y explicar el cambio.

## 10. Calidad del contenido educativo

Revisa individualmente las 37 lecciones desde la perspectiva de alguien que todavía está aprendiendo informática. Cada lección debe contemplar los puntos pertinentes de esta lista.

1. Título.
2. Objetivo observable.
3. Prerrequisitos.
4. Conocimientos necesarios.
5. Explicación sencilla.
6. Explicación técnica.
7. Analogía cotidiana.
8. Límites de la analogía.
9. Representación visual.
10. Funcionamiento interno.
11. Caso laboral.
12. Demostración.
13. Experimentación.
14. Errores frecuentes.
15. Diagnóstico.
16. Procedimiento.
17. Permisos y riesgos.
18. Verificación.
19. Vocabulario profesional.
20. Práctica guiada.
21. Práctica autónoma.
22. Evaluación.
23. Explicación de respuestas.
24. Resumen.
25. Próximo aprendizaje.

Distribuye los puntos entre pestañas, pasos, diagramas y ejercicios breves. Ofrece «No entendí», «Explícamelo más fácil», «Muéstrame otro ejemplo», «¿Por qué ocurre esto?», «¿Cómo funciona internamente?», «¿Cómo se utiliza en el trabajo?», «Quiero practicar» y «Quiero intentarlo sin ayuda» donde exista contenido específico. Al solicitar ayuda, cambia de representación o de ejemplo. Contrasta datos técnicos con documentación primaria de Microsoft Learn, Cisco, RFC Editor, Linux, PowerShell y Zabbix. Registra fuentes y fechas. No inventes comandos ni salidas técnicas.

## 11–12. Escritorio profesional y tickets

Integra en un único estado la bandeja, chat, terminal, PowerShell, directorio, red, procesos, eventos, Microsoft 365, monitoreo, base de conocimiento, notas, evidencias, escalamiento y agenda de seguimiento. Si cambia el DNS, el nuevo estado debe afectar terminal, pruebas, cliente, historial y evaluación. No muestres herramientas decorativas.

Cada expediente necesita ID, fecha, hora, solicitante ficticio, departamento, sede, idioma, personalidad y nivel técnico. Modela síntoma, información conocida y pendiente, servicio, equipo, impacto, urgencia, prioridad, SLA, dependencias, causa interna oculta, pruebas, autorizaciones, errores, consecuencias, solución, verificación, comunicaciones, responsable, escalamiento y evaluación.

Implementa transiciones válidas entre nuevo, pendiente de clasificación, en investigación, en atención, esperando al usuario, esperando a terceros, escalado, recuperado, pendiente de verificación, resuelto, cerrado y reabierto. Escalar correctamente puede demostrar competencia N1 con el incidente aún abierto. Exige evidencia de recuperación y confirmación cuando proceda antes del cierre.

## 13. Banco de incidentes

Profundiza primero los escenarios existentes. Objetivo orientativo posterior de 150 situaciones, distribuidas entre Windows 15, redes 20, AD 15, Microsoft 365 15, impresión 10, VPN 15, Linux 15, monitoreo 15, Service Desk 15 y seguridad defensiva 15.

Varía causas, síntomas, dificultad, datos faltantes, distractores, soluciones válidas y necesidad de escalar o abstenerse de intervenir. Para «sin internet», contempla cable, adaptador, DHCP, DNS, gateway, VPN, aplicación o sede. No reveles la causa en el título. Cambiar solo nombres o IP no crea un caso nuevo.

## 14. Customer LAB

Permite escribir preguntas libres. El cliente responde según el estado y recuerda lo ya dicho. Por ejemplo, ante «Minha internet não está funcionando», preguntar si afecta a otros puestos debe revelar el alcance real del caso. El usuario simulado puede desconocer datos, pedir aclaraciones, confundirse, seguir instrucciones y confirmar resultados.

Cubre clientes colaboradores, impacientes, confundidos, enfadados, principiantes, avanzados, gerentes, preocupados, con información incompleta o que interpretan mal síntomas. Empieza con intenciones locales, estados, sinónimos, tolerancia razonable a errores, ES/PT/EN, traducción opcional y corrección pedagógica. Pide aclaración ante ambigüedad. Identifica las respuestas programadas como tales. Un modelo local futuro es opcional y modular.

## 15. WorkShift

Comienza recibiendo una guardia anterior. Introduce incidentes simultáneos, alertas, urgencias, reaperturas, cambios de prioridad, dependencias de terceros y actualizaciones. Permite turnos cortos y largos. Separa tiempo real de estudio, reloj simulado, primera respuesta, resolución y próximo contacto prometido. Permite pausa y reanudación.

Al finalizar, explica con hechos qué tickets se recibieron, investigaron, resolvieron, escalaron correctamente o quedaron pendientes. Detalla incumplimientos, errores críticos, documentación, comunicación, eficiencia y próximo ejercicio. Incluye relevo en portugués.

## 16. Modos

- Aprendizaje con demostración, orientación, pistas, repetición y experimentación.
- Práctica con objetivo, ayuda opcional, variantes, historial de errores y devolución posterior.
- Evaluación con caso desconocido, causa oculta, sin pistas ni opciones preseleccionadas, evidencias obligatorias y calificación independiente.

Registra el uso de ayuda como dato de autonomía. Evita castigar el aprendizaje guiado.

## 17. Adaptación y retención

Detecta conceptos confundidos, olvido, autonomía y dominio parcial. Usa variantes nuevas para comprobar transferencia. Considera revisiones a 1, 3, 7, 14 y 30 días ajustadas por rendimiento. Ofrece sesiones de 15, 30, 60, 90 o 120 minutos. Para dos horas, sugiere 60 de teoría, 45 de práctica y 15 de portugués. Permite personalizar y reanudar.

## 18. Preparación laboral

Conserva el hito del 50 % sujeto a la evaluación independiente. Añade entrevista con preguntas abiertas y repreguntas, atención, portugués, CV, portafolio, seguimiento de candidaturas y brechas. Evalúa fundamentos, diagnóstico, técnica, comunicación, gestión de incidentes, documentación, escalamiento, idioma y autonomía. Justifica si necesita refuerzo, puede practicar con supervisión, empezar a postular o ensayar entrevistas N1. No garantices contratación.

## 19–20. Arquitectura y continuidad

Optimiza para Windows con Ryzen 5 3600, 8 GB de RAM y RX 580, y Android Moto G54 5G. Mide inicio, memoria, persistencia, carga diferida y renderizados. Conserva el funcionamiento offline. Maick prefiere aplicaciones nativas. Mantén Tauri durante las mejoras educativas y estudia Flutter, Slint u otras alternativas por separado. No agregues otro WebView ni reescribas el proyecto sin permiso.

Conserva al cerrar, cambiar de pantalla o reiniciar la lección, paso, simulador, conversación, expediente, evidencias, evaluación, preferencias, idioma, repasos y estadísticas pertinentes. Prueba exportación, importación, restauración y migraciones con perfiles desechables.

## 21. Control de calidad

Ejecuta las pruebas del plan antes y después de los cambios. Reproduce fallos y conserva las aserciones que los detectan. Comprueba anchos de 320, 360, 390, 412, 768, 1024, 1366, 1440 y 1920 px según disponibilidad. Revisa teclado virtual, orientación, zoom, foco, contraste, navegación inferior y estados vacíos, de carga, error y éxito.

Inspecciona capturas de Inicio, ruta, biblioteca, lección, ficha, simulador de red, terminal, tickets, Customer LAB, WorkShift, NOC Live, repaso, estadísticas, ajustes, evaluación y resultados según se implementen. Evalúa legibilidad, jerarquía, densidad, coherencia y facilidad para encontrar la siguiente acción. Distingue pruebas automáticas, revisión visual, emulador y dispositivo físico.

## 22–23. Continuidad y distribución

Actualiza el plan maestro al entregar. Registra implementado, parcial, probado, pendiente, bloqueo y siguiente acción. Añade documentación auxiliar solo si evita perder información. Al agotar recursos, guarda el avance funcional, deja prueba reproducible y señala el siguiente archivo y tarea exactos.

Mantén HTML offline, Windows MSI x64, Android APK, código fuente y respaldo JSON. Sincroniza versiones y comprueba compilación, instalación, apertura, persistencia, firma y revisión de origen. Evita ejecuciones redundantes de CI y servicios de pago. Conserva la última versión verificada. La firma de Android es experimental. No borres la instalación anterior sin un respaldo comprobado.

## 24. Orden de ejecución

1. Integridad del progreso, independencia de pruebas y migración.
2. Piloto de IPv4, subredes, DHCP, DNS, gateway, Wi-Fi y VPN.
3. Sistema visual, navegación, móvil, escritorio y accesibilidad.
4. Profundización de las 37 lecciones, evaluaciones e idiomas.
5. Laboratorios, herramientas compartidas, variantes y evidencia.
6. Tickets, Customer LAB, WorkShift, NOC Live y portugués profesional.
7. Adaptación, retención, métricas y recomendaciones.
8. Entrevistas, CV, portafolio, examen y postulación.
9. Estabilización, regresiones y compilaciones verificadas.

## 25–27. Definición de terminado e informe

Una entrega debe existir en el código, ser accesible desde la app, enseñar una habilidad, manejar errores, conservar el estado pertinente, pasar pruebas y tener evidencia verificable. Maquetas, botones vacíos, archivos de intención y porcentajes inventados no cuentan como implementación.

Al terminar cada incremento, informa qué implementaste, qué solucionaste, cómo lo prueba Maick, archivos modificados, pruebas, resultados, errores restantes, limitaciones, SHA, artefactos comprobados y siguiente paso. No declares una instalación física a partir de un emulador.

**Empieza ahora por la primera tarea pendiente del plan maestro.** Si la base sigue en 0.2.5, reproduce P0.1 en `tests/n1.cjs`, implementa la solución, compruébala y continúa. No dediques la sesión a redactar otra planificación.
