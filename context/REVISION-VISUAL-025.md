# NExys · Revisión visual y didáctica 0.2.5

La revisión cubre el código de las vistas y los estilos compartidos. Las pruebas de navegación miden anchura y errores de ejecución. No sustituyen una revisión de cada pantalla en un dispositivo físico.

| Área | Hallazgo | Ajuste o criterio de comprobación |
|---|---|---|
| Inicio y ruta | El título y la experiencia compiten por espacio en móvil. | El indicador conserva su ancho y el título permite varias líneas. Inicio mantiene el acceso a la siguiente lección. |
| Lecciones | Un bloque largo separaba la teoría de la práctica. | Atajos al caso, al procedimiento y a la evaluación. Los 37 casos en español plantean una decisión antes de abrir el razonamiento. |
| Biblioteca y repaso | En pantallas anchas, las fichas y las respuestas resultan difíciles de seguir. | Ancho de lectura limitado. Las explicaciones de evaluación muestran la alternativa correcta cuando se falla. |
| Laboratorios | Los títulos no distinguían el tamaño ni el tipo de los grupos. | Seis grupos con iconos y recuentos. Una columna en móvil. |
| Gestión de tickets | La cola se repetía en la terminal y la puntuación de una línea de texto podía bloquear el ejercicio. | Formulario de seis campos en práctica y conservación de valores tras un error. El examen mantiene su registro independiente. |
| WorkShift | Solo el primer P1 tenía un mensaje inicial. | Reportes de turno en portugués para las nueve situaciones. Se conservan adjuntos y comprobación posterior. |
| Customer LAB | Faltaba contexto del usuario. | Diez expedientes, traducción opcional en español y respuestas simuladas tras la decisión adecuada. |
| NOC Live | El supuesto tiempo restante disminuía al avanzar sin medir tiempo. | Fase real, lectura técnica y razonamiento en español por cada paso de WAN, DNS y energía. |
| Academia | Una lista mezclaba teoría, incidentes, empleo y auditoría. | Cuatro grupos con objetivos diferenciados. |
| Carrera y examen | El ensayo debe quedar separado de la evaluación independiente. | Se mantienen rúbrica, prerrequisitos y examen. No se premia abrir una explicación. |
| Ajustes | Versión antigua y apariencia mezclada con perfil. | Secciones separadas de perfil, aspecto y copias. Versión alineada con los instaladores. |
| Temas | Los simuladores usaban fondos oscuros fijos en modo claro. | Fondo, encabezados, tablas y colas se adaptan al tema. |

## Límites

Los diálogos usan respuestas preparadas. No se ha añadido un agente conversacional. Los ejemplos nuevos en español complementan los textos originales en otros idiomas. El formulario verifica el registro de un escalamiento, no una reparación del servicio. Se mantienen Tauri y la firma experimental de Android.

## Verificación

En la primera revisión de 0.2.5 se inspeccionaron capturas de Inicio, Laboratorios, registro de ticket con error, Customer LAB y un caso de DNS a 390 px. La prueba detectó un aviso de éxito duplicado en el laboratorio de Windows. Se eliminó la duplicación y se mantuvo la comprobación que exige exactamente un aviso. La batería de navegador cubre 320, 390 y 1440 px en ES y PT. En la cola se comprueban también los seis temas a 390 px. Los resultados de cada ejecución quedan en GitHub Actions.
