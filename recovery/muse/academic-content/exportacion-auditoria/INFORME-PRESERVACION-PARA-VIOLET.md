# Informe de preservación — NExys V14 Etapa 0 (para Violet)

Fecha: 2026-12-17. **Etapa 0 COMPLETADA Y VERIFICADA.** El JSON académico original se obtuvo por la vía de copiar (descargar/compartir/guardar no funcionan en la app Muse de Maick; copiar sí) y llegó íntegro.

## Archivo recuperado
- `nexys-contenido-academico-2026-12-17.json` — 1996368 bytes — SHA256 `2c6b354de75b73611b09ccb2ff07d0980a42536d24fff3a678ab65f41eaef210`
- Formato `nexys-contenido-completo` v1, generado 2026-12-17T03:32:21.107Z.
- `progreso: null`, `manifiesto.progresoIncluido: false`: **sin progreso personal ni datos sensibles** (solo correos ficticios de laboratorio tipo ana@empresa.com). Es copia solo-contenido, apta para GitHub.
- Manifiesto por entidad: `MANIFIESTO-ENTIDADES.json` (370 hashes: 41 lecciones, 163 fichas, 142 términos, 12 módulos, 12 bloques).

## Validación (validar_exportacion.py, ajustado a claves reales sin debilitarlo)
Conteos calculados desde las entidades, no desde el bloque declarado:
41 lecciones · 117 secciones · 189 preguntas en lecciones + 8 generales · 163 fichas · 142 términos · 12 módulos Camino a NOC · 24 casos Dominar · 10 Customer LAB · 3 variantes NOC Live · 3 turnos WorkShift / 15 incidentes · 4 rutas · 18 habilidades.
IDs de lección y ficha únicos; fichas↔detalle coinciden por ID; referencias caminoANoc→lecciones y preguntas→lecciones íntegras. **RESULTADO: OK, exit 0.**
Selftest re-ejecutado: válido OK, corrupto FALLO (5 errores, exit != 0). El validador sigue fallando con datos corruptos.

## Avisos honestos
- Secciones, preguntas, términos y módulos no traen ID estable propio en el original: se asignan según IDENTIFICADORES.md en la Etapa 1 sin renombrar los IDs existentes de lección/ficha.
- 142 entradas de glosario con 134 términos únicos: hay términos repetidos en distinta categoría; se conserva tal cual, sin deduplicar.
- Descargar/compartir/guardar siguen sin funcionar en la app de Maick; la vía fiable de exportación es copiar.

## Implementado
Inventario, identificadores, versionado, separación de datos, recuperación, validador funcional, JSON original verificado, manifiesto por entidad. Contenido integrado en la standalone y en el paquete Full Export; JSON e informe subidos a la rama `import/muse-recovery` bajo `recovery/muse/` (main intacto, sin merge ni compilación).

## Siguiente paso
Etapa 1 (lección modelo redes/DNS/DHCP) solo tras revisión de Violet de este archivo. Codex no implementa cambios.

## Análisis de hash vs generación en la app
- Archivo copiado: 1.996.368 bytes, SHA256 `2c6b354d…ef210`, con **46.601 saltos CRLF** (conversión del portapapeles/pegado en Windows), pretty-print indent 2, sin newline final ni BOM.
- Normalizado CRLF→LF: 1.949.767 bytes (=1,86 MiB, el tamaño mostrado por la app), SHA256 `33975ab2…d71ad`. La re-serialización pretty-2 reproduce exactamente esos bytes: el contenido no se alteró al copiar, solo los saltos de línea.
- El SHA de la generación de prueba en la app (`817c1028…f92`) no es reproducible desde este archivo porque cada generación incrusta su propia marca `generado` (aquí `2026-12-17T03:32:21.107Z`); el hash cambia en cada exportación aunque el contenido sea idéntico. Hash de contenido sin `generado` (pretty-2): `ceda9d7d…7417e`.
- Traducciones: 8.047 pares ES/PT completos (0 faltantes), 164 textos EN (solo Customer LAB, como declara `idiomas`).
- Privacidad: `progreso: null`; sin credenciales/tokens/datos personales; solo correos ficticios de laboratorio.
- Violet confirmó independientemente desde Drive: JSON válido, 41/163/163/142/12/10/3/3, progreso vacío.
- La standalone con contenido real es solo respaldo independiente; NO se integra en la versión de Codex. Sin Etapa 1 hasta aprobación definitiva de Violet.
