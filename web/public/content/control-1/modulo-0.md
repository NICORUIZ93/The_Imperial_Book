# Módulo 0: Cómo estudiar Control 1

## Antes de comenzar (sin requisitos ocultos)

- Solo necesitas cuaderno/lápiz (o calculadora científica) y conocimientos básicos de álgebra y derivadas (si quieres repasarlos, tienes el curso [Cálculo](/curso/calculo/0)).
- Opcional y recomendado para verificar tus cálculos a mano: **Python 3** con `sympy`, `scipy` y `control` instalados en un entorno virtual.
- En la Capa 2 del Tema 1 crearemos juntos tu carpeta viva `~/labs/control-1/aurora-control` para guardar tus scripts de verificación y ejercicios resueltos.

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

**Problema real:** Un estudiante memoriza fórmulas aisladas de overshoot y margen de fase la noche anterior al examen, pero en el primer ejercicio cambia la topología del lazo y no sabe de dónde salió cada término ni cómo verificar si su respuesta tiene sentido físico.

**Modelo mental:** Control 1 es como aprender a conducir un automóvil en montaña: primero entiendes las variables físicas (posición y velocidad en el tiempo), luego el tablero simplificado (plano `s` y Laplace) y al final ajustas los controles (PID, compensadores, estados) para que el auto responda rápido sin salirse de la curva.

#### Conceptos clave
- **función de transferencia:** Cociente algebraico \(G(s) = Y(s)/U(s)\) entre la transformada de Laplace de la salida y la de la entrada con condiciones iniciales nulas.
- **Dónde se rompe la comparación:** Solo aplica de forma exacta a sistemas lineales e invariantes en el tiempo (LTI) alrededor de un punto de operación; para sistemas no lineales primero debes linealizar (Módulo 9).

#### CÓMO FUNCIONA

Cada módulo combina tres niveles de comprobación para no memorizar a ciegas:
1. **Intuición física y modelo mental:** entender qué hace físicamente un polo, un cero o una retroalimentación negativa.
2. **Derivación paso a paso:** deducir la ecuación a mano en Capa 1 antes de usar atajos.
3. **Verificación simbólica y numérica:** confirmar con Python (`sympy` / `python-control`) en Capa 2 que polos, ganancia y gráficas coinciden con tu resultado manual.

> **Trampa común:** No saltes directamente al Módulo 19 (Compensadores) o al 23 (Nyquist) sin dominar polos en el plano `s` (Módulo 16) y Bode (Módulo 20): el ángulo de fase solo tiene sentido cuando sabes leer los polos en frecuencia.

#### Checkpoint 1.1
¿Qué módulo debes estudiar justo antes del criterio de Nyquist (Módulo 23) y los compensadores en frecuencia (Módulo 24)?

Respuesta: El Módulo 20 (Respuesta en frecuencia y diagramas de Bode).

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

**Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 0 — Prepara tu carpeta de verificación de Control 1 (solo la primera vez)

```bash
mkdir -p ~/labs/control-1/aurora-control && cd ~/labs/control-1/aurora-control
python3 --version
```

**Nota:** Si deseas ejecutar las comprobaciones simbólicas y gráficas en Python, prepara un entorno virtual una sola vez con `python3 -m venv .venv && source .venv/bin/activate && pip install sympy scipy control matplotlib`.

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

**Problema real:** Un calentador de agua con temporizador fijo (lazo abierto) calienta siempre 5 minutos sin medir la temperatura: en verano hierve el agua y en invierno queda fría.

#### Conceptos clave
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

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Cómo estudiar Control 1** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Cómo estudiar Control 1** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Cómo estudiar Control 1** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.

</details>
