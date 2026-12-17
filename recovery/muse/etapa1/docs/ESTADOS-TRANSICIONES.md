# Estados y transiciones — `sim-dhcp-dns-gateway`

Implementación: `demo/sim.js` (JS puro sin DOM, exportable a Node).
Lease por defecto: 120 s simulados → T1 = 60 s (50%), T2 = 105 s (87.5%).

## Estado
`{ t, dhcpUp, dnsUp, gatewayUp, config }` donde `config` es `null`,
`{kind:"dhcp", ip, mask, gateway, dns, obtainedAt, t1At, t2At, expiresAt, phase}`
con `phase ∈ bound|renewing|rebinding`, o `{kind:"apipa", ip:169.254.73.20,
mask:/16, gateway:null, dns:null}`.

## Transiciones
| Evento | Condición | Resultado |
|---|---|---|
| Conectar (DORA) | DHCP encendido | Discover→Offer→Request→Ack; concesión 192.168.1.50/24, gw/DNS 192.168.1.1 |
| Conectar | DHCP apagado | Sin Offer → APIPA 169.254.x.x sin gateway/DNS |
| Apagar DHCP | concesión vigente | **Sin efecto inmediato**: la IP sobrevive hasta renovar/expirar |
| Reloj = T1 (50%) | — | Renovación **unicast**; ACK ⇒ lease nuevo; sin ACK ⇒ conserva IP (`renewing`) |
| Reloj = T2 (87.5%) | sin renovar en T1 | **Rebind broadcast**; ACK ⇒ lease nuevo; sin ACK ⇒ conserva hasta expirar |
| Reloj = expiración | sin renovación | Pierde IP → APIPA; reintento DHCP cada 30 s simulados |
| Reintento APIPA | DHCP volvió | DORA completo, recupera concesión |
| `ipconfig /renew` | DHCP encendido/apagado | ACK y lease nuevo / error sin perder concesión vigente |
| `ipconfig /release` | — | Sin configuración |

## Comandos según estado
- `ping <IP LAN>` (impresora .10): ok con IP válida aunque caigan gateway/DNS/DHCP.
- `ping <gateway>`: ok solo si gateway encendido.
- `ping 8.8.8.8`: ok si hay IP válida y gateway; **no necesita DNS**.
- `ping <nombre>`: primero DNS (caído ⇒ «no se pudo encontrar el host»),
  después ruta (gateway caído ⇒ resuelve pero timeout).
- `nslookup <nombre>`: ok si hay DNS configurado y encendido (DNS en la LAN:
  responde aunque el gateway esté caído).
- En APIPA: todo ping/nslookup externo falla (sin gateway ni DNS).
