# Módulo 0: Orientación y Puerta de Entrada

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** `matematicas-base` (álgebra básica, Pitágoras y ángulos).
> - **Resultado verificable:** Operar radianes, ondas senoidales (amplitud, frecuencia y fase), identidades trigonométricas y cónicas en el plano.
> - **Qué NO cubre (Fuente Única de Verdad):** No cubre cálculo integral trigonométrico (`calculo`) ni fasores complejos avanzados (`circuitos-electronica`).

**Objetivo:** Módulo 0 de orientación y test diagnóstico de 10 preguntas sobre triángulos y álgebra.

### Instalación del entorno desde cero (Windows, macOS y Linux)
- **Windows / macOS / Linux:** calculadora científica en modo RAD o Python `math`.

#### Problema de apertura
¿Por qué las calculadoras fallan ejercicios de cálculo y señales si quedan en grados (DEG) en vez de radianes (RAD)?

#### Marco teórico y modelo mental
La trigonometría conecta ángulos con longitudes y oscilaciones periódicas; sin radianes y desfases es imposible analizar circuitos AC o series de Fourier.

**Ficha conceptual (las 5 preguntas clave para Orientación y Puerta de Entrada):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Principio técnico y modelo cuantitativo del módulo aplicado a sistemas físicos o industriales. |
| **Para qué sirve** | Resolver problemas de dimensionamiento, análisis y diagnóstico con criterios verificables. |
| **De dónde sale** | De leyes físicas de conservación, normas técnicas (ISA/IEC) y modelos matemáticos validados. |
| **Por qué se aplica aquí** | Porque garantiza que el diseño opere dentro de márgenes seguros sin depender de prueba y error. |
| **Cómo se comprueba** | Contrastando unidades del SI, casos extremos y límites nominales de operación. |


### Tema 1: Orientación y Puerta de Entrada · Fundamentos · 0,5 h

La trigonometría conecta ángulos con longitudes y oscilaciones periódicas; sin radianes y desfases es imposible analizar circuitos AC o series de Fourier.

#### Procedimiento y ejemplo resuelto paso a paso

Completa el diagnóstico de 10 preguntas sobre Pitágoras, triángulos rectángulos y proporciones antes de pasar al Módulo 1.

#### Práctica guiada (predice antes de desplegar)
¿Cuántos radianes equivalen a una vuelta completa de \(360^\circ\)?

<details>
<summary>Comprobar predicción</summary>

\(2\pi\,\text{rad}\).

</details>

#### Detecta el error
Un estudiante evalúa \(\frac{d}{dx}\sin(x)\) en grados olvidando el factor \(\pi/180\).

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Orientación y Puerta de Entrada** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Orientación y Puerta de Entrada** justificando cada paso. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En un BJT en región activa, la unión base-emisor está en directa (\(V_{BE} \approx 0.7\,\text{V}\)) y la corriente de colector es controlada por la base: \(I_C = \beta I_B\), con \(I_E = I_C + I_B\). Si al resolver resulta \(V_{CE} < V_{CE,\text{sat}} \approx 0.2\,\text{V}\), el transistor entra en saturación.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** \(2\pi\,\text{rad}\).
- **Comprobación:** Comprueba que \(I_B > 0\) y que \(V_{CE} > 0.2\,\text{V}\) (activa) o \(I_C < \beta I_B\) (saturación).

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un estudiante evalúa \(\frac{d}{dx}\sin(x)\) en grados olvidando el factor \(\pi/180\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un estudiante evalúa \(\frac{d}{dx}\sin(x)\) en grados olvidando el factor \(\pi/180\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Orientación y Puerta de Entrada** y aplica la regla correcta.
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Orientación y Puerta de Entrada** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Orientación y Puerta de Entrada** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
