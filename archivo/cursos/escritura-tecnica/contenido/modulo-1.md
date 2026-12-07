# Módulo 1: READMEs reproducibles y guías operativas (Runbooks)

**Objetivo:** Estructura mínima para que cualquier persona arranque un proyecto o resuelva una alerta a las 3 a.m.

#### Problema de apertura
Un compañero clona tu repo y falla al intentar levantarlo porque faltaban variables de entorno.

### Tema 1: READMEs reproducibles y guías operativas (Runbooks) · Fundamentos · 1,5 h

Un README verificable responde en orden: qué hace, prerrequisitos exactos con versiones, comandos de arranque copia-y-pega, cómo verificar que funciona y qué hacer si falla.

![Diagrama conceptual de escritura-tecnica](/content/figures/fundamentos/gap-escritura.svg)

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** Lista prerrequisitos. **Paso 2:** Provee `.env.example` documentado. **Paso 3:** Añade comando de verificación (`curl` o test) con la salida esperada.

#### Práctica guiada (predice antes de desplegar)
¿Qué debe ir primero en un Runbook de incidente?

<details>
<summary>Comprobar predicción</summary>

Cómo verificar el síntoma y cómo mitigar/revertir de forma segura antes de investigar la causa raíz profunda.

</details>

#### Detecta el error
Un README dice «instala las dependencias y corre el proyecto» sin comandos ni versiones.

