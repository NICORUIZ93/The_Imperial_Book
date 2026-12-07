# Módulo 1: Muestreo, retención ZOH y función de transferencia discreta G(z)

**Objetivo:** Relación \(z = e^{sT_s}\), retenedor de orden cero (ZOH) y obtención exacta de \(G(z)\).

#### Problema de apertura
Calcula \(G(z)\) con ZOH para una planta integradora \(G_p(s) = 1/s\) con periodo \(T_s\).

#### Marco teórico y modelo mental
Un DAC mantiene constante cada muestra durante un periodo \(T_s\) mediante un retenedor de orden cero \(G_{\text{ZOH}}(s) = \frac{1-e^{-T_s s}}{s}\). El ZOH introduce un retardo promedio de \(T_s/2\) que reduce el margen de fase.

**Ficha conceptual (las 5 preguntas clave para Muestreo, retención ZOH y función de transferencia discreta G(z)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Control en tiempo discreto (plano \(z\)) y control moderno en espacio de estados (LQR, observadores, Kalman). |
| **Para qué sirve** | Implementar controladores reales en microcontroladores y controlar sistemas MIMO con estados no medidos. |
| **De dónde sale** | Del muestreo ZOH (\(z = e^{sT_s}\)) y el álgebra lineal de matrices de estado \((A,B,C,D)\). |
| **Por qué se aplica aquí** | Porque los controladores actuales corren en firmware digital y muchas variables internas se estiman. |
| **Cómo se comprueba** | Comprobando polos dentro de \(|z|<1\), rango completo de controlabilidad/observabilidad y simulación con ruido. |


### Tema 1: Muestreo, retención ZOH y función de transferencia discreta G(z) · Fundamentos · 2,5 h

Un DAC mantiene constante cada muestra durante un periodo \(T_s\) mediante un retenedor de orden cero \(G_{\text{ZOH}}(s) = \frac{1-e^{-T_s s}}{s}\). El ZOH introduce un retardo promedio de \(T_s/2\) que reduce el margen de fase.

![Esquema de Control Digital y Moderno](/content/figures/fundamentos/gap-control2.svg)

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** \(G(z) = (1 - z^{-1})\mathcal{Z}\{\mathcal{L}^{-1}\{G_p(s)/s\}\}\). **Paso 2:** \(\mathcal{L}^{-1}\{1/s^2\} = t \implies G(z) = (1-z^{-1})\frac{T_s z}{(z-1)^2} = \mathbf{\frac{T_s}{z-1}}\).

#### Práctica guiada (predice antes de desplegar)
¿A qué punto del plano \(z\) se mapea un polo continuo en \(s = -2\) con \(T_s = 0.1\,\text{s}\)?

<details>
<summary>Comprobar predicción</summary>

\(z = e^{-2(0.1)} = e^{-0.2} \approx 0.8187\).

</details>

#### Detecta el error
Un estudiante aplica la Transformada Z directa a \(G_p(s)\) olvidando el factor del ZOH \((1 - z^{-1})/s\).

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Aplicación)
Resuelve el caso planteado en *Práctica guiada* para **Muestreo, retención ZOH y función de transferencia discreta G(z)**.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso planteado en *Práctica guiada* para **Muestreo, retención ZOH y función de transferencia discreta G(z)**. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Mapeo al círculo unitario \(|z|<1\), ecuaciones en diferencias o matrices de estado \((A,B,C,D)\).
- **Desarrollo paso a paso:** \(z = e^{-2(0.1)} = e^{-0.2} \approx 0.8187\).
- **Comprobación:** Verifica autovalores estables y dimensiones consistentes de matrices.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico **Muestreo, retención ZOH y función de transferencia discreta G(z)** sin confundir dominio continuo y discreto? — Si fallas, relee *Marco teórico*.
2. **Criterio 2:** ¿Reproduje el ejemplo paso a paso? — Si fallas, repite el *Procedimiento*.
3. **Criterio 3:** ¿Corregí el error típico? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Muestreo, retención ZOH y función de transferencia discreta G(z)** consolidado, avanzas al siguiente bloque de Control Digital y Moderno.
