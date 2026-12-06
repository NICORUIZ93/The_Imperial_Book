# Módulo 0: Señales desde cero: continuas, discretas, energía, potencia y entorno Python

> **De dónde venimos:** Vienes de dominar Matemáticas Base, Cálculo y Circuitos. Aquí construyes el puente formal entre señales físicas, transformadas y automatización industrial antes de Control 1 (Ogata).

## Objetivos de aprendizaje
- Instalar Python 3 en Windows, macOS o Linux y preparar `~/labs/senales-sistemas/aurora-sig`.
- Distinguir señales continuas \(x(t)\) de discretas \(x[n]\) y operar desplazamientos \(x(t - t_0)\).
- Dominar las señales de prueba de Control: escalón \(u(t)\), impulso \(\delta(t)\) y rampa \(r(t)\).

## Aprende construyendo

### Tema 1: Señales elementales u(t), δ(t), r(t) y desplazamientos temporales · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Para probar cómo responde un sistema de control, jamás le inyectas señales arbitrarias: le aplicas pruebas estándar (impulso, escalón, rampa) que revelan toda su dinámica.

> **Modelo mental:** El **escalón \(u(t)\)** es encender un interruptor en \(t=0\) y dejarlo fijo en 1; el **impulso \(\delta(t)\)** es un martillazo instantáneo de área 1; la **rampa \(r(t)=t\cdot u(t)\)** es subir la consigna a velocidad constante.

#### Cómo funciona

Un desplazamiento \(x(t - t_0)\) con \(t_0 > 0\) **retrasa** la señal hacia la derecha (ocurre más tarde). La propiedad mágica del impulso de Dirac es el **muestreo**: \(\int_{-\infty}^{\infty} f(t)\delta(t - t_0)\,dt = f(t_0)\). Las señales de duración finita o decaimiento exponencial tienen energía finita; las periódicas (como una senoidal eterna) tienen potencia promedio finita.

\[
u(t) = \begin{cases} 0 & t < 0 \\ 1 & t \ge 0 \end{cases}, \qquad \int_{-\infty}^{\infty} f(t)\delta(t - t_0)\,dt = f(t_0)
\]

```mermaid
flowchart LR
  Imp["Impulso δ(t) (martillazo)"] -->|"Integrar"| Step["Escalón u(t) (encendido)"]
  Step -->|"Integrar"| Ramp["Rampa t·u(t) (seguimiento)"]
```

| Sistema Operativo | Comando oficial de instalación | Verificación inmediata |
|---|---|---|
| **Windows 11/10** (PowerShell) | `winget install -e --id Python.Python.3.12` | `python --version` |
| **macOS** (Terminal + Homebrew) | `brew install python` | `python3 --version` |
| **Linux** (Ubuntu / Debian) | `sudo apt update && sudo apt install -y python3 python3-venv python3-pip` | `python3 --version` |

> **Solución rápida de `PATH`:** si la terminal no encuentra `python3`, reinicia la sesión de terminal o agrega la ruta de instalación de Python a tu variable `PATH`.


> **En 60 segundos:** \(u(t)\) = interruptor; \(\delta(t)\) = derivada del escalón (área 1); \(x(t-3)\) retrasa la señal 3 segundos a la derecha.

> **Sí vs No:**
> - **Sí:** Comprobar el desplazamiento sustituyendo el valor donde el argumento se hace cero (en \(x(t-3)\), ocurre en \(t=3\)).
> - **No:** Mover \(x(t-3)\) hacia la izquierda por culpa del signo menos.

> **Predice antes de ejecutar:** ¿Cuánto vale la integral \(\int_{-\infty}^{\infty} (t^2 + 4)\,\delta(t - 2)\,dt\)?
>
> **Respuesta:** Por propiedad de muestreo del impulso, basta evaluar en \(t = 2\): \(2^2 + 4 = 8\).

> **Trampa común:** Confundir el impulso discreto \(\delta[n]\) (que vale 1 en \(n=0\)) con el impulso continuo \(\delta(t)\) (que tiene área 1 e infinita altura).

#### Glosario del tema
- **Señal de energía:** Señal cuya energía total \(\int |x(t)|^2 dt\) es finita (ej. \(e^{-t}u(t)\)).
- **Escalón unitario u(t):** Señal que vale 0 para \(t<0\) y 1 para \(t\ge 0\); entrada de prueba rey en Control.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Señales y Automatización (aurora-sig)** · Carpeta única `~/labs/senales-sistemas/aurora-sig` · Archivo que creas ahora: `src/01_senales_base.py` · Comando de verificación: `python3 src/01_senales_base.py`.

**Paso 1 — Crea y ejecuta `src/01_senales_base.py`:**
```bash
mkdir -p ~/labs/senales-sistemas/aurora-sig/{src,scripts,docs}
cd ~/labs/senales-sistemas/aurora-sig
cat << 'EOF' > src/01_senales_base.py
import math
u = lambda t: 1.0 if t >= 0 else 0.0
for t in [-1, 0, 1, 2]:
    x = math.exp(-t) * u(t)
    print(f"t={t:2d} -> u(t)={u(t):.0f} | e^(-t)u(t)={x:.4f}")
EOF
python3 src/01_senales_base.py
```

#### Ejercicio verificable 1

Calcula la energía total \(E = \int_0^{\infty} (e^{-2t})^2 dt\) de \(x(t) = e^{-2t}u(t)\).

**Respuesta esperada:** \(\int_0^\infty e^{-4t}dt = \frac{1}{4} = 0.25\).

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
| **1** | \(\int_{-\infty}^\infty \cos(t)\delta(t)\,dt\) | \(\cos(0) = 1\) |
| **2** | Derivada distribucional de \(u(t)\) | \(\delta(t)\) |
| **3** | Integral de \(u(t)\) desde \(-\infty\) hasta \(t\) | Rampa \(r(t) = t\cdot u(t)\) |
| **4** | ¿Qué hace \(x(2t)\) sobre la señal \(x(t)\)? | La comprime a la mitad en el tiempo (2× más rápida) |
| **5** | Tipo de señal de \(5\cos(10t)\) | Señal de potencia (\(P = 5^2/2 = 12.5\)) |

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
printf -- "- [Módulo 0] %s | Artefacto: src/01_senales_base.py | Verificado OK\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-senales.md
tail -n 5 docs/bitacora-senales.md
```

#### Ejercicio verificable 2

¿Qué representan los saltos \(u(t) - u(t - 4)\)?

**Respuesta esperada:** Un pulso rectangular de altura 1 que dura exactamente desde \(t = 0\) hasta \(t = 4\).

</details>

## Bibliografía recomendada para profundizar
- **Señales y Sistemas (Serie Schaum)** — Hwei P. Hsu, Cap. 1 (Señales y sistemas).

> **Hacia dónde vamos:** Ahora verás cómo responden los sistemas lineales a cualquier señal en el [Módulo 1: Sistemas LTI y convolución](/curso/senales-sistemas/1).
