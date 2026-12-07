# Módulo 1: Anatomía de un test: Arrange-Act-Assert y casos borde

**Objetivo:** Estructura AAA (*Arrange, Act, Assert*), partición de equivalencias y valores límite.

#### Problema de apertura
Diseña casos borde para una función `descuento(porcentaje)` válida entre `0` y `100`.

#### Marco teórico y modelo mental
Cada prueba debe probar un comportamiento concreto en tres fases limpias: prepara datos (*Arrange*), ejecuta la acción (*Act*) y verifica el resultado (*Assert*). Los bugs viven en los bordes (`0`, `-1`, vacío, `null`, máximo).

**Ficha conceptual (las 5 preguntas clave para Anatomía de un test: Arrange-Act-Assert y casos borde):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Mecanismo técnico y modelo de ejecución que gobierna el componente o herramienta del módulo. |
| **Para qué sirve** | Construir software o infraestructura mantenible, predecible y verificable ante fallos. |
| **De dónde sale** | De la arquitectura subyacente del lenguaje, protocolo, sistema operativo o plataforma. |
| **Por qué se aplica aquí** | Porque conocer cómo funciona por dentro evita bugs silenciosos y facilita depurar rápido. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, inspeccionando salidas reales y validando casos borde. |


### Tema 1: Anatomía de un test: Arrange-Act-Assert y casos borde · Fundamentos · 1,5 h

Cada prueba debe probar un comportamiento concreto en tres fases limpias: prepara datos (*Arrange*), ejecuta la acción (*Act*) y verifica el resultado (*Assert*). Los bugs viven en los bordes (`0`, `-1`, vacío, `null`, máximo).

![Diagrama conceptual de testing](/content/figures/fundamentos/gap-testing.svg)

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** Válidos: `0`, `50`, `100`. **Paso 2:** Inválidos límite: `-1`, `101`, `NaN`/`None`.

#### Práctica guiada (predice antes de desplegar)
¿Por qué conviene una sola razón de fallo por cada test?

<details>
<summary>Comprobar predicción</summary>

Para saber de inmediato qué comportamiento se rompió sin depurar 10 aserciones mezcladas.

</details>

#### Detecta el error
Un desarrollador prueba solo el «camino feliz» y deja sin probar entradas vacías o nulas.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Anatomía de un test: Arrange-Act-Assert y casos borde** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Anatomía de un test: Arrange-Act-Assert y casos borde** justificando cada paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La Infraestructura como Código (IaC) mantiene un archivo de estado (`state`) para calcular el *diff* declarativo (`plan` → `apply`), garantizando idempotencia: ejecutar el mismo código múltiples veces converge al mismo estado sin duplicar recursos.
- **Paso 1 · Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Para saber de inmediato qué comportamiento se rompió sin depurar 10 aserciones mezcladas.
- **Comprobación:** Ejecuta `terraform plan` tras aplicar y confirma `No changes. Infrastructure is up-to-date`.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un desarrollador prueba solo el «camino feliz» y deja sin probar entradas vacías o nulas.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un desarrollador prueba solo el «camino feliz» y deja sin probar entradas vacías o nulas. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Anatomía de un test: Arrange-Act-Assert y casos borde** y aplica la regla correcta.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Anatomía de un test: Arrange-Act-Assert y casos borde** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Anatomía de un test: Arrange-Act-Assert y casos borde** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
