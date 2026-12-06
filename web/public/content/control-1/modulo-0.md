# Módulo 0: Cómo estudiar Control 1

> **En palabras sencillas (desde cero absoluto):** ¿Qué es un **sistema de control** explicado de forma sencilla? Piensa en ajustar la llave de la ducha: pruebas el agua (sensor), comparas con la temperatura ideal que quieres (error) y abres o cierras un poco la llave caliente (controlador) hasta estabilizarla sin quemarte. En este curso irás desde repasar números complejos y Laplace paso a paso hasta diseñar controladores PID, Bode, Nyquist y espacio de estados.

## Antes de comenzar (sin requisitos ocultos)

- Solo necesitas cuaderno/lápiz (o calculadora científica) y conocimientos básicos de álgebra y derivadas (si quieres repasarlos, tienes el curso [Cálculo](/curso/calculo/0)).
- Opcional y recomendado para verificar tus cálculos a mano: **Python 3** con `sympy`, `scipy` y `control` instalados en un entorno virtual.
- En la Capa 2 del Tema 1 crearemos juntos tu carpeta viva `~/labs/control-1/aurora-control` para guardar tus scripts de verificación y ejercicios resueltos.

> **De dónde venimos:** Empiezas desde cero absoluto en el proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** dentro de una única carpeta viva: `~/labs/control-1/aurora-control`. Crearemos esta carpeta y tu entorno inicial paso a paso dentro de la Capa 2 del Tema 1; todos los módulos siguientes evolucionan sobre esta misma carpeta sin archivos fantasma.

## Aprende construyendo

### Tema 1: Cómo está armado cada capítulo · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- seguir el orden correcto entre dominio del tiempo, Laplace, lugar de las raíces y respuesta en frecuencia;
- verificar tus cálculos a mano contrastando resultados con Python (`sympy`, `scipy`, `control`);
- identificar qué prerrequisitos debes repasar antes de entrar en compensadores y observadores.

**Conceptos clave:** `función de transferencia`, `plano s`, `Bode`, `espacio de estados`

> **Problema real:** Un estudiante memoriza fórmulas aisladas de overshoot y margen de fase la noche anterior al examen, pero en el primer ejercicio cambia la topología del lazo y no sabe de dónde salió cada término ni cómo verificar si su respuesta tiene sentido físico.

> **Modelo mental:** Control 1 es como aprender a conducir un automóvil en montaña: primero entiendes las variables físicas (posición y velocidad en el tiempo), luego el tablero simplificado (plano `s` y Laplace) y al final ajustas los controles (PID, compensadores, estados) para que el auto responda rápido sin salirse de la curva.

#### Glosario del tema

**función de transferencia**
- **Definición técnica:** Cociente algebraico \(G(s) = Y(s)/U(s)\) entre la transformada de Laplace de la salida y la de la entrada con condiciones iniciales nulas.
- **En palabras sencillas:** Una regla matemática que resume cómo transforma un sistema cualquier señal de entrada en una señal de salida.
- **Dónde se rompe la comparación:** Solo aplica de forma exacta a sistemas lineales e invariantes en el tiempo (LTI) alrededor de un punto de operación; para sistemas no lineales primero debes linealizar (Módulo 9).
- **Ejemplo:** Un circuito RC serie tiene \(G(s) = \frac{1}{RCs + 1}\).
- **Error típico:** Intentar usar función de transferencia con condiciones iniciales distintas de cero sin transformar término a término la ecuación diferencial.

#### CÓMO FUNCIONA

Cada módulo combina tres niveles de comprobación para no memorizar a ciegas:
1. **Intuición física y modelo mental:** entender qué hace físicamente un polo, un cero o una retroalimentación negativa.
2. **Derivación paso a paso:** deducir la ecuación a mano en Capa 1 antes de usar atajos.
3. **Verificación simbólica y numérica:** confirmar con Python (`sympy` / `python-control`) en Capa 2 que polos, ganancia y gráficas coinciden con tu resultado manual.

> **Trampa común:** No saltes directamente al Módulo 19 (Compensadores) o al 23 (Nyquist) sin dominar polos en el plano `s` (Módulo 16) y Bode (Módulo 20): el ángulo de fase solo tiene sentido cuando sabes leer los polos en frecuencia.

