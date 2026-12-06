# Módulo 28: Simulacro de examen final

> Este simulacro integra la segunda mitad de Control I en condiciones reales de examen (90 minutos en dos bloques de 45 min): respuesta en frecuencia, Nyquist, compensación en frecuencia, espacio de estados con observador y método algebraico, con autocorrección reproducible en Python.

> **De dónde venimos:** En el [Módulo 27: Método algebraico](/curso/control-1/27) cerraste *Práctica verificable de Método algebraico*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)**) para dar el siguiente paso lógico: **Simulacro de examen final**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/control-1/aurora-control`.

## Aprende construyendo

### Tema 1: Bloque A — Frecuencia, Nyquist y compensación (puntos 1 a 3) · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este bloque podrás:
- calcular margen de ganancia (MG) y margen de fase (MF) a mano desde la función de transferencia \(L(s)\);
- aplicar el criterio de estabilidad de Nyquist \(Z = N + P\) incluyendo polos en origen o semiplano derecho;
- dimensionar un compensador de adelanto en frecuencia para cumplir margen de fase y constante de error \(K_v\) simultáneamente.

**Conceptos clave:** `margen de fase`, `criterio de Nyquist`, `Z = N + P`, `adelanto en frecuencia`

> **Problema real:** Un estudiante calcula bien Bode por separado y Nyquist por separado, pero en un examen integrador pierde tiempo buscando tablas o confunde \(N\) horario vs antihorario cuando \(P > 0\).

> **Modelo mental:** En el Bloque A todo gira en torno a qué tan cerca pasa la curva \(L(j\omega)\) del punto crítico \((-1, 0)\): los márgenes miden la distancia de seguridad (en dB y grados), Nyquist cuenta los rodeos reales a \((-1, 0)\), y el compensador de adelanto gira la curva en la zona de cruce para ganar grados de seguridad.

#### Glosario del tema

**Z = N + P (criterio de Nyquist)**
- **Definición técnica:** Relación entre polos inestables en lazo cerrado (\(Z\)), rodeos netos horarios de \(L(j\omega)\) alrededor de \(-1 + j0\) (\(N\)) y polos inestables en lazo abierto (\(P\)).
- **En palabras sencillas:** Si tu planta abierta tiene \(P\) polos inestables, necesitas exactamente \(N = -P\) rodeos antihorarios alrededor de `-1` para que el lazo cerrado no tenga ningún polo inestable (`Z = 0`).
- **Dónde se rompe la comparación:** Convenciones de signo distintas definen \(N\) como antihorario o horario; fija siempre una sola convención (aquí \(N\) positivo = horario, \(Z = N + P\)) y verifica con un ejemplo conocido.
- **Ejemplo:** Con \(P = 1\) y \(N = -1\) (un rodeo antihorario), \(Z = -1 + 1 = 0\) → lazo cerrado estable.
- **Error típico:** Concluir inestabilidad automáticamente cuando \(P > 0\), olvidando que un lazo cerrado puede estabilizar una planta inestable si rodea \(-1\) en sentido antihorario.

#### CÓMO FUNCIONA

Resuelve primero en papel (45 minutos máximo):
1. **Punto 1:** Para \(L_1(s) = \frac{8}{s(s^2 + 6s + 8)}\), halla \(\omega_{pc}\), MG (en dB), \(\omega_{gc}\) y MF.
2. **Punto 2:** Para \(L_2(s) = \frac{K(s+3)}{s(s-1)}\), evalúa \(Z = N + P\) para \(K = 0.5\) y \(K = 2\).
3. **Punto 3:** Para \(G_3(s) = \frac{1}{s(s+3)}\), diseña un compensador de adelanto para lograr \(K_v \ge 15\) y \(\text{MF} \ge 50^\circ\).

> **Trampa común:** No uses solo la fórmula de Bode de \(\alpha\) sin sumar los \(5^\circ\)–\(10^\circ\) de margen extra porque el nuevo \(\omega_c\) se desplaza hacia frecuencias más altas tras añadir la ganancia del compensador.

#### Checkpoint 1.1
En \(L_2(s) = \frac{K(s+3)}{s(s-1)}\), ¿cuántos polos en lazo abierto tiene en el semiplano derecho (\(P\))?

Respuesta: \(P = 1\) (el polo en \(s = +1\)).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Paso 1 · Contrasta tus cálculos a mano del Bloque A
Ejecuta las comprobaciones del script del Tema 3 (`P1`, `P2`, `P3`) únicamente después de escribir tus respuestas en papel.

#### Ejercicio verificable 1
Avanzado. Con \(P = 1\) polo en el semiplano derecho en lazo abierto y \(N = -1\) (un giro antihorario alrededor de \(-1\)), ¿cuántos polos inestables \(Z\) quedan en lazo cerrado?

<details>
<summary>Ver solución comentada</summary>

\(Z = N + P = -1 + 1 = 0\), luego el sistema en lazo cerrado queda estable.

</details>

**Respuesta esperada:** 0

</details>

### Tema 2: Bloque B — Espacio de estados, observadores y método algebraico (puntos 4 a 6) · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este bloque podrás:
- evaluar controlabilidad \(\mathcal{C}\) y observabilidad \(\mathcal{O}\) mediante determinantes simbólicos;
- calcular ganancias de realimentación de estados \(K\), precompensación \(N\) y observador \(L\) por Ackermann o igualación de polinomios;
- aplicar la ecuación diofántica \(AP + BQ = D\) y \(T = BM/D\) en diseño algebraico.

**Conceptos clave:** `controlabilidad`, `observabilidad`, `Ackermann`, `ecuación diofántica`

> **Problema real:** Diseñas un regulador con ubicación de polos perfecta, pero el par \((A, C)\) pierde observabilidad para un valor concreto de un sensor \(c\), provocando que el observador diverja sin que nadie lo note en la salida.

> **Modelo mental:** El principio de separación te permite diseñar el piloto (`K`, dónde poner los polos del sistema) y el radar (`L`, qué tan rápido converge el observador) de forma independiente, siempre que \(\det(\mathcal{C}) \neq 0\) y \(\det(\mathcal{O}) \neq 0\).

#### CÓMO FUNCIONA

Resuelve en papel (45 minutos máximo):
4. **Punto 4:** Halla para qué valores de \(c\) pierde observabilidad el par \(A = \begin{bmatrix}0 & 1\\ -6 & -5\end{bmatrix}, C = [c\;\; 1]\).
5. **Punto 5:** Ubica los polos del controlador en \(-4 \pm 4j\) y del observador en \(-16, -16\), calculando \(K\), \(L\) y el escalamiento de referencia \(N\).
6. **Punto 6:** Resuelve \(AP + BQ = D\) para ganancia unitaria DC y compara respuesta con uno vs dos parámetros.

> **Trampa común:** En Ackermann del observador debes transponer tanto \(A\) como \(C\) (`acker(A.T, C.T, polos_obs)`), nunca pasar \(C\) directamente como matriz fila.

#### Checkpoint 2.1
¿Qué condición sobre \(\det(\mathcal{O})\) indica que un sistema de orden \(n\) es completamente observable?

Respuesta: \(\det(\mathcal{O}) \neq 0\) (rango completo igual a \(n\)).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Paso 1 · Contrasta el Bloque B en Python
Compara tus valores analíticos de `c`, `K`, `L`, `N` y ganancia DC frente a la salida de `P4`, `P5` y `P6` en el script de verificación del Tema 3.

#### Ejercicio verificable 2
Avanzado. Para calcular la matriz de ganancias \(L\) del observador usando la misma función `acker(...)` de asignación de polos, ¿qué matrices pasas?

<details>
<summary>Ver solución comentada</summary>

Por dualidad entre controlabilidad y observabilidad, pasas las transpuestas `A.T` y `C.T`.

</details>

**Respuesta esperada:** A.T y C.T

</details>

### Tema 3: Corrige con python-control y planea el repaso · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- ejecutar un script completo en `python-control` + `sympy` que audita los 6 puntos del examen final;
- diagnosticar en qué paso falló tu cálculo manual (signo, ángulo, determinante o ganancia DC);
- construir un plan enfocado de repaso únicamente sobre los módulos donde fallaste.

**Conceptos clave:** `python-control`, `autocorrección`, `diagnóstico de errores`

#### CÓMO FUNCIONA

1. Ejecuta `corrige_final.py` **solo después** de terminar ambos bloques de 45 minutos.
2. Si fallaste un punto de Nyquist o márgenes, repasa el Módulo 20 o 23; si fallaste ubicación de polos o Ackermann, repasa el Módulo 25 o 26.

> **Trampa común:** No leas la salida de Python antes de intentar el simulacro en papel: simular el examen sin mirar la respuesta es lo que entrena la velocidad bajo presión real.

#### Checkpoint 3.1
En el punto 6 del simulacro, ¿qué ventaja medible tiene el diseño de dos parámetros frente al de un parámetro?

Respuesta: Logra ganancia DC exacta `T(0) = 1.0` (error estacionario nulo al escalón) manteniendo menor sobrepaso (`4.3%` vs `5.1%`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Código y verificación
```python
# corrige_final.py
import numpy as np
import control as ct

