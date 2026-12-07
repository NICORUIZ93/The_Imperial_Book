# Módulo 3: Sistemas lineales y eliminación gaussiana

**Objetivo:** Matriz aumentada, operaciones elementales por fila, forma escalonada reducida (RREF) y pivotes.

#### Problema de apertura
Un circuito eléctrico de 3 mallas genera un sistema 3×3 acoplado. ¿Cómo lo resuelves mecánicamente sin perder signos?

#### Marco teórico y modelo mental
La eliminación gaussiana reduce sistemáticamente un sistema \(A\mathbf{x}=\mathbf{b}\) a forma triangular superior sin alterar su conjunto solución, revelando pivotes y variables libres.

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

- **Regla aplicada y por qué (teoría):** En álgebra lineal, los sistemas \(Ax = b\), bases y transformaciones se resuelven mediante reducción gaussiana, determinantes o ecuación característica \(\det(A - \lambda I) = 0\) conservando la independencia lineal.
- **Paso 1 · Planteamiento y cálculo:** **Resultado:** Cero soluciones (sistema inconsistente), porque \(0 = 7\) es imposible.
- **Comprobación:** Sustituye la solución en \(Ax = b\) o verifica \(A v = \lambda v\) e independencia lineal.

</details>

