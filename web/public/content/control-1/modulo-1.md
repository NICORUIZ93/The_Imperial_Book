# Módulo 1: Números complejos

> Los polos de un sistema casi siempre son números complejos. Si los manejas con soltura desde cero, el plano \(s\), las respuestas subamortiguadas y los diagramas de Bode se vuelven directos e intuitivos.

> **De dónde venimos:** En el [Módulo 0: Cómo estudiar](/curso/control-1/0) cerraste *Práctica verificable de Cómo estudiar*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)**) para dar el siguiente paso lógico: **Números complejos**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/control-1/aurora-control`.

## Aprende construyendo

### Tema 1: ¿Qué es un número complejo? · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- representar cualquier número complejo \(z = a + jb\) en el plano complejo (parte real vs imaginaria);
- calcular magnitud \(|z|\) y fase \(\theta = \arg(z)\) con signos exactos según el cuadrante;
- interpretar la aparición de raíces imaginarias \(j = \sqrt{-1}\) al analizar sistemas oscilatorios.

**Conceptos clave:** `número complejo`, `plano complejo`, `magnitud`, `argumento`

> **Problema real:** Un sistema masa-resorte oscila sin apagarse en la línea imaginaria o vibra mientras decae. Cuando intentas resolver su ecuación característica \(s^2 + 2s + 37 = 0\) con números reales solamente, aparece \(\sqrt{-144}\) y parece «no tener solución», aunque el sistema físico claramente oscila.

> **Modelo mental:** Un número real solo camina hacia la derecha o izquierda sobre una calle horizontal. Un número complejo te da el mapa completo de la ciudad en 2D: el eje horizontal es cuánto avanzas (`parte real`) y el vertical (`ejes imaginario j`) marca qué tan rápido gira u oscila el sistema.

#### Glosario del tema

**magnitud y fase**
- **Definición técnica:** Dado \(z = a + jb\), su magnitud es \(|z| = \sqrt{a^2 + b^2}\) y su argumento (ángulo) es \(\theta = \operatorname{atan2}(b, a)\).
- **En palabras sencillas:** La magnitud es qué tan lejos del origen está el punto en el plano 2D y la fase es la dirección en grados o radianes respecto al eje positivo real.
- **Dónde se rompe la comparación:** Usar \(\arctan(b/a)\) a ciegas falla cuando \(a < 0\) porque devuelve ángulos en cuadrantes incorrectos; usa siempre `atan2` o dibuja el cuadrante.
- **Ejemplo:** Para \(z = 3 + j4\), \(|z| = \sqrt{9 + 16} = 5\) y \(\theta \approx 53.13^\circ\).
- **Error típico:** Calcular \(\arctan(4 / -3)\) y olvidar sumar \(180^\circ\) cuando el punto está en el segundo cuadrante.

#### CÓMO FUNCIONA

![Plano complejo con los puntos -3+4j, 2+1j y -3-4j](content/figures/control-1/plano-complejo.svg)

En ingeniería eléctrica y de control usamos \(j = \sqrt{-1}\) (reservando \(i\) para la corriente). Todo número complejo \(z = a + jb\) tiene su **conjugado** \(\bar{z} = a - jb\), reflejado respecto al eje real.

> **Trampa común:** Nunca tomes la fórmula de \(\arctan(b/a)\) sin verificar en qué cuadrante está \((a, b)\). Si \(a = -3\) y \(b = 4\), el punto está en el cuadrante II (\(\approx 126.87^\circ\)), no en el IV.

#### Checkpoint 1.1
¿Cuál es el conjugado de \(z = -3 + 4j\) y cuál es su magnitud?

Respuesta: Su conjugado es \(\bar{z} = -3 - 4j\) y su magnitud es \(\sqrt{(-3)^2 + 4^2} = 5\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Código y verificación
```python
# verificacion.py
from sympy import I, Abs, arg, deg, N

