# Módulo 1: Anatomía de un test: Arrange-Act-Assert y casos borde

**Objetivo:** Estructura AAA (*Arrange, Act, Assert*), partición de equivalencias y valores límite.

#### Problema de apertura
Diseña casos borde para una función `descuento(porcentaje)` válida entre `0` y `100`.

#### Marco teórico y modelo mental
Cada prueba debe probar un comportamiento concreto en tres fases limpias: prepara datos (*Arrange*), ejecuta la acción (*Act*) y verifica el resultado (*Assert*). Los bugs viven en los bordes (`0`, `-1`, vacío, `null`, máximo).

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

