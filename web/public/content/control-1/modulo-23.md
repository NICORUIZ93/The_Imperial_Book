# Módulo 23: Criterio de Nyquist

El diagrama de Bode (módulo 20) te dio los márgenes. El criterio de Nyquist explica de dónde salen y responde algo que Bode no puede: si el lazo cerrado es estable aunque el lazo abierto sea inestable. Es la unidad 5 del programa de Control I y entra en el examen final.

**Al terminar podrás:**

- Dibujar el diagrama polar de \(L(j\omega)\) y leer en él los márgenes de ganancia y de fase.
- Aplicar \(Z = N + P\) para decidir la estabilidad del lazo cerrado y hallar el rango de \(K\).
- Tratar polos en el origen y lazos abiertos inestables, y saber cuándo los márgenes de Bode engañan.

**Prerrequisitos:** módulos 15 (Routh-Hurwitz) y 20 (Bode y márgenes). **Lee en la bibliografía:** Ogata, cap. 7; Nise, cap. 10; Dorf y Bishop, cap. 9; Golnaraghi y Kuo, cap. 10.

**Laboratorio.** Trabajas en `academia-labs/control-1` con el entorno del módulo 0. Si aún no tienes `python-control`, instálalo con `python3 -m pip install control` (este módulo se verificó con `control 0.10.2`).

> **De dónde venimos:** En el [Módulo 22: Simulacro](/curso/control-1/22) cerraste *Simulacro resuelto y corregido con plan de repaso*. Ahora abres `~/labs/control-1/m23` dentro del proyecto **Control del nivel de un tanque** para dar el siguiente paso lógico: **Criterio de Nyquist**.

## Aprende construyendo

### Tema 1: Del Bode al diagrama polar · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Trazar el diagrama polar de \(L(j\omega)\) a partir de los puntos clave \(\omega \to 0\), el cruce por el eje real negativo \(\omega_{pc}\) y \(\omega \to \infty\).
- Interpretar gráficamente el margen de ganancia (\(MG\)) y el margen de fase (\(MF\)) como distancias angulares y radiales respecto al punto crítico \(-1 + j0\).
- Relacionar las curvas de magnitud y fase del diagrama de Bode con la trayectoria compleja en el plano \(L(j\omega)\) y su simetría conjugada \(L(-j\omega) = \overline{L(j\omega)}\).

> **Problema real:** Al caracterizar un servomecanismo hidráulico o un lazo de control de actitud con datos experimentales de barrido en frecuencia, los ingenieros necesitan visualizar simultáneamente ganancia y fase en un único plano complejo para evaluar qué tan cerca pasa la respuesta frecuencial de la resonancia inestable en \(-1 + j0\).

> **Modelo mental:** El diagrama de Bode separa la magnitud \(|L(j\omega)|\) y la fase \(\angle L(j\omega)\) en dos gráficas paralelas; el diagrama polar las funde en una sola curva paramétrica trazada por el vector complejo \(L(j\omega)\) conforme \(\omega\) recorre \([0, \infty)\). El punto \(-1 + j0\) es el «precipicio» donde \(1 + L(j\omega) = 0\): el margen de ganancia mide cuánto puedes estirar radialmente la curva antes de tocar \(-1\), y el margen de fase mide cuántos grados puedes rotarla en sentido horario sobre el círculo unitario antes de chocar con \(-1\).

#### CÓMO FUNCIONA
Para \(L(s) = \dfrac{K}{(s+1)(s+2)(s+3)}\), evaluar en \(s = j\omega\) produce \(L(j\omega) = \dfrac{K}{(6 - 6\omega^2) + j\omega(11 - \omega^2)}\). Cuando \(\omega = 0\), el vector parte del eje real positivo en \(K/6\); al crecer \(\omega\), la fase cae desde \(0^\circ\) hasta \(-270^\circ\), cruzando el eje real negativo (\(-180^\circ\)) en \(\omega_{pc} = \sqrt{11}\text{ rad/s}\) con valor real \(-K/60\), y finalmente converge al origen tangente al eje imaginario positivo cuando \(\omega \to \infty\). Al duplicar o triplicar \(K\), toda la curva se escala radialmente sin cambiar su forma.

