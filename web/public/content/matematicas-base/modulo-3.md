# Módulo 3: Ecuaciones lineales y despeje de fórmulas

**Vienes de:** [Matemáticas Base, módulo 2](/curso/matematicas-base/2) — ya factorizas y simplificas fracciones algebraicas.
**Necesitas:** Fracciones algebraicas y leyes de los exponentes.
**Al terminar podrás:**
- Resolver ecuaciones lineales con paréntesis y denominadores sin errores de signo.
- Despejar cualquier variable de fórmulas físicas y eléctricas.
- Resolver ecuaciones con radicales y exponentes verificando soluciones extrañas.

### Tema 1: Qué es una ecuación y por qué las operaciones inversas la conservan · Básico · 25 min

#### Idea intuitiva
Una ecuación \(A = B\) es una balanza equilibrada: ambos lados representan el mismo número. Si aplicas exactamente la misma operación reversible a ambos lados (sumar o restar lo mismo, multiplicar o dividir por un número distinto de cero), la balanza permanece en equilibrio y el conjunto de soluciones no cambia.

#### Ejemplo resuelto 1.1: Ecuación lineal con fracciones
Resuelve \(\dfrac{2x - 1}{3} - \dfrac{x + 2}{4} = \dfrac{1}{2}\).

**Planteamiento:** Multiplicamos toda la ecuación por el mínimo común múltiplo de \(3, 4, 2\), que es \(12\), para eliminar todos los denominadores en un solo paso.

**Solución paso a paso:**

\[
\begin{aligned}
12\left(\frac{2x - 1}{3}\right) - 12\left(\frac{x + 2}{4}\right) &= 12\left(\frac{1}{2}\right) \\
4(2x - 1) - 3(x + 2) &= 6 && \text{(cuidado con el signo menos delante de \(3(x+2)\))} \\
8x - 4 - 3x - 6 &= 6 \\
5x - 10 &= 6 \implies 5x = 16 \implies \mathbf{x = \frac{16}{5} = 3.2}
\end{aligned}
\]

**Comprobación:** \(\frac{6.4 - 1}{3} - \frac{3.2 + 2}{4} = 1.8 - 1.3 = 0.5 = \frac{1}{2}\).

#### Errores frecuentes
- Multiplicar solo las fracciones por 12 y olvidar multiplicar los términos enteros.

### Tema 2: Despeje de fórmulas de física y circuitos · Básico · 35 min

#### Idea intuitiva
Despejar una variable significa aislarla en un lado de la igualdad deshaciendo las operaciones en orden inverso al que se aplicaron (como quitar capas de una cebolla: primero sumas/restas externas, luego multiplicaciones/divisiones, al final potencias/raíces).

#### Ejemplo resuelto 2.1: Despejar \(L\) de la frecuencia de resonancia
En un circuito RLC la frecuencia natural en hercios es \(f = \dfrac{1}{2\pi\sqrt{LC}}\). Despeja la inductancia \(L\).

**Planteamiento:** Como \(L\) está dentro de una raíz en el denominador, primero multiplicamos para sacarla del denominador, aislamos la raíz y elevamos al cuadrado.

**Solución paso a paso:**

\[
\begin{aligned}
2\pi f \sqrt{LC} &= 1 && \text{(multiplicamos por \(2\pi\sqrt{LC}\))} \\
\sqrt{LC} &= \frac{1}{2\pi f} && \text{(dividimos entre \(2\pi f\))} \\
LC &= \frac{1}{4\pi^2 f^2} && \text{(elevamos ambos lados al cuadrado)} \\
\mathbf{L} &= \mathbf{\frac{1}{4\pi^2 f^2 C}} && \text{(dividimos entre \(C\))}
\end{aligned}
\]

**Comprobación:** Si \(f = 1/(2\pi)\,\text{Hz}\) y \(C = 1\,\text{F}\), entonces \(L = \frac{1}{4\pi^2 (1/4\pi^2)(1)} = 1\,\text{H}\).

#### Errores frecuentes
- Elevar al cuadrado término a término una suma: \((a+b)^2 \neq a^2 + b^2\).

### Tema 3: Ecuaciones con radicales y exponentes fraccionarios · Intermedio · 40 min

