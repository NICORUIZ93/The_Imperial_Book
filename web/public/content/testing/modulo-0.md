# Módulo 0: Orientación y Puerta de Entrada

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** `foundations` y un lenguaje de programación.
> - **Resultado verificable:** Diseñar suites de pruebas rápidas y deterministas (unitarias, integración y E2E) sin pruebas frágiles.
> - **Qué NO cubre (Fuente Única de Verdad):** **Es dueño único de la metodología de Testing.** Los cursos de lenguajes y frameworks enlazan aquí.

**Objetivo:** Módulo 0 de orientación y test diagnóstico de 10 preguntas.

### Instalación del entorno desde cero (Windows, macOS y Linux)
- **Windows / macOS / Linux:** Python (`pytest`), Node (`node:test`) o Java (`JUnit 5`).

#### Problema de apertura
¿Por qué una suite con 500 pruebas que tarda 40 minutos y falla aleatoriamente termina siendo ignorada por el equipo?

#### Marco teórico y modelo mental
Probar software a mano en la interfaz cada vez que cambias una línea no escala. Las pruebas automáticas son una red de seguridad ejecutable en segundos.

**Ficha conceptual (las 5 preguntas clave para Orientación y Puerta de Entrada):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Orientación y Puerta de Entrada** dentro de `testing`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Orientación y Puerta de Entrada** en proyectos de testing. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `testing`. |
| **Por qué se aplica aquí** | Porque dominar **Orientación y Puerta de Entrada** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Orientación y Puerta de Entrada**. |


### Tema 1: Orientación y Puerta de Entrada · Fundamentos · 0,5 h

Probar software a mano en la interfaz cada vez que cambias una línea no escala. Las pruebas automáticas son una red de seguridad ejecutable en segundos.

#### Procedimiento y ejemplo resuelto paso a paso

Completa el diagnóstico de 10 preguntas sobre aserciones, casos borde y determinismo antes del Módulo 1.

#### Práctica guiada (predice antes de desplegar)
¿Qué significa que una prueba sea *flaky* (inestable)?

<details>
<summary>Comprobar predicción</summary>

Que a veces pasa y a veces falla sin cambiar el código (por reloj, red o concurrencia).

</details>

#### Detecta el error
Un equipo tiene 95 % de cobertura de líneas sin ninguna aserción real verificando resultados.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Orientación y Puerta de Entrada** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Orientación y Puerta de Entrada** justificando cada paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Que a veces pasa y a veces falla sin cambiar el código (por reloj, red o concurrencia).
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un equipo tiene 95 % de cobertura de líneas sin ninguna aserción real verificando resultados.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un equipo tiene 95 % de cobertura de líneas sin ninguna aserción real verificando resultados. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Orientación y Puerta de Entrada** y aplica la regla correcta.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Orientación y Puerta de Entrada** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Orientación y Puerta de Entrada** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
