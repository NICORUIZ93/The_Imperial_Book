# Módulo 3: Transformada inversa

> Para saber cómo se comporta la salida en el tiempo hay que volver de \(Y(s)\) a \(y(t)\). Casi siempre \(Y(s)\) no viene lista en la tabla: necesitas descomponerla en fracciones parciales según si sus polos son reales distintos, repetidos o complejos conjugados.

> **De dónde venimos:** En el [Módulo 2: Laplace](/curso/control-1/2) cerraste *Práctica verificable de Laplace*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)**) para dar el siguiente paso lógico: **Transformada inversa**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/control-1/aurora-control`.

## Aprende construyendo

### Tema 1: Caso 1: polos reales distintos · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- descomponer cocientes racionales con factores lineales simples \((s+a)(s+b)\);
- usar el método de «tapar el factor» (*Heaviside cover-up*) para obtener residuos en segundos;
- traducir cada término \(A/(s+a)\) a exponenciales decrecientes \(A e^{-at}\).

**Conceptos clave:** `fracciones parciales`, `residuos`, `Heaviside`, `polos simples`

> **Problema real:** Tienes la respuesta al escalón \(Y(s) = \frac{6}{s(s+3)}\) de un motor y necesitas saber el valor exacto \(y(t)\) en el tiempo, pero las tablas directas de Laplace solo tienen \(\frac{1}{s}\) y \(\frac{1}{s+3}\) por separado.

> **Modelo mental:** Descomponer en fracciones parciales es desarmar un acorde musical en notas puras: cada polo en el denominador es un instrumento independiente, y calcular su residuo te dice con qué volumen suena esa exponencial dentro de la respuesta total.

#### Glosario del tema

**fracciones parciales**
- **Definición técnica:** Descomposición algebraica de una función racional propia \(N(s)/D(s)\) en suma de fracciones simples asociadas a cada factor de \(D(s)\).
- **En palabras sencillas:** Partir una fracción complicada con muchos factores abajo en una suma de fracciones pequeñas que sí están en la tabla de Laplace.
- **Dónde se rompe la comparación:** Solo funciona directamente cuando el grado del numerador es **estrictamente menor** que el del denominador; si son iguales o mayores, primero haz división polinómica.
- **Ejemplo:** \(\frac{6}{s(s+3)} = \frac{2}{s} - \frac{2}{s+3} \implies y(t) = (2 - 2e^{-3t})u(t)\).
- **Error típico:** Aplicar fracciones parciales cuando grado(N) ≥ grado(D) sin dividir primero.

#### CÓMO FUNCIONA

1. Plantea \(\frac{N(s)}{(s+a)(s+b)} = \frac{A}{s+a} + \frac{B}{s+b}\).
2. Tapa \((s+a)\) en el denominador izquierdo y evalúa en \(s = -a\) para obtener \(A\).
3. Tapa \((s+b)\) y evalúa en \(s = -b\) para obtener \(B\).

> **Trampa común:** Verifica siempre al terminar el teorema del valor inicial (\(y(0^+) = \lim_{s\to\infty} sY(s)\)) y final: detecta errores de signo en los residuos en diez segundos.

#### Checkpoint 1.1
En \(Y(s) = \frac{6}{s(s+3)}\), ¿cuánto vale \(y(t)\) para \(t \ge 0\)?

Respuesta: \(y(t) = 2 - 2e^{-3t}\) (porque \(A = 6/3 = 2\) y \(B = 6/(-3) = -2\)).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Código y verificación
```python
# verificacion.py
from sympy import symbols, apart

