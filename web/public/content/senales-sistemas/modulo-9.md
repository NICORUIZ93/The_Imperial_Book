# Módulo 9: Series de Fourier

**Vienes de:** [Señales y Sistemas, módulo 8](/curso/senales-sistemas/8).
**Necesitas:** Integrales trigonométricas ([Cálculo, módulo 6](/curso/calculo/6)).
**Al terminar podrás:**
- Deducir los coeficientes \(a_0, a_n, b_n\) de la Serie de Fourier mediante ortogonalidad.
- Interpretar espectros discretos de amplitud y el fenómeno de Gibbs.

### Tema 1: Ortogonalidad y deducción de los coeficientes de Fourier · Integración · 40 min

Toda señal periódica \(x(t)\) de periodo \(T\) (\(\omega_0 = 2\pi/T\)) se expresa como suma de armónicos:

\[
x(t) = a_0 + \sum_{n=1}^{\infty} \bigl(a_n\cos(n\omega_0 t) + b_n\operatorname{sen}(n\omega_0 t)\bigr)
\]

¿Cómo se despeja un coeficiente particular \(a_m\)? Multiplicando ambos lados por \(\cos(m\omega_0 t)\) e integrando sobre un periodo completo \(T\): todas las integrales cruzadas de frecuencias distintas dan **cero** (ortogonalidad), y solo sobrevive \(\int_0^T \cos^2(m\omega_0 t)\,dt = \frac{T}{2}\). Así nacen las fórmulas:

\[
\boxed{\,a_0 = \frac{1}{T}\int_0^T x(t)\,dt, \qquad a_n = \frac{2}{T}\int_0^T x(t)\cos(n\omega_0 t)\,dt, \qquad b_n = \frac{2}{T}\int_0^T x(t)\operatorname{sen}(n\omega_0 t)\,dt\,}
\]

![Aproximación de onda cuadrada por Serie de Fourier](/content/figures/senales/s09-fourier-cuadrada.svg)

### Tema 2: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

![Componente DC (a₀)](/content/figures/senales/s09-fourier-cuadrada.svg)

Calcula \(a_0\) para un tren de pulsos de periodo \(T = 4\,\text{ms}\) que vale \(12\,\text{V}\) durante \(1\,\text{ms}\) y \(0\,\text{V}\) el resto.

<details>
<summary>Ver solución paso a paso</summary>

\(a_0 = \frac{1}{4}\int_0^1 12\,dt = \mathbf{3\,\text{V}}\) (el promedio temporal).

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

![Simetría par e impar](/content/figures/senales/s09-fourier-cuadrada.svg)

La onda cuadrada impar de la figura vale \(+1\) en \((0, \pi)\) y \(-1\) en \((-\pi, 0)\). ¿Qué coeficientes valen cero sin integrar?

<details>
<summary>Ver solución paso a paso</summary>

Al ser **impar**, \(a_0 = 0\) y todos los \(\mathbf{a_n = 0}\) (solo hay senos \(b_n\)).

</details>

#### Ejercicio 3 (Nivel 2 · Intermedio)

![Coeficientes b_n de la onda cuadrada](/content/figures/senales/s09-fourier-cuadrada.svg)

Calcula \(b_n = \frac{2}{\pi}\int_0^\pi (1)\operatorname{sen}(nt)\,dt\) para la onda cuadrada impar.

<details>
<summary>Ver solución paso a paso</summary>

\[b_n = \frac{2}{n\pi}(1 - \cos n\pi) = \begin{cases} \mathbf{\frac{4}{n\pi}} & n\text{ impar} \\ \mathbf{0} & n\text{ par} \end{cases}\]

</details>

#### Ejercicio 4 (Nivel 3 · Examen)

![Respuesta de un filtro RC a señal periódica](/content/figures/senales/s09-fourier-cuadrada.svg)

La onda cuadrada anterior (\(\omega_0 = 100\,\text{rad/s}\)) entra a un filtro pasa-bajas RC con \(H(j\omega) = \frac{1}{1 + j\omega/100}\). Halla la amplitud de salida del primer armónico (\(n=1\)).

<details>
<summary>Ver solución paso a paso</summary>

Entrada en \(n=1\): \(b_1 = 4/\pi \approx 1.273\). Ganancia en \(\omega_0 = 100\): \(\lvert H(j100)\rvert = 1/\sqrt{2}\). Salida: \(\mathbf{\frac{4}{\pi\sqrt{2}} \approx 0.900}\).

</details>

## Resumen de fórmulas
\(a_0 = \frac{1}{T}\int_0^T x(t)dt\), \(a_n = \frac{2}{T}\int_0^T x(t)\cos(n\omega_0 t)dt\), \(b_n = \frac{2}{T}\int_0^T x(t)\operatorname{sen}(n\omega_0 t)dt\).

## Bibliografía
- Oppenheim, A. *Señales y sistemas*, Pearson, Cap. 3.
