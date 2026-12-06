# Módulo 2: Transformada de Laplace desde la integral y propiedades clave

> **De dónde venimos:** Sabes que la convolución en el tiempo es pesada. Ahora deduces desde cero la Transformada de Laplace y conviertes derivadas e integrales en álgebra simple.

## Objetivos de aprendizaje
- Derivar desde la integral las transformadas básicas (\(1, e^{-at}, t, \sin\omega t, \cos\omega t\)).
- Aplicar las propiedades de derivación, integración y desplazamiento en \(s\).
- Usar con criterio el Teorema del Valor Final verificando primero los polos.

## Aprende construyendo

### Tema 1: Definición integral, tabla demostrada y Teorema del Valor Final · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Muchos estudiantes aplican el Teorema del Valor Final a ciegas en un sistema inestable y obtienen una respuesta numérica que es completamente falsa.

> **Modelo mental:** Laplace es un traductor simultáneo: lleva ecuaciones diferenciales difíciles al dominio \(s\), donde derivar es simplemente **multiplicar por \(s\)** e integrar es **dividir por \(s\)**.

#### Cómo funciona

Definición unilateral: \(\mathcal{L}\{f(t)\} = F(s) = \int_0^{\infty} f(t)e^{-st}\,dt\). Con condiciones iniciales nulas, \(\mathcal{L}\{f'(t)\} = sF(s)\) y \(\mathcal{L}\{f''(t)\} = s^2F(s)\). El **Teorema del Valor Final** dice \(\lim_{t\to\infty} f(t) = \lim_{s\to 0} sF(s)\), **SOLO si todos los polos de \(sF(s)\) están estrictamente en el semiplano izquierdo** (\(\text{Re}(s) < 0\)).

\[
F(s) = \int_0^{\infty} f(t)e^{-st}\,dt, \qquad \mathcal{L}\{e^{-at}\} = \frac{1}{s+a}, \qquad f(\infty) = \lim_{s\to 0} sF(s)
\]

```mermaid
flowchart LR
  Time["Tiempo: y'' + 5y' + 6y = 12u(t)"] -->|"Laplace"| S["Dominio s: (s²+5s+6)Y(s) = 12/s"]
  S --> Alg["Y(s) = 12 / [s(s+2)(s+3)]"]
  Alg --> TVF["Valor final: lim sY(s) = 12/6 = 2"]
```


> **En 60 segundos:** Derivar \(\to \times s\); integrar \(\to /s\); multiplicar por \(e^{-at} \to\) desplazar \(s \to s+a\). Verifica polos antes de usar Valor Final.

> **Sí vs No:**
> - **Sí:** Comprobar que todos los polos de \(sF(s)\) tienen parte real negativa antes de aplicar Valor Final.
> - **No:** Aplicar Valor Final a \(\sin(\omega t)\) (polos en \(\pm j\omega\)) o a \(e^{+t}\) (polo en \(+1\)).

> **Predice antes de ejecutar:** Si \(Y(s) = \frac{10}{s(s+5)}\), ¿cuál es el valor final \(y(\infty)\)?
>
> **Respuesta:** \(sY(s) = \frac{10}{s+5}\) tiene su único polo en \(s = -5 < 0\) (válido) \(\implies y(\infty) = \frac{10}{5} = 2\).

> **Trampa común:** Olvidar multiplicar \(F(s)\) por \(s\) antes de evaluar en \(s = 0\) en el Teorema del Valor Final.

#### Glosario del tema
- **Región de convergencia (ROC):** Valores de \(\text{Re}(s)\) para los cuales la integral de Laplace converge.
- **Desplazamiento en s:** Multiplicar por \(e^{-at}\) en el tiempo sustituye cada \(s\) por \((s+a)\) en la transformada.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Señales y Automatización (aurora-sig)** · Carpeta única `~/labs/senales-sistemas/aurora-sig` · Archivo que creas ahora: `src/03_laplace.py` · Comando de verificación: `python3 src/03_laplace.py`.

**Paso 1 — Crea y ejecuta `src/03_laplace.py`:**
```bash
mkdir -p ~/labs/senales-sistemas/aurora-sig/{src,scripts,docs}
cd ~/labs/senales-sistemas/aurora-sig
cat << 'EOF' > src/03_laplace.py
# Verificación numérica de integral de Laplace L{e^(-2t)} en s=3 -> 1/(3+2)=0.2
import math
s, a = 3.0, 2.0
dt = 1e-4
integral = sum(math.exp(-a*k*dt) * math.exp(-s*k*dt) * dt for k in range(100000))
print(f"Integral numérica = {integral:.5f} | Fórmula 1/(s+a) = {1/(s+a):.5f}")
EOF
python3 src/03_laplace.py
```

#### Ejercicio verificable 1

Halla la Transformada de Laplace de \(4 - 3e^{-5t} + 2e^{-2t}\sin(3t)\).

**Respuesta esperada:** \(\frac{4}{s} - \frac{3}{s+5} + \frac{6}{(s+2)^2 + 9}\).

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
| **1** | \(\mathcal{L}\{1\}\) | \(1/s\) |
| **2** | \(\mathcal{L}\{t^2\}\) | \(2!/s^3 = 2/s^3\) |
| **3** | \(\mathcal{L}\{\cos(4t)\}\) | \(s/(s^2 + 16)\) |
| **4** | \(\mathcal{L}\{e^{-3t}\cos(4t)\}\) | \((s+3)/((s+3)^2 + 16)\) |
| **5** | Valor final de \(F(s) = \frac{12}{s(s^2 + 5s + 4)}\) | Polos en \(-1, -4\) (estables) \(\implies 12/4 = 3\) |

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
printf -- "- [Módulo 2] %s | Artefacto: src/03_laplace.py | Verificado OK\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-senales.md
tail -n 5 docs/bitacora-senales.md
```

#### Ejercicio verificable 2

¿Por qué falla el Teorema del Valor Final para \(F(s) = \frac{1}{s - 2}\)?

**Respuesta esperada:** Porque tiene un polo en \(s = +2\) (semiplano derecho): \(f(t) = e^{2t} \to \infty\), aunque evaluar \(sF(s)\) en 0 daría engañosamente 0.

</details>

## Bibliografía recomendada para profundizar
- **Señales y Sistemas (Serie Schaum)** — Hwei P. Hsu, Cap. 3 (Transformada de Laplace).
- **Ingeniería de Control Moderna (5ª ed.)** — Ogata, Cap. 2.

> **Hacia dónde vamos:** Ahora haces el viaje de regreso al tiempo real en el [Módulo 3: Transformada inversa y circuitos en s](/curso/senales-sistemas/3).