s = symbols("s")
Y = 6 / (s * (s + 3))
print("fracciones:", apart(Y))
```

```bash
python3 verificacion.py
```

#### Ejercicio verificable 1
Básico. Si \(Y(s) = \frac{4}{s(s+2)}\), ¿cuál es el residuo \(A\) asociado al polo en \(s = 0\)?

<details>
<summary>Ver solución comentada</summary>

Tapando \(s\) y evaluando en \(s = 0\): \(A = \frac{4}{0 + 2} = 2\).

</details>

**Respuesta esperada:** 2

</details>

### Tema 2: Caso 2: polos repetidos · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- plantear todos los términos necesarios para un polo de multiplicidad \(k\): \((s+a), (s+a)^2, \dots, (s+a)^k\);
- calcular los coeficientes faltantes igualando numeradores o evaluando puntos auxiliares;
- antitransformar potencias \(\frac{1}{(s+a)^2} \leftrightarrow t e^{-at}\).

**Conceptos clave:** `multiplicidad`, `polos repetidos`, `t·e^(-at)`

> **Problema real:** Un estudiante aplica una rampa \(1/s^2\) a un integrador puro o encuentra un polo doble \((s+1)^2\) y solo escribe \(\frac{A}{s+1}\) en su planteamiento: el sistema de ecuaciones nunca cuadra.

> **Modelo mental:** Un polo doble en \((s+1)^2\) necesita dos escalones en la descomposición — uno para \((s+1)^1\) y otro para \((s+1)^2\) — igual que una escalera de dos pisos no puede saltarse el primer peldaño.

#### CÓMO FUNCIONA

Para \(Y(s) = \frac{1}{s(s+1)^2}\):
\[\frac{1}{s(s+1)^2} = \frac{A}{s} + \frac{B}{s+1} + \frac{C}{(s+1)^2}\]
- \(A = \left.\frac{1}{(s+1)^2}\right|_{s=0} = 1\).
- \(C = \left.\frac{1}{s}\right|_{s=-1} = -1\).
- Evaluando en \(s=1\) o igualando coeficientes de \(s^2\): \(A + B = 0 \implies B = -1\).
- Resultado: \(y(t) = (1 - e^{-t} - t e^{-t}) u(t)\).

> **Trampa común:** Olvidar el término lineal \(\frac{B}{s+a}\) y escribir únicamente \(\frac{A}{s} + \frac{C}{(s+a)^2}\).

#### Checkpoint 2.1
¿Cuál es la transformada inversa de \(\frac{1}{(s+2)^2}\) para \(t \ge 0\)?

Respuesta: \(t e^{-2t}\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Código y verificación
```python
# verificacion.py
from sympy import symbols, apart

s = symbols("s")
Y = 1 / (s * (s + 1) ** 2)
print("fracciones:", apart(Y))
```

```bash
python3 verificacion.py
```

#### Ejercicio verificable 2
Básico. Para un polo doble \((s+3)^2\), ¿cuántas fracciones parciales debes incluir asociadas a ese polo en la descomposición?

<details>
<summary>Ver solución comentada</summary>

Debes incluir **2** fracciones: \(\frac{B_1}{s+3}\) y \(\frac{B_2}{(s+3)^2}\).

</details>

**Respuesta esperada:** 2

</details>

### Tema 3: Caso 3: polos complejos (completar el cuadrado) · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- completar el cuadrado en polinomios cuadráticos irreducibles \(s^2 + bs + c = (s+\sigma)^2 + \omega_d^2\);
- separar el numerador en múltiplo de \((s+\sigma)\) (coseno amortiguado) y constante por \(\omega_d\) (seno amortiguado);
- antitransformar directamente al dominio del tiempo sin aritmética compleja tediosa.

**Conceptos clave:** `completar el cuadrado`, `seno amortiguado`, `coseno amortiguado`

> **Problema real:** Te aparece \(\frac{s+5}{s^2+2s+37}\) tras sacar el escalón y quieres la expresión real con senos y cosenos amortiguados sin pelear con exponenciales imaginarias.

> **Modelo mental:** Completar el cuadrado centra la parábola en \(-\sigma\) para que el desplazamiento en frecuencia \(s \to s+\sigma\) corresponda exactamente a multiplicar por \(e^{-\sigma t}\) en el tiempo.

#### CÓMO FUNCIONA

1. Escribe \(s^2 + 2s + 37 = (s + 1)^2 + 36 = (s + 1)^2 + 6^2\).
2. Ajusta el numerador alrededor de \((s + 1)\): \(s + 5 = (s + 1) + 4 = (s + 1) + \frac{4}{6}\cdot 6\).
3. Antitransforma directo: \(e^{-t}\cos(6t) + \frac{2}{3}e^{-t}\operatorname{sen}(6t)\).

> **Trampa común:** Olvidar multiplicar y dividir por \(\omega_d\) en la parte de \(\operatorname{sen}(\omega_d t)\), cambiando la amplitud del seno por un factor de \(\omega_d\).

#### Checkpoint 3.1
Al completar el cuadrado en \(s^2 + 4s + 13\), ¿cuáles son \(\sigma\) y \(\omega_d\)?

Respuesta: \(\sigma = 2\) y \(\omega_d = 3\), porque \(s^2 + 4s + 13 = (s+2)^2 + 3^2\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Código y verificación
```python
# verificacion.py
from sympy import symbols, expand

