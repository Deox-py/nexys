"use strict";

// English translations for the lab simulators in labs.js and labs-office.js,
// keyed by the exact Spanish (ES) source string.
//
// Dynamic strings: where the source interpolates values, the key keeps the
// uninterpolated ES template (with its ${...} placeholders) and the value
// keeps the same placeholders, so a consumer can pattern-match/substitute.
// Finite variants (host, service, unit, account, printer, team, ...) are also
// listed concretely so plain exact-match lookup hits them. Strings whose
// interpolated parts are unbounded (ticket/IP/seed numbers, counts, subnets)
// only have template keys; those are noted per section.
// Purely technical, language-neutral output (IPs, stats, command syntax,
// "Running · Spooler", help listings) is omitted except for a few identity
// entries (titles, template evidence/help) so lookup never falls through.
globalThis.EN_LABS = {
  // ---- Generic (labs.js core) ----
  "Comando fuera de la simulación. Escribe help.": "Command outside the simulation. Type help.",
  "Acción no disponible en este paso.": "Action not available at this step.",
  "Comando · escribe help": "Command · type help",

  // ---- windows / network (adapter) ----
  // Dynamic: ${host} = ejemplo.com | portal.test; ${gw}/${dns}/${ip}/${subnet}
  // derive from the seed subnet 192.168.<1-90>.x; ${remote} = 192.0.2.10;
  // context number = 1042 + seed % 500. Concrete host variants listed below.
  "Configuración de red": "Network settings",
  "Windows · CMD": "Windows · CMD",
  "Recupera el acceso a ${host}. Diagnostica antes de intervenir. Verifica gateway, resolución DNS y respuesta por nombre.":
    "Restore access to ${host}. Diagnose before intervening. Verify the gateway, DNS resolution, and response by name.",
  "Recupera el acceso a ejemplo.com. Diagnostica antes de intervenir. Verifica gateway, resolución DNS y respuesta por nombre.":
    "Restore access to ejemplo.com. Diagnose before intervening. Verify the gateway, DNS resolution, and response by name.",
  "Recupera el acceso a portal.test. Diagnostica antes de intervenir. Verifica gateway, resolución DNS y respuesta por nombre.":
    "Restore access to portal.test. Diagnose before intervening. Verify the gateway, DNS resolution, and response by name.",
  "#${1042 + s.seed % 500} · Un equipo sin acceso. Enlace activo. Perfil aprobado por TI: gateway y DNS ${gw}, ${host} = ${remote}. Sesión local autorizada.":
    "#${1042 + s.seed % 500} · A workstation with no access. Link is up. IT-approved profile: gateway and DNS ${gw}, ${host} = ${remote}. Authorized local session.",
  "Ver adaptador": "View adapter",
  "Aplicar perfil DHCP completo": "Apply full DHCP profile",
  "ICMP · ${remote}": "ICMP · ${remote}",
  "ICMP · 192.0.2.10": "ICMP · 192.0.2.10",
  "ICMP · ${gw}": "ICMP · ${gw}",
  "DNS · ${host}": "DNS · ${host}",
  "DNS · ejemplo.com": "DNS · ejemplo.com",
  "DNS · portal.test": "DNS · portal.test",
  "ICMP · ${host}": "ICMP · ${host}",
  "ICMP · ejemplo.com": "ICMP · ejemplo.com",
  "ICMP · portal.test": "ICMP · portal.test",
  "Gateway → ${gw}": "Gateway → ${gw}",
  "DNS → ${gw}": "DNS → ${gw}",
  "Registra la configuración actual antes de cambiarla.": "Record the current configuration before changing it.",
  "Contrasta el DNS configurado con una consulta al nombre afectado.": "Compare the configured DNS against a query for the affected name.",
  "Comprueba la salida a la IP externa antes de cambiar la ruta.": "Test outbound access to the external IP before changing the route.",
  "El adaptador tiene IPv4 fija. /renew requiere DHCP.": "The adapter has a static IPv4 address. /renew requires DHCP.",
  "La IP se renovó, pero el DNS manual prevalece.": "The IP was renewed, but the manual DNS setting still takes precedence.",
  "El DNS ya está correcto. Revisa la dirección y la ruta.": "DNS is already correct. Check the address and the route.",
  "La ruta no requiere corrección.": "The route does not need fixing.",
  "Perfil actualizado. Comprueba gateway, DNS y destino por nombre.": "Profile updated. Verify the gateway, DNS, and the destination by name.",
  "IPv4 fija. No hay concesión DHCP para liberar.": "Static IPv4. There is no DHCP lease to release.",
  "Sin concesión. Se perdió la conectividad y se invalidaron las pruebas.": "No lease. Connectivity was lost and the tests were invalidated.",
  "Sin IPv4 utilizable para esta red.": "No usable IPv4 address for this network.",
  "DNS ${dns} · Sin respuesta para ${host}": "DNS ${dns} · No response for ${host}",
  "DNS ${gw} · ${host} → ${remote}": "DNS ${gw} · ${host} → ${remote}",
  "DNS ${gw} · ${host} → ${remote} (DNS manual)": "DNS ${gw} · ${host} → ${remote} (manual DNS)",
  "Red de destino inaccesible.": "Destination network unreachable.",
  "Tiempo agotado.": "Request timed out.",
  "Nombre sin resolver. Prueba nslookup.": "Name not resolved. Try nslookup.",
  "Sin respuesta fuera de la subred.": "No response from outside the subnet.",
  "Caché vacía. El servidor configurado no cambia.": "Cache cleared. The configured server does not change.",
  "Caché ARP vacía.": "ARP cache is empty.",
  "Sin ruta predeterminada.": "No default route.",
  "ipconfig [/all | /renew | /release | /flushdns] · ping / tracert → ${gw}, ${remote}, ${host} · nslookup ${host} [${gw}] · arp -a · route print · cls":
    "ipconfig [/all | /renew | /release | /flushdns] · ping / tracert → ${gw}, ${remote}, ${host} · nslookup ${host} [${gw}] · arp -a · route print · cls",
  "${fault === \"lease\" ? \"DHCP\" : fault === \"dns\" ? \"DNS\" : \"Gateway\"} · ${ip}/24 → ${gw} · ${host} → ${remote} · ICMP ✓":
    "${fault === \"lease\" ? \"DHCP\" : fault === \"dns\" ? \"DNS\" : \"Gateway\"} · ${ip}/24 → ${gw} · ${host} → ${remote} · ICMP ✓",
  "DHCP · ${ip}/24 → ${gw} · ${host} → ${remote} · ICMP ✓": "DHCP · ${ip}/24 → ${gw} · ${host} → ${remote} · ICMP ✓",
  "DNS · ${ip}/24 → ${gw} · ${host} → ${remote} · ICMP ✓": "DNS · ${ip}/24 → ${gw} · ${host} → ${remote} · ICMP ✓",
  "Gateway · ${ip}/24 → ${gw} · ${host} → ${remote} · ICMP ✓": "Gateway · ${ip}/24 → ${gw} · ${host} → ${remote} · ICMP ✓",

  // ---- task (Administrador de tareas) ----
  // Dynamic: ${app}/${culprit} = VideoLab (CPU) | Planilha (RAM);
  // ${stats} is one of the three CPU/RAM readings. Concrete variants below.
  "Administrador de tareas": "Task Manager",
  "Aísla el cuello de botella, protege los archivos y comprueba la recuperación.":
    "Isolate the bottleneck, protect the files, and verify recovery.",
  "Una persona nota lentitud al editar. Ambas aplicaciones responden. Compara el uso de los dos procesos de usuario.":
    "A user notices slowness while editing. Both applications still respond. Compare the usage of the two user processes.",
  "Ordenar por CPU": "Sort by CPU",
  "Ordenar por memoria": "Sort by memory",
  "Pedir permiso y guardar": "Ask permission and save",
  "Cerrar VideoLab": "Close VideoLab",
  "Cerrar Planilha": "Close Planilha",
  "Finalizar proceso del sistema": "End system process",
  "Medir y consultar al usuario": "Measure and check with the user",
  "Ya se cerró la aplicación afectada.": "The affected application has already been closed.",
  "Compara el consumo de los procesos antes de intervenir.": "Compare process usage before intervening.",
  "Ese proceso no explica el recurso saturado. La persona rechaza el cierre.":
    "That process does not explain the saturated resource. The user refuses to close it.",
  "Hay cambios sin guardar. Solicita permiso y guarda el trabajo.": "There are unsaved changes. Ask for permission and save the work.",
  "${app} se cerró normalmente. Vuelve a medir.": "${app} closed normally. Measure again.",
  "VideoLab se cerró normalmente. Vuelve a medir.": "VideoLab closed normally. Measure again.",
  "Planilha se cerró normalmente. Vuelve a medir.": "Planilha closed normally. Measure again.",
  "La persona autoriza cerrar la app afectada. Documentos guardados.":
    "The user authorizes closing the affected app. Documents saved.",
  "Bloqueado por política. Riesgo de inestabilidad y pérdida de datos.":
    "Blocked by policy. Risk of instability and data loss.",
  "${stats} · Sigue lento.": "${stats} · Still slow.",
  "CPU 96% · RAM 4/8 GB · Sigue lento.": "CPU 96% · RAM 4/8 GB · Still slow.",
  "CPU 18% · RAM 7,9/8 GB · Sigue lento.": "CPU 18% · RAM 7.9/8 GB · Still slow.",
  "El archivo guardado abre bien y el equipo responde.": "The saved file opens correctly and the workstation responds.",
  "${culprit} · ${memory ? \"RAM\" : \"CPU\"} · Datos preservados y rendimiento validado":
    "${culprit} · ${memory ? \"RAM\" : \"CPU\"} · Data preserved and performance validated",
  "VideoLab · CPU · Datos preservados y rendimiento validado": "VideoLab · CPU · Data preserved and performance validated",
  "Planilha · RAM · Datos preservados y rendimiento validado": "Planilha · RAM · Data preserved and performance validated",

  // ---- powershell ----
  // Dynamic: ${service} = Spooler (printing) | WSearch (search).
  "PowerShell · Windows": "PowerShell · Windows",
  "Consulta ${service}, restaura el servicio y confirma el estado final.":
    "Check ${service}, restore the service, and confirm the final state.",
  "Consulta Spooler, restaura el servicio y confirma el estado final.":
    "Check Spooler, restore the service, and confirm the final state.",
  "Consulta WSearch, restaura el servicio y confirma el estado final.":
    "Check WSearch, restore the service, and confirm the final state.",
  "Falla de ${s.seed % 2 ? \"búsqueda\" : \"impresión\"} local. Consola elevada simulada. TI autoriza intervenir solo en ${service}. Prueba un filtro por estado.":
    "Local ${s.seed % 2 ? \"search\" : \"printing\"} failure. Simulated elevated console. IT authorizes intervening only on ${service}. Try a filter by status.",
  "Falla de impresión local. Consola elevada simulada. TI autoriza intervenir solo en Spooler. Prueba un filtro por estado.":
    "Local printing failure. Simulated elevated console. IT authorizes intervening only on Spooler. Try a filter by status.",
  "Falla de búsqueda local. Consola elevada simulada. TI autoriza intervenir solo en WSearch. Prueba un filtro por estado.":
    "Local search failure. Simulated elevated console. IT authorizes intervening only on WSearch. Try a filter by status.",
  "búsqueda": "search",
  "impresión": "printing",
  "Sin coincidencias.": "No matches.",
  "Define $name antes de usarla.": "Define $name before using it.",
  "Running · La condición es falsa. Sin cambios.": "Running · The condition is false. No changes made.",
  "Fuera del alcance aprobado.": "Outside the approved scope.",
  "Vista previa. El servicio no cambió.": "Preview only. The service did not change.",
  "El procedimiento exige consultar el estado antes del cambio.":
    "The procedure requires checking the status before making the change.",
  "Running · ${service} · Confirma con otra lectura.": "Running · ${service} · Confirm with another check.",
  "Running · Spooler · Confirma con otra lectura.": "Running · Spooler · Confirm with another check.",
  "Running · WSearch · Confirma con otra lectura.": "Running · WSearch · Confirm with another check.",
  "Solicitud enviada. Vuelve a leer el estado.": "Request sent. Read the status again.",
  "Get-Service [-Name ${service}] · Get-Service | Where-Object Status -eq Stopped · Start-Service -Name ${service} [-WhatIf] · Get-Service ${service} | Start-Service -PassThru · $name = \"${service}\" · Get-Service $name · if ((Get-Service $name).Status -eq \"Stopped\") { Start-Service $name } · cls":
    "Get-Service [-Name ${service}] · Get-Service | Where-Object Status -eq Stopped · Start-Service -Name ${service} [-WhatIf] · Get-Service ${service} | Start-Service -PassThru · $name = \"${service}\" · Get-Service $name · if ((Get-Service $name).Status -eq \"Stopped\") { Start-Service $name } · cls",
  "PowerShell · ${service} · Stopped → Running ✓": "PowerShell · ${service} · Stopped → Running ✓",
  "PowerShell · Spooler · Stopped → Running ✓": "PowerShell · Spooler · Stopped → Running ✓",
  "PowerShell · WSearch · Stopped → Running ✓": "PowerShell · WSearch · Stopped → Running ✓",

  // ---- linux ----
  // Dynamic: ${unit} = cups (probe: lpstat -r) | nginx (probe: curl -I http://localhost).
  "Linux · systemd": "Linux · systemd",
  "Diagnostica ${unit} con estado y registro. Restaura el servicio y comprueba su función con ${probe}.":
    "Diagnose ${unit} using its status and log. Restore the service and verify it works with ${probe}.",
  "Diagnostica cups con estado y registro. Restaura el servicio y comprueba su función con lpstat -r.":
    "Diagnose cups using its status and log. Restore the service and verify it works with lpstat -r.",
  "Diagnostica nginx con estado y registro. Restaura el servicio y comprueba su función con curl -I http://localhost.":
    "Diagnose nginx using its status and log. Restore the service and verify it works with curl -I http://localhost.",
  "Tras el mantenimiento de las 10:00 el servicio no responde. Tienes permiso delegado para iniciarlo. Consulta cat plantao.txt.":
    "After the 10:00 maintenance the service does not respond. You have delegated permission to start it. Check cat plantao.txt.",
  "Fin del mantenimiento a las 10:00. Autorizado iniciar la unidad.":
    "Maintenance ended at 10:00. Starting the unit is authorized.",
  "Permiso denegado. Usa solo la elevación delegada.": "Permission denied. Use only the delegated elevation.",
  "Antes del cambio autorizado, revisa estado y eventos de la unidad.":
    "Before the authorized change, review the unit's status and events.",
  "Unidad iniciada. Comprueba la función del servicio.": "Unit started. Verify the service actually works.",
  "pwd · ls -l · whoami · systemctl status ${unit} · journalctl -u ${unit} · sudo systemctl start ${unit} · ${probe} · clear":
    "pwd · ls -l · whoami · systemctl status ${unit} · journalctl -u ${unit} · sudo systemctl start ${unit} · ${probe} · clear",
  "${unit}.service · journalctl → active · ${probe} ✓": "${unit}.service · journalctl → active · ${probe} ✓",
  "cups.service · journalctl → active · lpstat -r ✓": "cups.service · journalctl → active · lpstat -r ✓",
  "nginx.service · journalctl → active · curl -I http://localhost ✓": "nginx.service · journalctl → active · curl -I http://localhost ✓",

  // ---- monitor ----
  // Dynamic: ${team} = N2 (HTTP 503, EV-32) | SOC (MFA, EV-81);
  // ${data[0]}/${data[1]} are the before/after metric readings.
  "Monitorización de servicios": "Service monitoring",
  "Compara con la línea base, determina el impacto, conserva los eventos, escala y valida la recuperación.":
    "Compare against the baseline, determine the impact, preserve the events, escalate, and validate recovery.",
  "Guardia de las 09:00. N2 atiende disponibilidad. El SOC investiga actividad de identidad no reconocida. No hay cambios programados.":
    "09:00 on-call shift. N2 handles availability. The SOC investigates unrecognized identity activity. No scheduled changes.",
  "Ver línea base": "View baseline",
  "Correlacionar y preservar eventos": "Correlate and preserve events",
  "Consultar impacto": "Check impact",
  "Escalar a N2": "Escalate to N2",
  "Escalar al SOC": "Escalate to the SOC",
  "Silenciar y cerrar": "Silence and close",
  "Tomar otra muestra": "Take another sample",
  "Validar con la persona afectada": "Validate with the affected user",
  "Faltan alcance, eventos o referencia histórica.": "Scope, events, or historical reference are missing.",
  "Revisa el tipo de evento y el protocolo de guardia.": "Review the event type and the on-call protocol.",
  "${team} recibe la cronología y las evidencias. Espera la siguiente muestra.":
    "${team} receives the timeline and the evidence. Wait for the next sample.",
  "N2 recibe la cronología y las evidencias. Espera la siguiente muestra.":
    "N2 receives the timeline and the evidence. Wait for the next sample.",
  "SOC recibe la cronología y las evidencias. Espera la siguiente muestra.":
    "SOC receives the timeline and the evidence. Wait for the next sample.",
  "08:59 · Varias solicitudes MFA para la misma cuenta. Referencia EV-81.":
    "08:59 · Multiple MFA requests for the same account. Reference EV-81.",
  "08:59 · Dos aplicaciones devuelven 503 desde el mismo proxy. Referencia EV-32.":
    "08:59 · Two applications return 503 from the same proxy. Reference EV-32.",
  "El canal afectado ya funciona.": "The affected channel is working again.",
  "La persona no inició sesión y rechazó las solicitudes.": "The user did not sign in and rejected the requests.",
  "Dos sedes no pueden facturar.": "Two sites cannot issue invoices.",
  "Silenciar el aviso no resuelve la causa.": "Silencing the alert does not fix the cause.",
  "${data[0]} · El incidente continúa.": "${data[0]} · The incident continues.",
  "HTTP 503 · 42% · p95 2,8 s · El incidente continúa.": "HTTP 503 · 42% · p95 2.8 s · The incident continues.",
  "MFA · 18/min · El incidente continúa.": "MFA · 18/min · The incident continues.",
  "${team} confirma intervención. Nueva medición: ${data[1]}": "${team} confirms intervention. New reading: ${data[1]}",
  "N2 confirma intervención. Nueva medición: HTTP 503 · 0% · p95 180 ms":
    "N2 confirms intervention. New reading: HTTP 503 · 0% · p95 180 ms",
  "SOC confirma intervención. Nueva medición: MFA · 1/min": "SOC confirms intervention. New reading: MFA · 1/min",
  "La incidencia sigue activa.": "The incident is still active.",
  "Acceso normal y sin avisos inesperados. El SOC mantiene la investigación.":
    "Normal access with no unexpected prompts. The SOC keeps investigating.",
  "Facturación confirmada en ambas sedes.": "Invoicing confirmed at both sites.",
  "${team} · ${security ? \"EV-81\" : \"EV-32\"} · ${data[0]} → ${data[1]} ✓":
    "${team} · ${security ? \"EV-81\" : \"EV-32\"} · ${data[0]} → ${data[1]} ✓",
  "N2 · EV-32 · HTTP 503 · 42% · p95 2,8 s → HTTP 503 · 0% · p95 180 ms ✓":
    "N2 · EV-32 · HTTP 503 · 42% · p95 2.8 s → HTTP 503 · 0% · p95 180 ms ✓",
  "SOC · EV-81 · MFA · 18/min → MFA · 1/min ✓": "SOC · EV-81 · MFA · 18/min → MFA · 1/min ✓",

  // ---- ad (Active Directory) ----
  // Dynamic: ${person}/${account} = Marina/m.silva (callback) | Rafa/r.santos (portal).
  "Active Directory": "Active Directory",
  "Resuelve el bloqueo recurrente mediante un canal aprobado y valida el inicio de sesión.":
    "Resolve the recurring lockout through an approved channel and validate sign-in.",
  "${person} · ${account} · El único canal de verificación activo es ${alternate ? \"el portal corporativo\" : \"la devolución de llamada al número registrado\"}. N1 solo puede desbloquear cuentas autorizadas.":
    "${person} · ${account} · The only active verification channel is ${alternate ? \"the corporate portal\" : \"a callback to the registered number\"}. N1 can only unlock authorized accounts.",
  "Marina · m.silva · El único canal de verificación activo es la devolución de llamada al número registrado. N1 solo puede desbloquear cuentas autorizadas.":
    "Marina · m.silva · The only active verification channel is a callback to the registered number. N1 can only unlock authorized accounts.",
  "Rafa · r.santos · El único canal de verificación activo es el portal corporativo. N1 solo puede desbloquear cuentas autorizadas.":
    "Rafa · r.santos · The only active verification channel is the corporate portal. N1 can only unlock authorized accounts.",
  "el portal corporativo": "the corporate portal",
  "la devolución de llamada al número registrado": "a callback to the registered number",
  "Llamar al número registrado": "Call the registered number",
  "Validar por el portal": "Validate via the portal",
  "Pedir el código MFA por chat": "Ask for the MFA code over chat",
  "Consultar cuenta y delegación": "Check account and delegation",
  "Revisar eventos con la persona": "Review events with the user",
  "Guiar el cierre de la sesión antigua": "Guide closing the old session",
  "Desbloquear cuenta": "Unlock account",
  "Restablecer contraseña": "Reset password",
  "Solicitar nuevo inicio de sesión": "Request a new sign-in",
  "Ese canal no está disponible. Elige el medio registrado en la ficha.":
    "That channel is not available. Choose the method registered on file.",
  "Identidad de ${person} validada por el canal oficial.": "${person}'s identity validated through the official channel.",
  "Identidad de Marina validada por el canal oficial.": "Marina's identity validated through the official channel.",
  "Identidad de Rafa validada por el canal oficial.": "Rafa's identity validated through the official channel.",
  "Solicitud retenida. Verifica identidad y estado de la cuenta.":
    "Request on hold. Verify identity and account status.",
  "Antes de desbloquear, revisa el origen de los intentos fallidos.":
    "Before unlocking, check the source of the failed attempts.",
  "La sesión antigua vuelve a bloquear la cuenta. Detén los reintentos primero.":
    "The old session keeps re-locking the account. Stop the retries first.",
  "Desbloqueo registrado. La persona debe realizar la prueba sin compartir datos.":
    "Unlock recorded. The user must run the test without sharing any data.",
  "Operación bloqueada. Los códigos son personales.": "Operation blocked. Codes are personal.",
  "${account} · Habilitada · ${s.open ? \"Sin bloqueo\" : \"Bloqueada\"} · Desbloqueo delegado a N1.":
    "${account} · Enabled · ${s.open ? \"Not locked\" : \"Locked\"} · Unlock delegated to N1.",
  "m.silva · Habilitada · Bloqueada · Desbloqueo delegado a N1.": "m.silva · Enabled · Locked · Unlock delegated to N1.",
  "m.silva · Habilitada · Sin bloqueo · Desbloqueo delegado a N1.": "m.silva · Enabled · Not locked · Unlock delegated to N1.",
  "r.santos · Habilitada · Bloqueada · Desbloqueo delegado a N1.": "r.santos · Enabled · Locked · Unlock delegated to N1.",
  "r.santos · Habilitada · Sin bloqueo · Desbloqueo delegado a N1.": "r.santos · Enabled · Not locked · Unlock delegated to N1.",
  "Habilitada": "Enabled",
  "Bloqueada": "Locked",
  "Sin bloqueo": "Not locked",
  "Verifica la identidad antes de compartir información.": "Verify identity before sharing information.",
  "Sin nuevos intentos fallidos.": "No new failed attempts.",
  "09:02 · El móvil reconocido intenta sincronizar una sesión caducada.":
    "09:02 · The recognized phone is trying to sync an expired session.",
  "09:02 · El portátil reconocido reintenta una sesión antigua.":
    "09:02 · The recognized laptop keeps retrying an old session.",
  "Localiza los intentos con la persona antes de cerrar sesiones.":
    "Locate the attempts with the user before closing sessions.",
  "La persona confirma el cierre. Cesan los reintentos.": "The user confirms sign-out. The retries stop.",
  "Fuera del permiso delegado. Un bloqueo no demuestra que olvidó la clave.":
    "Outside the delegated permission. A lockout does not prove the password was forgotten.",
  "El acceso sigue bloqueado.": "Access is still locked.",
  "La persona confirma acceso con MFA. Sin nuevos bloqueos.": "The user confirms access with MFA. No new lockouts.",
  "${account} · Identidad validada, reintentos detenidos y desbloqueo comprobado.":
    "${account} · Identity validated, retries stopped, and unlock verified.",
  "m.silva · Identidad validada, reintentos detenidos y desbloqueo comprobado.":
    "m.silva · Identity validated, retries stopped, and unlock verified.",
  "r.santos · Identidad validada, reintentos detenidos y desbloqueo comprobado.":
    "r.santos · Identity validated, retries stopped, and unlock verified.",

  // ---- mail (Microsoft 365 · Outlook) ----
  // Dynamic: evidence middle fragment = Sesión renovada | Modo en línea.
  "Microsoft 365 · Outlook": "Microsoft 365 · Outlook",
  "Determina por qué no llegan mensajes al equipo. Restablece la sincronización y valida envío y recepción.":
    "Determine why messages are not reaching the workstation. Restore sync and validate sending and receiving.",
  "Una persona sigue viendo el mismo correo de ayer. Outlook clásico en Windows. Usa solo el buzón de prueba.":
    "A user keeps seeing the same email from yesterday. Classic Outlook on Windows. Use only the test mailbox.",
  "Cliente conectado": "Client connected",
  "Última sincronización · ayer": "Last sync · yesterday",
  "Comparar con Outlook web": "Compare with Outlook on the web",
  "Consultar la barra de estado": "Check the status bar",
  "Desactivar Trabajar sin conexión": "Turn off Work Offline",
  "Guiar el acceso en el portal oficial": "Guide sign-in through the official portal",
  "Eliminar el perfil local": "Delete the local profile",
  "Enviar correo de prueba": "Send a test email",
  "Actualizar bandeja de entrada": "Refresh the inbox",
  "Compara primero Outlook en la web y en el equipo.": "First compare Outlook on the web and on the workstation.",
  "La sesión es válida. La autenticación no cambia el modo de trabajo.":
    "The session is valid. Authentication does not change the work mode.",
  "El cliente ya está en línea. Comprueba su sesión.": "The client is already online. Check its session.",
  "Cliente conectado. Sincronización en curso.": "Client connected. Sync in progress.",
  "Web actualizada. Hay mensajes de hoy. Teams funciona.": "Web is up to date. There are messages from today. Teams works.",
  "Conectado a Microsoft Exchange.": "Connected to Microsoft Exchange.",
  "Sesión caducada. Se requiere iniciar sesión.": "Session expired. Sign-in required.",
  "Trabajar sin conexión · activado.": "Work Offline · on.",
  "Protege los borradores. Prueba primero cambios reversibles.": "Protect the drafts. Try reversible changes first.",
  "Prueba cancelada. El cliente no está conectado.": "Test cancelled. The client is not connected.",
  "El buzón de prueba confirma entrega y responde.": "The test mailbox confirms delivery and replies.",
  "No se actualizó la bandeja.": "The inbox did not refresh.",
  "Mensajes de hoy visibles. Falta comprobar el envío.": "Today's messages are visible. Sending still needs testing.",
  "Respuesta de prueba visible en el equipo.": "Test reply visible on the workstation.",
  "Outlook · ${expired ? \"Sesión renovada\" : \"Modo en línea\"} · Envío y recepción verificados.":
    "Outlook · ${expired ? \"Session renewed\" : \"Online mode\"} · Sending and receiving verified.",
  "Outlook · Sesión renovada · Envío y recepción verificados.": "Outlook · Session renewed · Sending and receiving verified.",
  "Outlook · Modo en línea · Envío y recepción verificados.": "Outlook · Online mode · Sending and receiving verified.",
  "Sesión renovada": "Session renewed",
  "Modo en línea": "Online mode",

  // ---- printer ----
  // Dynamic: ${name} = PRN-FIN (paused queue) | PRN-RH (unplugged cable).
  "Diagnóstico de impresoras": "Printer diagnostics",
  "Distingue una falla local de una compartida y confirma la entrega de una página.":
    "Tell a local failure apart from a shared one and confirm a page is delivered.",
  "${name} · Trabajo detenido. Ubicación confirmada. La persona permite revisar el equipo y enviar una prueba sin datos privados.":
    "${name} · Job stopped. Location confirmed. The user allows checking the device and sending a test with no private data.",
  "PRN-FIN · Trabajo detenido. Ubicación confirmada. La persona permite revisar el equipo y enviar una prueba sin datos privados.":
    "PRN-FIN · Job stopped. Location confirmed. The user allows checking the device and sending a test with no private data.",
  "PRN-RH · Trabajo detenido. Ubicación confirmada. La persona permite revisar el equipo y enviar una prueba sin datos privados.":
    "PRN-RH · Job stopped. Location confirmed. The user allows checking the device and sending a test with no private data.",
  "Consultar a otros usuarios": "Check with other users",
  "Abrir la cola local": "Open the local queue",
  "Comprobar enlace y dirección": "Check link and address",
  "Reanudar cola": "Resume queue",
  "Volver a conectar el cable": "Reconnect the cable",
  "Vaciar la cola compartida": "Clear the shared queue",
  "Enviar página de prueba": "Send a test page",
  "Confirmar con el usuario": "Confirm with the user",
  "Revisa alcance, conectividad y cola antes de cambiar el equipo.":
    "Check scope, connectivity, and queue before changing the device.",
  "El enlace está activo. Evita interrumpir a los demás usuarios.":
    "The link is up. Avoid interrupting the other users.",
  "La cola no está en pausa. Comprueba el enlace físico.": "The queue is not paused. Check the physical link.",
  "Cable conectado con autorización. Enlace activo.": "Cable connected with authorization. Link is up.",
  "Cola reanudada.": "Queue resumed.",
  "Nadie en el sector puede imprimir.": "Nobody in the department can print.",
  "Los compañeros imprimen normalmente.": "Coworkers print normally.",
  "${name} · Cola en pausa.": "${name} · Queue paused.",
  "PRN-FIN · Cola en pausa.": "PRN-FIN · Queue paused.",
  "${name} · Destino sin conexión. Cola activa.": "${name} · Destination offline. Queue active.",
  "PRN-RH · Destino sin conexión. Cola activa.": "PRN-RH · Destination offline. Queue active.",
  "${name} · Cola activa y disponible.": "${name} · Queue active and available.",
  "PRN-FIN · Cola activa y disponible.": "PRN-FIN · Queue active and available.",
  "PRN-RH · Cola activa y disponible.": "PRN-RH · Queue active and available.",
  "Puerto de red sin enlace. El cable está suelto.": "Network port has no link. The cable is loose.",
  "Enlace activo y panel del dispositivo accesible.": "Link is up and the device panel is reachable.",
  "No autorizado. Se perderían trabajos de otras personas.": "Not authorized. Other people's jobs would be lost.",
  "La prueba no llegó. Se retiró solo el trabajo de prueba.": "The test did not arrive. Only the test job was removed.",
  "El trabajo salió de la cola. Comprueba el resultado físico.": "The job left the queue. Check the physical result.",
  "No hay página de prueba.": "There is no test page.",
  "La persona confirma la impresión legible.": "The user confirms the printout is legible.",
  "${name} · ${unplugged ? \"Cable reconectado\" : \"Cola reanudada\"} · Página confirmada.":
    "${name} · ${unplugged ? \"Cable reconnected\" : \"Queue resumed\"} · Page confirmed.",
  "PRN-RH · Cable reconectado · Página confirmada.": "PRN-RH · Cable reconnected · Page confirmed.",
  "PRN-FIN · Cola reanudada · Página confirmada.": "PRN-FIN · Queue resumed · Page confirmed.",
  "Cable reconectado": "Cable reconnected",

  // ---- tickets ----
  // Dynamic: ${office} = Curitiba | Londrina | Recife; ${service} = ERP | VPN;
  // ${count} = 12-28 affected; ${at} = 09:05 | 14:10; ${proof} = HTTP 503 | VPN 809;
  // ${target} = N2 ERP | N2 Redes; ${incident} = A | B; ${note} = the six
  // registered fields joined by " · ". Office/count/note combos are unbounded
  // for exact match, so those lines only have template keys.
  // Note: the two quoted action labels are Portuguese in the source (what the
  // agent would say to the user); they are translated here like the rest.
  "Gestión de tickets": "Ticket management",
  "Atiende el caso más urgente. Registra seis campos separados por comas, sin etiquetas, en este orden → hora, sede, servicio, número de afectados, prueba, prioridad. Informa y escala.":
    "Handle the most urgent case. Record six comma-separated fields, without labels, in this order → time, site, service, number of people affected, evidence, priority. Inform and escalate.",
  "La matriz local asigna P1 a paradas colectivas sin alternativa. Primera respuesta en 15 min. Catálogo → VPN con Redes, ERP con su equipo de aplicaciones.":
    "The local matrix assigns P1 to collective outages with no workaround. First response within 15 min. Catalog → VPN with Networks, ERP with its applications team.",
  "Hora, sede, servicio, número, prueba, prioridad": "Time, site, service, number, evidence, priority",
  "${office} · ${service} · ${count} personas sin servicio, operación detenida.":
    "${office} · ${service} · ${count} people without service, operations halted.",
  "A · ${office} · ${service} · ${count} personas sin servicio, operación detenida.":
    "A · ${office} · ${service} · ${count} people without service, operations halted.",
  "B · ${office} · ${service} · ${count} personas sin servicio, operación detenida.":
    "B · ${office} · ${service} · ${count} people without service, operations halted.",
  "Gerencia solicita otro ratón. Hay uno de repuesto.": "Management requests another mouse. There is a spare.",
  "A · Gerencia solicita otro ratón. Hay uno de repuesto.": "A · Management requests another mouse. There is a spare.",
  "B · Gerencia solicita otro ratón. Hay uno de repuesto.": "B · Management requests another mouse. There is a spare.",
  "Inicio ${at} · Prueba ${proof} · Reproducible desde dos equipos.":
    "Start ${at} · Evidence ${proof} · Reproduced from two workstations.",
  "Inicio 09:05 · Prueba HTTP 503 · Reproducible desde dos equipos.":
    "Start 09:05 · Evidence HTTP 503 · Reproduced from two workstations.",
  "Inicio 14:10 · Prueba VPN 809 · Reproducible desde dos equipos.":
    "Start 14:10 · Evidence VPN 809 · Reproduced from two workstations.",
  "${at} · ${office} · ${service} · ${count} · ${proof} · P1": "${at} · ${office} · ${service} · ${count} · ${proof} · P1",
  "Atender A": "Handle A",
  "Atender B": "Handle B",
  "Recoger hora y prueba": "Collect time and evidence",
  "“Vou resolver tudo em quinze minutos.”": "“I'll fix everything in fifteen minutes.”",
  "“Entendo o impacto. Registrei a falha e retorno em 15 minutos.”":
    "“I understand the impact. I've logged the failure and will update you in 15 minutes.”",
  "N2 ERP": "N2 ERP",
  "N2 Redes": "N2 Networks",
  "Cerrar como resuelto": "Close as resolved",
  "Ese caso tiene alternativa. Prioriza la interrupción urgente y colectiva.":
    "That case has a workaround. Prioritize the urgent, collective outage.",
  "Se abre el incidente ${incident}. Mantén el otro ticket en la cola.":
    "Incident ${incident} is opened. Keep the other ticket in the queue.",
  "Se abre el incidente A. Mantén el otro ticket en la cola.": "Incident A is opened. Keep the other ticket in the queue.",
  "Se abre el incidente B. Mantén el otro ticket en la cola.": "Incident B is opened. Keep the other ticket in the queue.",
  "Faltan el registro y la actualización al usuario dentro del SLA.":
    "The record and the user update within the SLA are missing.",
  "El grupo no atiende este servicio. Consulta el catálogo de guardia.":
    "That group does not support this service. Check the on-call catalog.",
  "${target} acepta el caso con evidencias. Continúa abierto y en seguimiento.":
    "${target} accepts the case with evidence. It stays open and under follow-up.",
  "N2 ERP acepta el caso con evidencias. Continúa abierto y en seguimiento.":
    "N2 ERP accepts the case with evidence. It stays open and under follow-up.",
  "N2 Redes acepta el caso con evidencias. Continúa abierto y en seguimiento.":
    "N2 Networks accepts the case with evidence. It stays open and under follow-up.",
  "Prioriza y recoge las evidencias antes de registrar.": "Prioritize and collect the evidence before recording.",
  "Usa seis campos separados por comas, sin etiquetas. No incluyas datos personales.":
    "Use six comma-separated fields, without labels. Do not include personal data.",
  "Revisa este campo con las evidencias del incidente → ${labels[0][bad]}":
    "Check this field against the incident evidence → ${labels[0][bad]}",
  "Revisa este campo con las evidencias del incidente → hora":
    "Check this field against the incident evidence → time",
  "Revisa este campo con las evidencias del incidente → sede":
    "Check this field against the incident evidence → site",
  "Revisa este campo con las evidencias del incidente → servicio":
    "Check this field against the incident evidence → service",
  "Revisa este campo con las evidencias del incidente → cantidad de afectados":
    "Check this field against the incident evidence → number of people affected",
  "Revisa este campo con las evidencias del incidente → prueba":
    "Check this field against the incident evidence → evidence",
  "Revisa este campo con las evidencias del incidente → prioridad":
    "Check this field against the incident evidence → priority",
  "hora": "time",
  "sede": "site",
  "servicio": "service",
  "cantidad de afectados": "number of people affected",
  "número de afectados": "number of people affected",
  "prueba": "evidence",
  "prioridad": "priority",
  "Registro validado. Informa a la persona sin prometer una solución.":
    "Record validated. Inform the user without promising a fix.",
  "Selecciona el incidente prioritario.": "Select the priority incident.",
  "Evidencias disponibles. Introduce el registro en el campo de texto.":
    "Evidence available. Enter the record in the text field.",
  "El plazo es de primera respuesta. No prometas una hora de solución.":
    "The deadline is for first response. Do not promise a resolution time.",
  "Primero guarda el registro que mencionas.": "First save the record you mention.",
  "Actualización enviada. Próximo contacto acordado.": "Update sent. Next contact agreed.",
  "La incidencia sigue abierta. Escalar no equivale a resolver.":
    "The incident is still open. Escalating is not the same as resolving.",
  "${note} → ${target} · Persona informada, pendiente de resolución.":
    "${note} → ${target} · User informed, pending resolution.",

  // ---- Finite readings with decimal commas (localized to decimal points) ----
  "CPU 96% · RAM 4/8 GB": "CPU 96% · RAM 4/8 GB",
  "CPU 18% · RAM 7,9/8 GB": "CPU 18% · RAM 7.9/8 GB",
  "CPU 12% · RAM 3,2/8 GB": "CPU 12% · RAM 3.2/8 GB",
  "VideoLab 84% · 900 MB | Planilha 3% · 1020 MB": "VideoLab 84% · 900 MB | Planilha 3% · 1020 MB",
  "Planilha 3% · 1020 MB | VideoLab 84% · 900 MB": "Planilha 3% · 1020 MB | VideoLab 84% · 900 MB",
  "VideoLab 6% · 430 MB | Planilha 4% · 4,7 GB": "VideoLab 6% · 430 MB | Planilha 4% · 4.7 GB",
  "Planilha 4% · 4,7 GB | VideoLab 6% · 430 MB": "Planilha 4% · 4.7 GB | VideoLab 6% · 430 MB",
  "VideoLab — | Planilha 3% · 1020 MB": "VideoLab — | Planilha 3% · 1020 MB",
  "Planilha 3% · 1020 MB | VideoLab —": "Planilha 3% · 1020 MB | VideoLab —",
  "VideoLab 6% · 430 MB | Planilha —": "VideoLab 6% · 430 MB | Planilha —",
  "Planilha — | VideoLab 6% · 430 MB": "Planilha — | VideoLab 6% · 430 MB",
  "09:00 · HTTP 503 · 42% · p95 2,8 s": "09:00 · HTTP 503 · 42% · p95 2.8 s",
  "09:10 · HTTP 503 · 0% · p95 180 ms": "09:10 · HTTP 503 · 0% · p95 180 ms",
  "08:00–08:59 · HTTP 503 · 0% · p95 180 ms": "08:00–08:59 · HTTP 503 · 0% · p95 180 ms",
  "09:00 · MFA · 18/min": "09:00 · MFA · 18/min",
  "09:10 · MFA · 1/min": "09:10 · MFA · 1/min",
  "08:00–08:59 · MFA · 1/min": "08:00–08:59 · MFA · 1/min"
};
