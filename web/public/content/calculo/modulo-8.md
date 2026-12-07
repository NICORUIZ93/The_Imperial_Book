# Módulo 8: Técnicas de integración II: trigonométricas y fracciones parciales

**Vienes de:** [Cálculo, módulo 7](/curso/calculo/7) — ya dominas sustitución e integración por partes.
**Necesitas:** Factorización ([Matemáticas Base, módulo 2](/curso/matematicas-base/2)) e identidades trigonométricas ([Matemáticas Base, módulo 9](/curso/matematicas-base/9)).
**Al terminar podrás:**
- Integrar potencias de seno y coseno mediante identidades pitagóricas y de ángulo doble.
- Resolver integrales con radicales \(\sqrt{a^2 - x^2}\) mediante sustitución trigonométrica.
- Descomponer fracciones racionales por **fracciones parciales** (incluido el método de cubrimiento de Heaviside, base de la inversa de Laplace).

### Tema 1: Integrales de potencias de seno y coseno · Básico · 25 min

Si el exponente es impar (ej. \(\int \operatorname{sen}^3 x\,dx\)), apartamos un factor \(\operatorname{sen} x\,dx\) y cambiamos \(\operatorname{sen}^2 x = 1 - \cos^2 x\) para sustituir \(u = \cos x\). Si ambos son pares, usamos las identidades de ángulo doble: \(\operatorname{sen}^2 x = \frac{1-\cos 2x}{2}\) y \(\cos^2 x = \frac{1+\cos 2x}{2}\).

### Tema 2: Sustitución trigonométrica · Intermedio · 30 min

Para eliminar \(\sqrt{a^2 - x^2}\), aprovechamos \(1 - \operatorname{sen}^2\theta = \cos^2\theta\) haciendo \(x = a\operatorname{sen}\theta\), \(dx = a\cos\theta\,d\theta\). Para \(\sqrt{a^2 + x^2}\) usamos \(x = a\tan\theta\) (\(1+\tan^2\theta = \sec^2\theta\)).

### Tema 3: Fracciones parciales: factores lineales distintos (método de cubrimiento) · Intermedio · 35 min

#### Idea y método de Heaviside (cubrimiento)
Si tenemos una fracción propia \(\frac{P(s)}{(s - p_1)(s - p_2)}\) con raíces distintas, siempre puede escribirse como \(\frac{A}{s - p_1} + \frac{B}{s - p_2}\). Para hallar \(A\) sin resolver sistemas largos, **multiplicamos ambos lados por \((s - p_1)\)** y evaluamos en \(s = p_1\):

\[
\begin{aligned}
\frac{P(s)}{s - p_2} &= A + B\frac{s - p_1}{s - p_2} \xrightarrow{s = p_1} \boxed{\,A = \left.\frac{P(s)}{s - p_2}\right|_{s = p_1}\,}
\end{aligned}
\]

Es decir: **tapamos** (cubrimos) el factor \((s - p_1)\) en el denominador original y evaluamos lo que queda en \(s = p_1\).

#### Ejemplo resuelto 3.1: Descomposición por cubrimiento e integración
Calcula \(\int \dfrac{5s + 7}{(s + 1)(s + 3)}\,ds\).

**Solución paso a paso:**

\[
\begin{aligned}
A &= \left.\frac{5s + 7}{s + 3}\right|_{s = -1} = \frac{-5 + 7}{-1 + 3} = \frac{2}{2} = 1 \\
B &= \left.\frac{5s + 7}{s + 1}\right|_{s = -3} = \frac{-15 + 7}{-3 + 1} = \frac{-8}{-2} = 4 \\
\int \left(\frac{1}{s + 1} + \frac{4}{s + 3}\right) ds &= \mathbf{\ln\lvert s + 1\rvert + 4\ln\lvert s + 3\rvert + C}
\end{aligned}
\]

### Tema 4: Factores repetidos y cuadráticos irreducibles · Intermedio · 30 min

- Por cada factor lineal repetido \((s - p)^m\) incluimos \(m\) términos: \(\frac{A_1}{s-p} + \frac{A_2}{(s-p)^2} + \dots + \frac{A_m}{(s-p)^m}\).
- Por cada factor cuadrático irreducible \(s^2 + bs + c\) (\(\Delta < 0\)) incluimos \(\frac{Ms + N}{s^2 + bs + c}\), que se integra completando el cuadrado hacia \(\ln\) y \(\arctan\).

### Tema 5: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

Calcula \(\int \cos^3 x\,dx\).

