# Violet Learning Kit — NExys
Nueva referencia de diseño reconstruida para Maick; no es el ZIP histórico. Prioridad: estudiar ya. No reemplazar la app ni introducir WebView adicional. Adaptar a la arquitectura existente. El HTML de referencia es solo un prototipo visual, no una decisión tecnológica.
## Perfil educativo
Español principal, portugués técnico contextual; Service Desk N1 → NOC/SOC N1. Sesiones de 2 horas: teoría 60 min, laboratorio 45 min, portugués 15 min. Aprender haciendo, no memorizar paredes de texto. Explicar qué, por qué, cómo, cuándo falla y cómo verificar. Progresión guiada → autónoma → ticket. No bloquear estudio por auditorías secundarias.
## Diseño
Tema oscuro neutro, claro opcional, superficies discretas, bordes finos, sin neón ni brillos excesivos. Jerarquía tipográfica clara, espacio 4/8/12/16/24/32, radios 8/12/16. Colores semánticos: verde éxito, ámbar atención, rojo error, azul información; nunca depender solo del color. Tarjetas compactas, gráficos útiles, iconos consistentes. Android y escritorio, controles táctiles 44px, navegación teclado, foco visible, contraste WCAG AA. No scroll horizontal salvo terminal/tablas justificadas. Reducir movimiento si se solicita.
## Catálogo de componentes
Cada componente debe tener estados inicial, interacción, resultado, reinicio y accesibilidad; usar datos reales del motor cuando exista.
### 1. ConceptCard
Concepto, analogía, ejemplo real, error común y mini comprobación.
### 2. ComparisonCard
Comparar DNS/DHCP/ARP, TCP/UDP, switches/routers; tabla y selección contextual.
### 3. ProgressCard
Lecciones completadas sobre total real, continuar, no XP inventada.
### 4. LearningPath
Ruta de módulos con prerrequisitos y siguiente actividad.
### 5. StepDiagram
DORA, resolución DNS, autenticación AD, flujo SIEM; anterior/siguiente, flechas y estado.
### 6. NetworkTopology
Cliente, switch, router, DNS; seleccionar nodo y ver IP/estado observable.
### 7. PacketJourney
Recorrido de paquete con origen/destino y capa; paso a paso.
### 8. TerminalLab
Comandos simulados, historial, salida realista, ayuda y reset; distinguir simulación de sistema real.
### 9. FaultLab
Incidente aleatorio, síntomas observables, investigar, corregir y verificar; no revelar causa en autónoma.
### 10. TicketDesk
Ticket con prioridad, SLA, síntomas, evidencia, hipótesis, acción, verificación y cierre.
### 11. EvidencePanel
Evidencias asociadas al intento y comando; no inventar resultados.
### 12. QuizCard
Opciones, comprobar, explicación por alternativa, reintento.
### 13. MultiSelect
Selección múltiple con feedback explicativo.
### 14. OrderingExercise
Ordenar diagnóstico o proceso con botones accesibles, no solo drag.
### 15. MatchingExercise
Relacionar protocolos/puertos/conceptos con feedback.
### 16. SubnetCalculator
CIDR, máscara, red, broadcast, hosts; /31 y /32 tratados explícitamente.
### 17. BinaryInspector
Bits interactivos, decimal y máscara; explicar operaciones.
### 18. LogExplorer
Filtrar eventos sintéticos por nivel, fuente y tiempo; destacar evidencia.
### 19. MonitoringPanel
Métricas sintéticas etiquetadas, umbrales, gráficas, alertas y diagnóstico.
### 20. IncidentTimeline
Eventos ordenados, selección y evidencia; separar hechos de hipótesis.
### 21. ADTree
Árbol de dominio, OU, usuarios, grupos y GPO; explicar herencia.
### 22. PermissionMatrix
Permisos efectivos en escenarios didácticos; explicar reglas y excepciones.
### 23. PortugueseCard
Término ES/PT, frase laboral, ejercicio de respuesta.
### 24. Flashcard
Revelar respuesta, autoevaluación, repaso espaciado si existe soporte.
### 25. InterviewCard
Pregunta laboral, respuesta propia, criterios y ejemplo.
### 26. CommandReference
Comando, parámetros, salida, uso y advertencia.
### 27. HintLadder
Pistas progresivas voluntarias; no regalar respuesta en evaluación.
### 28. CompetencyPanel
Evidencia real por competencia; distinguir práctica de dominio.
### 29. SessionSummary
Qué aprendió, errores, próximos pasos y continuar.
### 30. Glossary
Búsqueda, definiciones y vínculos a lecciones.
### 31. Checklist
Pasos operativos con estado guardado cuando corresponda.
### 32. ScenarioSelector
Dificultad y modo; mostrar objetivos sin revelar causa.
### 33. EmptyErrorLoading
Estados vacíos, carga y error recuperable sin perder progreso.
## Contrato de lección
Objetivo observable, prerrequisitos, teoría breve por bloques, ejemplo laboral, interacción significativa, práctica guiada, práctica autónoma, ticket si corresponde, evaluación explicada, glosario ES/PT, resumen. No exigir todos los componentes en cada lección. Evitar simulaciones decorativas y respuestas automáticas sin razonamiento.
## Integración
Inventariar componentes existentes y reutilizarlos. Separar presentación, datos de lección, motor y persistencia. Identificadores estables; progreso real. No duplicar motores ni reemplazar el contenido de Muse. Implementar primero la unidad Redes/IP/DNS/DHCP y hacerla accesible desde el flujo normal de la app; luego reutilizar patrones para las demás unidades. No migrar stack sin autorización. Validar escritorio y Android, navegación, persistencia y exactitud técnica. Registrar pendientes sin bloquear por detalles cosméticos.
## Aceptación
Maick puede abrir, continuar, leer, interactuar, practicar, recibir feedback y guardar progreso. Componentes visuales adaptados al tema y a pantalla pequeña. Sin datos ficticios presentados como progreso real. Sin enlaces rotos ni botones inertes. Priorizar una versión de estudio instalable.