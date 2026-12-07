# Módulo 4: Postmortems sin culpables (Blameless Postmortems)

**Objetivo:** Línea de tiempo exacta, causa raíz sistémica, factores contribuyentes y acciones preventivas con dueño y fecha.

#### Problema de apertura
Un ingeniero borró una tabla en producción durante mantenimiento. ¿Cómo redactas el postmortem?

#### Marco teórico y modelo mental
Culpar a una persona por ejecutar un comando oculta la falla del sistema que permitió que un error humano tirara producción. El postmortem busca arreglar guardrails, pruebas y alertas.

**Ficha conceptual (las 5 preguntas clave para Postmortems sin culpables (Blameless Postmortems)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Postmortems sin culpables (Blameless Postmortems)** dentro de `escritura-tecnica`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Postmortems sin culpables (Blameless Postmortems)** en proyectos de escritura tecnica. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `escritura-tecnica`. |
| **Por qué se aplica aquí** | Porque dominar **Postmortems sin culpables (Blameless Postmortems)** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Postmortems sin culpables (Blameless Postmortems)**. |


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

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Postmortems sin culpables (Blameless Postmortems)** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Postmortems sin culpables (Blameless Postmortems)** justificando cada paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Se descompone el problema de escritura tecnica separando interfaz/entrada, lógica central y validación explícita de casos borde antes de producir la salida.
- **Paso 1 · Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Debe ser concreta, verificable, tener responsable y fecha límite.
- **Comprobación:** Ejecuta la solución sobre el caso nominal y al menos un caso borde verificando la salida y ausencia de errores.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un postmortem concluye «tener más cuidado la próxima vez» en lugar de cambiar el sistema.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un postmortem concluye «tener más cuidado la próxima vez» en lugar de cambiar el sistema. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Se descompone el problema de escritura tecnica separando interfaz/entrada, lógica central y validación explícita de casos borde antes de producir la salida.
- **Paso 1 · Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Postmortems sin culpables (Blameless Postmortems)** y aplica la regla correcta.
- **Comprobación:** Ejecuta la solución sobre el caso nominal y al menos un caso borde verificando la salida y ausencia de errores.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Postmortems sin culpables (Blameless Postmortems)** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Postmortems sin culpables (Blameless Postmortems)** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
