# Módulo 1: Sistemas LTI, linealidad, invarianza temporal y convolución

> **De dónde venimos:** Dominas las señales básicas. Ahora descubres por qué la respuesta al impulso \(h(t)\) describe por completo a cualquier sistema Lineal e Invariante en el Tiempo (LTI).

## Objetivos de aprendizaje
- Verificar linealidad (superposición), invarianza en el tiempo, causalidad y estabilidad BIBO.
- Calcular convoluciones discretas y continuas paso a paso.
- Comprobar tus convoluciones con Python.

## Aprende construyendo

### Tema 1: Propiedades LTI, respuesta al impulso h(t) y convolución · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Un filtro o una planta recibe millones de entradas distintas a lo largo de su vida; no puedes medir su salida para todas, pero si es LTI basta conocer UNA sola respuesta: \(h(t)\).

> **Modelo mental:** La convolución \(y = x * h\) calcula el eco acumulado: cada pedacito de la entrada dispara una copia escalada de \(h(t)\) y el sistema suma todos los ecos superpuestos.

#### Cómo funciona

Un sistema es **lineal** si cumple homogeneidad y aditividad (un offset constante como \(y = 2x + 3\) NO es lineal porque \(x=0\) no da \(y=0\)). Es **invariante en el tiempo** si retrasar la entrada retrasa igual la salida. Es **BIBO estable** si y solo si \(\int_{-\infty}^{\infty}|h(t)|dt < \infty\). La salida general es \(y(t) = (x * h)(t) = \int x(\tau)h(t-\tau)\,d\tau\).

\[
y(t) = (x * h)(t) = \int_{-\infty}^{\infty} x(\tau)h(t - \tau)\,d\tau, \qquad y[n] = \sum_{k=-\infty}^{\infty} x[k]h[n - k]
\]

```mermaid
flowchart LR
  In["Entrada x(t)"] --> Sys["Sistema LTI definido por h(t)"]
  Sys --> Out["Salida y(t) = x(t) * h(t)"]
```


> **En 60 segundos:** LTI = lineal + invariante en el tiempo. \(h(t)\) lo determina todo vía convolución. BIBO estable \(\iff \int |h(t)|dt < \infty\).

> **Sí vs No:**
> - **Sí:** Comprobar primero si \(x(t)=0 \implies y(t)=0\) para descartar al instante sistemas no lineales como \(y = x + 5\).
> - **No:** Confundir multiplicación punto a punto \(x(t)\cdot h(t)\) con convolución \(x(t) * h(t)\).

> **Predice antes de ejecutar:** ¿Cuál es la convolución discreta de \(x = [1, 2]\) con \(h = [3, 4]\)?
>
> **Respuesta:** \(y = [1\cdot 3,\; 1\cdot 4 + 2\cdot 3,\; 2\cdot 4] = [3, 10, 8]\) (¡idéntico a multiplicar los polinomios \((1+2z^{-1})(3+4z^{-1})\)!).

> **Trampa común:** Olvidar que la longitud de la convolución discreta de dos secuencias de longitudes \(N\) y \(M\) es \(N + M - 1\).

#### Glosario del tema
- **Sistema causal:** Sistema cuya salida en \(t\) solo depende de entradas presentes y pasadas (\(h(t)=0\) para \(t<0\)).
- **Estabilidad BIBO:** Toda entrada acotada (Bounded Input) produce una salida acotada (Bounded Output).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Señales y Automatización (aurora-sig)** · Carpeta única `~/labs/senales-sistemas/aurora-sig` · Archivo que creas ahora: `src/02_lti_convolucion.py` · Comando de verificación: `python3 src/02_lti_convolucion.py`.

