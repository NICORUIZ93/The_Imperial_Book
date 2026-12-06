# Módulo 27: Método algebraico de diseño

Los módulos anteriores diseñaban «de afuera hacia adentro»: eliges un compensador y miras dónde quedan los polos. El método algebraico va al revés: eliges primero la función de transferencia del lazo cerrado y despejas el controlador con álgebra de polinomios. Es la unidad 7 del programa de Control I: igualación de modelos, ubicación de polos con la ecuación diofántica y compensador de dos parámetros.

**Al terminar podrás:**

- Despejar el controlador que iguala una función de transferencia deseada y decidir si es implementable.
- Resolver la ecuación diofántica \(A(s)P(s) + B(s)Q(s) = D(s)\) para ubicar todos los polos del lazo cerrado.
- Diseñar un compensador de dos parámetros que fije los polos y, por separado, los ceros y la ganancia de la referencia.

## Aprende construyendo

### Tema 1: Igualación de modelos · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Despejar algebraicamente el controlador \(C(s) = \dfrac{T(s)}{G(s)(1 - T(s))}\) que iguala una función de transferencia en lazo cerrado deseada \(T(s)\).
- Aplicar las tres condiciones de realizabilidad y estabilidad interna: grado relativo \(\text{gr}(T) \ge \text{gr}(G)\), conservación de ceros de fase no mínima de \(G(s)\) en \(T(s)\) y conservación de polos inestables de \(G(s)\) en \(1 - T(s)\).
- Detectar cuándo una cancelación polo-cero inestable destruye la estabilidad interna ante perturbaciones aunque \(Y(s)/R(s)\) parezca estable.

**Problema real:** Al diseñar el lazo de control de una impresora 3D o un posicionador óptico, a menudo sabes exactamente qué dinámica de segundo orden \(T(s) = \omega_n^2/(s^2 + 2\zeta\omega_n s + \omega_n^2)\) deseas ver en la salida. El método de igualación de modelos permite despejar \(C(s)\) en una línea de álgebra, pero sin verificar las reglas de implementabilidad puedes acabar fabricando un derivador impropio o una bomba de tiempo que cancela un polo inestable.

**Modelo mental:** Despejar \(C(s)\) de \(T = \dfrac{CG}{1+CG}\) funciona como «invertir la planta» para borrar su dinámica original y reemplazarla por \(T(s)\). Eso solo es físicamente legal bajo dos límites estrictos: primero, no puedes pedirle al lazo cerrado que reaccione más rápido en alta frecuencia de lo que la planta permite (exceso de polos \(\text{gr}(T) \ge \text{gr}(G)\) para que \(C(s)\) sea propio); segundo, jamás puedes «tapar» un polo o cero del semiplano derecho cancelándolo con \(C(s)\), porque la perturbación en la planta seguirá viendo ese modo inestable intacto.

