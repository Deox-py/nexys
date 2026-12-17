# Auditoría de Milo y mejoras propuestas — 2026-12-16

Auditoría honesta de NExys tras abrirla Maick en su PC. Sirve de
punto de partida: otra IA debería contrastarla, no repetirla.

## Lo que funciona

- Identidad visual coherente y ligera; navegación clara; ES/PT real.
- Contenido alineado con los 6 PDF y con empleo N1, no teoría suelta.
- Práctica con estado (terminales, tickets, decisiones con
  consecuencias) y pistas progresivas.
- Preparación por evidencias, no por porcentaje de páginas.
- SRS + exámenes + diagnóstico ya forman un ciclo de repaso.

## Huecos detectados (prioridad)

### P0 — Empezar de cero y uso diario
- Falta una entrada «cero absoluto»: hoy el diagnóstico supone algo
  de base. Hace falta semana 0 (qué es una computadora, archivos,
  internet, vocabulario mínimo) y un botón «Estudiar hoy» que arme
  la sesión (repaso vencido → lección → lab → mini-evaluación →
  portugués) según debilidades, sin que Maick decida qué toca.
- Plan diario pensado para trabajo tarde/noche: sesiones de 2 h
  con versión corta de 30 min para días malos, sin romper la racha.

### P0 — Criterio «listo para buscar trabajo»
- El porcentaje de ruta no basta: falta semáforo con criterios
  verificables por ruta (ver `04-CRITERIOS-listo-para-trabajo.md`),
  lista exacta de lo que falta y plan de postulación al desbloquear.

### P1 — Más práctica que lectura
- Algunas lecciones siguen siendo texto + quiz. Cada lección debería
  tener actividad manipulable (diagrama que se mueve, simulador con
  parámetros, ordenar/emparejar, «qué pasa si…») y mini-lab.
- Faltan escenarios completos por ruta con variación al reintentar:
  SD (Outlook, VPN, MFA, cuenta bloqueada, Wi-Fi lento), NOC
  (latencia, saturación, DNS intermitente, ventana de cambio),
  SOC (fuerza bruta, malware, exfiltración, escalada de privilegios).
- Informe de laboratorio exportable como evidencia de portafolio.

### P1 — Repaso extenso
- SRS de 90 tarjetas es poco para 3 rutas: objetivo 300+ con
  tarjetas visuales y de escenario. Modo «repaso débil» que ataca
  errores recientes. Exámenes por ruta estilo entrevista técnica.

### P1 — Comparativa de rutas con datos
- SD vs NOC vs SOC: tareas, herramientas, dificultad de entrada,
  certificaciones útiles y salario orientativo en Brasil con fuente
  y fecha. Hoy Maick decide sin esa tabla.

### P2 — Nativo y sincronización
- Portar contenido web a Rust/Tauri por módulos; corregir el fallo
  de Android; decidir sincronización de progreso (hoy local).
- Firma de código Windows si algún día se distribuye fuera.

### P2 — Profundidad técnica pendiente
- Laboratorios con datos más realistas (logs largos, ruido),
  Wireshark con captura simulada más rica, Entra ID con eventos de
  inicio de sesión, Python para logs con ejercicios de parseo reales.

## Riesgos

- Crecer en contenido sin crecer en práctica = academia bonita que
  no emplea. Cada etapa nueva debe medirse en labs y evidencias.
- Quemar el límite semanal de uso de Muse en una sola etapa:
  trabajar por etapas verificadas.
- Prometer «listo para trabajar» sin criterios: el semáforo debe
  ser conservador y transparente.
