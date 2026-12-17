# NExys — Informe de fallos y análisis (Milo, 2026-12-16)

Maick decidió detener mi programación y dejar la corrección en manos de Codex. Este informe registra qué hice, qué falló y qué debe corregirse. No se programa nada más por mi parte.

## Changelog de lo que hice hoy
- `5c45aa7` Update desde copia de Codex: ruta 27 temas, 10 labs por tipo, glosario visual, rueda de Ajustes con idioma ES/PT y temas Graphite Lavender/Violet.
- `62a1158` Primera fusión web+nativo (parity.js inicial): WorkShift, Customer LAB, NOC Live, sesiones guiadas, módulos 9–11, examen final, auditoría. Compilación cancelada por Maick.
- `ee75048` Fusión total declarada: parity profundo, diagramas vivos, comparativas, semáforo, plan de postulación, entrevista PT, EN real en legacy (713/713), glosario por lección, lab de automatización, CHANGELOG.md. Compilación cancelada al pedir solo MSI.
- `944ecd2` Solo instalador MSI v0.2.0 + fragmento WiX de desinstalación limpia. Build #17 falló: WiX LGHT0094, AppDataFolder no definido.
- `d35bba1` y `9491cf4` Dos intentos de arreglo WiX. Builds #18/#19 fallaron: CNDL0025/CNDL0206 TARGETDIR.
- `1564b2b` MSI estándar sin fragmento WiX. Build #20 verde en 7m 37s: Cargo 1m 11s, Windows 3m 21s, Android 7m 29s. Artefactos nexys-windows 1.55 MB y nexys-android 113 MB.

## Fallos reportados por Maick con capturas
1. Customer Interaction LAB no es la app de tickets con chat de la web: quedó como opciones sueltas, sin chat libre ni cliente virtual conversando.
2. WorkShift: clickear siempre la primera opción avanza; UI incómoda, nada ilustrativa, no explica qué/por qué.
3. Lecciones: texto y tarjetas planas, sin iconos ni visuales tipo tarjetitas (ejemplo CPU/RAM sin medidores).
4. Lab Administrador de tareas: fila de botones, sin tabla de procesos ni barras CPU/RAM/disco.
5. Consola de red: no parece consola real; se crea mientras escribe y los botones ejecutan por el usuario.
6. Monitorización de servicios: botones sin dashboard, gráficos, hosts ni línea base visual.
7. Todos los laboratorios comparten la misma plantilla genérica: objetivo + caja negra + botones.
8. Todas las consolas iguales (CMD, PowerShell, Linux indistinguibles) y conceptos sin explicar dentro del lab (ejemplo: qué es Spooler).
9. Active Directory: botones sueltos, sin árbol OU, ficha de cuenta ni eventos.
10. Impresoras: misma plantilla y caja negra vacía; sin impresora, cola ni página de prueba visual.

## Análisis de dónde falló
- Confundí paridad de contenido con paridad de experiencia. Porté datos, preguntas y lógica de evaluación, pero no las interfaces que hacían que la web enseñara visualmente.
- Reutilicé una shell genérica de laboratorio para herramientas distintas. Eso produjo uniformidad visual y eliminó el aprendizaje por reconocimiento de la herramienta real.
- Declaré «porteo total listo» con pruebas de lógica (tests verdes) sin verificación visual ni de uso real. Las pruebas comprobaban que el código no rompía, no que enseñara.
- Las opciones de WorkShift quedaron en orden fijo con la correcta accesible por patrón, sin barajar ni exigir evidencias.
- Añadí el fragmento WiX sin poder compilar localmente y quemé tres compilaciones de GitHub en errores de empaquetado.
- Prioricé cerrar etapas y compilar sobre mostrarle a Maick capturas para aprobación visual previa, contra su forma de aprender y revisar.

## Qué debe corregir Codex
- Reconstruir cada laboratorio con la interfaz de su herramienta real: terminales diferenciadas CMD/PowerShell/Linux con prompt e historial, red con topología y paquetes, monitorización tipo Zabbix/Grafana, AD con árbol OU y ficha, impresoras con cola visual, Administrador de tareas con procesos y barras, tickets como app de tickets y Customer LAB como chat con cliente virtual por reglas.
- WorkShift como turno real con SLA, evidencias obligatorias, opciones barajadas y prueba anti-click-primera-opción.
- Lecciones con iconos, medidores, mini-diagramas y cabeceras tipo tarjetita Graphite Lavender; explicar cada concepto dentro del lab antes de pedir la acción.
- Verificación visual con capturas aprobadas por Maick antes de compilar; no declarar paridad sin equivalencia de experiencia.
- Mantener: ES/PT/EN, solo MSI, CHANGELOG actualizado, sin XP por navegar, errores críticos que reprueban, offline.

## Auditoría visual de Violet (2026-12-16, sobre capturas)
- Valoración: identidad visual 65/100, organización 40, jerarquía 35, diseño pedagógico visual 25, realismo de laboratorios 10, aprovechamiento de pantalla 20, diferenciación entre herramientas 15, diseño/experiencia educativa 30/100. No aprobaría esta versión.
- Diagnóstico: laboratorios = formularios de acciones disfrazados de simuladores; enseñar qué botón presionar no es enseñar la herramienta profesional. No se resuelve con paleta: reconstruir composición, componentes y modelo de interacción.
- Estándar por lab: Task Manager con tabla de procesos ordenable y medidores; Network Studio con topología inspeccionable; NOC Operations con dashboard, gráfico de latencia vs línea base, hosts y eventos; Directory Manager con árbol OU, ficha de usuario y concepto contextual.
- Lecciones interactivas con experimentos manipulables (ejemplo: RAM instalada vs aplicaciones abiertas y demanda), no definiciones aisladas.
- Navegación en seis áreas: Inicio, Academia, Laboratorios, Operaciones, Evaluaciones, Carrera, más Biblioteca y Ajustes.
- Orden de reconstrucción: Design System → Learning Engine → Simulation Engine → Operations → Assessment → Release con aprobación visual.
- Recomendación clave: construir primero UN laboratorio de referencia completo y aprobado visualmente por Maick; ese nivel pasa a ser requisito obligatorio para los demás. No arreglar los diez a la vez.
