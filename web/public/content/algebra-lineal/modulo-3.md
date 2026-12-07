# Módulo 3: Sistemas lineales y eliminación gaussiana

**Objetivo:** Matriz aumentada, operaciones elementales por fila, forma escalonada reducida (RREF) y pivotes.

#### Problema de apertura
Un circuito eléctrico de 3 mallas genera un sistema 3×3 acoplado. ¿Cómo lo resuelves mecánicamente sin perder signos?

#### Marco teórico y modelo mental
La eliminación gaussiana reduce sistemáticamente un sistema \(A\mathbf{x}=\mathbf{b}\) a forma triangular superior sin alterar su conjunto solución, revelando pivotes y variables libres.

**Ficha conceptual (las 5 preguntas clave para Sistemas lineales y eliminación gaussiana):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Aplicación de espacios vectoriales, matrices y transformaciones lineales centrada en **Sistemas lineales y eliminación gaussiana**. |
| **Para qué sirve** | Para resolver sistemas de ecuaciones, descomponer datos y analizar estabilidad dentro del flujo de Sistemas lineales y eliminación gaussiana. |
| **De dónde sale** | Surge de la linealidad y conservación de combinaciones lineales. |
| **Por qué se aplica aquí** | Porque permite diseñar, analizar y depurar **Sistemas lineales y eliminación gaussiana** con criterio cuantitativo y sin atajos. |
| **Cómo se comprueba** | Se comprueba verificando casos límite y aplicando el criterio clave: verifica dimensiones, rango y Ax = b. |


### Tema 1: Sistemas lineales y eliminación gaussiana · Aplicación · 2,5 h

La eliminación gaussiana reduce sistemáticamente un sistema \(A\mathbf{x}=\mathbf{b}\) a forma triangular superior sin alterar su conjunto solución, revelando pivotes y variables libres.

#### Procedimiento y ejemplo resuelto paso a paso

Resuelve \(x + 2y = 5\), \(3x + 4y = 11\). Paso 1: matriz aumentada \(\begin{pmatrix}1 & 2 & | & 5\\ 3 & 4 & | & 11\end{pmatrix}\). Paso 2: \(F_2 \leftarrow F_2 - 3F_1\) da \(\begin{pmatrix}1 & 2 & | & 5\\ 0 & -2 & | & -4\end{pmatrix}\). Paso 3: sustituyendo atrás, \(y = 2\), \(x = 1\).

#### Práctica guiada (predice antes de desplegar)
Si en la forma escalonada aparece una fila \([0\;0\;0\;|\;7]\), ¿cuántas soluciones tiene el sistema?

<details>
<summary>Comprobar predicción</summary>

Cero soluciones (sistema inconsistente), porque \(0 = 7\) es imposible.

</details>

#### Detecta el error
Un alumno divide una fila por cero o suma un número constante a toda la fila. Recuerda las únicas 3 operaciones elementales válidas.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Aplica directamente el concepto central de **Sistemas lineales y eliminación gaussiana** al caso planteado en la práctica guiada y comprueba tus cálculos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Aplica directamente el concepto central de **Sistemas lineales y eliminación gaussiana** al caso planteado en la práctica guiada y comprueba tus cálculos. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En álgebra lineal, los sistemas \(Ax = b\), bases y transformaciones se resuelven mediante reducción gaussiana, determinantes o ecuación característica \(\det(A - \lambda I) = 0\) conservando la independencia lineal.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Identifica los datos del problema y verifica las condiciones del método. **Paso 2:** Ejecuta la operación o transformación sin omitir signos. **Resultado:** Cero soluciones (sistema inconsistente), porque \(0 = 7\) es imposible.
- **Comprobación:** Sustituye la solución en \(Ax = b\) o verifica \(A v = \lambda v\) e independencia lineal.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un alumno divide una fila por cero o suma un número constante a toda la fila. Recuerda las únicas 3 operaciones elementales válidas.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un alumno divide una fila por cero o suma un número constante a toda la fila. Recuerda las únicas 3 operaciones elementales válidas. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En electrónica de potencia los interruptores operan en conmutación (corte/saturación) para minimizar pérdidas. En régimen periódico estable, el voltaje promedio en el inductor durante un ciclo \(T_s\) es cero (balance volt-segundo) y la corriente promedio en el capacitor es cero (balance de carga).
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** El error proviene de omitir una hipótesis o regla estructural del tema. **Corrección:** Reaplica la definición formal de **Sistemas lineales y eliminación gaussiana** verificando dimensiones/tipos/condiciones antes de concluir.
- **Comprobación:** Verifica que el ciclo útil esté en \(D \in (0, 1)\), las pérdidas térmicas sean seguras y el rizado cumpla la cota.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Puedo explicar con mis palabras el porqué de **Sistemas lineales y eliminación gaussiana** sin leer fórmulas? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Resolví el ejemplo paso a paso y el Ejercicio 1 sin consultar la solución hasta terminar? — Si fallas, repite el *Procedimiento paso a paso*.
3. **Criterio 3:** ¿Detecté y corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Sistemas lineales y eliminación gaussiana** consolidado, ya cuentas con el prerrequisito exacto para avanzar al siguiente módulo de la secuencia.
