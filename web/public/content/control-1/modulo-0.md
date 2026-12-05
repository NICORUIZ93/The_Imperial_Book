# Módulo 0: Cómo estudiar Control 1

Este curso va desde los números complejos hasta el diseño en frecuencia, en espacio de estados y por el método algebraico. Cada fórmula viene con su demostración paso a paso, y cada tema con ejemplos resueltos que empiezan muy simples y llegan a nivel parcial. Está pensado para Control 1 de Ingeniería.

**Al terminar este módulo sabrás:**

- Cómo está armado cada capítulo y cómo estudiarlo.
- Qué capítulo cubre cada punto de los parciales.
- En qué orden estudiar y en qué libros contrastar cada tema.

## Mapa de la ruta

«Control 1 — Sistemas de control desde cero» tiene 29 módulos en 4 etapas. La tabla sigue el orden de estudio: Bode (20) va antes de Nyquist (23) y de los compensadores (19 y 24), y los exámenes van al final. Usa la tabla para saltar a un módulo concreto.

```mermaid
flowchart LR
    E0["Fundamentos<br/>módulos 0–5"]
    E1["Aplicación<br/>módulos 6–7, 10–12 y 14"]
    E2["Integración<br/>módulos 8, 13 y 15–28"]
    E3["Experto<br/>módulo 9"]
    E0 --> E1
    E1 --> E2
    E2 --> E3
```

| Módulo | Etapa | Qué aprendes |
|---|---|---|
| 0 | Fundamentos | [Cómo estudiar Control 1](/curso/control-1/0) |
| 1 | Fundamentos | [Números complejos](/curso/control-1/1) |
| 2 | Fundamentos | [Transformada de Laplace](/curso/control-1/2) |
| 3 | Fundamentos | [Transformada inversa](/curso/control-1/3) |
| 4 | Fundamentos | [Ecuaciones diferenciales y función de transferencia](/curso/control-1/4) |
| 5 | Fundamentos | [Sistemas de control y diagramas de bloques](/curso/control-1/5) |
| 6 | Aplicación | [Reducción de diagramas de bloques y regla de Mason](/curso/control-1/6) |
| 7 | Aplicación | [Circuitos y amplificadores operacionales](/curso/control-1/7) |
| 8 | Integración | [Modelado de sistemas físicos](/curso/control-1/8) |
| 9 | Experto | [Linealización](/curso/control-1/9) |
| 10 | Aplicación | [Introducción al espacio de estados](/curso/control-1/10) |
| 11 | Aplicación | [Sistemas de primer orden y retardo](/curso/control-1/11) |
| 12 | Aplicación | [Sistemas de segundo orden](/curso/control-1/12) |
| 13 | Integración | [Polos dominantes, polos adicionales y ceros](/curso/control-1/13) |
| 14 | Aplicación | [Error en estado estacionario](/curso/control-1/14) |
| 15 | Integración | [Estabilidad y criterio de Routh-Hurwitz](/curso/control-1/15) |
| 16 | Integración | [Plano s, estabilidad y zona de diseño](/curso/control-1/16) |
| 17 | Integración | [Lugar geométrico de las raíces](/curso/control-1/17) |
| 18 | Integración | [Acciones básicas de control: P, I, D](/curso/control-1/18) |
| 20 | Integración | [Respuesta en frecuencia y diagramas de Bode](/curso/control-1/20) |
| 23 | Integración | [Criterio de Nyquist](/curso/control-1/23) |
| 19 | Integración | [Compensadores de adelanto y atraso](/curso/control-1/19) |
| 24 | Integración | [Compensación en el dominio de la frecuencia](/curso/control-1/24) |
| 25 | Integración | [Controlabilidad, observabilidad y ubicación de polos](/curso/control-1/25) |
| 26 | Integración | [Observadores de estado](/curso/control-1/26) |
| 27 | Integración | [Método algebraico de diseño](/curso/control-1/27) |
| 21 | Integración | [Parciales resueltos](/curso/control-1/21) |
| 22 | Integración | [Simulacro y formulario](/curso/control-1/22) |
| 28 | Integración | [Simulacro de examen final](/curso/control-1/28) |

> **De dónde venimos:** Empiezas desde cero absoluto en el proyecto **Control del nivel de un tanque**. Crea tu espacio de trabajo con `mkdir -p ~/labs/control-1/m0 && cd ~/labs/control-1/m0` (herramientas base: Cuaderno, Calculadora); cada tema siguiente evoluciona paso a paso sobre este mismo laboratorio.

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

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque** · Carpeta `~/labs/control-1/m0` · Archivo/entorno `academia-labs/control-1/verificacion.py` · Estado previo: arrancas limpio en `~/labs/control-1/m0` tras completar la preparación inicial del capítulo · Ejecución: `cd academia-labs/control-1`.


#### Paso 1 · Prepara el entorno de verificación en Python
```python
# academia-labs/control-1/verificacion.py
import control
import sympy
import scipy

print("sympy:", sympy.__version__)
print("scipy:", scipy.__version__)
print("control:", control.__version__)
```

```bash
cd academia-labs/control-1
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install sympy scipy matplotlib control
python3 verificacion.py
```

#### Resumen
- La ruta sigue una progresión estricta: complejos/Laplace → modelado → respuesta temporal → estabilidad → Bode/Nyquist → compensadores y estados.
- Cada cálculo a mano se contrasta en Python para detectar errores de signo al instante.

#### Ejercicio verificable 1
Básico. ¿Qué módulo de esta ruta enseña linealización de sistemas no lineales alrededor de un punto de equilibrio?

<details>
<summary>Ver solución comentada</summary>

El **Módulo 9** (etapa Experto) cubre la linealización mediante expansión de Taylor alrededor del punto de equilibrio antes de aplicar herramientas LTI.

</details>

**Respuesta esperada:** Módulo 9

#### En el trabajo
En ingeniería de control real (robótica, aeroespacial, electrónica de potencia), validar analíticamente la estabilidad antes de simular en código evita destruir actuadores físicos o saturar plantas reales.

</details>

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Plan de estudio personal con los módulos ordenados* en `~/labs/control-1/m0`. En el [Módulo 1: Complejos](/curso/control-1/1) tomarás exactamente esta base para construir **Números complejos**.