#### Checkpoint 1.1
¿Qué módulo debes estudiar justo antes del criterio de Nyquist (Módulo 23) y los compensadores en frecuencia (Módulo 24)?

Respuesta: El Módulo 20 (Respuesta en frecuencia y diagramas de Bode).


> **En 60 segundos:** **Qué resuelve:** modelar sistemas físicos dinámicos y diseñar controladores (PID, compensadores, espacio de estados) que respondan rápido, sin oscilaciones peligrosas y con error nulo. **Úsalo** conectando siempre la matemática del plano \(s\) con la respuesta física real. **Evita** memorizar fórmulas de Bode/Nyquist sin saber leer polos.

> **Sí vs No:**
> - Sí — Verifica la estabilidad (parte real de todos los polos estrictamente negativa) y contrasta cada derivación a mano con Python (`sympy` / `control`).
> - No — Subir la ganancia proporcional \(K_p\) sin revisar el lugar de las raíces ni aplicar Laplace a sistemas no lineales sin linealizar primero.

> **Predice antes de ejecutar:** Si un sistema LTI en lazo cerrado tiene un polo ubicado en el semiplano derecho del plano `s` (parte real positiva, ej. `s = +2`), ¿es estable o inestable?
>
> Respuesta: **Inestable.** Su respuesta temporal incluye un término exponencial creciente \(e^{+2t}\) que diverge hacia infinito ante cualquier perturbación.

> **Consejo de comunidad y producción:** El consejo #1 de estudiantes y profesores de Control: dibuja siempre primero la ubicación de los polos en el plano `s` (izquierda = amortiguado/estable, eje imaginario = oscila, derecha = explota) y comprueba tus ejercicios con `python-control`. Referente visual recomendado: [3Blue1Brown (Differential Equations)](https://www.youtube.com/@3blue1brown).

[Simulador Interactivo de Control (Ogata): Plano s, 2.º Orden, PID y Lugar de las Raíces](/visuals/temas/ingenieria/control-lab.html)


#### Instalación del ambiente desde cero (Windows, macOS y Linux)

No damos por instalada ninguna herramienta en tu equipo. Instala **Python 3 con entorno virtual (.venv), SymPy, SciPy y Matplotlib** según tu sistema operativo:

| Sistema Operativo | Comando oficial de instalación |
|---|---|
| **Windows 11/10** (PowerShell) | `winget install -e --id Python.Python.3.12 Git.Git` |
| **macOS** (Terminal + Homebrew) | `brew install python git` |
| **Linux** (Ubuntu / Debian) | `sudo apt update && sudo apt install -y python3 python3-venv python3-pip git` |

**Verificación rápida en tu terminal:**
```bash
python3 --version && python3 -m pip --version
```

> **Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: ninguno (creamos la carpeta y tu entorno inicial paso a paso en el bloque de abajo).

#### Paso 0 — Prepara tu carpeta de verificación de Control 1 (solo la primera vez)

```bash
mkdir -p ~/labs/control-1/aurora-control && cd ~/labs/control-1/aurora-control
python3 --version
```

> **Nota:** Si deseas ejecutar las comprobaciones simbólicas y gráficas en Python, prepara un entorno virtual una sola vez con `python3 -m venv .venv && source .venv/bin/activate && pip install sympy scipy control matplotlib`.

#### Paso 1 · Prepara el entorno de verificación en Python
Guarda el archivo `verificacion.py` dentro de `~/labs/control-1/aurora-control`:

```python
# verificacion.py
import control
import sympy
import scipy

print("sympy:", sympy.__version__)
print("scipy:", scipy.__version__)
print("control:", control.__version__)
```

```bash
cd ~/labs/control-1/aurora-control
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install sympy scipy matplotlib control
python3 verificacion.py
```

#### Resumen
- La ruta sigue una progresión estricta: complejos/Laplace → modelado → respuesta temporal → estabilidad → Bode/Nyquist → compensadores y estados.
- Cada cálculo a mano se contrasta en Python para detectar errores de signo al instante.

#### Ejercicio verificable 1
Básico. ¿Qué herramienta del laboratorio permite contrastar paso a paso tus derivaciones algebraicas de Laplace y respuesta en frecuencia?

<details>
<summary>Ver solución comentada</summary>

Python con las librerías `sympy` (cálculo simbólico exacto), `scipy` y `python-control` dentro de `~/labs/control-1/aurora-control`.

</details>