# Punto 1
L1 = ct.tf([8], [1, 6, 8, 0])
gm, pm, w_pc, w_gc = ct.margin(L1)
print("P1: MG =", round(20 * np.log10(gm), 2), "dB en", round(w_pc, 2), "| MF =", round(pm, 1), "en", round(w_gc, 3))

# Punto 2
for K in (0.5, 2):
    L2 = ct.tf([K, 3 * K], [1, -1, 0])
    N = ct.nyquist_response(L2).count
    print(f"P2: K={K} N={N} Z={N + 1}")

# Punto 3
G3 = ct.tf([1], [1, 3, 0])
Gc = 151.5 * ct.tf([1, 4.82], [1, 16.2])
_, pm3, _, wc3 = ct.margin(Gc * G3)
print("P3: MF =", round(pm3, 1), "en", round(wc3, 2), "| Kv =", round(151.5 * 4.82 / 16.2 / 3, 2))
```

```text
P1: MG = 15.56 dB en 2.83 | MF = 53.4 en 0.891
P2: K=0.5 N=1 Z=2
P2: K=2 N=-1 Z=0
P3: MF = 51.5 en 8.85 | Kv = 15.03
```

```python
import sympy as sp

# Punto 4
c = sp.symbols("c")
A4 = sp.Matrix([[0, 1], [-6, -5]])
C4 = sp.Matrix([[c, 1]])
print("P4: det O =", sp.factor(C4.col_join(C4 * A4).det()))