![Diagrama de Nyquist de K/((s+1)(s+2)(s+3)) para K = 30 y K = 90](content/figures/control-1/nyquist-tercer-orden.svg)

#### Glosario del tema
- **Diagrama polar (traza de Nyquist para \(\omega \ge 0\))**
  - **Definición técnica:** Representación paramétrica en el plano complejo \(\mathbb{C}\) de la función de transferencia de lazo abierto \(L(j\omega) = \text{Re}\{L(j\omega)\} + j\,\text{Im}\{L(j\omega)\}\) al variar \(\omega\) de \(0\) a \(\infty\).
  - **En palabras sencillas:** Es el camino que dibuja la punta de la flecha \(L(j\omega)\) cuando subes la frecuencia de entrada desde cero hasta infinito.
  - **Ejemplo:** Para \(L(s) = 30/((s+1)(s+2)(s+3))\), la curva arranca en \((5, 0)\), cruza el eje real negativo en \((-0.5, 0)\) a \(\omega = \sqrt{11}\) y muere en \((0, 0)\).
  - **Error típico:** Confundir el plano complejo \(L(j\omega)\) con el plano \(s\) del lugar de las raíces; en Nyquist los ejes son \(\text{Re}\{L\}\) e \(\text{Im}\{L\}\), no \(\sigma\) y \(j\omega\).
- **Punto crítico (\(-1 + j0\))**
  - **Definición técnica:** Valor en el plano \(L(s)\) donde el denominador del lazo cerrado \(1 + L(s)\) se anula, generando un polo puramente imaginario \(s = j\omega\) en el lazo cerrado.
  - **En palabras sencillas:** Es el punto de auto-oscilación sostenida donde la señal realimentada regresa con la misma amplitud y exactamente invertida en fase (\(-180^\circ\)).
  - **Ejemplo:** Si \(L(j\omega_{pc}) = -0.5\), la curva pasa a mitad de camino del punto crítico, por lo que \(MG = 1/0.5 = 2\) (\(6.02\text{ dB}\)).
  - **Error típico:** Pensar que cruzar el eje real negativo implica automáticamente inestabilidad; solo importa si el cruce queda a la izquierda de \(-1\) (para sistemas de fase mínima estables en lazo abierto).
