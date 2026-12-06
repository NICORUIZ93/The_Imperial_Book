# Módulo 23: Criterio de Nyquist

El diagrama de Bode (módulo 20) te dio los márgenes. El criterio de Nyquist explica de dónde salen y responde algo que Bode no puede: si el lazo cerrado es estable aunque el lazo abierto sea inestable. Es la unidad 5 del programa de Control I y entra en el examen final.

**Al terminar podrás:**

- Dibujar el diagrama polar de \(L(j\omega)\) y leer en él los márgenes de ganancia y de fase.
- Aplicar \(Z = N + P\) para decidir la estabilidad del lazo cerrado y hallar el rango de \(K\).
- Tratar polos en el origen y lazos abiertos inestables, y saber cuándo los márgenes de Bode engañan.

## Aprende construyendo

### Tema 1: Del Bode al diagrama polar · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Trazar el diagrama polar de \(L(j\omega)\) a partir de los puntos clave \(\omega \to 0\), el cruce por el eje real negativo \(\omega_{pc}\) y \(\omega \to \infty\).
- Interpretar gráficamente el margen de ganancia (\(MG\)) y el margen de fase (\(MF\)) como distancias angulares y radiales respecto al punto crítico \(-1 + j0\).
- Relacionar las curvas de magnitud y fase del diagrama de Bode con la trayectoria compleja en el plano \(L(j\omega)\) y su simetría conjugada \(L(-j\omega) = \overline{L(j\omega)}\).

**Problema real:** Al caracterizar un servomecanismo hidráulico o un lazo de control de actitud con datos experimentales de barrido en frecuencia, los ingenieros necesitan visualizar simultáneamente ganancia y fase en un único plano complejo para evaluar qué tan cerca pasa la respuesta frecuencial de la resonancia inestable en \(-1 + j0\).

**Modelo mental:** El diagrama de Bode separa la magnitud \(|L(j\omega)|\) y la fase \(\angle L(j\omega)\) en dos gráficas paralelas; el diagrama polar las funde en una sola curva paramétrica trazada por el vector complejo \(L(j\omega)\) conforme \(\omega\) recorre \([0, \infty)\). El punto \(-1 + j0\) es el «precipicio» donde \(1 + L(j\omega) = 0\): el margen de ganancia mide cuánto puedes estirar radialmente la curva antes de tocar \(-1\), y el margen de fase mide cuántos grados puedes rotarla en sentido horario sobre el círculo unitario antes de chocar con \(-1\).

#### CÓMO FUNCIONA
Para \(L(s) = \dfrac{K}{(s+1)(s+2)(s+3)}\), evaluar en \(s = j\omega\) produce \(L(j\omega) = \dfrac{K}{(6 - 6\omega^2) + j\omega(11 - \omega^2)}\). Cuando \(\omega = 0\), el vector parte del eje real positivo en \(K/6\); al crecer \(\omega\), la fase cae desde \(0^\circ\) hasta \(-270^\circ\), cruzando el eje real negativo (\(-180^\circ\)) en \(\omega_{pc} = \sqrt{11}\text{ rad/s}\) con valor real \(-K/60\), y finalmente converge al origen tangente al eje imaginario positivo cuando \(\omega \to \infty\). Al duplicar o triplicar \(K\), toda la curva se escala radialmente sin cambiar su forma.

![Diagrama de Nyquist de K/((s+1)(s+2)(s+3)) para K = 30 y K = 90](content/figures/control-1/nyquist-tercer-orden.svg)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```python
# nyquist_puntos.py
import numpy as np
import control as ct

L = ct.tf([30], [1, 6, 11, 6])        # 30/((s+1)(s+2)(s+3))
w_cruce = np.sqrt(11)

print("L(j0) =", round(L(0j).real, 3))
print("w_cruce =", round(w_cruce, 3))
print("L(j w_cruce) =", round(L(1j * w_cruce).real, 3))
print("|L(j1000)| =", f"{abs(L(1000j)):.1e}")
```

