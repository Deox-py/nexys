# Estado actual de NExys — 2026-12-16

## Academia web en Muse (slug `nexora`) — la versión completa

Verificado en vivo (móvil y escritorio, ES/PT, sin errores de consola).
Progreso persistente en la nube de Muse.

- **Estructura:** 4 fases + 2 módulos según los 6 PDF de Maick:
  Fase 1 Redes/Windows, Fase 2 Active Directory/Microsoft 365,
  Fase 3 Linux/monitoreo/automatización, Fase 4 SOC/SIEM/Wazuh,
  módulo NOC N1, módulo Portafolio/Laboratorios/Entrevistas.
- **Rutas:** Service Desk N1 / NOC N1 / SOC N1 con núcleo compartido;
  preparación por evidencias (evaluación 50%, práctica 35%, teoría
  15%, laboratorios), no por páginas vistas.
- **26 lecciones completas** con estructura de 7 pasos, diagramas por
  pasos, simuladores (DNS, DHCP/DORA, gateway, ping, subredes, OSI,
  permisos rwx, AD/GPO, correo MX/SPF/DKIM/DMARC, Zabbix, backup
  3-2-1, ITIL, Wireshark, Entra ID, Python para logs, Wazuh/SIEM,
  MITRE ATT&CK, casos de portafolio, entrevista/empleo, portugués
  técnico, hardware/impresoras, M365/nube, IPv6/VLAN/NAT, SOC/Nmap
  defensivo, PowerShell/Bash, Wi-Fi, puertos, subnetting generado…).
- **LABS centralizado:** terminales simuladas (Windows/Linux/
  PowerShell), analizador de logs, laboratorio Wazuh con búsqueda y
  correlación, turno SOC con traspaso, incidente NOC con métricas
  que evolucionan, phishing sin abrir adjuntos, simulador de
  atención en portugués (conversaciones ramificadas), proyecto
  final de red de oficina, escenarios con tickets y pistas.
- **Cierre por fase:** quiz de 20 preguntas, checklist por evidencias,
  errores comunes, recursos.
- **Repaso:** 90 tarjetas SRS con intervalos, repaso rápido, examen
  cronometrado 10/20/30 con revisión que reprograma SRS, diagnóstico
  inicial de 15 preguntas con ruta recomendada, glosario ES/PT de
  91 términos buscable, referencias de comandos con copiar, notas,
  marcadores, plan semanal, Pomodoro, reto diario, logros, racha,
  gráfico de actividad, resumen imprimible, accesibilidad
  (fuente/animaciones/contraste), portafolio con constancia al
  dominar una ruta.

## Versión nativa Rust/Tauri — instaladores

- Código en `codigo/nexys-tauri.zip`; repo privado `Deox-py/nexys`.
- **Windows: compiló bien** en GitHub Actions el 2026-12-16
  (corrida #1, job «Windows installer» 9m 29s). Artefacto
  `nexys-windows` con `NExys_0.1.0_x64-setup.exe` y
  `NExys_0.1.0_x64_en-US.msi`, guardado en el PC de Maick en
  `Desktop\ESTUDIO\02-Instaladores\`. Maick la abrió y le encanta
  cómo se ve.
- **Android: falló** a los 21 s en la misma corrida; causa por leer
  en el log del job «Android APK» y corregir.
- Contenido nativo = núcleo inicial (panel, rutas, lección de redes,
  terminal Ticket #1042, evaluación de 8 preguntas, 12 tarjetas SRS,
  glosario de 22 términos). Va por detrás de la web; progreso local
  por dispositivo, sin sincronización.
- Instalador sin firma comercial (SmartScreen avisa); APK debug.

## Carpeta compartida en el PC de Maick

`C:\Users\Deox\Desktop\ESTUDIO` — README, ESTADO,
COLABORACION_MILO_CODEX, código, instaladores, los 6 PDF y plan.
Milo (Muse) y Codex trabajan ahí sin pisarse.
