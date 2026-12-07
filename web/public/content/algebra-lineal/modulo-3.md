# Módulo 3: Sistemas lineales y eliminación gaussiana

**Objetivo:** Matriz aumentada, operaciones elementales por fila, forma escalonada reducida (RREF) y pivotes.

#### Problema de apertura
Un circuito eléctrico de 3 mallas genera un sistema 3×3 acoplado. ¿Cómo lo resuelves mecánicamente sin perder signos?

#### Marco teórico y modelo mental
La eliminación gaussiana reduce sistemáticamente un sistema \(A\mathbf{x}=\mathbf{b}\) a forma triangular superior sin alterar su conjunto solución, revelando pivotes y variables libres.

**Ficha conceptual (las 5 preguntas clave para Sistemas lineales y eliminación gaussiana):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Principio técnico y modelo cuantitativo del módulo aplicado a sistemas físicos o industriales. |
| **Para qué sirve** | Resolver problemas de dimensionamiento, análisis y diagnóstico con criterios verificables. |
| **De dónde sale** | De leyes físicas de conservación, normas técnicas (ISA/IEC) y modelos matemáticos validados. |
| **Por qué se aplica aquí** | Porque garantiza que el diseño opere dentro de márgenes seguros sin depender de prueba y error. |
| **Cómo se comprueba** | Contrastando unidades del SI, casos extremos y límites nominales de operación. |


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

- **Mapa de la pregunta:** Aplica directamente el concepto central de **Sistemas lineales y eliminación gaussiana** al caso planteado en la práctica guiada y comprueba tus cálculos.
- **Regla aplicada y por qué:** Operaciones elementales por fila, determinante o ecuación característica det(A-λI)=0.
- **Desarrollo paso a paso:** **Paso 1:** Identifica los datos del problema y verifica las condiciones del método. **Paso 2:** Ejecuta la operación o transformación sin omitir signos. **Resultado:** Cero soluciones (sistema inconsistente), porque \(0 = 7\) es imposible.
- **Comprobación:** Multiplica A·x o verifica A·A⁻¹ = I y que A·v = λ·v.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un alumno divide una fila por cero o suma un número constante a toda la fila. Recuerda las únicas 3 operaciones elementales válidas.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un alumno divide una fila por cero o suma un número constante a toda la fila. Recuerda 
- **Regla aplicada y por qué:** Operaciones elementales por fila, determinante o ecuación característica det(A-λI)=0.
- **Desarrollo paso a paso:** **Diagnóstico:** El error proviene de omitir una hipótesis o regla estructural del tema. **Corrección:** Reaplica la definición formal de **Sistemas lineales y eliminación gaussiana** verificando dimensiones/tipos/condiciones antes de concluir.
- **Comprobación:** Multiplica A·x o verifica A·A⁻¹ = I y que A·v = λ·v.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Puedo explicar con mis palabras el porqué de **Sistemas lineales y eliminación gaussiana** sin leer fórmulas? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Resolví el ejemplo paso a paso y el Ejercicio 1 sin consultar la solución hasta terminar? — Si fallas, repite el *Procedimiento paso a paso*.
3. **Criterio 3:** ¿Detecté y corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Sistemas lineales y eliminación gaussiana** consolidado, ya cuentas con el prerrequisito exacto para avanzar al siguiente módulo de la secuencia.