z = 3 + 4 * I
print("magnitud:", N(Abs(z)))
print("angulo_grados:", N(deg(arg(z))))
```

```bash
python3 verificacion.py
```

#### Ejercicio verificable 1
Básico. ¿Qué magnitud exacta tiene el número complejo \(z = 3 + 4j\)?

<details>
<summary>Ver solución comentada</summary>

\(|z| = \sqrt{3^2 + 4^2} = \sqrt{9 + 16} = \sqrt{25} = 5\).

</details>

**Respuesta esperada:** 5

</details>

### Tema 2: Operaciones con números complejos: suma, producto y división · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- sumar y multiplicar complejos en forma rectangular usando \(j^2 = -1\);
- dividir complejos multiplicando numerador y denominador por el conjugado;
- elegir cuándo conviene operar en rectangular vs forma polar.

**Conceptos clave:** `conjugado`, `producto complejo`, `división`, `j² = -1`

> **Problema real:** Necesitas calcular la impedancia equivalente o evaluar \(G(j\omega) = \frac{10}{(1+2j)(3-4j)}\) a mano en un parcial sin calculadora de complejos.

> **Modelo mental:** Sumar en forma rectangular es sumar desplazamientos horizontales y verticales por separado. Multiplicar o dividir es mucho más limpio en forma polar porque solo multiplicas (o divides) largos y sumas (o restas) ángulos.

#### CÓMO FUNCIONA

Para dividir \(\frac{1 + 2j}{3 - 4j}\), multiplicas arriba y abajo por el conjugado del denominador \((3 + 4j)\):
\[\frac{(1 + 2j)(3 + 4j)}{(3 - 4j)(3 + 4j)} = \frac{3 + 4j + 6j + 8j^2}{9 + 16} = \frac{-5 + 10j}{25} = -\frac{1}{5} + \frac{2}{5}j\]

> **Trampa común:** Olvidar que \(j^2 = -1\) al multiplicar los dos términos imaginarios, causando signos invertidos en la parte real.

#### Checkpoint 2.1
¿Cuánto da \((3 - 4j)(3 + 4j)\)?

Respuesta: \(3^2 + 4^2 = 25\) (siempre un número real positivo igual a \(|z|^2\)).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Código y verificación
```python
# verificacion.py
from sympy import I, expand, nsimplify

producto = expand((2 + 3 * I) * (1 - 5 * I))
division = nsimplify((1 + 2 * I) / (3 - 4 * I))
potencia = expand((1 + I) ** 6)
print("producto:", producto)
print("division:", division)
print("potencia:", potencia)
```

```bash
python3 verificacion.py
```

#### Ejercicio verificable 2
Básico. Al multiplicar un número complejo \(z = a + jb\) por su conjugado \(\bar{z} = a - jb\), ¿qué tipo de número obtienes siempre?

<details>
<summary>Ver solución comentada</summary>

\((a+jb)(a-jb) = a^2 + b^2 = |z|^2\), siempre es un número **real** no negativo (sin parte imaginaria).

</details>

**Respuesta esperada:** real

</details>

### Tema 3: Raíces de s²+bs+c · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- identificar mediante el discriminante \(\Delta = b^2 - 4c\) si los polos son reales o complejos conjugados;
- completar el cuadrado en \(s^2 + bs + c\) para leer directamente parte real y frecuencia de oscilación;
- reconstruir un polinomio real a partir de un par de polos conjugados.

**Conceptos clave:** `polos conjugados`, `discriminante`, `completar el cuadrado`

> **Problema real:** En un ejercicio te dicen que el sistema debe tener polos en \(s = -2 \pm 5j\) y debes hallar el polinomio característico \(s^2 + bs + c\) para ajustar la ganancia de un controlador.

> **Modelo mental:** En sistemas físicos reales, los polos complejos nunca viajan solos: siempre aparecen en parejas simétricas respecto al eje horizontal (\(s = -\sigma \pm j\omega_d\)), donde \(\sigma\) marca qué tan rápido se apaga la vibración y \(\omega_d\) marca qué tan rápido oscila.

#### CÓMO FUNCIONA

Si los polos están en \(-\sigma \pm j\omega_d\):
\[(s + \sigma - j\omega_d)(s + \sigma + j\omega_d) = (s + \sigma)^2 + \omega_d^2 = s^2 + 2\sigma s + (\sigma^2 + \omega_d^2)\]

Para \(s^2 + 2s + 37\), completando el cuadrado obtienes \((s + 1)^2 + 36 = 0 \implies s = -1 \pm 6j\).

> **Trampa común:** Invertir los signos al armar el polinomio: si el polo está en \(s = -1 \pm 6j\), el factor es \((s + 1)^2 + 6^2\), no \((s - 1)^2\).

#### Checkpoint 3.1
¿Qué polos tiene \(s^2 + 4s + 13 = 0\)?

Respuesta: Completando el cuadrado: \((s + 2)^2 + 9 = 0 \implies s = -2 \pm 3j\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Código y verificación
```python
# verificacion.py
from sympy import symbols, solve

