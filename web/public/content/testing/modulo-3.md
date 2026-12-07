# Módulo 3: Dobles de prueba: Stubs, Fakes, Spies y Mocks sin abuso

**Objetivo:** Cuándo aislar dependencias externas (reloj, pasarela de pago) y cómo evitar pruebas acopladas a implementación.

#### Problema de apertura
Tu código llama a `Date.now()` y falla cada medianoche. ¿Cómo lo haces determinista?

#### Marco teórico y modelo mental
Un **Fake** implementa un reemplazo funcional ligero en memoria; un **Stub** devuelve datos fijos; un **Mock** verifica interacciones. Abusar de mocks internos rompe las pruebas en cada refactorización.

**Ficha conceptual (las 5 preguntas clave para Dobles de prueba: Stubs, Fakes, Spies y Mocks sin abuso):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Dobles de prueba: Stubs, Fakes, Spies y Mocks sin abuso** dentro de `testing`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Dobles de prueba: Stubs, Fakes, Spies y Mocks sin abuso** en proyectos de testing. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `testing`. |
| **Por qué se aplica aquí** | Porque dominar **Dobles de prueba: Stubs, Fakes, Spies y Mocks sin abuso** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Dobles de prueba: Stubs, Fakes, Spies y Mocks sin abuso**. |


### Tema 1: Dobles de prueba: Stubs, Fakes, Spies y Mocks sin abuso · Aplicación · 2 h

Un **Fake** implementa un reemplazo funcional ligero en memoria; un **Stub** devuelve datos fijos; un **Mock** verifica interacciones. Abusar de mocks internos rompe las pruebas en cada refactorización.

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** Inyecta un reloj (`Clock` / función `now()`). **Paso 2:** En el test pasa un reloj fijo.

#### Práctica guiada (predice antes de desplegar)
¿Qué pasa si mockeas la propia clase que estás intentando probar?

<details>
<summary>Comprobar predicción</summary>

Que la prueba no verifica absolutamente nada de tu lógica real.

</details>

#### Detecta el error
Un test verifica exactamente cuántas veces se llamó a un método privado interno.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Dobles de prueba: Stubs, Fakes, Spies y Mocks sin abuso** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Dobles de prueba: Stubs, Fakes, Spies y Mocks sin abuso** justificando cada paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Que la prueba no verifica absolutamente nada de tu lógica real.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un test verifica exactamente cuántas veces se llamó a un método privado interno.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un test verifica exactamente cuántas veces se llamó a un método privado interno. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Dobles de prueba: Stubs, Fakes, Spies y Mocks sin abuso** y aplica la regla correcta.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Dobles de prueba: Stubs, Fakes, Spies y Mocks sin abuso** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Dobles de prueba: Stubs, Fakes, Spies y Mocks sin abuso** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
