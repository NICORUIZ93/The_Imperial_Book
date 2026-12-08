# Módulo 2: Variables separables

**Objetivo:** resolver ecuaciones de la forma \(\dfrac{dy}{dx} = g(x)\,h(y)\) separando las variables e integrando.

**Fuente:** Zill, *Ecuaciones diferenciales con aplicaciones de modelado* (9.ª ed.), sección 2.2 ([PDF 61–66](libro:zill-edo#61)), y la ecuación logística en la sección 3.2 ([PDF 110–111](libro:zill-edo#110)).

## Aprende construyendo

### Tema 1: Antes necesitas · Básico · 5 min

Dos cosas. Si fallas alguna, repasa la [integración directa](/curso/ecuaciones-diferenciales/1) antes de seguir.

| Necesitas saber | Regla |
|---|---|
| Integrar \(1/y\) | \(\displaystyle\int \frac{dy}{y} = \ln\lvert y\rvert + C\) |
| Despejar un logaritmo | Si \(\ln y = u\), entonces \(y = e^{u}\) |

```practica
id: edo2-pre1
tipo: gancho
nivel: 1
pregunta: Calcula \(\displaystyle\int \frac{dy}{y}\) (para \(y > 0\)). Escribe la respuesta en función de \(y\).
expresion: ln(y)
variable: y
constante: si
pista: Es la integral cuya derivada es \(1/y\).
solucion: \(\ln y + C\).
```

```practica
id: edo2-pre2
tipo: gancho
nivel: 1
pregunta: Si \(\ln y = 3x\), ¿cuánto vale \(y\)?
expresion: e^(3x)
pista: Aplica \(e\) a los dos lados: \(e^{\ln y} = y\).
solucion: \(y = e^{3x}\).
```

### Tema 2: Explicación · Básico · 25 min

```video
id: jA8nVFz94eY
inicio: 0:00
titulo: Ecuaciones diferenciales de variables separables | Introducción
canal: Matemáticas profe Alex
datos: 790 798 vistas · 16 750 me gusta · 23 min (datos de YouTube, 8 dic 2026)
```

**Definición** (Zill, Definición 2.2.1, [PDF 61](libro:zill-edo#61)): una ecuación de primer orden es **separable** si se puede escribir como

\[
\frac{dy}{dx} = g(x)\,h(y)
\]

es decir, un factor que solo tiene \(x\) multiplicado por otro que solo tiene \(y\).

**Método** (Zill, [PDF 62](libro:zill-edo#62)): pasar todo lo de \(y\) a un lado y todo lo de \(x\) al otro, e integrar cada lado:

\[
\int \frac{dy}{h(y)} = \int g(x)\,dx
\]

```pasos
titulo: Resolver \(\dfrac{dy}{dx} = x\,y\)
paso: **Reconocer.** El lado derecho es \(x\) por \(y\): \(g(x) = x\) y \(h(y) = y\). Es separable.
paso: **Separar.** Divide entre \(y\) y multiplica por \(dx\): \(\dfrac{dy}{y} = x\,dx\).
paso: **Integrar cada lado.** \(\displaystyle\int \frac{dy}{y} = \int x\,dx\), que da \(\ln\lvert y\rvert = \dfrac{x^2}{2} + C\). Una sola constante basta.
paso: **Despejar \(y\).** \(\lvert y\rvert = e^{x^2/2 + C} = e^{C}\,e^{x^2/2}\). Como \(e^{C}\) es cualquier número positivo y el signo puede ser \(\pm\), se escribe \(y = A\,e^{x^2/2}\).
paso: **Comprobar.** \(y' = A\,x\,e^{x^2/2} = x\,y\). ✓
```

### Tema 3: Subir de nivel · Intermedio · 30 min

Cada nivel agrega **una sola** cosa nueva.

```pasos
titulo: Nivel 1 · \(y' = 2y\) — la constante dentro del exponencial
paso: Separar: \(\dfrac{dy}{y} = 2\,dx\).
paso: Integrar: \(\ln\lvert y\rvert = 2x + C\).
paso: Despejar: \(y = A\,e^{2x}\). **Lo nuevo:** \(e^{2x + C} = e^{C}e^{2x}\), y \(e^{C}\) se renombra \(A\).
```

```pasos
titulo: Nivel 2 · \(y' = \dfrac{x}{y}\) — la solución puede quedar implícita
paso: Separar: \(y\,dy = x\,dx\).
paso: Integrar: \(\dfrac{y^2}{2} = \dfrac{x^2}{2} + C\).
paso: Multiplicar por 2: \(y^2 = x^2 + K\). **Lo nuevo:** no hace falta despejar \(y\); una relación entre \(x\) y \(y\) también es una solución.
```

```pasos
titulo: Nivel 3 · \(y' = y^2\) — una solución que se pierde al dividir
paso: Separar: \(\dfrac{dy}{y^2} = dx\). Para hacerlo dividiste entre \(y^2\), lo que supone \(y \ne 0\).
paso: Integrar: \(-\dfrac{1}{y} = x + C\), así que \(y = \dfrac{-1}{x + C}\).
paso: **Lo nuevo:** \(y = 0\) también cumple \(y' = y^2\) (\(0 = 0\)), pero no sale de la fórmula. Revisa siempre qué valores de \(y\) anulan \(h(y)\). Zill lo llama *pérdida de una solución* ([PDF 63](libro:zill-edo#63)).
```

```pasos
titulo: Nivel 4 · \(y' = y\cos x\) con \(y(0) = 2\) — usar la condición inicial
paso: Separar e integrar: \(\ln\lvert y\rvert = \sin x + C\), así que \(y = A\,e^{\sin x}\).
paso: **Lo nuevo:** sustituye \(x = 0\), \(y = 2\): \(2 = A\,e^{0} = A\).
paso: Solución: \(y = 2\,e^{\sin x}\). Zill resuelve un problema con valor inicial en el Ejemplo 4 ([PDF 63](libro:zill-edo#63)).
```

```pasos
titulo: Nivel 5 · Ecuación logística \(P' = rP\left(1 - \dfrac{P}{K}\right)\) — un modelo real
paso: Es separable: \(g(t) = r\) y \(h(P) = P\left(1 - \frac{P}{K}\right)\). Describe una población que crece y se frena al acercarse a la capacidad \(K\) (Zill 3.2, [PDF 110](libro:zill-edo#110)).
paso: Separar: \(\dfrac{dP}{P(1 - P/K)} = r\,dt\). **Lo nuevo:** la integral de la izquierda se hace con fracciones parciales: \(\dfrac{1}{P(1 - P/K)} = \dfrac{1}{P} + \dfrac{1}{K - P}\).
paso: Integrando y despejando se llega a \(P(t) = \dfrac{K}{1 + A\,e^{-rt}}\), con \(A = \dfrac{K - P_0}{P_0}\).
paso: Ejemplo: \(K = 100\), \(r = 0{,}5\), \(P(0) = 10\) da \(A = 9\) y \(P(t) = \dfrac{100}{1 + 9e^{-0{,}5t}}\).
```

### Tema 4: Tu práctica · Intermedio · 35 min

Escribe funciones así: `2e^(3x)`, `sqrt(x^3 + 4)`, `ln(e^x + 1)`, `tan(sin(x))`.

```practica
id: edo2-e1
tipo: escalon
nivel: 1
pregunta: Resuelve \(y' = 3y\) con \(y(0) = 2\).
expresion: 2e^(3x)
pista: Como el nivel 1, con 3 en lugar de 2. Después usa \(y(0) = 2\).
solucion: \(y = Ae^{3x}\) y \(y(0) = A = 2\): \(y = 2e^{3x}\).
```

```practica
id: edo2-e3
tipo: escalon
nivel: 2
pregunta: Resuelve \(y' = -2xy\) con \(y(0) = 1\).
expresion: e^(-x^2)
pista: \(\dfrac{dy}{y} = -2x\,dx\).
solucion: \(\ln\lvert y\rvert = -x^2 + C\), así que \(y = Ae^{-x^2}\) con \(A = 1\).
```

```practica
id: edo2-e4
tipo: escalon
nivel: 2
pregunta: Resuelve \(y' = \dfrac{y}{x}\) con \(y(1) = 3\).
expresion: 3x
pista: \(\dfrac{dy}{y} = \dfrac{dx}{x}\) da \(\ln\lvert y\rvert = \ln\lvert x\rvert + C\).
solucion: \(y = Ax\) y \(y(1) = A = 3\): \(y = 3x\).
```

```practica
id: edo2-e5
tipo: escalon
nivel: 3
pregunta: Resuelve \(y' = \dfrac{x^2}{y}\) con \(y(0) = 2\). Escribe \(y\) despejada.
expresion: sqrt(2x^3/3 + 4)
pista: \(y\,dy = x^2dx\). Como \(y(0) = 2 > 0\), toma la raíz positiva.
solucion: \(\dfrac{y^2}{2} = \dfrac{x^3}{3} + C\), con \(C = 2\): \(y = \sqrt{\tfrac23 x^3 + 4}\).
```

```practica
id: edo2-e6
tipo: escalon
nivel: 3
pregunta: Resuelve \(y' = e^{x - y}\) con \(y(0) = \ln 2\).
expresion: ln(e^x + 1)
pista: \(e^{x - y} = e^{x}e^{-y}\). Separa: \(e^{y}dy = e^{x}dx\).
solucion: \(e^{y} = e^{x} + C\); en \(x = 0\): \(2 = 1 + C\), así que \(y = \ln(e^{x} + 1)\).
```

```practica
id: edo2-e7
tipo: escalon
nivel: 4
pregunta: Resuelve \(y' = y^2\) con \(y(0) = 1\).
expresion: 1/(1 - x)
intervalo: -2..0.8
pista: Usa el nivel 3: \(y = \dfrac{-1}{x + C}\).
solucion: \(1 = -1/C\), así que \(C = -1\) e \(y = \dfrac{1}{1 - x}\). Solo vale para \(x < 1\).
```

```practica
id: edo2-e8
tipo: escalon
nivel: 4
pregunta: Resuelve \(y' = (1 + y^2)\cos x\) con \(y(0) = 0\).
expresion: tan(sin(x))
pista: \(\dfrac{dy}{1 + y^2} = \cos x\,dx\), y \(\int \frac{dy}{1+y^2} = \arctan y\).
solucion: \(\arctan y = \sin x + C\) con \(C = 0\): \(y = \tan(\sin x)\).
```

```practica
id: edo2-e9
tipo: escalon
nivel: 5
pregunta: Una población sigue \(P' = 0{,}2\,P\left(1 - \frac{P}{500}\right)\) con \(P(0) = 50\) (\(t\) en años). ¿Cuántos individuos hay a los 10 años?
respuesta: 225.4
tolerancia: 1%
pista: Usa \(P(t) = \dfrac{K}{1 + Ae^{-rt}}\) con \(K = 500\), \(r = 0{,}2\) y \(A = \dfrac{500 - 50}{50} = 9\).
solucion: \(P(10) = \dfrac{500}{1 + 9e^{-2}} \approx 225\).
```

### Tema 5: ¿Qué método es? · Intermedio · 10 min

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
solucion: Integración directa: \(y = \sin x + C\).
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
solucion: Separable: \(\dfrac{dy}{y} = \sin x\,dx\), así que \(y = Ae^{-\cos x}\).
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
solucion: Ninguno de estos dos. Es una ecuación lineal de primer orden (capítulo 5).
```

### Tema 6: Del libro · Intermedio · 60 min

Resuelve en tu cuaderno y compara con las respuestas de los impares, que empiezan en [PDF 403](libro:zill-edo#403) (Ejercicios 2.2) y [PDF 405](libro:zill-edo#405) (Ejercicios 3.2).

| Ejercicios | Página | Problemas | Para comprobar |
|---|---|---|---|
| Zill 2.2 | [PDF 66](libro:zill-edo#66) | 1–22: resolver separando variables | impares |
| Zill 2.2 | [PDF 66](libro:zill-edo#66) | 23–28: con condición inicial | 23, 25, 27 |
| Zill 3.2 | [PDF 115](libro:zill-edo#115) | 1–4: ecuación logística | 1, 3 |
