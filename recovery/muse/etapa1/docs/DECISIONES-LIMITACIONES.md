# Decisiones y limitaciones (simplificaciones didácticas)

1. **Tiempos acelerados**: lease de 120 s simulados (real: horas/días) para
   ver T1/T2/expiración en una sesión. Los porcentajes 50%/87.5% son reales.
2. **Un solo cliente y un solo servidor DHCP**: sin relay, sin scopes,
   reservas, failover ni opciones avanzadas (solo IP/máscara/gateway/DNS).
3. **DNS sin caché/TTL detallado**: se menciona en teoría que la caché puede
   enmascarar la caída unos minutos; el simulador muestra el síntoma puro.
   Solo 2 registros de ejemplo (google.com, example.com).
4. **Gateway y DNS comparten 192.168.1.1** (como un router doméstico) pero se
   apagan por separado: decisión didáctica para aislar síntomas. Consecuencia:
   con gateway caído, nslookup sigue respondiendo (DNS local).
5. **APIPA determinista** (169.254.73.20) y reintento cada 30 s simulados;
   sin detección de conflictos ni ARP real.
6. **Sin IPv6, Wi-Fi real, latencia, pérdida ni NAT**: fuera del objetivo N1
   de esta lección.
7. **Demo sin fetch**: `file://` bloquea leer el JSON; la demo incrusta el
   contenido visible y el JSON canónico queda en `modelo/`. Riesgo de deriva
   si se edita uno sin el otro (mitigado: tests de paridad sobre el modelo).
8. **Progreso solo en memoria** en la demo; el esquema persistente está
   definido en el modelo pero no implementado (sin datos personales).
9. **Rúbrica de ticket automática por heurística** (longitud + comandos +
   términos clave): orientativa, no sustituye revisión humana.
10. **Verificación visual limitada**: sin jsdom ni navegador headless en el
    entorno; se verificó sintaxis (`node --check`), lógica (tests Node) y
    render/interacción con un stub DOM mínimo. Falta prueba en navegador real.
