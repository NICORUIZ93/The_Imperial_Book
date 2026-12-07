# Módulo 1: Vectores en R^n y producto punto

**Objetivo:** Vectores geométricos y algebraicos, norma euclidiana, combinación lineal y producto punto.

#### Problema de apertura
Dos fuerzas actúan sobre una pieza mecánica en direcciones \(\mathbf{u}=(3,4)\) y \(\mathbf{v}=(-4,3)\). ¿Cómo verificas sin dibujar que son perpendiculares?

#### Marco teórico y modelo mental
Un vector representa simultáneamente magnitud y dirección (o una lista ordenada de características/estados). El producto punto \(\mathbf{u}\cdot\mathbf{v} = \sum u_i v_i = \|\mathbf{u}\|\|\mathbf{v}\|\cos\theta\) mide alineación y ortogonalidad.

### Tema 1: Vectores en R^n y producto punto · Fundamentos · 2 h

Un vector representa simultáneamente magnitud y dirección (o una lista ordenada de características/estados). El producto punto \(\mathbf{u}\cdot\mathbf{v} = \sum u_i v_i = \|\mathbf{u}\|\|\mathbf{v}\|\cos\theta\) mide alineación y ortogonalidad.

![Vector en el plano y proyección ortogonal](/content/figures/fundamentos/alg-vectores.svg)

#### Procedimiento y ejemplo resuelto paso a paso

Calcula \(\mathbf{u}\cdot\mathbf{v} = 3(-4) + 4(3) = -12 + 12 = 0\). Producto punto cero implica ángulo de \(90^\circ\) (ortogonales). Norma de \(\mathbf{u}\): \(\|\mathbf{u}\| = \sqrt{3^2+4^2} = 5\).

#### Práctica guiada (predice antes de desplegar)
Predice si \((1,2,3)\cdot(2,-1,0)\) es positivo, negativo o cero.

<details>
<summary>Comprobar predicción</summary>

\(1(2) + 2(-1) + 3(0) = 0\): son vectores ortogonales en \(\mathbb{R}^3\).

</details>

#### Detecta el error
Un estudiante calcula la norma de \((3, -4)\) como \(\sqrt{3^2 - 4^2}\). Corrige el signo en la suma de cuadrados.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Aplica directamente el concepto central de **Vectores en R^n y producto punto** al caso planteado en la práctica guiada y comprueba tus cálculos.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** En álgebra lineal, los sistemas \(Ax = b\), bases y transformaciones se resuelven mediante reducción gaussiana, determinantes o ecuación característica \(\det(A - \lambda I) = 0\) conservando la independencia lineal.
- **Paso 1 · Planteamiento y cálculo:** **Resultado:** \(1(2) + 2(-1) + 3(0) = 0\): son vectores ortogonales en \(\mathbb{R}^3\).
- **Comprobación:** Sustituye la solución en \(Ax = b\) o verifica \(A v = \lambda v\) e independencia lineal.

</details>