```text
L(j0) = 5.0
w_cruce = 3.317
L(j w_cruce) = -0.5
|L(j1000)| = 3.0e-08
```

```python
gm, pm, w_pc, w_gc = ct.margin(L)
print("MG =", round(gm, 2), "veces =", round(20 * np.log10(gm), 2), "dB")
print("MF =", round(pm, 1), "grados en w =", round(w_gc, 2))
```

```python
# nyquist_figura.py
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import control as ct

L = ct.tf([30], [1, 6, 11, 6])
ct.nyquist_plot(L)
plt.savefig("nyquist_k30.png")
print("L(+j2) =", complex(round(L(2j).real, 3), round(L(2j).imag, 3)))
print("L(-j2) =", complex(round(L(-2j).real, 3), round(L(-2j).imag, 3)))
```

> **Trampa común:** Leer el margen de ganancia en el diagrama polar como \(|L(j\omega_{pc})|\) en lugar de su inverso \(1/|L(j\omega_{pc})|\). Si la curva cruza el eje real negativo en \(-0.5\), el margen de ganancia es \(1/0.5 = 2\) (\(6.02\text{ dB}\)), no \(0.5\) (\(-6.02\text{ dB}\)).

#### Ejercicio verificable 1
Para la planta en lazo abierto \(L(s) = \dfrac{15}{(s+1)(s+2)(s+3)}\), calcula analíticamente la frecuencia de cruce de fase \(\omega_{pc}\), el valor exacto de \(L(j\omega_{pc})\) y el margen de ganancia \(MG\) (en veces y en \(\text{dB}\)).

<details>
<summary>Ver solución comentada</summary>

El denominador en \(s = j\omega\) es \((j\omega)^3 + 6(j\omega)^2 + 11(j\omega) + 6 = (6 - 6\omega^2) + j\omega(11 - \omega^2)\).
1. La fase es \(-180^\circ\) cuando la parte imaginaria se anula para \(\omega > 0\): \(11 - \omega_{pc}^2 = 0 \implies \omega_{pc} = \sqrt{11} \approx 3.317\text{ rad/s}\).
2. Evaluando en \(\omega_{pc}\): \(L(j\sqrt{11}) = \dfrac{15}{6 - 6(11)} = \dfrac{15}{-60} = -0.25\).
3. El margen de ganancia es \(MG = \dfrac{1}{|-0.25|} = 4\), que en decibelios corresponde a \(20\log_{10}(4) \approx 12.04\text{ dB}\).

**Respuesta esperada:** \(\omega_{pc} = \sqrt{11} \approx 3.317\text{ rad/s}\), \(L(j\omega_{pc}) = -0.25\) y \(MG = 4\) (\(12.04\text{ dB}\)).

</details>

</details>

### Tema 2: El criterio Z = N + P · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Aplicar la relación del principio del argumento \(Z = N + P\) para determinar el número exacto de polos inestables del lazo cerrado.
- Calcular el rango de ganancias \(K\) que estabilizan sistemas tanto estables (\(P = 0\)) como inestables en lazo abierto (\(P > 0\)).
- Distinguir cuándo los encerramientos alrededor de \(-1 + j0\) son horarios (\(N > 0\)) o antihorarios (\(N < 0\)) usando `ct.nyquist_response`.

**Problema real:** Un dron multicóptero, un péndulo invertido o un cohete en lanzamiento son inestables en lazo abierto (\(P \ge 1\)). El diagrama de Bode tradicional no puede garantizar si un controlador los estabiliza; el criterio de Nyquist sí permite diseñar la ganancia mínima que induce encerramientos antihorarios y logra \(Z = 0\).

