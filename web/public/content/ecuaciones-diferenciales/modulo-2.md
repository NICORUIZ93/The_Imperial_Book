# Módulo 2: Variables separables

Ahora la derivada depende también de \(y\), como en \(y' = xy\). Si la puedes escribir como «algo de \(x\)» por «algo de \(y\)», pasas todo lo de \(y\) a un lado y todo lo de \(x\) al otro, e integras cada lado. Con esa sola idea se resuelven el crecimiento de una población con límite (la ecuación logística) y el vaciado de un tanque.

> 📖 **Lee en tu libro** (los enlaces abren el PDF en esa página, en tu red de casa): Zill (9.ª ed.), sección 2.2 «Variables separables» ([PDF 60–65](libro:zill-edo#60)), la ecuación logística en la sección 3.2 ([PDF 110–113](libro:zill-edo#110)) y la ley de Torricelli en la sección 1.3 ([PDF 39](libro:zill-edo#39)).

> 🎥 **Míralo en video:** [separación de variables](https://www.youtube.com/watch?v=4I4pGVSMZ3w&t=356s).

**Necesitas:** el [capítulo 1](/curso/ecuaciones-diferenciales/1) y despejar logaritmos y exponenciales ([Matemáticas Base](/curso/matematicas-base/0)).

**Al terminar podrás:**
- Reconocer cuándo una ecuación es separable.
- Separar, integrar los dos lados y despejar \(y\).
- Usar la condición inicial y no perder soluciones como \(y = 0\).
- Resolver la logística y el vaciado de un tanque.

## Aprende construyendo

### Tema 1: Para arrancar · Básico · 5 min

```practica
id: edo2-gancho
tipo: gancho
nivel: 1
pregunta: ¿Qué función es igual a su propia derivada y vale 1 en \(x = 0\)? Es decir, resuelve \(y' = y\) con \(y(0) = 1\).
expresion: e^x
pista: Piensa en la función que no cambia al derivarla.
solucion: \(y = e^{x}\). Acabas de resolver tu primera ecuación separable.
```

### Tema 2: La idea en pocas palabras · Básico · 10 min

**Cómo reconocerla:** al despejar \(y'\) queda un **producto** de una parte con solo \(x\) y otra con solo \(y\):

\[
\frac{dy}{dx} = g(x)\,h(y)
\]

\(y' = xy\) sí (\(g = x\), \(h = y\)). \(y' = x + y\) **no**: es una suma y no se puede partir.

**Cómo se resuelve:**
1. Separa: \(\dfrac{dy}{h(y)} = g(x)\,dx\).
2. Integra los dos lados. Basta **una** constante, a la derecha.
3. Despeja \(y\) si se puede, y usa la condición inicial.

**Cuidado:** al dividir entre \(h(y)\) supones que no vale cero. Si \(h(y_0) = 0\), la constante \(y = y_0\) también es solución y puede perderse.

### Tema 3: La escalera resuelta · Básico · 30 min

**Escalón 1 · ●○○○○ — \(y' = 2y\).**

\(\frac{dy}{y} = 2\,dx\), así que \(\ln|y| = 2x + C\) e \(y = Ae^{2x}\). La constante \(A = \pm e^{C}\), y \(A = 0\) recupera \(y = 0\).

**Escalón 2 · ●○○○○ — \(y' = xy\).**

\(\frac{dy}{y} = x\,dx\), así que \(\ln|y| = \tfrac{x^2}{2} + C\) e \(y = Ae^{x^2/2}\).

**Escalón 3 · ●●○○○ — \(y' = \dfrac{x}{y}\).**

\(y\,dy = x\,dx\), así que \(\tfrac{y^2}{2} = \tfrac{x^2}{2} + C\), es decir \(y^2 = x^2 + K\). La solución queda **implícita**, y está bien así.

**Escalón 4 · ●●○○○ — \(y' = y^2\).**

\(\frac{dy}{y^2} = dx\), así que \(-\tfrac{1}{y} = x + C\) e \(y = \dfrac{-1}{x + C}\). Al dividir entre \(y^2\) se perdió \(y = 0\), que también cumple la ecuación.

**Escalón 5 · ●●●○○ — \(y' = 1 + y^2\).**

\(\frac{dy}{1 + y^2} = dx\), así que \(\arctan y = x + C\) e \(y = \tan(x + C)\).

**Escalón 6 · ●●●○○ — \(y' = y\cos x\), con \(y(0) = 2\).**

\(\ln|y| = \sin x + C\), así que \(y = Ae^{\sin x}\). En \(x = 0\): \(A = 2\). **\(y = 2e^{\sin x}\).**

**Escalón 7 · ●●●●○ — Logística: \(P' = 0{,}5\,P\left(1 - \frac{P}{100}\right)\), con \(P(0) = 10\).**

La población crece rápido al principio y se frena cerca de 100, la **capacidad** del medio. Separando, con fracciones parciales a la izquierda, se llega a la forma general
\[
P(t) = \frac{K}{1 + A e^{-rt}}, \qquad A = \frac{K - P_0}{P_0}.
\]
Aquí \(K = 100\), \(r = 0{,}5\) y \(A = 9\): **\(P(t) = \dfrac{100}{1 + 9e^{-0{,}5t}}\).**

**Escalón 8 · ●●●●● — Tanque que se vacía (Torricelli): \(h' = -k\sqrt{h}\), con \(h(0) = h_0\).**

\(h^{-1/2}dh = -k\,dt\), así que \(2\sqrt{h} = -kt + C\). Con \(t = 0\): \(C = 2\sqrt{h_0}\). Entonces \(\sqrt{h} = \sqrt{h_0} - \tfrac{k}{2}t\). Se vacía cuando \(\sqrt{h} = 0\): **\(t = 2\sqrt{h_0}/k\).**

![Curva logística y nivel de un tanque que se vacía](/content/figures/ecuaciones-diferenciales/logistica-tanque.svg)

> **Error común:** poner una constante a cada lado y luego no poder despejarlas. Una sola, del lado de \(x\), basta.

### Tema 4: Tu escalera · Intermedio · 40 min

```practica
id: edo2-e1
tipo: escalon
nivel: 1
pregunta: Resuelve \(y' = 3y\) con \(y(0) = 2\).
expresion: 2e^(3x)
pista: Es como el escalón 1, con 3 en lugar de 2.
solucion: \(y = Ae^{3x}\), y con \(y(0) = A = 2\): \(y = 2e^{3x}\).
```

```practica
id: edo2-e2
tipo: escalon
nivel: 1
pregunta: ¿Cuál de estas ecuaciones es separable?
opciones:
- \(y' = x + y\)
- [x] \(y' = x\,e^{y}\)
- \(y' = \sin(xy)\)
- \(y' = x^2 + y^2\)
pista: Busca un producto de «solo \(x\)» por «solo \(y\)».
solucion: \(y' = x\,e^{y}\) es \(g(x) = x\) por \(h(y) = e^{y}\). Las sumas y \(\sin(xy)\) no se pueden partir.
```

```practica
id: edo2-e3
tipo: escalon
nivel: 2
pregunta: Resuelve \(y' = -2xy\) con \(y(0) = 1\).
expresion: e^(-x^2)
pista: \(\frac{dy}{y} = -2x\,dx\).
solucion: \(\ln|y| = -x^2 + C\), así que \(y = Ae^{-x^2}\) con \(A = 1\): \(y = e^{-x^2}\), la campana de Gauss.
```

```practica
id: edo2-e4
tipo: escalon
nivel: 2
pregunta: Resuelve \(y' = \dfrac{y}{x}\) con \(y(1) = 3\).
expresion: 3x
pista: \(\frac{dy}{y} = \frac{dx}{x}\) da \(\ln|y| = \ln|x| + C\).
solucion: \(y = Ax\), y con \(y(1) = A = 3\): \(y = 3x\).
```

```practica
id: edo2-e5
tipo: escalon
nivel: 3
pregunta: Resuelve \(y' = \dfrac{x^2}{y}\) con \(y(0) = 2\). Escribe \(y\) despejada.
expresion: sqrt(2x^3/3 + 4)
pista: \(y\,dy = x^2dx\) da \(\frac{y^2}{2} = \frac{x^3}{3} + C\). Como \(y(0) = 2 > 0\), toma la raíz positiva.
solucion: \(y^2 = \tfrac23 x^3 + 4\), así que \(y = \sqrt{\tfrac23 x^3 + 4}\).
```

```practica
id: edo2-e6
tipo: escalon
nivel: 3
pregunta: Resuelve \(y' = e^{x - y}\) con \(y(0) = \ln 2\).
expresion: ln(e^x + 1)
pista: \(e^{x-y} = e^x e^{-y}\). Separa: \(e^{y}dy = e^{x}dx\).
solucion: \(e^{y} = e^{x} + C\). En \(x = 0\): \(2 = 1 + C\), así que \(C = 1\) e \(y = \ln(e^{x} + 1)\).
```

```practica
id: edo2-e7
tipo: escalon
nivel: 4
pregunta: Resuelve \(y' = y^2\) con \(y(0) = 1\).
expresion: 1/(1 - x)
intervalo: -2..0.8
pista: Usa el escalón 4: \(y = \frac{-1}{x + C}\).
solucion: \(1 = -1/C\), así que \(C = -1\) e \(y = \dfrac{1}{1 - x}\). Solo vale para \(x < 1\).
```

```practica
id: edo2-e8
tipo: escalon
nivel: 4
pregunta: Resuelve \(y' = (1 + y^2)\cos x\) con \(y(0) = 0\).
expresion: tan(sin(x))
pista: \(\frac{dy}{1+y^2} = \cos x\,dx\).
solucion: \(\arctan y = \sin x + C\), con \(C = 0\): \(y = \tan(\sin x)\).
```

```practica
id: edo2-e9
tipo: escalon
nivel: 5
pregunta: Una población sigue \(P' = 0{,}2\,P\left(1 - \frac{P}{500}\right)\) con \(P(0) = 50\) (\(t\) en años). ¿Cuántos individuos hay a los 10 años?
respuesta: 225.4
tolerancia: 1%
pista: Usa \(P(t) = \frac{K}{1 + Ae^{-rt}}\) con \(K = 500\), \(r = 0{,}2\) y \(A = \frac{500 - 50}{50} = 9\).
solucion: \(P(10) = \dfrac{500}{1 + 9e^{-2}} \approx \dfrac{500}{2{,}218} \approx 225\).
```

```practica
id: edo2-e10
tipo: escalon
nivel: 5
pregunta: Un tanque cumple \(h' = -0{,}02\sqrt{h}\) (\(h\) en m, \(t\) en s) y empieza con \(h(0) = 4\ \text{m}\). ¿En cuánto tiempo se vacía?
respuesta: 200
unidad: s
tolerancia: 1%
pista: Usa \(t = 2\sqrt{h_0}/k\).
solucion: \(t = 2\cdot 2 / 0{,}02 = 200\ \text{s}\).
```

### Tema 5: ¿Qué método es? Y una aplicación real · Intermedio · 15 min

Ya tienes dos métodos. Antes de resolver, decide cuál toca.

```practica
id: edo2-mix1
tipo: mezcla
nivel: 2
pregunta: \(y' = \cos x\). ¿Qué método es?
opciones:
- [x] Integración directa
- Variables separables
- Ninguno de los dos
pista: ¿Aparece \(y\) a la derecha?
solucion: Integración directa: \(y = \sin x + C\). (Técnicamente también es separable con \(h(y) = 1\), pero integrar directo es más corto.)
```

```practica
id: edo2-mix2
tipo: mezcla
nivel: 3
pregunta: \(y' = y\sin x\). ¿Qué método es?
opciones:
- Integración directa
- [x] Variables separables
- Ninguno de los dos
pista: ¿Es un producto de «solo \(x\)» por «solo \(y\)»?
solucion: Separable: \(\frac{dy}{y} = \sin x\,dx\), así que \(y = Ae^{-\cos x}\).
```

```practica
id: edo2-mix3
tipo: mezcla
nivel: 3
pregunta: \(y' = x + y\). ¿Qué método es?
opciones:
- Integración directa
- Variables separables
- [x] Ninguno de los dos
pista: Una suma de \(x\) y \(y\) no se puede escribir como producto.
solucion: Ninguno de los que llevas. Es una ecuación **lineal** de primer orden y la resuelves en el capítulo 5 con un factor integrante.
```

**Aplicación: vaciar un tanque.** La ley de Torricelli dice que el agua sale por un orificio a la velocidad que tendría cayendo libremente desde la altura del nivel. Por eso el nivel baja según \(h' = -k\sqrt{h}\): rápido al principio y cada vez más despacio. El tiempo de vaciado crece con la **raíz** de la altura, no con la altura: un tanque cuatro veces más alto tarda solo el doble en vaciarse.

## Problemas de tu libro

Respuestas de los impares en el PDF desde la página [**403**](libro:zill-edo#403) («Ejercicios 2.2») y [**405**](libro:zill-edo#405) («Ejercicios 3.2»).

| Sección | Página (PDF) | Qué practicas | Para comprobar |
|---|---|---|---|
| Ejercicios 2.2 | [66](libro:zill-edo#66) | 4–22 resolver separando variables | 5–21 impares |
| Ejercicios 2.2 | [66](libro:zill-edo#66) | 23–28 problemas con valor inicial | 23, 25, 27 |
| Ejercicios 3.2 | [115](libro:zill-edo#115) | 1–4 ecuación logística | 1, 3 |
| Ejercicios 3.2 | [116–117](libro:zill-edo#116) | 11–14 tanques que se vacían (Torricelli) | 11, 13 |
