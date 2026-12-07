# Módulo 3: Discretización (Euler, Tustin) y PID digital con Anti-Windup

**Objetivo:** Aproximación hacia atrás, transformación bilineal de Tustin y algoritmo PID incremental/posicional con anti-windup.

#### Problema de apertura
Convierte un integrador \(K_i / s\) a ecuación en diferencias con Euler hacia atrás.

#### Marco teórico y modelo mental
La transformación bilineal (Tustin) \(s \approx \frac{2}{T_s}\frac{z-1}{z+1}\) mapea todo el semiplano izquierdo estable en el interior exacto del círculo unitario.

**Ficha conceptual (las 5 preguntas clave para Discretización (Euler, Tustin) y PID digital con Anti-Windup):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Control en tiempo discreto (plano \(z\)) y control moderno en espacio de estados (LQR, observadores, Kalman). |
| **Para qué sirve** | Implementar controladores reales en microcontroladores y controlar sistemas MIMO con estados no medidos. |
| **De dónde sale** | Del muestreo ZOH (\(z = e^{sT_s}\)) y el álgebra lineal de matrices de estado \((A,B,C,D)\). |
| **Por qué se aplica aquí** | Porque los controladores actuales corren en firmware digital y muchas variables internas se estiman. |
| **Cómo se comprueba** | Comprobando polos dentro de \(|z|<1\), rango completo de controlabilidad/observabilidad y simulación con ruido. |


### Tema 1: Discretización (Euler, Tustin) y PID digital con Anti-Windup · Aplicación · 2,5 h

La transformación bilineal (Tustin) \(s \approx \frac{2}{T_s}\frac{z-1}{z+1}\) mapea todo el semiplano izquierdo estable en el interior exacto del círculo unitario.

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** Sustituye \(s \approx \frac{1 - z^{-1}}{T_s}\). **Paso 2:** \(U(z)/E(z) = \frac{K_i T_s}{1 - z^{-1}} \implies u[k] = u[k-1] + K_i T_s e[k]\).

#### Práctica guiada (predice antes de desplegar)
¿Por qué se congela la suma integral (*clamping*) cuando el actuador alcanza saturación?

<details>
<summary>Comprobar predicción</summary>

Para evitar *windup integral*, impidiendo que el integrador acumule error inútil durante la saturación.

</details>

#### Detecta el error
Un desarrollador cambia \(T_s\) en firmware sin reescalar los coeficientes integral y derivativo.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Aplicación)
Resuelve el caso planteado en *Práctica guiada* para **Discretización (Euler, Tustin) y PID digital con Anti-Windup**.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso planteado en *Práctica guiada* para **Discretización (Euler, Tustin) y PID digital con Anti-Windup**. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Mapeo al círculo unitario \(|z|<1\), ecuaciones en diferencias o matrices de estado \((A,B,C,D)\).
- **Desarrollo paso a paso:** Para evitar *windup integral*, impidiendo que el integrador acumule error inútil durante la saturación.
- **Comprobación:** Verifica autovalores estables y dimensiones consistentes de matrices.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico **Discretización (Euler, Tustin) y PID digital con Anti-Windup** sin confundir dominio continuo y discreto? — Si fallas, relee *Marco teórico*.
2. **Criterio 2:** ¿Reproduje el ejemplo paso a paso? — Si fallas, repite el *Procedimiento*.
3. **Criterio 3:** ¿Corregí el error típico? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Discretización (Euler, Tustin) y PID digital con Anti-Windup** consolidado, avanzas al siguiente bloque de Control Digital y Moderno.
