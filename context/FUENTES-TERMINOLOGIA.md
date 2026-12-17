# Fuentes de terminología — V15.5 Idiomas

Fecha de consulta de todas las fuentes: **2026-12-17**.

Alcance: revisión de la terminología técnica clave usada en los 37 casos
prácticos (`frontend/study.js`, `fieldCases`), las explicaciones NOC
(`frontend/parity.js`, `incidentTrail`) y el diccionario EN de
`frontend/course.ops.js` (`frontend/i18n-en-course.js`). Los comandos y las
salidas de terminal/registro no se traducen. Esto es un registro de fuentes
consultadas, no evidencia de que la UI se haya probado visualmente.

## Decisiones terminológicas verificadas

| Término ES | PT-BR | EN | Nota |
|---|---|---|---|
| concesión DHCP | concessão DHCP | DHCP lease | Discover/Offer/Request/ACK se mantienen sin traducir. |
| APIPA / enlace local | APIPA / link-local | APIPA / link-local | 169.254.0.0/16; APIPA no configura gateway por defecto. |
| puerta (de enlace) / siguiente salto | gateway / próximo salto | gateway / next hop | Para destino remoto, ARP resuelve el MAC del gateway, no el del destino. |
| subred / máscara / difusión | sub-rede / máscara / broadcast | subnet / mask / broadcast | La máscara separa porción de red y de host. |
| direcciones privadas | endereços privados | private addresses | Bloques RFC 1918: 10/8, 172.16/12, 192.168/16. |
| NXDOMAIN | NXDOMAIN | NXDOMAIN | Es una respuesta («Name Error», RFC 1035), no un timeout. |
| resolvedor | resolvedor | resolver | Se distingue de la conectividad IP. |
| cola de impresión / Spooler | fila de impressão / Spooler | print queue / Spooler | El spooler acepta trabajos y ordena su envío a la cola. |
| bloqueo de cuenta (4740) | bloqueio de conta (4740) | account lockout (4740) | Evento 4740: cuenta de usuario bloqueada; revisar origen. |
| MFA | MFA | MFA | Autenticación multifactor / autenticação multifator; nunca pedir el código. |
| tubería / objetos | pipeline / objetos | pipeline / objects | PowerShell pasa objetos; `Where-Object` filtra por propiedades. |
| vista previa `-WhatIf` | simulação `-WhatIf` | preview `-WhatIf` | Muestra qué pasaría; el cmdlet no se ejecuta. |
| host / item / trigger / problema (Zabbix) | host / item / trigger / problema | host / item / trigger / problem | Item = métrica; trigger = expresión umbral OK/PROBLEM; problema = trigger en PROBLEM. |
| línea base / p95 | linha de base / p95 | baseline / p95 | p95 no es promedio. |
| reversión | reversão | rollback | Volver a un estado conocido dentro de la ventana. |
| copia de seguridad / restauración | backup / restauração | backup / restore | RPO ≠ RTO; se mantienen las siglas. |
| llamado / ticket, plazo, guardia | chamado, prazo, plantão | ticket, deadline, shift/on-call | Uso profesional PT-BR en las frases de los casos. |
| escalamiento / relevo | escalonamento / passagem de plantão | escalation / handover | «Handover» se conserva como término de trabajo frecuente. |

## Fuentes primarias consultadas

### Microsoft Learn

- APIPA y direccionamiento IPv4 (169.254.0.0/16, sin gateway por defecto):
  https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2008-R2-and-2008/dd379547(v=ws.10)?redirectedfrom=MSDN
- Auditoría de cuentas; evento 4740 «A user account was locked out»:
  https://learn.microsoft.com/zh-tw/windows/security/threat-protection/auditing/audit-user-account-management
- PowerShell `Where-Object` (selecciona objetos por valores de propiedad):
  https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/where-object?view=powershell-7.5
- PowerShell `Restart-Service`, parámetro `-WhatIf` («Shows what would happen
  if the cmdlet runs. The cmdlet is not run.»):
  https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/restart-service?view=powershell-7.5
- Print spooler (acepta trabajos y programa su orden en la cola):
  https://learn.microsoft.com/en-us/defender-for-identity/security-assessment-print-spooler
- Microsoft Entra multifactor authentication (MFA):
  https://learn.microsoft.com/en-us/entra/identity/authentication/tutorial-enable-azure-mfa

### Cisco

- IPv4: máscara de subred, ARP (mapea IP a MAC; para red remota se pide el MAC
  del default gateway) y ruta por defecto:
  https://www.cisco.com/c/en/us/td/docs/switches/datacenter/nexus3000/sw/unicast/93x/configuration/guide/cisco-n3000-nx-os-unicast-routing-configuration-guide-101x/m_configuring_ipv4.html

### IETF / RFC

- RFC 1035, *Domain names — implementation and specification* (códigos de
  respuesta DNS, incluido Name Error):
  https://datatracker.ietf.org/doc/rfc1035/
- RFC 6761 (cita NXDOMAIN como «Name Error» de RFC 1035):
  https://datatracker.ietf.org/doc/html/rfc6761
- RFC 1918, *Address Allocation for Private Internets* (bloques privados;
  referencia canónica citada en documentos IETF consultados):
  https://www.rfc-editor.org/info/rfc1918
- RFC 2131, *Dynamic Host Configuration Protocol* (mensajes
  DHCPDISCOVER/OFFER/REQUEST/ACK y lease; identificado en el grupo dhc):
  https://datatracker.ietf.org/wg/dhc/documents/

### Zabbix

- Definiciones host/item/trigger/problem (documentación oficial en el repo de
  documentación de Zabbix):
  https://git.zabbix.com/projects/WEB/repos/documentation/raw/en/manual/definitions.xliff?at=342f54e88d2aef20cc83431c644f12360e818bda
- Triggers y severidad (guías oficiales de plantillas):
  https://www.zabbix.com/documentation/guidelines/en/thosts/configuration/template_triggers
- Plantillas con items y triggers:
  https://www.zabbix.com/documentation/7.2/en/manual/config/templates/template