#### CÓMO FUNCIONA
De \(T(s) = \dfrac{C(s)G(s)}{1 + C(s)G(s)}\) se despeja \(C(s) = \dfrac{T(s)}{G(s)\bigl(1 - T(s)\bigr)}\). En el ejemplo \(G(s) = \dfrac{2}{s(s+2)}\) (\(\text{gr}(G) = 2\)) y \(T(s) = \dfrac{16}{s^2 + 4s + 16}\) (\(\text{gr}(T) = 2\)), resulta \(C(s) = \dfrac{8(s+2)}{s+4}\), que es bipropio y solo cancela el polo estable \(s = -2\). En cambio, si eliges \(T_{\text{rápida}}(s) = \dfrac{4}{s+4}\) (\(\text{gr}(T) = 1 < 2\)), obtienes \(C(s) = 2(s+2)\) (impropio, irrealizable). Peor aún, si \(G(s) = \dfrac{1}{s-1}\), despejar ingenuamente \(T = \dfrac{4}{s+4}\) cancela \(s = 1\) en \(C(s)G(s)\), pero la transferencia de perturbación a salida \(\dfrac{G}{1+CG} = \dfrac{s}{(s-1)(s+4)}\) conserva el polo inestable \(s = +1\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```python
# igualacion.py
import sympy as sp

s = sp.symbols("s")
G = 2 / (s * (s + 2))
T = 16 / (s**2 + 4 * s + 16)
C = sp.factor(sp.simplify(T / (G * (1 - T))))
L = sp.factor(sp.simplify(C * G))
print("C(s) =", C)
print("L(s) =", L)
print("T comprobada =", sp.factor(sp.simplify(L / (1 + L))))
print("Kv =", sp.limit(s * L, s, 0))
```

```text
C(s) = 8*(s + 2)/(s + 4)
L(s) = 16/(s*(s + 4))
T comprobada = 16/(s**2 + 4*s + 16)
Kv = 4
```

```python
# igualacion_sim.py
import control as ct

G = ct.tf([2], [1, 2, 0])
C = ct.tf([8, 16], [1, 4])
T = ct.feedback(C * G, 1)
info = ct.step_info(T)
print("polos:", T.poles().round(4).tolist())
print("Mp =", round(info["Overshoot"], 1), "% ts =", round(info["SettlingTime"], 2), "s")
```

```python
# implementable.py
import sympy as sp

s = sp.symbols("s")

G = 2 / (s * (s + 2))
T_rapida = 4 / (s + 4)                   # grado relativo 1 < 2
print("C impropio:", sp.factor(sp.simplify(T_rapida / (G * (1 - T_rapida)))))

G_inestable = 1 / (s - 1)
T = 4 / (s + 4)
C = sp.factor(sp.simplify(T / (G_inestable * (1 - T))))
print("C que cancela el polo inestable:", C)
perturbacion_a_salida = sp.factor(sp.cancel(G_inestable / (1 + C * G_inestable)))
print("de la perturbacion a la salida:", perturbacion_a_salida)
```

```text
C impropio: 2*(s + 2)
C que cancela el polo inestable: 4*(s - 1)/s
de la perturbacion a la salida: s/((s - 1)*(s + 4))
```

> **Trampa común:** Usar `sp.simplify` o `ct.minreal` y confiar ciegamente en el resultado de \(T(s)\) sin inspeccionar si \(C(s)\) generó un cero en el semiplano derecho para cancelar un polo inestable de \(G(s)\) (o un polo inestable para cancelar un cero de fase no mínima). Para garantizar estabilidad interna con un polo inestable \(p_u\), \(1 - T(s)\) debe contener el factor \((s - p_u)\), es decir, \(T(p_u) = 1\).

#### Ejercicio verificable 1
Dada la planta estable \(G(s) = \dfrac{5}{s(s+5)}\), se desea igualar el modelo en lazo cerrado \(T(s) = \dfrac{25}{s^2 + 7s + 25}\). Calcula el controlador \(C(s)\), verifica si es propio e internamente estable, y determina la constante de error de velocidad \(K_v\) resultante.

<details>
<summary>Ver solución comentada</summary>

1. Calculamos \(1 - T(s) = \dfrac{s^2 + 7s + 25 - 25}{s^2 + 7s + 25} = \dfrac{s(s + 7)}{s^2 + 7s + 25}\).
2. Despejamos \(C(s) = \dfrac{T(s)}{G(s)(1 - T(s))} = \dfrac{25}{s^2 + 7s + 25} \cdot \dfrac{s(s+5)}{5} \cdot \dfrac{s^2 + 7s + 25}{s(s+7)} = \dfrac{5(s+5)}{s+7}\).
3. Es bipropio (\(\text{gr}(C) = 0 \ge 0\)) y la única cancelación es el polo estable \(s = -5\) (y el polo en \(s = 0\) aparece en \(1 - T(s)\), no se cancela inestablemente), por lo que es implementable e internamente estable.
4. El lazo abierto es \(L(s) = C(s)G(s) = \dfrac{25}{s(s+7)}\), luego \(K_v = \lim_{s\to 0} sL(s) = \dfrac{25}{7} \approx 3.57\text{ s}^{-1}\).

**Respuesta esperada:** \(C(s) = \dfrac{5(s+5)}{s+7}\) (propio e internamente estable) y \(K_v = 25/7 \approx 3.57\text{ s}^{-1}\).

</details>

</details>

### Tema 2: Ubicación de polos con la ecuación diofántica · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Plantear y resolver la ecuación diofántica polinomial \(A(s)P(s) + B(s)Q(s) = D(s)\) para diseñar un controlador propio \(C(s) = Q(s)/P(s)\) sin cancelar polos ni ceros de la planta.
- Determinar el grado mínimo del controlador (\(m = n - 1\)) y el grado del polinomio característico deseado \(D(s)\) (\(2n - 1\)) para una planta coprima de orden \(n\).
- Incorporar acción integral forzando un factor \(s\) en \(P(s)\) (es decir \(P(s) = s\tilde{P}(s)\)) para garantizar error estacionario nulo al escalón incluso ante incertidumbre de ganancia.

**Problema real:** Si una planta tiene polos inestables o ceros de fase no mínima, la igualación directa de modelos fracasa o se vuelve engorrosa. La ecuación diofántica resuelve la ubicación completa de polos en el dominio de Laplace usando únicamente la entrada y la salida \(G(s) = B(s)/A(s)\), logrando exactamente el mismo poder de asignación que «realimentación de estados + observador» sin necesidad de escribir matrices de estado.

**Modelo mental:** Cuando conectas \(C(s) = Q(s)/P(s)\) con \(G(s) = B(s)/A(s)\), el denominador del lazo cerrado es exactamente \(A(s)P(s) + B(s)Q(s)\). Igualar esa suma a tu polinomio deseado \(D(s)\) convierte el diseño de control en un sistema lineal de ecuaciones algebraicas cuyas incógnitas son los coeficientes de \(P(s)\) y \(Q(s)\). Si \(A\) y \(B\) no tienen raíces comunes (son coprimos), el teorema de Bézout garantiza que siempre existe solución exacta.

#### CÓMO FUNCIONA
Para una planta estrictamente propia \(G(s) = \dfrac{B(s)}{A(s)}\) de grado \(n\) (sin factores comunes entre \(A\) y \(B\)), un controlador propio de grado \(m = n - 1\) tiene \(2m + 1 = 2n - 1\) parámetros libres (con \(P(s)\) mónico), exactamente los necesarios para fijar los \(2n - 1\) coeficientes de un polinomio mónico \(D(s)\) de grado \(2n - 1\). Si además exigimos error estacionario cero robusto frente a variaciones de ganancia de la planta, imponemos \(P(s) = s\tilde{P}(s)\) (aumentando en \(1\) el grado de \(P\), \(Q\) y \(D\)), lo que introduce un integrador en \(C(s)\) y asegura \(T(0) = 1\) aun cuando la ganancia de la planta varíe un \(20\%\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```python
# diofantica.py
import sympy as sp

s, p0, q1, q0 = sp.symbols("s p0 q1 q0")
A = (s + 1) * (s + 2)
B = 1
D = sp.expand((s**2 + 6 * s + 25) * (s + 10))
izquierda = sp.expand(A * (s + p0) + B * (q1 * s + q0))
print("D(s) =", D)
print("A P + B Q =", sp.collect(izquierda, s))
```

```python
import control as ct

solucion = sp.solve(sp.Poly(izquierda - D, s).all_coeffs(), [p0, q1, q0])
print("solucion:", solucion)
C = ct.tf([float(solucion[q1]), float(solucion[q0])], [1, float(solucion[p0])])
G = ct.tf([1], [1, 3, 2])
T = ct.feedback(C * G, 1)
print("polos:", sorted(T.poles().round(4).tolist(), key=lambda p: p.real))
print("T(0) =", round(float(ct.dcgain(T)), 3))
```

```python
# diofantica_integral.py
import sympy as sp
import control as ct

s, p0, q2, q1, q0 = sp.symbols("s p0 q2 q1 q0")
A = (s + 1) * (s + 2)
D = sp.expand((s**2 + 6 * s + 25) * (s + 10) ** 2)
izquierda = sp.expand(A * s * (s + p0) + (q2 * s**2 + q1 * s + q0))
solucion = sp.solve(sp.Poly(izquierda - D, s).all_coeffs(), [p0, q2, q1, q0])
print("solucion:", solucion)

C = ct.tf([float(solucion[q2]), float(solucion[q1]), float(solucion[q0])], [1, float(solucion[p0]), 0])
for ganancia in (1.0, 1.2):                       # planta nominal y con 20 % más de ganancia
    T = ct.feedback(C * ct.tf([ganancia], [1, 3, 2]), 1)
    print(f"ganancia de planta {ganancia}: T(0) =", round(float(ct.dcgain(T)), 6))
```

> **Trampa común:** Elegir un grado de controlador demasiado bajo (\(m < n - 1\)) esperando simplificar la implementación. Con \(m < n - 1\) el número de incógnitas es menor que el número de coeficientes de \(D(s)\) y el sistema lineal queda sobredeterminado (sin solución exacta para unos polos arbitrarios).

#### Ejercicio verificable 2
Para la planta \(G(s) = \dfrac{1}{s - 1}\) (\(A(s) = s - 1\), \(B(s) = 1\), orden \(n = 1\)), diseña un controlador propio de grado \(m = 0\) (\(P(s) = 1\), \(Q(s) = q_0\)) y luego un controlador con acción integral de grado \(m = 1\) (\(P(s) = s\), \(Q(s) = q_1 s + q_0\)) que ubique los polos en \(D_1(s) = s + 4\) y \(D_2(s) = (s + 4)^2\) respectivamente.

<details>
<summary>Ver solución comentada</summary>

1. **Sin integrador (\(m = 0\)):** \((s - 1)(1) + (1)(q_0) = s + 4 \implies -1 + q_0 = 4 \implies q_0 = 5\). Controlador proporcional \(C_1(s) = 5\).
2. **Con acción integral (\(P(s) = s\), \(Q(s) = q_1 s + q_0\)):** \((s - 1)s + (q_1 s + q_0) = s^2 + (q_1 - 1)s + q_0\).
3. Igualando con \(D_2(s) = s^2 + 8s + 16\): \(q_1 - 1 = 8 \implies q_1 = 9\); \(q_0 = 16\).
4. El controlador es \(C_2(s) = \dfrac{9s + 16}{s} = 9 + \dfrac{16}{s}\) (un PI puro que estabiliza la planta inestable y logra \(T(0) = 1\)).

**Respuesta esperada:** Sin integrador \(C_1(s) = 5\); con integrador \(C_2(s) = \dfrac{9s + 16}{s}\).

</details>

</details>

### Tema 3: Compensador de dos parámetros · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Explicar por qué un compensador de un grado de libertad (\(u = C(r - y)\)) introduce los ceros de \(Q(s)\) en \(T(s) = \dfrac{B(s)Q(s)}{D(s)}\), aumentando el sobreimpulso respecto a los polos diseñados.
- Diseñar un compensador de dos parámetros \(P(s)U(s) = M(s)R(s) - Q(s)Y(s)\) eligiendo \(M(s)\) de forma independiente para cancelar los polos rápidos del observador/controlador y fijar ganancia unitaria \(T(0) = 1\).
- Comparar en simulación el sobreimpulso \(M_p\) y el tiempo de asentamiento \(t_s\) entre las arquitecturas de uno y dos grados de libertad.

**Problema real:** Tras resolver la ecuación diofántica con polos bien amortiguados (\(\zeta = 0.6\), donde esperarías \(M_p \approx 9.5\%\)), la simulación del escalón arroja un sobreimpulso excesivo (\(> 25\%\)) y una ganancia estática distinta de \(1\). La causa son los ceros del controlador \(Q(s)\) que se colaron en \(T(s)\). El compensador de dos parámetros (dos grados de libertad) separa el rechazo de perturbaciones (\(P, Q\)) del seguimiento de referencia (\(M\)).

**Modelo mental:** En un lazo de un solo parámetro, la referencia \(r\) y la salida medida \(y\) pasan exactamente por el mismo bloque \(Q(s)/P(s)\), de modo que cualquier cero agresivo necesario para estabilizar el lazo también «golpea» a la referencia en cada escalón. Al darle a \(r\) su propio filtro numerador \(M(s)/P(s)\) —compartiendo el mismo denominador \(P(s)\)— los polos del lazo cerrado y el rechazo de perturbaciones no cambian ni un milímetro, pero ahora la transferencia de referencia es \(T(s) = \dfrac{B(s)M(s)}{D(s)}\), libre de los ceros molestos de \(Q(s)\).

#### CÓMO FUNCIONA
La ley de control de dos parámetros se escribe \(U(s) = \dfrac{M(s)}{P(s)}R(s) - \dfrac{Q(s)}{P(s)}Y(s)\). Sustituyendo \(Y(s) = \dfrac{B(s)}{A(s)}U(s)\) se obtiene \(T(s) = \dfrac{Y(s)}{R(s)} = \dfrac{B(s)M(s)}{A(s)P(s) + B(s)Q(s)} = \dfrac{B(s)M(s)}{D(s)}\). Una vez resueltos \(P(s)\) y \(Q(s)\) con la ecuación diofántica para fijar \(D(s) = D_c(s)D_o(s)\), elegimos \(M(s) = k\,D_o(s)\) (siempre con \(\deg(M) \le \deg(P)\) para que \(M/P\) sea propio) donde \(k\) ajusta \(T(0) = 1\). Así los polos rápidos \(D_o(s)\) se cancelan limpiamente en el seguimiento de referencia y la respuesta al escalón reproduce fielmente la dinámica dominante \(D_c(s)\).

![Respuesta al escalón con compensador de uno y de dos parámetros](content/figures/control-1/dos-grados-libertad.svg)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```python
# dos_parametros.py
import control as ct

D = [1, 16, 85, 250]                     # (s^2+6s+25)(s+10)
T_un_parametro = ct.tf([44, 224], D)     # M = Q
info = ct.step_info(T_un_parametro)
print("un parametro: Mp =", round(info["Overshoot"], 1), "% T(0) =", round(float(ct.dcgain(T_un_parametro)), 3))
```

```python
T_dos_parametros = ct.tf([25, 250], D)   # M = 25 (s + 10), B = 1
info = ct.step_info(T_dos_parametros)
print("dos parametros: Mp =", round(info["Overshoot"], 1), "% T(0) =", round(float(ct.dcgain(T_dos_parametros)), 3))
print("T simplificada:", ct.minreal(T_dos_parametros, verbose=False))
```

```python
import numpy as np

D4 = [1, 26, 245, 1100, 2500]            # (s^2+6s+25)(s+10)^2
T_integral_1p = ct.tf([174, 1054, 2500], D4)
T_integral_2p = ct.tf(np.polymul([25], [1, 20, 100]), D4)   # M = 25 (s+10)^2
for nombre, T in (("integral, un parametro", T_integral_1p), ("integral, dos parametros", T_integral_2p)):
    info = ct.step_info(T)
    print(nombre, ": Mp =", round(info["Overshoot"], 1), "% ts =", round(info["SettlingTime"], 2), "s")
```

**Trampa común:** En el caso con integrador (\(P(s) = s\tilde{P}(s)\)), elegir \(M(0) \ne Q(0)\). Cuando \(P(0) = 0\), la ganancia DC de \(T(s) = \dfrac{B(s)M(s)}{A(s)P(s) + B(s)Q(s)}\) es \(T(0) = \dfrac{M(0)}{Q(0)}\); si no impones \(M(0) = Q(0)\), pierdes el seguimiento exacto al escalón (\(T(0) \ne 1\)) a pesar de tener un integrador en el lazo.

#### Ejercicio verificable 3
Para una planta \(G(s) = \dfrac{2}{s^2 + 3s + 2}\) (\(B(s) = 2\)) con polinomio de lazo cerrado \(D(s) = (s^2 + 6s + 25)(s + 10)\) y denominador del controlador de grado \(1\) (\(P(s) = s + p_0\)), determina el polinomio \(M(s)\) de un compensador de dos parámetros que sea propio (\(\deg(M) \le 1\)), cancele el polo en \(s = -10\) y garantice \(T(0) = 1\).

<details>
<summary>Ver solución comentada</summary>

1. La transferencia en lazo cerrado es \(T(s) = \dfrac{B(s)M(s)}{D(s)} = \dfrac{2\,M(s)}{(s^2 + 6s + 25)(s + 10)}\).
2. Para cancelar el factor \((s + 10)\) respetando \(\deg(M) \le \deg(P) = 1\), tomamos \(M(s) = k(s + 10)\).
3. Al simplificar queda \(T(s) = \dfrac{2k}{s^2 + 6s + 25}\).
4. Imponiendo \(T(0) = 1\): \(\dfrac{2k}{25} = 1 \implies k = 12.5\). Por tanto, \(M(s) = 12.5(s + 10) = 12.5s + 125\).

**Respuesta esperada:** \(M(s) = 12.5(s + 10) = 12.5s + 125\), con lo que \(T(s) = \dfrac{25}{s^2 + 6s + 25}\) y \(T(0) = 1\).

</details>

</details>

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Método algebraico de diseño** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Método algebraico de diseño** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Método algebraico de diseño** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.

</details>