s = symbols("s")
completado = expand((s + 1) ** 2 + 36)
print("completado:", completado)
```

```bash
python3 verificacion.py
```

#### Ejercicio verificable 3
Básico. Al completar el cuadrado de \(s^2 + 2s + 37 = (s + 1)^2 + \omega_d^2\), ¿cuánto vale \(\omega_d\)?

<details>
<summary>Ver solución comentada</summary>

\(\omega_d^2 = 36 \implies \omega_d = 6\).

</details>

**Respuesta esperada:** 6

</details>

### Tema 4: Resolver una ecuación diferencial completa · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- transformar una EDO con condiciones iniciales no nulas al dominio de Laplace;
- despejar \(Y(s)\) combinando respuesta libre (por condición inicial) y respuesta forzada (por entrada);
- recuperar \(y(t)\) mediante fracciones parciales y verificar derivando o simulando en SymPy.

**Conceptos clave:** `EDO`, `condiciones iniciales`, `respuesta libre`, `respuesta forzada`

> **Problema real:** Un circuito RC tiene voltaje inicial de \(3\text{ V}\) en el capacitor antes de conectar una fuente escalón; si asumes condiciones iniciales cero obtienes una curva falsa.

> **Modelo mental:** En Laplace, la derivada \(\dot{y}(t)\) aporta \(-y(0^-)\) al numerador como una inyección inicial de energía que se suma naturalmente a la entrada externa.

#### CÓMO FUNCIONA

Para \(\dot{y}(t) + 2y(t) = 4\) con \(y(0)=0\):
\[sY(s) - y(0) + 2Y(s) = \frac{4}{s} \implies Y(s) = \frac{4}{s(s+2)} = \frac{2}{s} - \frac{2}{s+2} \implies y(t) = 2(1 - e^{-2t})\]

> **Trampa común:** Usar función de transferencia directa \(G(s)U(s)\) cuando \(y(0) \neq 0\); las condiciones iniciales deben aplicarse término a término sobre cada derivada.

#### Checkpoint 4.1
¿Qué valor alcanza \(y(t) = 2(1 - e^{-2t})\) en estado estacionario (\(t \to \infty\))?

Respuesta: \(y(\infty) = 2\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Código y verificación
```python
# verificacion.py
from sympy import symbols, Function, dsolve, Eq, Derivative

t = symbols("t")
y = Function("y")
sol = dsolve(Eq(Derivative(y(t), t) + 2 * y(t), 4), y(t), ics={y(0): 0})
print("y(t):", sol)
```

```bash
python3 verificacion.py
```

#### Resumen
- Polos simples → residuos directos con cover-up; polos repetidos → términos \(1/(s+a)^k\).
- Polos complejos → completar el cuadrado para obtener \(e^{-\sigma t}(\cos + \operatorname{sen})\).
- Con condiciones iniciales no nulas, transforma término a término cada derivada.

#### Ejercicio verificable 4
Básico. En \(\dot{y}(t) + 2y(t) = 4\) con \(y(0) = 0\), ¿a qué valor converge \(y(t)\) cuando \(t \to \infty\)?

<details>
<summary>Ver solución comentada</summary>

En equilibrio \(\dot{y} = 0\), luego \(2y(\infty) = 4 \implies y(\infty) = 2\).

</details>

**Respuesta esperada:** 2

</details>

> **Hacia dónde vamos:** En el [Módulo 4: Ecuaciones y G(s)](/curso/control-1/4) continuarás dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (sin empezar en carpetas desconectadas) para avanzar hacia **Ecuaciones diferenciales y función de transferencia**.