#### Idea intuitiva
Al elevar ambos lados de una ecuación al cuadrado (o a una potencia par), la operación **no es reversible**: \(a = b \implies a^2 = b^2\), pero \((-3)^2 = 3^2\) aunque \(-3 \neq 3\). Por eso, toda ecuación con radicales exige **comprobar** cada raíz encontrada en la ecuación original para descartar **soluciones extrañas**.

#### Ejemplo resuelto 3.1: Captura real — Ecuación engañosa \((x + 1)^2 = x^2\)
Resuelve la ecuación de la captura para hallar \(x\):

![Problema real: Be careful (x+1)² = x²](/content/figures/parciales/ecuacion-exponente-fraccionario.png)

**Planteamiento:** Un error muy común es "sacar raíz cuadrada" escribiendo \(x + 1 = x\) y concluir que no hay solución. Al sacar raíz cuadrada a ambos lados aparece valor absoluto \(\lvert x + 1\rvert = \lvert x\rvert\), lo cual equivale a expandir el binomio.

**Solución paso a paso:**

\[
\begin{aligned}
(x + 1)^2 &= x^2 \\
x^2 + 2x + 1 &= x^2 && \text{(desarrollamos el binomio al cuadrado)} \\
2x + 1 &= 0 && \text{(restamos \(x^2\) en ambos lados)} \\
2x &= -1 \implies \mathbf{x = -\frac{1}{2}}
\end{aligned}
\]

**Comprobación:** Lado izquierdo: \((-\frac{1}{2} + 1)^2 = (\frac{1}{2})^2 = \frac{1}{4}\). Lado derecho: \((-\frac{1}{2})^2 = \frac{1}{4}\). ¡Exacto!

#### Ejemplo resuelto 3.2: Ecuación con raíz cuadrada y solución extraña
Resuelve \(\sqrt{x + 7} = x + 1\).

**Planteamiento:** Aislamos el radical (ya está aislado) y elevamos al cuadrado, recordando comprobar al final.

**Solución paso a paso:**

\[
\begin{aligned}
x + 7 &= (x + 1)^2 = x^2 + 2x + 1 \\
0 &= x^2 + x - 6 = (x + 3)(x - 2) \\
x_1 &= -3, \qquad x_2 = 2
\end{aligned}
\]

**Comprobación:**
- Para \(x = -3\): \(\sqrt{-3+7} = \sqrt{4} = 2\), pero \(x+1 = -2\) (\(2 \neq -2\) \(\Rightarrow\) **solución extraña, se descarta**).
- Para \(x = 2\): \(\sqrt{2+7} = 3\) y \(2+1 = 3\). **Respuesta única: \(x = 2\).**

#### Errores frecuentes
- Olvidar \(\pm\) al extraer raíz cuadrada de una ecuación: \(u^2 = v^2 \iff u = \pm v\).
- Aceptar soluciones extrañas sin verificar en la ecuación original.

### Tema 4: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio {num} ({level})
{img_md}
{body}

<details>
<summary>Ver solución paso a paso</summary>

{sol}

</details>


#### Ejercicio {num} ({level})
{img_md}
{body}

<details>
<summary>Ver solución paso a paso</summary>

{sol}

</details>


#### Ejercicio {num} ({level})
{img_md}
{body}

<details>
<summary>Ver solución paso a paso</summary>

{sol}

</details>


#### Ejercicio {num} ({level})
{img_md}
{body}

<details>
<summary>Ver solución paso a paso</summary>

{sol}

</details>


#### Ejercicio {num} ({level})
{img_md}
{body}

<details>
<summary>Ver solución paso a paso</summary>

{sol}

</details>


#### Ejercicio {num} ({level})
{img_md}
{body}

<details>
<summary>Ver solución paso a paso</summary>

{sol}

</details>


#### Ejercicio {num} ({level})
{img_md}
{body}

<details>
<summary>Ver solución paso a paso</summary>

{sol}

</details>


#### Ejercicio {num} ({level})
{img_md}
{body}

<details>
<summary>Ver solución paso a paso</summary>

{sol}

</details>


## Resumen de fórmulas

| Regla | Significado | Dónde se dedujo |
|---|---|---|
| \(A = B \implies A \pm c = B \pm c\) | Conservación de la igualdad | Tema 1 |
| \(u^2 = v^2 \iff u = \pm v\) | Evitar pérdida o aparición de raíces | Tema 3 |

## Bibliografía
- Sullivan, M. *Álgebra y Trigonometría*, Pearson, Cap. 1.1 y 1.4.