**Modelo mental:** El contorno de Nyquist rodea todo el semiplano derecho del plano \(s\) en sentido horario. Por el principio del argumento de Cauchy, cada polo de \(L(s)\) dentro de ese contorno (\(P\)) contribuye con un giro antihorario alrededor de \(-1\), mientras que cada cero de \(1 + L(s)\) dentro del contorno (\(Z\), los polos inestables del lazo cerrado) contribuye con un giro horario. Por eso el conteo neto de vueltas horarias es \(N = Z - P\), o equivalentemente \(Z = N + P\): si tu planta ya trae \(P\) polos inestables, necesitas exactamente \(P\) vueltas antihorarias (\(N = -P\)) para cancelarlos y estabilizar el lazo.

#### CÓMO FUNCIONA
La ecuación característica del lazo cerrado es \(F(s) = 1 + L(s) = 0\). Los polos de \(F(s)\) coinciden con los polos de \(L(s)\), mientras que los ceros de \(F(s)\) son los polos del lazo cerrado. Al mapear el contorno cerrado de Nyquist \(\Gamma_s\) mediante \(L(s)\), rodear el origen en el plano \(F(s)\) equivale a rodear el punto \(-1 + j0\) en el plano \(L(s)\). Para el caso escalar \(L(s) = K L_1(s)\), variar \(K > 0\) equivale a fijar la curva \(L_1(j\omega)\) y desplazar el punto crítico a \(-1/K\), lo que permite leer de inmediato todos los intervalos de estabilidad en función de \(K\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```python
# nyquist_criterio.py
import numpy as np
import control as ct

for K in (30, 90):
    L = ct.tf([K], [1, 6, 11, 6])
    N = ct.nyquist_response(L).count      # vueltas horarias alrededor de -1
    P = int(np.sum(L.poles().real > 0))   # polos de L en el semiplano derecho
    Z = N + P
    inestables = int(np.sum(ct.feedback(L, 1).poles().real > 0))
    print(f"K={K}: N={N}, P={P}, Z={Z}, polos inestables del lazo cerrado={inestables}")
```

```text
K=30: N=0, P=0, Z=0, polos inestables del lazo cerrado=0
K=90: N=2, P=0, Z=2, polos inestables del lazo cerrado=2
```

```python
L1 = ct.tf([1], [1, 6, 11, 6])           # el lazo con K = 1
cruce = L1(1j * np.sqrt(11)).real
print("cruce con K=1:", round(cruce, 4))
print("K limite:", round(-1 / cruce, 1))
print("polos con K=60:", np.round(ct.feedback(60 * L1, 1).poles(), 3))
```

```python
# nyquist_inestable.py
import numpy as np
import control as ct

for K in (0.5, 2):
    L = ct.tf([K], [1, -1])              # K/(s - 1)
    N = ct.nyquist_response(L).count
    P = int(np.sum(L.poles().real > 0))
    polo = ct.feedback(L, 1).poles()[0].real
    print(f"K={K}: N={N}, P={P}, Z={N + P}, polo del lazo cerrado={polo}")
```

```text
K=0.5: N=0, P=1, Z=1, polo del lazo cerrado=0.5
K=2: N=-1, P=1, Z=0, polo del lazo cerrado=-1.0
```

> **Trampa común:** Asumir que \(N = 0\) siempre garantiza estabilidad del lazo cerrado. Si la planta es inestable en lazo abierto (\(P > 0\)), no encerrar el punto \(-1\) (\(N = 0\)) produce \(Z = 0 + P = P > 0\), es decir, el lazo cerrado permanece inestable.

#### Ejercicio verificable 2
Sea la planta inestable en lazo abierto \(L(s) = \dfrac{K}{s - 3}\) con \(K > 0\). Determina \(P\), el punto de inicio \(L(j0)\) y el rango exacto de \(K\) para que el lazo cerrado sea estable aplicando \(Z = N + P\).

<details>
<summary>Ver solución comentada</summary>

1. La planta tiene un polo en \(s = +3\) en el semiplano derecho, por lo que \(P = 1\).
2. Para \(s = j\omega\), \(L(j\omega) = \dfrac{K}{-3 + j\omega} = \dfrac{-3K - jK\omega}{9 + \omega^2}\). En \(\omega = 0\) parte de \((-K/3, 0)\) y conforme \(\omega \to \infty\) traza un semicírculo en el tercer cuadrante hasta el origen (y en el segundo cuadrante para \(\omega < 0\)), recorriendo el círculo completo en sentido **antihorario**.
3. Para estabilizar el lazo necesitamos \(Z = 0 \implies N = -P = -1\) (una vuelta antihoraria alrededor de \(-1\)). Esto ocurre si y solo si el cruce real está a la izquierda de \(-1\): \(-K/3 < -1 \implies K > 3\).
4. Verificación directa: el polinomio característico es \(s - 3 + K = 0 \implies s = 3 - K < 0 \iff K > 3\).

**Respuesta esperada:** \(P = 1\), \(L(j0) = -K/3\), y el lazo cerrado es estable para \(K > 3\) (donde \(N = -1\) y \(Z = 0\)).

</details>

</details>

### Tema 3: Polos en el origen y estabilidad relativa · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Indentar el contorno de Nyquist alrededor de polos en el origen (\(s = 0\)) y predecir el giro de radio infinito en el plano \(L(s)\).
- Evaluar la estabilidad relativa mediante la distancia mínima \(d_{\min} = \min_\omega |1 + L(j\omega)|\) al punto crítico \(-1 + j0\) y relacionarla con \(MG\) y \(MF\).
- Identificar casos donde los márgenes escalares de Bode resultan insuficientes o engañosos (lazos abiertos inestables o curvas que rozan \(-1\) sin cruzar los ejes cerca).

**Problema real:** Los motores de corriente continua, satélites y lazos con acción integral (PI/PID) poseen polos en el origen (\(1/s\) o \(1/s^2\)). Si un diseñador solo revisa \(MG\) y \(MF\) en Bode, puede aceptar un controlador que parece robusto pero cuya curva de Nyquist pasa peligrosamente cerca de \(-1\) en una frecuencia intermedia, provocando oscilaciones severas ante pequeñas variaciones de carga.

**Modelo mental:** Cuando \(L(s)\) tiene un polo en \(s = 0\), el contorno de Nyquist no puede pisar ese polo: hace un pequeño desvío semicircular de radio \(\varepsilon \to 0\) hacia el semiplano derecho (\(s = \varepsilon e^{j\theta}\), \(\theta\) de \(-90^\circ\) a \(+90^\circ\)). Al pasar por \(1/s\), ese desvío diminuto explota en un arco gigante de radio \(R \to \infty\) que barre \(-180^\circ\) en sentido horario (para un integrador) cerrando la gráfica. Por otro lado, \(MG\) y \(MF\) solo miden la distancia a \(-1\) en dos direcciones particulares (el eje real y el círculo unitario); la verdadera distancia de seguridad es el radio del mayor círculo centrado en \(-1\) que no toca la curva: \(d_{\min} = \min_\omega |1 + L(j\omega)| = 1/M_s\).

#### CÓMO FUNCIONA
En el sistema de tipo 1 \(L(s) = \dfrac{K}{s(s+1)(s+2)}\), para \(\omega \to 0^+\) la parte real tiende a la asíntota vertical \(\text{Re}\{L(j\omega)\} \to -\dfrac{3K}{4}\) mientras la parte imaginaria diverge a \(-\infty\). El cruce con el eje real negativo ocurre en \(\omega_{pc} = \sqrt{2}\text{ rad/s}\) con valor \(-K/6\), por lo que el límite de estabilidad es \(K = 6\). Además, en sistemas con \(P > 0\) como \(L(s) = 2/(s-1)\), `ct.margin(L)` reporta un margen de ganancia menor que \(1\) (\(0.5\), es decir \(-6\text{ dB}\)), que en un sistema de fase mínima indicaría inestabilidad, pero aquí significa que puedes *reducir* la ganancia a la mitad antes de perder la estabilidad.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```python
# nyquist_integrador.py
import numpy as np
import control as ct

L1 = ct.tf([1], [1, 3, 2, 0])            # 1/(s(s+1)(s+2))
print("cruce con K=1:", round(L1(1j * np.sqrt(2)).real, 4))
print("asintota real:", round(L1(1e-4j).real, 3))
for K in (3, 9):
    L = K * L1
    N = ct.nyquist_response(L).count
    print(f"K={K}: N={N}, polos LC={np.round(ct.feedback(L, 1).poles(), 3)}")
```

```text
cruce con K=1: -0.1667
asintota real: -0.75
K=3: N=0, polos LC=[-2.672+0.j    -0.164+1.047j -0.164-1.047j]
K=9: N=2, polos LC=[-3.24+0.j     0.12+1.662j  0.12-1.662j]
```

```python
L = 3 * L1
gm, pm, w_pc, w_gc = ct.margin(L)
w = np.logspace(-2, 2, 20000)
distancia = np.min(np.abs(1 + L(1j * w)))
print("MG =", round(gm, 2), "MF =", round(pm, 1), "distancia minima a -1 =", round(distancia, 3))
```

```python
# margenes_engano.py
import control as ct

L = ct.tf([2], [1, -1])                  # 2/(s - 1), estable en lazo cerrado
gm, pm, w_pc, w_gc = ct.margin(L)
print("MG =", round(gm, 2), "MF =", round(pm, 1))
print("polo del lazo cerrado:", ct.feedback(L, 1).poles()[0].real)
print("N =", ct.nyquist_response(L).count)
```

**Trampa común:** Interpretar un margen de ganancia negativo en decibelios (`MG < 1`) en `ct.margin(L)` como prueba definitiva de inestabilidad cuando la planta tiene polos en el semiplano derecho (\(P > 0\)). En \(L(s) = 2/(s-1)\), `MG = 0.5` (\(-6\text{ dB}\)) significa que el lazo *es* estable y que se volvería inestable si la ganancia se redujera por un factor de \(2\), no si aumentara.

#### Ejercicio verificable 3
Para la planta con integrador \(L(s) = \dfrac{K}{s(s+1)(s+2)}\) (\(K > 0\)), calcula la ganancia crítica \(K_{\max}\) donde la curva cruza \(-1 + j0\) y explica cuántos grados y en qué sentido gira el arco de radio infinito al indentar \(s = 0\) por el semiplano derecho.

<details>
<summary>Ver solución comentada</summary>

1. Evaluando \(L(j\omega) = \dfrac{K}{j\omega(2 - \omega^2 + j3\omega)} = \dfrac{K}{-3\omega^2 + j\omega(2 - \omega^2)}\), la parte imaginaria se anula en \(\omega_{pc} = \sqrt{2}\text{ rad/s}\).
2. En esa frecuencia, \(L(j\sqrt{2}) = \dfrac{K}{-3(2)} = -\dfrac{K}{6}\). Igualando a \(-1\) se obtiene \(K_{\max} = 6\). Para \(0 < K < 6\), \(N = 0\) y \(Z = 0\) (estable).
3. Al rodear \(s = 0\) por la derecha con \(s = \varepsilon e^{j\theta}\) (\(\theta\) de \(-\pi/2\) a \(+\pi/2\), es decir \(+180^\circ\) antihorarios), el término dominante es \(L(s) \approx \dfrac{K}{2\varepsilon} e^{-j\theta}\). Por tanto, el arco de radio infinito barre \(180^\circ\) en sentido **horario** (de \(+90^\circ\) a \(-90^\circ\) pasando por el eje real positivo).

**Respuesta esperada:** \(K_{\max} = 6\) (estable para \(0 < K < 6\)); el arco infinito gira \(180^\circ\) en sentido horario desde \(+90^\circ\) hasta \(-90^\circ\).

</details>

</details>

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Criterio de Nyquist** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Criterio de Nyquist** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Criterio de Nyquist** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.

</details>
