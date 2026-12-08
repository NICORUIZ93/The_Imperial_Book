# Módulo 2: Variables separables

**Objetivo:** resolver ecuaciones de la forma \(\dfrac{dy}{dx} = g(x)\,h(y)\) separando las variables e integrando.

**Fuente:** Zill, *Ecuaciones diferenciales con aplicaciones de modelado* (9.ª ed.), sección 2.2 ([PDF 61–66](libro:zill-edo#61)), y la ecuación logística en la sección 3.2 ([PDF 110–111](libro:zill-edo#110)).

## Aprende construyendo

### Tema 1: Antes necesitas · Básico · 10 min

Cuatro reglas que se usan en cada ejercicio. Si fallas alguna práctica de este tema, repasa la [integración directa](/curso/ecuaciones-diferenciales/1) antes de seguir.

| Regla | Qué dice |
|---|---|
| Integral de \(1/y\) | \(\displaystyle\int \frac{dy}{y} = \ln\lvert y\rvert + C\) |
| Potencia | \(\displaystyle\int x^n\,dx = \frac{x^{n+1}}{n+1} + C\), si \(n \ne -1\) |
| Deshacer un logaritmo | \(e^{\ln u} = u\): si \(\ln u = v\), entonces \(u = e^{v}\) |
| Exponente con suma | \(e^{a + b} = e^{a}\,e^{b}\) |

```practica
id: edo2-pre1
tipo: gancho
nivel: 1
pregunta: Calcula \(\displaystyle\int \frac{dy}{y}\) (para \(y > 0\)). Escribe la respuesta en función de \(y\).
expresion: ln(y)
variable: y
constante: si
pista: Busca la función cuya derivada es \(1/y\).
paso: La derivada de \(\ln y\) es \(\dfrac{1}{y}\).
paso: Entonces \(\ln y\) es una antiderivada de \(\dfrac{1}{y}\).
paso: Se suma la constante de integración: \(\displaystyle\int \frac{dy}{y} = \ln y + C\).
```

```practica
id: edo2-pre2
tipo: gancho
nivel: 1
pregunta: Si \(\ln y = 3x\), ¿cuánto vale \(y\)?
expresion: e^(3x)
pista: Aplica \(e\) a los dos lados.
paso: Se parte de \(\ln y = 3x\).
paso: Se eleva \(e\) a cada lado: \(e^{\ln y} = e^{3x}\).
paso: Por la regla \(e^{\ln u} = u\), el lado izquierdo es \(y\).
paso: Resultado: \(y = e^{3x}\).
```

```practica
id: edo2-pre3
tipo: gancho
nivel: 1
pregunta: Escribe \(e^{x^2 + 5}\) como un producto. ¿Por qué número queda multiplicado \(e^{x^2}\)? (Responde con el valor numérico, por ejemplo 148,4.)
respuesta: 148.41
tolerancia: 0.5%
pista: \(e^{a+b} = e^{a}e^{b}\), con \(a = x^2\) y \(b = 5\).
paso: Se aplica \(e^{a + b} = e^{a}e^{b}\) con \(a = x^2\) y \(b = 5\).
paso: Queda \(e^{x^2 + 5} = e^{5}\,e^{x^2}\).
paso: El número es \(e^{5} \approx 148{,}41\).
```

### Tema 2: Explicación · Básico · 30 min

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
titulo: Resolver \(\dfrac{dy}{dx} = x\,y\), paso por paso
paso: **Reconocer.** El lado derecho es \(x\) multiplicado por \(y\). Entonces \(g(x) = x\) y \(h(y) = y\): es separable.
paso: **Pasar \(dx\) a la derecha.** Se multiplican los dos lados por \(dx\): \(dy = x\,y\,dx\).
paso: **Pasar \(y\) a la izquierda.** Se dividen los dos lados entre \(y\) (esto exige \(y \ne 0\); el caso \(y = 0\) se revisa al final): \(\dfrac{dy}{y} = x\,dx\).
paso: **Poner la integral a cada lado.** \(\displaystyle\int \frac{dy}{y} = \int x\,dx\).
paso: **Integrar el lado izquierdo.** Por la regla de \(1/y\): \(\displaystyle\int \frac{dy}{y} = \ln\lvert y\rvert + C_1\).
paso: **Integrar el lado derecho.** Por la regla de la potencia con \(n = 1\): \(\displaystyle\int x\,dx = \frac{x^2}{2} + C_2\).
paso: **Juntar las constantes.** \(\ln\lvert y\rvert + C_1 = \dfrac{x^2}{2} + C_2\). Se pasa \(C_1\) a la derecha y se llama \(C = C_2 - C_1\): \(\ln\lvert y\rvert = \dfrac{x^2}{2} + C\). Por eso basta escribir una sola constante.
paso: **Deshacer el logaritmo.** Se eleva \(e\) a cada lado: \(e^{\ln\lvert y\rvert} = e^{x^2/2 + C}\), es decir, \(\lvert y\rvert = e^{x^2/2 + C}\).
paso: **Separar el exponente.** Por \(e^{a+b} = e^{a}e^{b}\): \(\lvert y\rvert = e^{C}\,e^{x^2/2}\).
paso: **Quitar el valor absoluto.** \(y = \pm\,e^{C}\,e^{x^2/2}\). El número \(\pm e^{C}\) es una constante cualquiera distinta de cero; se llama \(A\): \(y = A\,e^{x^2/2}\).
paso: **Revisar el caso \(y = 0\).** \(y = 0\) cumple la ecuación (\(0 = x\cdot 0\)) y corresponde a \(A = 0\). Así que la solución general es \(y = A\,e^{x^2/2}\) con \(A\) cualquier número.
paso: **Comprobar derivando.** Por la regla de la cadena, \(y' = A\,e^{x^2/2}\cdot x = x\,\big(A\,e^{x^2/2}\big) = x\,y\). ✓
```

### Tema 3: Subir de nivel · Intermedio · 40 min

Cada nivel agrega **una sola** cosa nueva. Los pasos repetidos del tema anterior se escriben igual, completos.

```pasos
titulo: Nivel 1 · \(y' = 2y\) — la constante dentro del exponencial
paso: **Reconocer.** \(y' = 2\cdot y\): \(g(x) = 2\) y \(h(y) = y\).
paso: **Separar.** Se multiplica por \(dx\) y se divide entre \(y\): \(\dfrac{dy}{y} = 2\,dx\).
paso: **Integrar la izquierda.** \(\displaystyle\int \frac{dy}{y} = \ln\lvert y\rvert\).
paso: **Integrar la derecha.** \(\displaystyle\int 2\,dx = 2x\).
paso: **Una constante.** \(\ln\lvert y\rvert = 2x + C\).
paso: **Deshacer el logaritmo.** \(\lvert y\rvert = e^{2x + C}\).
paso: **Lo nuevo: separar el exponente.** \(e^{2x + C} = e^{C}\,e^{2x}\), así que \(\lvert y\rvert = e^{C}\,e^{2x}\).
paso: **Quitar el valor absoluto y renombrar.** \(y = \pm e^{C}e^{2x}\); con \(A = \pm e^{C}\) (y \(A = 0\) para \(y = 0\)): \(y = A\,e^{2x}\).
paso: **Comprobar.** \(y' = 2A\,e^{2x} = 2y\). ✓
```

```pasos
titulo: Nivel 2 · \(y' = \dfrac{x}{y}\) — la solución puede quedar implícita
paso: **Reconocer.** \(\dfrac{x}{y} = x\cdot\dfrac{1}{y}\): \(g(x) = x\) y \(h(y) = \dfrac{1}{y}\).
paso: **Separar.** Se multiplica por \(dx\) y por \(y\): \(y\,dy = x\,dx\).
paso: **Integrar la izquierda.** Potencia con \(n = 1\): \(\displaystyle\int y\,dy = \frac{y^2}{2}\).
paso: **Integrar la derecha.** \(\displaystyle\int x\,dx = \frac{x^2}{2}\).
paso: **Una constante.** \(\dfrac{y^2}{2} = \dfrac{x^2}{2} + C\).
paso: **Quitar fracciones.** Se multiplica todo por 2: \(y^2 = x^2 + 2C\). Como \(2C\) también es una constante cualquiera, se llama \(K\): \(y^2 = x^2 + K\).
paso: **Lo nuevo:** no hace falta despejar \(y\). La relación \(y^2 = x^2 + K\) ya es la solución; se llama **solución implícita**.
paso: **Comprobar derivando implícitamente.** \(2y\,y' = 2x\), así que \(y' = \dfrac{x}{y}\). ✓
```

```pasos
titulo: Nivel 3 · \(y' = y^2\) — una solución que se pierde al dividir
paso: **Reconocer.** \(g(x) = 1\) y \(h(y) = y^2\).
paso: **Separar.** Se multiplica por \(dx\) y se divide entre \(y^2\): \(\dfrac{dy}{y^2} = dx\). **Para dividir se supuso \(y \ne 0\).**
paso: **Escribir como potencia.** \(\dfrac{1}{y^2} = y^{-2}\).
paso: **Integrar la izquierda.** Potencia con \(n = -2\): \(\displaystyle\int y^{-2}\,dy = \frac{y^{-1}}{-1} = -\frac{1}{y}\).
paso: **Integrar la derecha.** \(\displaystyle\int dx = x\).
paso: **Una constante.** \(-\dfrac{1}{y} = x + C\).
paso: **Despejar \(y\).** Se multiplica por \(-1\): \(\dfrac{1}{y} = -x - C\). Se invierten los dos lados: \(y = \dfrac{1}{-x - C} = \dfrac{-1}{x + C}\).
paso: **Lo nuevo: revisar lo que se dividió.** \(y = 0\) cumple \(y' = y^2\) (\(0 = 0^2\)), pero ningún valor de \(C\) hace \(\dfrac{-1}{x + C} = 0\). Es una solución que se pierde al dividir. Zill la llama *pérdida de una solución* ([PDF 63](libro:zill-edo#63)).
paso: **Respuesta completa.** \(y = \dfrac{-1}{x + C}\), y además \(y = 0\).
```

```pasos
titulo: Nivel 4 · \(y' = y\cos x\) con \(y(0) = 2\) — usar la condición inicial
paso: **Reconocer.** \(g(x) = \cos x\) y \(h(y) = y\).
paso: **Separar.** \(\dfrac{dy}{y} = \cos x\,dx\).
paso: **Integrar la izquierda.** \(\ln\lvert y\rvert\).
paso: **Integrar la derecha.** \(\displaystyle\int \cos x\,dx = \sin x\).
paso: **Una constante.** \(\ln\lvert y\rvert = \sin x + C\).
paso: **Deshacer el logaritmo y renombrar.** \(\lvert y\rvert = e^{C}e^{\sin x}\), así que \(y = A\,e^{\sin x}\).
paso: **Lo nuevo: usar \(y(0) = 2\).** Se reemplaza \(x = 0\) y \(y = 2\): \(2 = A\,e^{\sin 0}\).
paso: **Calcular.** \(\sin 0 = 0\) y \(e^{0} = 1\), así que \(2 = A\cdot 1\) y \(A = 2\).
paso: **Respuesta.** \(y = 2\,e^{\sin x}\). Zill resuelve un problema con valor inicial en el Ejemplo 4 ([PDF 63](libro:zill-edo#63)).
paso: **Comprobar.** \(y(0) = 2e^{0} = 2\) ✓ y \(y' = 2e^{\sin x}\cos x = y\cos x\) ✓.
```

```pasos
titulo: Nivel 5 · Ecuación logística \(P' = rP\left(1 - \dfrac{P}{K}\right)\) — un modelo real
paso: **Qué modela.** Una población \(P(t)\) que crece y se frena al acercarse a la capacidad \(K\) del medio (Zill 3.2, [PDF 110](libro:zill-edo#110)). \(r\) es la tasa de crecimiento.
paso: **Reconocer.** \(g(t) = r\) y \(h(P) = P\left(1 - \dfrac{P}{K}\right)\): es separable.
paso: **Separar.** \(\dfrac{dP}{P\left(1 - \frac{P}{K}\right)} = r\,dt\).
paso: **Simplificar el denominador.** \(P\left(1 - \dfrac{P}{K}\right) = \dfrac{P(K - P)}{K}\), así que el lado izquierdo es \(\dfrac{K\,dP}{P(K - P)}\).
paso: **Lo nuevo: fracciones parciales.** \(\dfrac{K}{P(K - P)} = \dfrac{1}{P} + \dfrac{1}{K - P}\). Se comprueba sumando: \(\dfrac{(K - P) + P}{P(K - P)} = \dfrac{K}{P(K - P)}\). ✓
paso: **Integrar la izquierda.** \(\displaystyle\int \frac{dP}{P} + \int \frac{dP}{K - P} = \ln P - \ln(K - P)\) (para \(0 < P < K\)).
paso: **Integrar la derecha.** \(\displaystyle\int r\,dt = rt\).
paso: **Una constante y unir logaritmos.** \(\ln\dfrac{P}{K - P} = rt + C\).
paso: **Deshacer el logaritmo.** \(\dfrac{P}{K - P} = B\,e^{rt}\), con \(B = e^{C}\).
paso: **Despejar \(P\).** \(P = B e^{rt}(K - P)\), así que \(P + B e^{rt}P = BKe^{rt}\), y \(P = \dfrac{BKe^{rt}}{1 + Be^{rt}}\).
paso: **Dividir arriba y abajo entre \(Be^{rt}\).** \(P = \dfrac{K}{1 + \frac{1}{B}e^{-rt}}\). Con \(A = \frac{1}{B}\): \(P(t) = \dfrac{K}{1 + A\,e^{-rt}}\).
paso: **Usar \(P(0) = P_0\).** \(P_0 = \dfrac{K}{1 + A}\), así que \(A = \dfrac{K - P_0}{P_0}\).
paso: **Ejemplo.** \(K = 100\), \(r = 0{,}5\), \(P(0) = 10\): \(A = \dfrac{100 - 10}{10} = 9\) y \(P(t) = \dfrac{100}{1 + 9e^{-0{,}5t}}\).
```

### Tema 4: Tu práctica · Intermedio · 40 min

Escribe funciones así: `2e^(3x)`, `sqrt(x^3 + 4)`, `ln(e^x + 1)`, `tan(sin(x))`. Si te rindes, la solución aparece paso por paso.

```practica
id: edo2-e1
tipo: escalon
nivel: 1
pregunta: Resuelve \(y' = 3y\) con \(y(0) = 2\).
expresion: 2e^(3x)
pista: Igual que el nivel 1, con 3 en lugar de 2. Al final usa \(y(0) = 2\).
paso: Separar: \(\dfrac{dy}{y} = 3\,dx\).
paso: Integrar los dos lados: \(\ln\lvert y\rvert = 3x + C\).
paso: Deshacer el logaritmo: \(\lvert y\rvert = e^{C}e^{3x}\), así que \(y = A\,e^{3x}\).
paso: Usar \(y(0) = 2\): \(2 = A\,e^{0} = A\).
paso: Respuesta: \(y = 2e^{3x}\).
```

```practica
id: edo2-e3
tipo: escalon
nivel: 2
pregunta: Resuelve \(y' = -2xy\) con \(y(0) = 1\).
expresion: e^(-x^2)
pista: Separa: \(\dfrac{dy}{y} = -2x\,dx\).
paso: Separar: \(\dfrac{dy}{y} = -2x\,dx\).
paso: Integrar la izquierda: \(\ln\lvert y\rvert\).
paso: Integrar la derecha: \(\displaystyle\int -2x\,dx = -x^2\).
paso: Una constante: \(\ln\lvert y\rvert = -x^2 + C\).
paso: Deshacer el logaritmo: \(y = A\,e^{-x^2}\).
paso: Usar \(y(0) = 1\): \(1 = A\,e^{0} = A\).
paso: Respuesta: \(y = e^{-x^2}\).
```

```practica
id: edo2-e4
tipo: escalon
nivel: 2
pregunta: Resuelve \(y' = \dfrac{y}{x}\) con \(y(1) = 3\) (para \(x > 0\)).
expresion: 3x
pista: Separa: \(\dfrac{dy}{y} = \dfrac{dx}{x}\).
paso: Separar: \(\dfrac{dy}{y} = \dfrac{dx}{x}\).
paso: Integrar los dos lados: \(\ln\lvert y\rvert = \ln x + C\).
paso: Deshacer el logaritmo: \(\lvert y\rvert = e^{\ln x + C} = e^{C}\,e^{\ln x} = e^{C}\,x\).
paso: Renombrar: \(y = A\,x\).
paso: Usar \(y(1) = 3\): \(3 = A\cdot 1\), así que \(A = 3\).
paso: Respuesta: \(y = 3x\).
```

```practica
id: edo2-e5
tipo: escalon
nivel: 3
pregunta: Resuelve \(y' = \dfrac{x^2}{y}\) con \(y(0) = 2\). Escribe \(y\) despejada.
expresion: sqrt(2x^3/3 + 4)
pista: Separa: \(y\,dy = x^2\,dx\). Como \(y(0) = 2\) es positivo, al final toma la raíz positiva.
paso: Separar: \(y\,dy = x^2\,dx\).
paso: Integrar la izquierda: \(\dfrac{y^2}{2}\).
paso: Integrar la derecha: \(\dfrac{x^3}{3}\).
paso: Una constante: \(\dfrac{y^2}{2} = \dfrac{x^3}{3} + C\).
paso: Usar \(y(0) = 2\): \(\dfrac{4}{2} = 0 + C\), así que \(C = 2\).
paso: Multiplicar por 2: \(y^2 = \dfrac{2x^3}{3} + 4\).
paso: Sacar raíz. Como \(y(0) = 2 > 0\), se toma la positiva: \(y = \sqrt{\dfrac{2x^3}{3} + 4}\).
```

```practica
id: edo2-e6
tipo: escalon
nivel: 3
pregunta: Resuelve \(y' = e^{x - y}\) con \(y(0) = \ln 2\).
expresion: ln(e^x + 1)
pista: \(e^{x - y} = e^{x}\,e^{-y}\).
paso: Escribir el exponente como producto: \(e^{x - y} = e^{x}\,e^{-y}\).
paso: Separar: se multiplica por \(dx\) y por \(e^{y}\): \(e^{y}\,dy = e^{x}\,dx\).
paso: Integrar los dos lados: \(e^{y} = e^{x} + C\).
paso: Usar \(y(0) = \ln 2\): \(e^{\ln 2} = e^{0} + C\), es decir, \(2 = 1 + C\), así que \(C = 1\).
paso: Queda \(e^{y} = e^{x} + 1\).
paso: Aplicar \(\ln\) a los dos lados: \(y = \ln(e^{x} + 1)\).
```

```practica
id: edo2-e7
tipo: escalon
nivel: 4
pregunta: Resuelve \(y' = y^2\) con \(y(0) = 1\).
expresion: 1/(1 - x)
intervalo: -2..0.8
pista: Del nivel 3: \(y = \dfrac{-1}{x + C}\).
paso: Del nivel 3, la solución general es \(y = \dfrac{-1}{x + C}\).
paso: Usar \(y(0) = 1\): \(1 = \dfrac{-1}{0 + C} = -\dfrac{1}{C}\).
paso: Despejar: \(C = -1\).
paso: Reemplazar: \(y = \dfrac{-1}{x - 1} = \dfrac{1}{1 - x}\).
paso: Ojo: en \(x = 1\) el denominador es cero. La solución vale para \(x < 1\).
```

```practica
id: edo2-e8
tipo: escalon
nivel: 4
pregunta: Resuelve \(y' = (1 + y^2)\cos x\) con \(y(0) = 0\).
expresion: tan(sin(x))
pista: \(\displaystyle\int \frac{dy}{1 + y^2} = \arctan y\).
paso: Separar: \(\dfrac{dy}{1 + y^2} = \cos x\,dx\).
paso: Integrar la izquierda: \(\arctan y\).
paso: Integrar la derecha: \(\sin x\).
paso: Una constante: \(\arctan y = \sin x + C\).
paso: Usar \(y(0) = 0\): \(\arctan 0 = \sin 0 + C\), es decir, \(0 = 0 + C\), así que \(C = 0\).
paso: Aplicar \(\tan\) a los dos lados: \(y = \tan(\sin x)\).
```

```practica
id: edo2-e9
tipo: escalon
nivel: 5
pregunta: Una población sigue \(P' = 0{,}2\,P\left(1 - \frac{P}{500}\right)\) con \(P(0) = 50\) (\(t\) en años). ¿Cuántos individuos hay a los 10 años?
respuesta: 225.4
tolerancia: 1%
pista: Usa \(P(t) = \dfrac{K}{1 + Ae^{-rt}}\) del nivel 5.
paso: Identificar: \(K = 500\), \(r = 0{,}2\), \(P_0 = 50\).
paso: Calcular \(A = \dfrac{K - P_0}{P_0} = \dfrac{500 - 50}{50} = 9\).
paso: Escribir la solución: \(P(t) = \dfrac{500}{1 + 9e^{-0{,}2t}}\).
paso: Evaluar en \(t = 10\): el exponente es \(-0{,}2\cdot 10 = -2\), y \(e^{-2} \approx 0{,}1353\).
paso: \(9\cdot 0{,}1353 \approx 1{,}218\), así que el denominador es \(2{,}218\).
paso: \(P(10) = \dfrac{500}{2{,}218} \approx 225{,}4\), unos 225 individuos.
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
paso: A la derecha solo hay \(x\): no aparece \(y\).
paso: Entonces basta integrar: \(y = \displaystyle\int \cos x\,dx = \sin x + C\). Es integración directa.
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
paso: El lado derecho es \(\sin x\) por \(y\): \(g(x) = \sin x\), \(h(y) = y\). Es separable.
paso: Separar e integrar: \(\ln\lvert y\rvert = -\cos x + C\).
paso: Deshacer el logaritmo: \(y = A\,e^{-\cos x}\).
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
pista: Una suma de \(x\) y \(y\), ¿se puede escribir como producto?
paso: Aparece \(y\) a la derecha, así que no es integración directa.
paso: \(x + y\) es una suma; no se puede escribir como \(g(x)\cdot h(y)\), así que no es separable.
paso: Es una ecuación **lineal** de primer orden; se resuelve en el capítulo 5.
```

### Tema 6: Del libro · Intermedio · 60 min

Resuelve en tu cuaderno y compara con las respuestas de los impares, que empiezan en [PDF 403](libro:zill-edo#403) (Ejercicios 2.2) y [PDF 405](libro:zill-edo#405) (Ejercicios 3.2).

| Ejercicios | Página | Problemas | Para comprobar |
|---|---|---|---|
| Zill 2.2 | [PDF 66](libro:zill-edo#66) | 1–22: resolver separando variables | impares |
| Zill 2.2 | [PDF 66](libro:zill-edo#66) | 23–28: con condición inicial | 23, 25, 27 |
| Zill 3.2 | [PDF 115](libro:zill-edo#115) | 1–4: ecuación logística | 1, 3 |
