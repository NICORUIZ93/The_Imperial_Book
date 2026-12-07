# Módulo 0: Orientación y Puerta de Entrada (Control Digital y Moderno)

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** `control-1` (control clásico), `algebra-lineal` (matrices, rango, autovalores) y `senales-sistemas` (Transformada Z).
> - **Resultado verificable:** Diseñar e implementar controladores digitales en plano \(z\), realimentación de estados, observadores, LQR y Filtro de Kalman.
> - **Qué NO cubre (Fuente Única de Verdad):** No re-enseña álgebra matricial (`algebra-lineal`) ni Bode/Nyquist continuo (`control-1`).

**Objetivo:** Módulo 0 de orientación, mapa de dependencias y test diagnóstico de 10 preguntas.

#### Problema de apertura
¿Por qué un PID continuo perfecto en papel oscila cuando lo corres en un microcontrolador a frecuencia de muestreo baja?

#### Marco teórico y modelo mental
Control 2 une el control en tiempo discreto (microcontroladores, plano \(z\)) con el control moderno en espacio de estados (LQR, observadores y Kalman).

**Ficha conceptual (las 5 preguntas clave para Orientación y Puerta de Entrada (Control Digital y Moderno)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Control en tiempo discreto (plano \(z\)) y control moderno en espacio de estados (LQR, observadores, Kalman). |
| **Para qué sirve** | Implementar controladores reales en microcontroladores y controlar sistemas MIMO con estados no medidos. |
| **De dónde sale** | Del muestreo ZOH (\(z = e^{sT_s}\)) y el álgebra lineal de matrices de estado \((A,B,C,D)\). |
| **Por qué se aplica aquí** | Porque los controladores actuales corren en firmware digital y muchas variables internas se estiman. |
| **Cómo se comprueba** | Comprobando polos dentro de \(|z|<1\), rango completo de controlabilidad/observabilidad y simulación con ruido. |


### Tema 1: Orientación y Puerta de Entrada (Control Digital y Moderno) · Fundamentos · 0,5 h

Control 2 une el control en tiempo discreto (microcontroladores, plano \(z\)) con el control moderno en espacio de estados (LQR, observadores y Kalman).

#### Procedimiento y ejemplo resuelto paso a paso

Completa el diagnóstico de 10 preguntas sobre polos/ceros, margen de fase, Transformada Z, matrices y autovalores antes del Módulo 1.

#### Práctica guiada (predice antes de desplegar)
¿Cuál es la condición de estabilidad en el plano \(z\) frente al plano \(s\)?

<details>
<summary>Comprobar predicción</summary>

En el plano \(s\), \(\operatorname{Re}(s) < 0\); en el plano \(z\), los polos deben quedar **dentro del círculo unitario** \(|z| < 1\).

</details>

#### Detecta el error
Un ingeniero usa un modelo continuo sin retención ni periodo de muestreo para programar un lazo lento en MCU.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Aplicación)
Resuelve el caso planteado en *Práctica guiada* para **Orientación y Puerta de Entrada (Control Digital y Moderno)**.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso planteado en *Práctica guiada* para **Orientación y Puerta de Entrada (Control Digital y Moderno)**. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Mapeo al círculo unitario \(|z|<1\), ecuaciones en diferencias o matrices de estado \((A,B,C,D)\).
- **Desarrollo paso a paso:** En el plano \(s\), \(\operatorname{Re}(s) < 0\); en el plano \(z\), los polos deben quedar **dentro del círculo unitario** \(|z| < 1\).
- **Comprobación:** Verifica autovalores estables y dimensiones consistentes de matrices.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico **Orientación y Puerta de Entrada (Control Digital y Moderno)** sin confundir dominio continuo y discreto? — Si fallas, relee *Marco teórico*.
2. **Criterio 2:** ¿Reproduje el ejemplo paso a paso? — Si fallas, repite el *Procedimiento*.
3. **Criterio 3:** ¿Corregí el error típico? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Orientación y Puerta de Entrada (Control Digital y Moderno)** consolidado, avanzas al siguiente bloque de Control Digital y Moderno.