- **Simetría hermítica (conjugada)**
  - **Definición técnica:** Propiedad de sistemas con coeficientes reales por la cual \(L(-j\omega) = \overline{L(j\omega)}\), haciendo que la rama de frecuencias negativas sea el reflejo especular respecto al eje real.
  - **En palabras sencillas:** La mitad del contorno de Nyquist para frecuencias negativas es simplemente la imagen en espejo horizontal de la mitad positiva.
  - **Ejemplo:** Si \(L(+j2) = -0.714 - j0.635\), entonces necesariamente \(L(-j2) = -0.714 + j0.635\).
  - **Error típico:** Olvidar cerrar el diagrama con la rama de \(\omega < 0\) al contar encerramientos alrededor de \(-1 + j0\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque** · Carpeta `~/labs/control-1/m23` · Archivo/entorno `nyquist_puntos.py` · Estado previo: arrancas limpio en `~/labs/control-1/m23` tras completar la preparación inicial del capítulo · Ejecución: `python3 nyquist_puntos.py`.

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

> **Problema real:** Un dron multicóptero, un péndulo invertido o un cohete en lanzamiento son inestables en lazo abierto (\(P \ge 1\)). El diagrama de Bode tradicional no puede garantizar si un controlador los estabiliza; el criterio de Nyquist sí permite diseñar la ganancia mínima que induce encerramientos antihorarios y logra \(Z = 0\).

> **Modelo mental:** El contorno de Nyquist rodea todo el semiplano derecho del plano \(s\) en sentido horario. Por el principio del argumento de Cauchy, cada polo de \(L(s)\) dentro de ese contorno (\(P\)) contribuye con un giro antihorario alrededor de \(-1\), mientras que cada cero de \(1 + L(s)\) dentro del contorno (\(Z\), los polos inestables del lazo cerrado) contribuye con un giro horario. Por eso el conteo neto de vueltas horarias es \(N = Z - P\), o equivalentemente \(Z = N + P\): si tu planta ya trae \(P\) polos inestables, necesitas exactamente \(P\) vueltas antihorarias (\(N = -P\)) para cancelarlos y estabilizar el lazo.

#### CÓMO FUNCIONA
La ecuación característica del lazo cerrado es \(F(s) = 1 + L(s) = 0\). Los polos de \(F(s)\) coinciden con los polos de \(L(s)\), mientras que los ceros de \(F(s)\) son los polos del lazo cerrado. Al mapear el contorno cerrado de Nyquist \(\Gamma_s\) mediante \(L(s)\), rodear el origen en el plano \(F(s)\) equivale a rodear el punto \(-1 + j0\) en el plano \(L(s)\). Para el caso escalar \(L(s) = K L_1(s)\), variar \(K > 0\) equivale a fijar la curva \(L_1(j\omega)\) y desplazar el punto crítico a \(-1/K\), lo que permite leer de inmediato todos los intervalos de estabilidad en función de \(K\).

#### Glosario del tema
- **Principio del argumento de Cauchy**
  - **Definición técnica:** Teorema de variable compleja que establece que al recorrer una curva cerrada \(\Gamma_s\) en sentido horario que encierra \(Z\) ceros y \(P\) polos de una función meromorfa \(F(s)\), la imagen \(F(\Gamma_s)\) rodea el origen \(N = Z - P\) veces en sentido horario.
  - **En palabras sencillas:** Contar cuántas vueltas da la gráfica de salida alrededor de un punto te dice la diferencia entre raíces buenas y malas encerradas dentro de la región prohibida.
  - **Ejemplo:** Para \(L(s) = 2/(s-1)\), \(P = 1\) y la curva rodea \(-1\) una vez en sentido antihorario (\(N = -1\)), resultando \(Z = -1 + 1 = 0\) (lazo cerrado estable).
  - **Error típico:** Usar la convención de signos opuesta (\(N\) antihorario positivo) sin ajustar la fórmula a \(Z = P - N\). En `python-control`, `nyquist_response(L).count` cuenta vueltas **horarias** como positivas.
- **Estabilidad condicional**
  - **Definición técnica:** Régimen en el cual un sistema en lazo cerrado es estable solo dentro de un intervalo acotado \(K_{\min} < K < K_{\max}\) (o múltiples intervalos), volviéndose inestable tanto al bajar como al subir la ganancia.
  - **En palabras sencillas:** Un sistema que se cae si le das demasiada poca ganancia y también si le das demasiada.
  - **Ejemplo:** En \(L(s) = K/(s-1)\), si \(K < 1\) el lazo es inestable (\(Z=1\)), pero para \(K > 1\) el punto \(-1\) queda encerrado antihorariamente y el lazo se estabiliza (\(Z=0\)).
  - **Error típico:** Suponer que bajar la ganancia \(K\) siempre hace más estable cualquier sistema de control.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque** · Carpeta `~/labs/control-1/m23` · Archivo/entorno `nyquist_criterio.py` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/control-1/m23` · Ejecución: `python3 nyquist_criterio.py`.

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

> **Problema real:** Los motores de corriente continua, satélites y lazos con acción integral (PI/PID) poseen polos en el origen (\(1/s\) o \(1/s^2\)). Si un diseñador solo revisa \(MG\) y \(MF\) en Bode, puede aceptar un controlador que parece robusto pero cuya curva de Nyquist pasa peligrosamente cerca de \(-1\) en una frecuencia intermedia, provocando oscilaciones severas ante pequeñas variaciones de carga.

> **Modelo mental:** Cuando \(L(s)\) tiene un polo en \(s = 0\), el contorno de Nyquist no puede pisar ese polo: hace un pequeño desvío semicircular de radio \(\varepsilon \to 0\) hacia el semiplano derecho (\(s = \varepsilon e^{j\theta}\), \(\theta\) de \(-90^\circ\) a \(+90^\circ\)). Al pasar por \(1/s\), ese desvío diminuto explota en un arco gigante de radio \(R \to \infty\) que barre \(-180^\circ\) en sentido horario (para un integrador) cerrando la gráfica. Por otro lado, \(MG\) y \(MF\) solo miden la distancia a \(-1\) en dos direcciones particulares (el eje real y el círculo unitario); la verdadera distancia de seguridad es el radio del mayor círculo centrado en \(-1\) que no toca la curva: \(d_{\min} = \min_\omega |1 + L(j\omega)| = 1/M_s\).

#### CÓMO FUNCIONA
En el sistema de tipo 1 \(L(s) = \dfrac{K}{s(s+1)(s+2)}\), para \(\omega \to 0^+\) la parte real tiende a la asíntota vertical \(\text{Re}\{L(j\omega)\} \to -\dfrac{3K}{4}\) mientras la parte imaginaria diverge a \(-\infty\). El cruce con el eje real negativo ocurre en \(\omega_{pc} = \sqrt{2}\text{ rad/s}\) con valor \(-K/6\), por lo que el límite de estabilidad es \(K = 6\). Además, en sistemas con \(P > 0\) como \(L(s) = 2/(s-1)\), `ct.margin(L)` reporta un margen de ganancia menor que \(1\) (\(0.5\), es decir \(-6\text{ dB}\)), que en un sistema de fase mínima indicaría inestabilidad, pero aquí significa que puedes *reducir* la ganancia a la mitad antes de perder la estabilidad.

#### Glosario del tema
- **Indentación del contorno de Nyquist**
  - **Definición técnica:** Modificación infinitesimal \(s = \varepsilon e^{j\theta}\) (\(\varepsilon \to 0^+\), \(\theta \in [-\pi/2, +\pi/2]\)) que esquiva polos sobre el eje imaginario \(j\omega\) dejándolos fuera del semiplano derecho encerrado.
  - **En palabras sencillas:** Un rodeo diminuto alrededor de \(s = 0\) para evitar dividir por cero al trazar el criterio de Nyquist.
  - **Ejemplo:** Un integrador simple \(1/s\) transforma la indentación de \(+180^\circ\) en un arco infinito de \(-180^\circ\) (sentido horario) en el plano \(L(s)\).
  - **Error típico:** Dejar abierta la curva en \(\omega \to 0^+\) y \(\omega \to 0^-\) sin dibujar el arco infinito de cierre, lo que impide contar correctamente \(N\).
- **Distancia mínima al punto crítico (\(d_{\min}\))**
  - **Definición técnica:** Ínfimo de la distancia euclidiana entre la traza de Nyquist y \(-1 + j0\), definida como \(d_{\min} = \min_\omega |1 + L(j\omega)| = 1 / \|S\|_\infty = 1/M_s\).
  - **En palabras sencillas:** El colchón real de seguridad contra incertidumbre de modelo: qué tan cerca pasa la curva de Nyquist del precipicio \(-1\) en el peor ángulo posible.
  - **Ejemplo:** Para \(L(s) = 3/(s(s+1)(s+2))\), aunque \(MG = 2\), la distancia mínima \(d_{\min}\) cuantifica simultáneamente la cercanía en ganancia y fase.
  - **Error típico:** Confiar exclusivamente en \(MG > 6\text{ dB}\) y \(MF > 45^\circ\) sin comprobar \(d_{\min}\); existen curvas con buenos márgenes individuales que rozan \(-1\) en diagonal.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque** · Carpeta `~/labs/control-1/m23` · Archivo/entorno `nyquist_integrador.py` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/control-1/m23` · Ejecución: `python3 nyquist_integrador.py`.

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

> **Trampa común:** Interpretar un margen de ganancia negativo en decibelios (`MG < 1`) en `ct.margin(L)` como prueba definitiva de inestabilidad cuando la planta tiene polos en el semiplano derecho (\(P > 0\)). En \(L(s) = 2/(s-1)\), `MG = 0.5` (\(-6\text{ dB}\)) significa que el lazo *es* estable y que se volvería inestable si la ganancia se redujera por un factor de \(2\), no si aumentara.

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

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Rango de K de tres lazos verificado con Nyquist, Routh y los polos del lazo cerrado* en `~/labs/control-1/m23`. En el [Módulo 24: Compensación en frecuencia](/curso/control-1/24) tomarás exactamente esta base para construir **Compensación en el dominio de la frecuencia**.
