# Módulo 4: Determinantes e inversa de una matriz

**Objetivo:** Determinante 2×2 y 3×3 (expansión por cofactores), interpretación de área/volumen e inversa \(A^{-1}\).

#### Problema de apertura
En Control debes calcular la matriz de controlabilidad y verificar si es invertible. ¿Qué prueba rápida lo decide?

#### Marco teórico y modelo mental
El determinante \(\det(A)\) mide el factor de escala de área/volumen de la transformación \(A\). Si \(\det(A) = 0\), la transformación colapsa el espacio a una dimensión menor y **no existe matriz inversa**.

### Tema 1: Determinantes e inversa de una matriz · Aplicación · 2 h

El determinante \(\det(A)\) mide el factor de escala de área/volumen de la transformación \(A\). Si \(\det(A) = 0\), la transformación colapsa el espacio a una dimensión menor y **no existe matriz inversa**.

#### Procedimiento y ejemplo resuelto paso a paso

Para \(A = \begin{pmatrix}4 & 2\\ 1 & 3\end{pmatrix}\): Paso 1: \(\det(A) = 4(3) - 2(1) = 10 \neq 0\) (invertible). Paso 2: \(A^{-1} = \frac{1}{10}\begin{pmatrix}3 & -2\\ -1 & 4\end{pmatrix}\). Paso 3: verifica \(A A^{-1} = I_2\).

#### Práctica guiada (predice antes de desplegar)
Si multiplicas una fila de \(A\) por 3, ¿por cuánto cambia \(\det(A)\)?

<details>
<summary>Comprobar predicción</summary>

El determinante queda multiplicado por 3 (es multilineal por filas).

</details>

#### Detecta el error
Un estudiante calcula \(\det(2A) = 2\det(A)\) para una matriz \(3\times 3\). Corrige usando \(\det(cA) = c^n \det(A) = 2^3 \det(A)\).

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Aplica directamente el concepto central de **Determinantes e inversa de una matriz** al caso planteado en la práctica guiada y comprueba tus cálculos.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** En álgebra lineal, los sistemas \(Ax = b\), bases y transformaciones se resuelven mediante reducción gaussiana, determinantes o ecuación característica \(\det(A - \lambda I) = 0\) conservando la independencia lineal.
- **Paso 1 · Planteamiento y cálculo:** **Resultado:** El determinante queda multiplicado por 3 (es multilineal por filas).
- **Comprobación:** Sustituye la solución en \(Ax = b\) o verifica \(A v = \lambda v\) e independencia lineal.

</details>

