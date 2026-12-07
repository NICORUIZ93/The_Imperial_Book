# Módulo 2: Conjuntos, relaciones y funciones discretas

**Objetivo:** Unión, intersección, producto cartesiano (base de SQL JOIN), relaciones de equivalencia y funciones inyectivas/biyectivas.

#### Problema de apertura
Si una tabla tiene 4 filas y otra 5 filas, ¿cuántas filas produce su producto cartesiano?

#### Marco teórico y modelo mental
Las bases de datos relacionales implementan álgebra de conjuntos: un `CROSS JOIN` es un producto cartesiano \(A \times B\) y una clave primaria garantiza una función inyectiva.

**Ficha conceptual (las 5 preguntas clave para Conjuntos, relaciones y funciones discretas):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Principio técnico y modelo cuantitativo del módulo aplicado a sistemas físicos o industriales. |
| **Para qué sirve** | Resolver problemas de dimensionamiento, análisis y diagnóstico con criterios verificables. |
| **De dónde sale** | De leyes físicas de conservación, normas técnicas (ISA/IEC) y modelos matemáticos validados. |
| **Por qué se aplica aquí** | Porque garantiza que el diseño opere dentro de márgenes seguros sin depender de prueba y error. |
| **Cómo se comprueba** | Contrastando unidades del SI, casos extremos y límites nominales de operación. |


### Tema 1: Conjuntos, relaciones y funciones discretas · Fundamentos · 2 h

Las bases de datos relacionales implementan álgebra de conjuntos: un `CROSS JOIN` es un producto cartesiano \(A \times B\) y una clave primaria garantiza una función inyectiva.

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** \(|A \times B| = |A|\cdot|B|\). **Paso 2:** \(4 \times 5 = 20\) pares ordenados.

#### Práctica guiada (predice antes de desplegar)
¿Qué significa que una función hash ideal sea inyectiva sobre un conjunto pequeño?

<details>
<summary>Comprobar predicción</summary>

Que entradas distintas producen salidas distintas (cero colisiones).

</details>

#### Detecta el error
Un estudiante confunde subconjunto (\(\subseteq\)) con pertenencia (\(\in\)).

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Conjuntos, relaciones y funciones discretas** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Resuelve el caso de *Práctica guiada* sobre **Conjuntos, relaciones y funciones discretas** justificando cada paso.
- **Regla aplicada y por qué:** Leyes lógicas (De Morgan), conteo, inducción o propiedades de grafos.
- **Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Que entradas distintas producen salidas distintas (cero colisiones).
- **Comprobación:** Verifica el caso base (n=0/1) y un ejemplo pequeño a mano.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un estudiante confunde subconjunto (\(\subseteq\)) con pertenencia (\(\in\)).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Identifica la falla lógica o técnica y corrígela: Un estudiante confunde subconjunto (\(\subseteq\)) con pertenencia (\(\in\)).
- **Regla aplicada y por qué:** Leyes lógicas (De Morgan), conteo, inducción o propiedades de grafos.
- **Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Conjuntos, relaciones y funciones discretas** y aplica la regla correcta.
- **Comprobación:** Verifica el caso base (n=0/1) y un ejemplo pequeño a mano.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Conjuntos, relaciones y funciones discretas** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Conjuntos, relaciones y funciones discretas** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