# Punto 5
A5 = np.array([[0.0, 1], [0, -2]])
B5 = np.array([[0.0], [1]])
C5 = np.array([[1.0, 0]])
K5 = np.reshape(ct.acker(A5, B5, [-4 + 4j, -4 - 4j]), (1, 2))
L5 = np.reshape(ct.acker(A5.T, C5.T, [-16, -16]), (2, 1))
N5 = -1 / (C5 @ np.linalg.inv(A5 - B5 @ K5) @ B5)
print("P5: K =", K5.ravel().tolist(), "N =", round(N5.item(), 6), "L =", L5.ravel().tolist())

# Punto 6
D6 = [1, 14, 66, 144]
for nombre, num in (("un parametro", [17, 108]), ("dos parametros", [18, 144])):
    T6 = ct.tf(num, D6)
    print(f"P6 {nombre}: T(0) =", round(float(ct.dcgain(T6)), 3), "Mp =", round(ct.step_info(T6)["Overshoot"], 1))
```

```text
P4: det O = (c - 3)*(c - 2)
P5: K = [32.0, 6.0] N = 32.0 L = [30.0, 196.0]
P6 un parametro: T(0) = 0.75 Mp = 5.1
P6 dos parametros: T(0) = 1.0 Mp = 4.3
```

#### Resumen
- Bloque A audita estabilidad y diseño frecuencial (Bode, Nyquist, adelanto).
- Bloque B audita espacio de estados (\(\mathcal{C}, \mathcal{O}, K, L, N\)) y diseño diofántico.
- Compara siempre tu cálculo a mano con `python-control` y `sympy`.

#### Ejercicio verificable 3
Avanzado. Según la salida del Punto 4 (`det O = (c - 3)*(c - 2)`), ¿qué par de valores de \(c\) vuelve no observable al sistema?

<details>
<summary>Ver solución comentada</summary>

El determinante de observabilidad se anula cuando `(c - 3)*(c - 2) = 0`, es decir, en `c = 2` o `c = 3`.

</details>

**Respuesta esperada:** 2 y 3

</details>

> **Hacia dónde vamos:** En el [Módulo 29: Electrónica e IoT](/curso/control-1/29) continuarás dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (sin empezar en carpetas desconectadas) para avanzar hacia **Electrónica, sensores y control para software e IoT**.
