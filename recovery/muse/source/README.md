# NExys standalone

Recreación fiel (no copia exacta del código) de la academia web NExys v13 de Muse,
como app HTML/CSS/JS sin dependencias externas.

## Cómo abrirla

1. Descomprime el ZIP.
2. Abre `index.html` con doble clic en tu navegador. No necesita servidor ni internet.
3. Tu progreso se guarda en el `localStorage` de ese navegador.

> Si cambias de navegador o borras datos del sitio, el progreso local se pierde:
> expórtalo antes desde **Auditoría → Exportar auditoría JSON**.

## Qué incluye

- Panel fiel a la captura v13 (hero, Nivel 2 · 100 XP iniciales, tarjetas y accesos).
- Sidebar completo: Panel, Camino a NOC, Sesiones guiadas, Dominar (casos),
  Labs profundos, Módulos 9–11, Auditoría, WorkShift, Customer LAB,
  NOC Live Incident, Examen final NOC, Estudiar hoy, ¿Listo para trabajar?,
  Diagramas vivos, Tarjetitas, Rutas y Ajustes (idioma/tema/meta).
- Camino a NOC módulos 0–11 (34 lecciones: comprender → experimentar → resolver → dominar).
- Labs con interfaz propia por herramienta: CMD, PowerShell y Linux con prompt,
  historial y autocompletado; Administrador de tareas; Active Directory;
  monitoreo tipo Zabbix; impresora/Spooler; topología de red.
- WorkShift con cola, SLA y opciones barajadas; Customer LAB ES/PT;
  NOC Live Incident; examen por áreas; referencias/glosario buscable;
  diagramas interactivos (DORA, viaje de un paquete, latencia en vivo);
  tarjetitas con información visible + calculadora de subredes.

## Importar el contenido de la NExys web

Cuando tengas el JSON de exportación completa de **Auditoría** de la web:
ábrelo en **Auditoría → Importar contenido de la NExys web**.
Módulos, glosario, examen y progreso del archivo se fusionan sobre esta app.

## Estructura

```
index.html      shell + sidebar
styles.css      tema Graphite Lavender
js/data.js      módulos, glosario y examen (contenido base recreado)
js/labs.js      laboratorios diferenciados
js/app.js       router, vistas, estado e importador de contenido
capturas/       capturas de verificación (no necesarias para usar la app)
```
