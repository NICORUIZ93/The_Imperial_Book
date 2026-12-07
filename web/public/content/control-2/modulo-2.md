# Módulo 2: Estabilidad en el plano z y Criterio de Jury

**Objetivo:** Mapeo de amortiguamiento y rapidez al plano \(z\) y prueba algebraica de estabilidad de Jury.

#### Problema de apertura
Verifica la estabilidad de \(P(z) = z^2 - 1.2z + 0.35 = 0\).

#### Marco teórico y modelo mental
Los polos con \(|z| < 1\) decaen a cero; si \(|z| = 1\) oscilan sostenidamente; si \(z\) es real negativo alternan signo en cada muestra.

**Ficha conceptual (las 5 preguntas clave para Estabilidad en el plano z y Criterio de Jury):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Control en tiempo discreto (plano \(z\)) y control moderno en espacio de estados (LQR, observadores, Kalman). |
| **Para qué sirve** | Implementar controladores reales en microcontroladores y controlar sistemas MIMO con estados no medidos. |
| **De dónde sale** | Del muestreo ZOH (\(z = e^{sT_s}\)) y el álgebra lineal de matrices de estado \((A,B,C,D)\). |
| **Por qué se aplica aquí** | Porque los controladores actuales corren en firmware digital y muchas variables internas se estiman. |
| **Cómo se comprueba** | Comprobando polos dentro de \(|z|<1\), rango completo de controlabilidad/observabilidad y simulación con ruido. |


### Tema 1: Estabilidad en el plano z y Criterio de Jury · Aplicación · 2 h

Los polos con \(|z| < 1\) decaen a cero; si \(|z| = 1\) oscilan sostenidamente; si \(z\) es real negativo alternan signo en cada muestra.

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** Para grado 2, Jury exige \(P(1)>0\), \(P(-1)>0\) y \(|a_0| < a_2\). **Paso 2:** \(P(1)=0.15>0\), \(P(-1)=2.55>0\), \(|0.35|<1\). **Resultado:** Estable (raíces \(0.5\) y \(0.7\)).

#### Práctica guiada (predice antes de desplegar)
¿Qué ocurre en el tiempo si un polo discreto está en \(z = -0.8\)?

<details>
<summary>Comprobar predicción</summary>

Oscila alternando signo cada muestra (frecuencia de Nyquist) mientras decae como \((-0.8)^k\).

</details>

#### Detecta el error
Un alumno aplica el criterio de Routh-Hurwitz directamente sobre un polinomio en \(z\) sin transformación bilineal.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Aplicación)
Resuelve el caso planteado en *Práctica guiada* para **Estabilidad en el plano z y Criterio de Jury**.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso planteado en *Práctica guiada* para **Estabilidad en el plano z y Criterio de Jury**. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Mapeo al círculo unitario \(|z|<1\), ecuaciones en diferencias o matrices de estado \((A,B,C,D)\).
- **Desarrollo paso a paso:** Oscila alternando signo cada muestra (frecuencia de Nyquist) mientras decae como \((-0.8)^k\).
- **Comprobación:** Verifica autovalores estables y dimensiones consistentes de matrices.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico **Estabilidad en el plano z y Criterio de Jury** sin confundir dominio continuo y discreto? — Si fallas, relee *Marco teórico*.
2. **Criterio 2:** ¿Reproduje el ejemplo paso a paso? — Si fallas, repite el *Procedimiento*.
3. **Criterio 3:** ¿Corregí el error típico? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Estabilidad en el plano z y Criterio de Jury** consolidado, avanzas al siguiente bloque de Control Digital y Moderno.