<details>
<summary>Ver solución paso a paso</summary>

Separamos \(\cos x\,dx\) y usamos \(\cos^2 x = 1 - \operatorname{sen}^2 x\) con \(u = \operatorname{sen} x\):\n\[\int (1 - u^2)\,du = \mathbf{\operatorname{sen} x - \frac{1}{3}\operatorname{sen}^3 x + C}\]

</details>
#### Ejercicio 2 (Nivel 1 · Básico)

Calcula \(\int \dfrac{1}{x^2 - 9}\,dx\).

<details>
<summary>Ver solución paso a paso</summary>

Factorizamos \((x-3)(x+3)\). Por cubrimiento: \(A = 1/6\), \(B = -1/6\).\n**Respuesta:** \(\mathbf{\frac{1}{6}\ln\left\lvert\frac{x - 3}{x + 3}\right\rvert + C}\).

</details>
#### Ejercicio 3 (Nivel 1 · Básico)

Calcula \(\int \dfrac{dx}{x^2 + 9}\).

<details>
<summary>Ver solución paso a paso</summary>

Con \(x = 3\tan\theta,\; dx = 3\sec^2\theta\,d\theta\): \(\int \frac{3\sec^2\theta}{9\sec^2\theta}\,d\theta = \frac{1}{3}\theta + C = \mathbf{\frac{1}{3}\arctan\!\left(\frac{x}{3}\right) + C}\).

</details>
#### Ejercicio 4 (Nivel 2 · Intermedio)

Calcula \(\int_{-a}^a \sqrt{a^2 - x^2}\,dx\) (semicírculo de radio \(a\)).

<details>
<summary>Ver solución paso a paso</summary>

Con \(x = a\operatorname{sen}\theta\): \(\int_{-\pi/2}^{\pi/2} a^2\cos^2\theta\,d\theta = a^2\int_{-\pi/2}^{\pi/2}\frac{1+\cos 2\theta}{2}\,d\theta = \mathbf{\frac{\pi a^2}{2}}\).

</details>
#### Ejercicio 5 (Nivel 2 · Intermedio)

Descompón e integra \(\int \dfrac{3s + 5}{(s + 1)^2}\,ds\).

<details>
<summary>Ver solución paso a paso</summary>

\(\frac{3s+5}{(s+1)^2} = \frac{A}{s+1} + \frac{B}{(s+1)^2}\). Multiplicando por \((s+1)^2\): \(3s+5 = A(s+1) + B \implies A = 3,\; B = 2\).\n**Respuesta:** \(\mathbf{3\ln\lvert s+1\rvert - \frac{2}{s+1} + C}\).

</details>
#### Ejercicio 6 (Nivel 2 · Intermedio)

Calcula \(\int \dfrac{x^2}{x - 1}\,dx\).

<details>
<summary>Ver solución paso a paso</summary>

División polinómica: \(\frac{x^2}{x-1} = x + 1 + \frac{1}{x-1}\). Integrando: \(\mathbf{\frac{x^2}{2} + x + \ln\lvert x - 1\rvert + C}\).

</details>
#### Ejercicio 7 (Nivel 3 · Examen)

Calcula \(\int \dfrac{2s + 3}{s(s^2 + 4)}\,ds\).

<details>
<summary>Ver solución paso a paso</summary>

\(\frac{2s+3}{s(s^2+4)} = \frac{A}{s} + \frac{Bs + C}{s^2+4}\). En \(s=0\): \(A = 3/4\). Igualando coeficientes: \(A + B = 0 \implies B = -3/4\), \(C = 2\).\nIntegrando: \(\mathbf{\frac{3}{4}\ln\lvert s\rvert - \frac{3}{8}\ln(s^2+4) + \arctan\!\left(\frac{s}{2}\right) + K}\).

</details>
#### Ejercicio 8 (Nivel 3 · Examen)

Calcula \(\int \dfrac{ds}{s^2 + 2s + 5}\).

<details>
<summary>Ver solución paso a paso</summary>

Completamos el cuadrado: \((s+1)^2 + 2^2\). Con \(u = s+1\): \(\mathbf{\frac{1}{2}\arctan\!\left(\frac{s+1}{2}\right) + C}\).

</details>

## Resumen de fórmulas

| Método | Cuándo se usa | Dónde se dedujo |
|---|---|---|
| Cubrimiento (Heaviside) | Factores lineales distintos en denominador | Tema 3 |

## Bibliografía
- Stewart, J. *Cálculo de una variable*, Cengage, Cap. 7.2–7.4.
