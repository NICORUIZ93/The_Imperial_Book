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

- **Regla aplicada y por qué:** Mapeo exponencial \(z = e^{sT_s}\) entre el plano \(s\) y el plano \(z\).
- **Desarrollo paso a paso:** En el plano \(s\), \(\operatorname{Re}(s) < 0\); al aplicar \(|z| = |e^{(\sigma+j\omega)T_s}| = e^{\sigma T_s}\), los polos estables (\(\sigma < 0\)) quedan **dentro del círculo unitario** \(|z| < 1\).
- **Comprobación:** Si \(\sigma = 0\), \(|z|=1\) (estabilidad marginal); si \(\sigma > 0\), \(|z|>1\) (inestable). \(\checkmark\)

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico **Orientación y Puerta de Entrada (Control Digital y Moderno)** sin confundir dominio continuo y discreto? — Si fallas, relee *Marco teórico*.
2. **Criterio 2:** ¿Reproduje el ejemplo paso a paso? — Si fallas, repite el *Procedimiento*.
3. **Criterio 3:** ¿Corregí el error típico? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Orientación y Puerta de Entrada (Control Digital y Moderno)** consolidado, avanzas al siguiente bloque de Control Digital y Moderno.