s = symbols("s")
raices = solve(s ** 2 + 2 * s + 37, s)
print("raices:", raices)
```

```bash
python3 verificacion.py
```

#### Ejercicio verificable 3
Básico. ¿Cuáles son las raíces complejas de \((s + 1)^2 + 36 = 0\)?

<details>
<summary>Ver solución comentada</summary>

\((s+1)^2 = -36 \implies s+1 = \pm 6j \implies s = -1 \pm 6j\).

</details>

**Respuesta esperada:** -1+6j y -1-6j

</details>

### Tema 4: Forma polar, fórmula de Euler y evaluación de G(jω) · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- convertir entre \(a + jb\), forma polar \(r\angle\theta\) y exponencial compleja \(re^{j\theta}\);
- aplicar la fórmula de Euler \(e^{j\theta} = \cos\theta + j\operatorname{sen}\theta\);
- evaluar \(G(s)\) en \(s = j\omega\) para obtener ganancia y ángulo (base de Bode y Nyquist).

**Conceptos clave:** `forma polar`, `Euler`, `evaluación en frecuencia`, `G(jω)`

> **Problema real:** Para dibujar diagramas de Bode o comprobar el criterio de estabilidad de Nyquist necesitas evaluar \(G(j\omega) = \frac{10}{j\omega + 2}\) y separar en segundos su amplitud y su desfase en grados.

> **Modelo mental:** La fórmula de Euler convierte cada multiplicación en rotación pura: cuando multiplicas por \(r\angle\theta\), estiras la señal \(r\) veces y la adelantas \(\theta\) grados; cuando divides por un polo \(r\angle\theta\), la reduces \(1/r\) y la atrasas \(-\theta\) grados.

#### CÓMO FUNCIONA

Para \(G(j\omega) = \frac{10}{2 + j2}\) en \(\omega = 2\):
- Numerador: \(10\angle 0^\circ\).
- Denominador: \(|2 + 2j| = \sqrt{8} = 2\sqrt{2}\), ángulo \(45^\circ\).
- Resultado: \(|G(2j)| = \frac{10}{2\sqrt{2}} \approx 3.535\), fase \(= 0^\circ - 45^\circ = -45^\circ\).

> **Trampa común:** Olvidar el signo negativo en la fase de los polos del denominador: un polo aporta fase negativa (atraso), mientras que un cero aporta fase positiva (adelanto).

#### Checkpoint 4.1
Si \(G(s) = \frac{10}{s + 2}\), ¿cuál es la fase en grados de \(G(j\omega)\) cuando \(\omega = 2\)?

Respuesta: \(-45^\circ\) (porque \(\arg(10) - \arg(2 + 2j) = 0^\circ - 45^\circ\)).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Código y verificación
```python
# verificacion.py
from sympy import I, Abs, arg, deg, N

s = 2 * I
G = 10 / (s + 2)
print("magnitud:", N(Abs(G)))
print("fase_grados:", N(deg(arg(G))))
```

```bash
python3 verificacion.py
```

#### Resumen
- Un complejo \(a+jb\) ubica magnitud y fase en el plano 2D.
- Los polos complejos de sistemas reales aparecen como pares conjugados \(-\sigma \pm j\omega_d\).
- Evaluar \(G(j\omega)\) da directamente ganancia y desfase de estado estacionario senoidal.

#### Ejercicio verificable 4
Básico. ¿Qué signo tiene la contribución de fase de un polo estable \((s + a)\) en el denominador cuando evalúas \(G(j\omega)\) para \(\omega > 0\)?

<details>
<summary>Ver solución comentada</summary>

Negativo (atraso de fase), pues dividir por \(a + j\omega\) resta \(\arctan(\omega/a)\) al ángulo total.

</details>

**Respuesta esperada:** negativo

</details>

> **Hacia dónde vamos:** En el [Módulo 2: Laplace](/curso/control-1/2) continuarás dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (sin empezar en carpetas desconectadas) para avanzar hacia **Transformada de Laplace**.
