# Modelo de datos — `modelo/leccion-modelo.json`

Independiente de WebView/DOM: ningún campo describe HTML, CSS ni widgets.
La demo incrusta el contenido visible solo porque `file://` no permite
`fetch` del JSON; el JSON es la fuente canónica.

| Clave | Contenido |
|---|---|
| `meta` | id conservado `cero-internet`, `sourceLessonId`, título/tagline ES/PT, fuente + SHA256, apoyo `osi`/`subnetting`, objetivos |
| `contenido.seccionesOriginales` | 2 secciones verbatim con ID `sec-cero-internet-01/02` |
| `contenido.teoriaProgresiva` | 5 secciones nuevas `sec-…-03..07`: IP/máscara, gateway, DHCP/DORA, DNS, diagnóstico |
| `contenido.erroresFrecuentes` | 5 errores con explicación ES/PT |
| `contenido.glosario` | APIPA, lease, DORA |
| `presentacion` | diagramTitle/nodos/pasos originales + diagrama del simulador (nodos/enlaces/pasos declarativos) |
| `simulacion` | `sim-dhcp-dns-gateway`: estado inicial, acciones, reglas/transiciones declarativas, simplificaciones |
| `evaluacion` | 5 competencias `comp-*` (criterios/evidencias), 4 preguntas originales + 4 autónomas `q-cero-internet-01..08`, práctica guiada/autónoma, rúbrica de ticket, criterio de dominio sin XP |
| `progreso` | Esquema separado, referencias por ID estable, `sinDatosPersonales: true` |

## Reglas del modelo
- Todo texto visible es `{es, pt}` completo (verificado por test: 0 incompletos).
- IDs según `nexys-v14-etapa0/IDENTIFICADORES.md`: minúsculas ASCII, guiones,
  inmutables; registrados en `modelo/registro-ids.json` (22 entidades).
- El original no se reescribe: los IDs nuevos viven en el registro de mapeo.
- El progreso referencia IDs, nunca títulos ni posiciones.
