# Especificaciones de simuladores (comportamiento a preservar)

## Laboratorios (interfaz propia por herramienta, nunca plantilla genérica)
- **CMD**: prompt `C:\Users\Maick>`, historial ↑↓, Tab; caso APIPA 169.254 →
  `ipconfig` diagnostica, `ipconfig /renew` → 192.168.1.74, `ping`, `nslookup`; 4 objetivos.
- **PowerShell**: cmdlets diferenciados (Get-*, Test-NetConnection…), prompt PS.
- **Linux**: prompt `maick@nexys:~$`, comandos ip/ss/systemctl/journalctl.
- **Administrador de tareas**: tabla de procesos ordenable, barras CPU/RAM/disco, finalizar proceso.
- **Active Directory**: árbol de OUs, ficha de usuario, desbloqueo de cuenta.
- **Monitoreo tipo Zabbix**: hosts, gráfico, eventos/severidades.
- **Impresora/Spooler**: cola de impresión, reinicio de servicio.
- **Topología de red**: PC→Gateway→DNS/DHCP→Internet, interruptores por servicio.
- Regla: cada acción explica qué hace, cómo se hace normalmente y por qué existe
  (p. ej. permisos de administrador, reinstalar controlador). Demos sin XP.

## WorkShift
Cola de tickets con prioridad P1–P3 y SLA en cuenta atrás. Opciones **barajadas**
en cada intento: clicar siempre la primera opción da 23–25% (300 rondas simuladas),
no aprueba. Examen igual: primera opción ≈13–27%.

## Customer LAB
Chat tipo Zendesk/ServiceNow, personalidades de cliente, causa oculta, paciencia,
SLA simulado, notas internas, escalamiento, informe /100 con barras; ES/PT (web: ES/PT/EN
con traducción al español bajo mensajes PT/EN). Hitos reales: cuenta-bloqueada 85, impresora 86.

## NOC Live Incident
P1 sucursal: topología Matriz–WAN–Sucursal–Zabbix, decisiones con reloj,
variantes WAN/DNS/energía en la web.

## Evaluación
Cuatro estados: comprender → experimentar → resolver → dominar. Dominio exige
problema desconocido autónomo + justificación + documentación + repaso otro día.
Examen final NOC: umbral 80% (75% por área en la web), sin pistas.
Semáforo «¿Listo para trabajar?» por criterios verificables, no solo XP.
SRS 1/3/7/14/30 días en la web; fichas con información visible (sin respuesta oculta).
