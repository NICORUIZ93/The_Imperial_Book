# Módulo 4: Ecuaciones cuadráticas, completar el cuadrado y raíces complejas

Dominarás el trinomio cuadrático y la técnica reina de Laplace y Control: completar el cuadrado para hallar polos complejos en segundos.

### Tema 1: Teoría puntual y representación visual

El discriminante \(\Delta = b^2 - 4ac\) decide el tipo de raíces de \(as^2 + bs + c = 0\): reales distintas (\(\Delta > 0\)), doble (\(\Delta = 0\)) o complejas conjugadas (\(\Delta < 0\)). Para **completar el cuadrado** en \(s^2 + bs + c\): toma la mitad de \(b\), escribe \((s + b/2)^2\) y ajusta el término independiente restando \((b/2)^2\).

\[
s^2 + bs + c = \left(s + \frac{b}{2}\right)^2 + \left(c - \frac{b^2}{4}\right) \implies s = -\frac{b}{2} \pm j\sqrt{c - \frac{b^2}{4}}
\]

![Ubicación de raíces complejas conjugadas en el plano complejo](/content/figures/matematicas/circulo-unitario-complejos.svg)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Completar el cuadrado para polos complejos

Completa el cuadrado y halla las raíces de \(s^2 + 6s + 25 = 0\).

\[
\begin{aligned}
s^2 + 6s + 25 &= (s + 3)^2 + (25 - 9) = (s + 3)^2 + 4^2 = 0 \\ (s + 3)^2 &= -16 \implies s = -3 \pm 4j
\end{aligned}
\]

#### Ejemplo 2: Coeficiente principal distinto de 1

Halla las raíces de \(2s^2 + 8s + 26 = 0\).

\[
\begin{aligned}
2(s^2 + 4s + 13) &= 0 \implies (s + 2)^2 + 3^2 = 0 \implies s = -2 \pm 3j
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)

Completa el cuadrado de \(s^2 + 4s + 20\) y halla sus polos.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
(s + 2)^2 + 4^2 = 0 \implies s = -2 \pm 4j
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Halla las raíces de \(s^2 + 10s + 25 = 0\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
(s + 5)^2 = 0 \implies s = -5 \;(\text{doble})
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Halla las raíces de \(s^2 + 8s + 25 = 0\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
(s + 4)^2 + 3^2 = 0 \implies s = -4 \pm 3j
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Halla las raíces de \(s^2 - 2s + 5 = 0\) e indica el signo de su parte real.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
(s - 1)^2 + 2^2 = 0 \implies s = +1 \pm 2j \;(\text{parte real positiva})
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Reconstruye el polinomio real mónico cuyos polos están en \(s = -2 \pm 5j\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
(s + 2 - 5j)(s + 2 + 5j) &= (s + 2)^2 + 25 = s^2 + 4s + 29
\end{aligned}
\]

</details>

**Referencia de estudio:** Stewart, *Precálculo* (7ª ed.), Cap. 1.5 y 3.5; Ogata, Cap. 2.
