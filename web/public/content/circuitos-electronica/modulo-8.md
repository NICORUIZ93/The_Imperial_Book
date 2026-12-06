# Módulo 8: Fasores e impedancia compleja Z(jω)

Convertirás ecuaciones diferenciales de circuitos AC en álgebra compleja directa usando fasores e impedancias.

### Tema 1: Teoría puntual y esquema eléctrico

En régimen permanente senoidal a frecuencia \(\omega\), cada onda \(A\cos(\omega t + \phi)\) se representa por su **fasor** \(\mathbf{A} = A\angle\phi\). Las impedancias generalizan la Ley de Ohm: la resistencia no desfasa (\(Z_R = R\)), el inductor adelanta el voltaje \(90^\circ\) (\(Z_L = j\omega L\)) y el capacitor atrasa el voltaje \(90^\circ\) (\(Z_C = \frac{1}{j\omega C} = -\frac{j}{\omega C}\)).

\[
Z_R = R, \qquad Z_L = j\omega L, \qquad Z_C = \frac{1}{j\omega C} = -j\frac{1}{\omega C}, \qquad \mathbf{I} = \frac{\mathbf{V}}{\mathbf{Z}}
\]

![Circuito RLC en fasores y triángulo de impedancia](/content/figures/circuitos/m08-fasores-impedancia.svg)

[Simulador interactivo: Impedancia y Resonancia RLC (Pestaña 4)](/visuals/temas/ingenieria/circuitos-dc-ac-lab.html)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Impedancia total y corriente fasorial en RLC serie

Del esquema superior: \(\mathbf{V} = 120\angle 0^\circ\,\text{V}\), \(R = 30\,\Omega\), \(X_L = 70\,\Omega\), \(X_C = 30\,\Omega\). Calcula \(\mathbf{Z}\) e \(\mathbf{I}\).

**Desarrollo paso a paso:**

\[
\begin{aligned}
\mathbf{Z} &= 30 + j(70 - 30) = 30 + j40\,\Omega \\
|\mathbf{Z}| &= \sqrt{30^2 + 40^2} = 50\,\Omega, \qquad \theta = \arctan\!\left(\frac{40}{30}\right) = 53.13^\circ \\
\mathbf{I} &= \frac{120\angle 0^\circ}{50\angle 53.13^\circ} = 2.4\angle -53.13^\circ\,\text{A}
\end{aligned}
\]

#### Ejemplo 2: Impedancias a una frecuencia angular dada

Calcula \(Z_L\) y \(Z_C\) a \(\omega = 1000\,\text{rad/s}\) para \(L = 20\,\text{mH}\) y \(C = 50\,\mu\text{F}\).

**Desarrollo paso a paso:**

\[
\begin{aligned}
Z_L &= j(1000)(20\times 10^{-3}) = +j20\,\Omega \\
Z_C &= \frac{-j}{(1000)(50\times 10^{-6})} = -j20\,\Omega \implies Z_L + Z_C = 0\,\Omega \;(\text{resonancia})
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

Resuelve cada problema primero en papel con unidades SI antes de desplegar la solución.

#### Ejercicio 1 (Nivel 1 · Básico)

Escribe el fasor de \(v(t) = 15\cos(377t - 40^\circ)\,\text{V}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\mathbf{V} = 15\angle -40^\circ\,\text{V}
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Calcula \(Z_L\) para \(L = 10\,\text{mH}\) a \(\omega = 500\,\text{rad/s}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
Z_L = j(500)(0.01) = j5\,\Omega
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Halla la impedancia en polar de \(R = 4\,\Omega\) en serie con \(Z_C = -j3\,\Omega\), y la corriente con \(\mathbf{V} = 20\angle 0^\circ\,\text{V}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\mathbf{Z} &= 4 - j3 = 5\angle -36.87^\circ\,\Omega \\ \mathbf{I} &= \frac{20\angle 0^\circ}{5\angle -36.87^\circ} = 4\angle +36.87^\circ\,\text{A}
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Calcula el paralelo de \(R = 10\,\Omega\) con \(Z_C = -j10\,\Omega\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\mathbf{Z}_p &= \frac{(10)(-j10)}{10 - j10} = \frac{-j100(10+j10)}{200} = 5 - j5\,\Omega = 7.07\angle -45^\circ\,\Omega
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Una bobina real (\(R = 6\,\Omega, X_L = 8\,\Omega\)) se alimenta con \(100\angle 0^\circ\,\text{V}\). Halla \(\mathbf{I}\) y el voltaje sobre la reactancia \(\mathbf{V}_L\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\mathbf{Z} &= 6 + j8 = 10\angle 53.13^\circ\,\Omega \implies \mathbf{I} = 10\angle -53.13^\circ\,\text{A} \\ \mathbf{V}_L &= (10\angle -53.13^\circ)(8\angle 90^\circ) = 80\angle 36.87^\circ\,\text{V}
\end{aligned}
\]

</details>

**Referencia de estudio:** Alexander & Sadiku, Cap. 9 (Senoides y fasores); Boylestad, Cap. 14–15.
