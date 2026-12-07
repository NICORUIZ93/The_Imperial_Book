# Módulo 4: Postmortems sin culpables (Blameless Postmortems)

**Objetivo:** Línea de tiempo exacta, causa raíz sistémica, factores contribuyentes y acciones preventivas con dueño y fecha.

#### Problema de apertura
Un ingeniero borró una tabla en producción durante mantenimiento. ¿Cómo redactas el postmortem?

#### Marco teórico y modelo mental
Culpar a una persona por ejecutar un comando oculta la falla del sistema que permitió que un error humano tirara producción. El postmortem busca arreglar guardrails, pruebas y alertas.

### Tema 1: Postmortems sin culpables (Blameless Postmortems) · Integración · 1,5 h

Culpar a una persona por ejecutar un comando oculta la falla del sistema que permitió que un error humano tirara producción. El postmortem busca arreglar guardrails, pruebas y alertas.

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** Línea de tiempo UTC objetiva. **Paso 2:** Qué falló en los controles (permisos, falta de confirmación/backup). **Paso 3:** Acciones concretas (ej. restringir permisos + backup automático probado).

#### Práctica guiada (predice antes de desplegar)
¿Qué característica debe tener cada acción correctiva al final de un postmortem?

<details>
<summary>Comprobar predicción</summary>

Debe ser concreta, verificable, tener responsable y fecha límite.

</details>

#### Detecta el error
Un postmortem concluye «tener más cuidado la próxima vez» en lugar de cambiar el sistema.

