# Módulo 6: Controlabilidad, observabilidad y ubicación de polos (Ackermann)

**Objetivo:** Criterio de Kalman \(\mathcal{C}, \mathcal{O}\) y diseño de realimentación de estados \(u = -K\mathbf{x}\).

#### Problema de apertura
Para \(A=\begin{pmatrix}0 & 1\\ 0 & -2\end{pmatrix}, B=\begin{pmatrix}0\\ 1\end{pmatrix}\), verifica controlabilidad y halla \(K\) para polos en \(-3, -4\).

#### Marco teórico y modelo mental
Puedes reubicar todos los polos de \((A - BK)\) arbitrariamente si y solo si la matriz de controlabilidad \(\mathcal{C} = [B\; AB\; \dots\; A^{n-1}B]\) tiene rango completo \(n\).

### Tema 1: Controlabilidad, observabilidad y ubicación de polos (Ackermann) · Integración · 2,5 h

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** \(\mathcal{C} = \begin{pmatrix}0 & 1\\ 1 & -2\end{pmatrix}\), \(\det\mathcal{C} = -1 \neq 0\) (controlable). **Paso 2:** Polinomio deseado \(s^2+7s+12\); polinomio de \(A-BK\) es \(s^2+(2+k_2)s+k_1\). **Resultado:** \(K = [12\;\; 5]\).

#### Práctica guiada (predice antes de desplegar)
¿Si un sistema es no controlable, qué modos no puedes mover con \(u=-K\mathbf{x}\)?

<details>
<summary>Comprobar predicción</summary>

Los autovalores asociados al subespacio no controlable.

</details>

#### Detecta el error
Un diseñador asigna polos extremadamente rápidos (\(s=-200\)) saturando inmediatamente el actuador físico.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Aplicación)
Resuelve el caso planteado en *Práctica guiada* para **Controlabilidad, observabilidad y ubicación de polos (Ackermann)**.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué:** Criterio de rango de la matriz de controlabilidad \(\mathcal{C}\) y descomposición de Kalman.
- **Desarrollo paso a paso:** Los autovalores asociados al subespacio no controlable permanecen invariantes en \(\det(sI-(A-BK))\) sin importar la ganancia \(K\).
- **Comprobación:** Por el test PBH, si \(\mathbf{v}^T B = 0\) para un autovector izquierdo \(\mathbf{v}^T A = \lambda \mathbf{v}^T\), entonces \(\mathbf{v}^T (A-BK) = \lambda \mathbf{v}^T\) y el polo \(\lambda\) no se mueve. \(\checkmark\)

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico **Controlabilidad, observabilidad y ubicación de polos (Ackermann)** sin confundir dominio continuo y discreto? — Si fallas, relee *Marco teórico*.
2. **Criterio 2:** ¿Reproduje el ejemplo paso a paso? — Si fallas, repite el *Procedimiento*.
3. **Criterio 3:** ¿Corregí el error típico? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Controlabilidad, observabilidad y ubicación de polos (Ackermann)** consolidado, avanzas al siguiente bloque de Control Digital y Moderno.