**Respuesta esperada:** Python con `sympy`, `scipy` y `control`.

#### En el trabajo
En ingeniería de control real (robótica, aeroespacial, electrónica de potencia), validar analíticamente la estabilidad antes de simular en código evita destruir actuadores físicos o saturar plantas reales.

</details>

### Tema 2: Lazo abierto vs lazo cerrado (tu primera intuición de control) · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- diferenciar un sistema en **lazo abierto** (sin sensor ni corrección) de un sistema en **lazo cerrado** (con retroalimentación negativa);
- identificar las cuatro piezas clásicas de un lazo cerrado: referencia, error, controlador y planta;
- explicar con una analogía sencilla por qué la retroalimentación reduce el efecto de perturbaciones externas.

> **Problema real:** Un calentador de agua con temporizador fijo (lazo abierto) calienta siempre 5 minutos sin medir la temperatura: en verano hierve el agua y en invierno queda fría.

> **En palabras sencillas:** Un **lazo abierto** es como caminar hacia una puerta con los ojos vendados contando 10 pasos; si alguien te empuja un poco, te desvías y no te enteras. Un **lazo cerrado** es caminar con los ojos abiertos: miras cuánto te falta (error) y corriges cada paso hasta llegar exactamente a la puerta.

#### Glosario del tema

- **Referencia (\(r\)):** El valor objetivo que deseas alcanzar (por ejemplo, `22 °C` en una habitación o `1.5 m` de nivel en un tanque).
- **Error (\(e = r - y\)):** La diferencia entre lo que quieres (\(r\)) y lo que mide el sensor en este instante (\(y\)).
- **Retroalimentación negativa:** Restar la salida medida a la referencia para corregir el rumbo en sentido opuesto a la desviación.

#### CÓMO FUNCIONA

```mermaid
flowchart LR
  R["Referencia r(t)"] --> Sum["Comparador (e = r - y)"]
  Sum -->|"Error e"| Ctrl["Controlador C(s)"]
  Ctrl -->|"Acción u"| Plant["Planta G(s)"]
  Plant --> Y["Salida y(t)"]
  Y -->|"Sensor (retroalimentación negativa)"| Sum
```

1. **Medición continua:** El sensor lee el valor real de la salida \(y(t)\) (por ejemplo, nivel actual de agua en el tanque).
2. **Cálculo del error:** El comparador calcula \(e(t) = r(t) - y(t)\); si el tanque está por debajo de la meta, el error es positivo.
3. **Acción correctiva:** El controlador traduce ese error en una orden \(u(t)\) sobre la válvula o motor hasta que \(e(t)\) tiende a cero.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en el Tema 1.

#### Paso 1 · Simula un lazo cerrado proporcional en 10 líneas de Python
Crea `lazo_simple.py` dentro de `~/labs/control-1/aurora-control`:

```python
# lazo_simple.py
referencia = 22.0
temp = 15.0
kp = 0.35  # ganancia proporcional

for paso in range(1, 9):
    error = referencia - temp
    temp += kp * error
    print(f"Paso {paso}: temp={temp:.2f} °C | error={error:.2f}")
```

```bash
cd ~/labs/control-1/aurora-control
python3 lazo_simple.py
```

> **Trampa común:** Subir la ganancia proporcional `kp` demasiado (por ejemplo `kp = 2.5`) hace que el sistema se pase de largo en cada paso y oscile cada vez más fuerte hasta volverse **inestable**.

#### Ejercicio verificable 2
Básico. ¿Por qué un sistema en lazo cerrado con retroalimentación negativa tolera mejor las perturbaciones externas (como abrir una ventana fría en una habitación con calefacción) que un sistema en lazo abierto?

<details>
<summary>Ver solución comentada</summary>

Porque el sensor detecta inmediatamente la caída de temperatura, aumenta el error \(e = r - y\) y el controlador incrementa la acción calefactora para compensar la perturbación, mientras el lazo abierto jamás se entera de que cambió la temperatura.

</details>

**Respuesta esperada:** Porque mide la salida real, detecta el error provocado por la perturbación y ajusta automáticamente la acción del controlador para compensarlo.

</details>

> **Hacia dónde vamos:** En el [Módulo 1: Complejos](/curso/control-1/1) continuarás dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (sin empezar en carpetas desconectadas) para avanzar hacia **Números complejos**.
