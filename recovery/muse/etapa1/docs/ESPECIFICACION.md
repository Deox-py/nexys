# Especificación — Lección modelo V14 Etapa 1 (`cero-internet`)

## Objetivo
Una única lección modelo de redes/IP/DNS/DHCP que demuestre el formato V14
antes de migrar el resto del contenido: datos independientes de la vista,
simulación con reglas reales, evaluación por competencias y paridad ES/PT.

## Fuente y preservación
- Lección original: `cero-internet` de `nexys-contenido-academico-2026-12-17.json`
  (SHA256 `2c6b354de75b73611b09ccb2ff07d0980a42536d24fff3a678ab65f41eaef210`, no modificado).
- Conservado verbatim y citado con `sourceLessonId`: título/tagline ES/PT,
  2 secciones (title/intuition/body/real/fail/keys), diagramTitle, 4 nodos,
  5 pasos y 4 preguntas (correct/options/explanation ES/PT).
- Apoyo citado: `osi` (diagnóstico por capas) y `subnetting` (máscara /24).
- Lo nuevo se marca `origen: "nuevo-v14"`; lo original, `origen: "original"`.

## Alcance funcional
1. Teoría progresiva desde cero (ES/PT): IP/máscara, gateway, DHCP/DORA con
   T1/T2/expiración/APIPA, DNS≠IP, diagnóstico ordenado, errores frecuentes.
2. Diagrama interactivo PC — DHCP/DNS — Gateway — Internet con estado vivo
   y viaje de un clic paso a paso.
3. Simulador con reloj acelerado y terminal (`ipconfig`, `ping`, `nslookup`).
4. Práctica guiada (DNS caído, pistas progresivas) y autónoma (variante
   aleatoria DNS/gateway/APIPA/sana, sin pistas).
5. Ticket documentado evaluado con rúbrica.
6. Evaluación por competencias con evidencia; **sin XP como criterio**.
7. Selector ES/PT con paridad total del texto visible.

## Objetivos de aprendizaje (no plantilla rígida)
Comprender · Visualizar · Experimentar · Resolver · Documentar · Dominar.
Cada lección futura usa los que aporten; esta los usa todos por ser el modelo.

## Fuera de alcance
Migración de otras lecciones, persistencia real de progreso, cuentas,
GitHub/ZIP, validador y regresiones (otro agente).