**Paso 1 — Crea y ejecuta `src/02_lti_convolucion.py`:**
```bash
mkdir -p ~/labs/senales-sistemas/aurora-sig/{src,scripts,docs}
cd ~/labs/senales-sistemas/aurora-sig
cat << 'EOF' > src/02_lti_convolucion.py
def conv(x, h):
    y = [0] * (len(x) + len(h) - 1)
    for i, a in enumerate(x):
        for j, b in enumerate(h):
            y[i + j] += a * b
    return y

print("[1,2] * [3,4] =", conv([1, 2], [3, 4]))
print("Promedio móvil sobre escalón:", conv([1,1,1,1,1], [0.5, 0.5]))
EOF
python3 src/02_lti_convolucion.py
```

#### Ejercicio verificable 1

Calcula \([1, 2, 1] * [1, -1]\) a mano y verifícalo ejecutando `src/02_lti_convolucion.py`.

**Respuesta esperada:** \([1, 1, -1, -1]\).

</details>

### Tema 2: Batería de agilidad y aplicación a Control / Planta · Aplicación · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Llegar al libro de Ogata o a programar un PLC sin haber ejercitado transformadas, muestreo y lógica secuencial convierte cada problema en una lectura lenta.

> **Modelo mental:** Cada ejercicio de esta batería entrena el paso directo entre una ecuación matemática y su comportamiento físico en un circuito, motor o planta industrial.

#### Cómo funciona

Resuelve los 5 ejercicios a mano y comprueba cada resultado. Cuando domines los 5 sin dudar, avanza al módulo siguiente.

| # | Problema de agilidad | Respuesta verificada |
|---|---|---|
| **1** | ¿Es lineal \(y(t) = 3x(t) + 1\)? | No (viola \(x=0 \implies y=0\)) |
| **2** | ¿Es BIBO estable \(h(t) = e^{-3t}u(t)\)? | Sí (\(\int_0^\infty e^{-3t}dt = 1/3 < \infty\)) |
| **3** | ¿Es BIBO estable \(h(t) = e^{+2t}u(t)\)? | No (integral diverge) |
| **4** | Convolución \(x(t) * \delta(t - 2)\) | \(x(t - 2)\) |
| **5** | \([2, 1] * [1, 3]\) | \([2, 7, 3]\) |

> **En 60 segundos:** Conecta siempre la ecuación con su interpretación física (estabilidad, frecuencia, retardo o seguridad de planta).

> **Trampa común:** Memorizar fórmulas aisladas de Laplace, Fourier o Z sin recordar que las tres son vistas distintas del mismo sistema dinámico.

#### Glosario del tema
- **Dominio del tiempo vs frecuencia:** Dos formas equivalentes de describir la misma señal (evolución instante a instante vs mezcla de frecuencias).
- **Seguridad funcional (Fail-safe):** Diseño donde una pérdida de energía o cable roto lleva la máquina a estado seguro automáticamente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Señales y Automatización (aurora-sig)** · Carpeta única `~/labs/senales-sistemas/aurora-sig` · Archivo que actualizas ahora: `docs/bitacora-senales.md` · Comando de verificación: `tail -n 5 docs/bitacora-senales.md`.

**Paso 1 — Registra el cierre del módulo en tu bitácora:**
```bash
cd ~/labs/senales-sistemas/aurora-sig
printf -- "- [Módulo 1] %s | Artefacto: src/02_lti_convolucion.py | Verificado OK\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-senales.md
tail -n 5 docs/bitacora-senales.md
```

#### Ejercicio verificable 2

¿Por qué en ingeniería preferimos la Transformada de Laplace antes que calcular integrales de convolución a mano?

**Respuesta esperada:** Porque Laplace transforma la difícil convolución \(x(t) * h(t)\) en una multiplicación algebraica simple \(X(s) \cdot H(s)\).

</details>

## Bibliografía recomendada para profundizar
- **Señales y Sistemas (Serie Schaum)** — Hwei P. Hsu, Cap. 2 (Sistemas LTI y convolución).

> **Hacia dónde vamos:** Justo esa es la magia del siguiente paso: [Módulo 2: Transformada de Laplace desde la integral](/curso/senales-sistemas/2).
