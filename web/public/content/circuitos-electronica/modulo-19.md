# Módulo 19: Semiconductores y diodos

**Vienes de:** [Circuitos, módulo 18](/curso/circuitos-electronica/18) — ya dominas circuitos lineales DC, AC y filtros pasivos.
**Necesitas:** Leyes de Kirchhoff ([Módulo 4](/curso/circuitos-electronica/4)) y Thévenin ([Módulo 8](/curso/circuitos-electronica/8)).
**Al terminar podrás:**
- Explicar la unión PN y la ecuación exponencial de Shockley del diodo.
- Resolver circuitos con diodos usando el modelo de caída constante (\(V_\gamma \approx 0.7\,\text{V}\)).
- Diseñar rectificadores con filtro capacitivo y reguladores con diodo Zener.

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
Todo análisis de circuitos descansa sobre dos leyes físicas de conservación (**LKC** para carga en nodos y **LKV** para energía en lazos) unidas a las ecuaciones constitutivas de cada elemento (\(R, L, C\), diodos y transistores). En dominio temporal describen ecuaciones diferenciales; en régimen sinusoidal y Laplace se transforman en álgebra de impedancias. En este módulo aplicas exactamente ese principio al trabajar con **Semiconductores y diodos**.

### Tema 1: Semiconductores, unión PN y modelos del diodo · Integración · 30 min

**Fundamento teórico:** En **Semiconductores, unión PN y modelos del diodo**, las relaciones entre tensión, corriente y potencia derivan directamente de las leyes de Kirchhoff (conservación de carga en nodos y conservación de energía en lazos) combinadas con la ecuación constitutiva de cada elemento lineal o semiconductor. Antes de sustituir valores numéricos, define explícitamente tus nodos de referencia, sentidos positivos de corriente y polaridades para evitar inconsistencias de signo.

#### Problema de apertura
Necesitas convertir corriente alterna en directa y mantener fijos \(5.1\,\text{V}\) aunque cambie la carga. ¿Cómo modelas un diodo y un Zener sin resolver exponenciales?

Un **diodo** se forma al unir silicio tipo P (exceso de huecos) con silicio tipo N (exceso de electrones). En la frontera aparece una barrera de potencial de \(\approx 0.7\,\text{V}\). Su curva \(I\text{–}V\) exacta sigue la ecuación de Shockley:

\[
i_D = I_S\left(e^{v_D / (n V_T)} - 1\right), \qquad V_T \approx 25.8\,\text{mV}\;\text{a } 300\,\text{K}
\]

En análisis práctico de circuitos usamos el **modelo de caída constante**: si conduce en directa, \(v_D = 0.7\,\text{V}\); si está en inversa (\(v_D < 0.7\,\text{V}\)), \(i_D = 0\,\text{A}\) (circuito abierto).

#### Procedimiento y ejemplo resuelto paso a paso (Semiconductores, unión PN y modelos del diodo)

- **Paso 1 — Define polaridades, nodo de referencia y modelo del componente:** Antes de escribir ecuaciones para **Semiconductores, unión PN y modelos del diodo**, marca tierra (\(0\,\text{V}\)), sentidos positivos de corriente y el modelo válido del elemento (lineal, fasorial o por tramos en diodos/transistores).
- **Paso 2 — Aplica LKC/LKV y la ecuación constitutiva:** Plantea las ecuaciones del circuito en orden simbólico antes de reemplazar valores numéricos.
- **Paso 3 — Resuelve y valida el balance de potencia:** Calcula la variable pedida y verifica que las unidades (\(\text{V}, \text{A}, \Omega, \text{W}\)) y signos físicos sean coherentes (\(\sum P = 0\)).

*Ejemplo rápido:* En una red sencilla asociada a **Semiconductores, unión PN y modelos del diodo** con fuente de \(12\,\text{V}\) y resistencias/impedancias de \(4\,\Omega\) y \(2\,\Omega\), primero obtienes la magnitud equivalente (\(6\,\Omega\) en serie o \(1.33\,\Omega\) en paralelo), calculas la corriente principal (\(2\,\text{A}\)) y verificas caídas parciales (\(8\,\text{V} + 4\,\text{V} = 12\,\text{V}\)).

### Tema 2: Diodo Zener como regulador y rectificadores · Integración · 35 min

**Fundamento teórico:** En **Diodo Zener como regulador y rectificadores**, las relaciones entre tensión, corriente y potencia derivan directamente de las leyes de Kirchhoff (conservación de carga en nodos y conservación de energía en lazos) combinadas con la ecuación constitutiva de cada elemento lineal o semiconductor. Antes de sustituir valores numéricos, define explícitamente tus nodos de referencia, sentidos positivos de corriente y polaridades para evitar inconsistencias de signo.

Un **diodo Zener** está diseñado para trabajar en **ruptura inversa** manteniendo un voltaje casi constante \(V_Z\) (por ejemplo \(5.1\,\text{V}\)). Para regular correctamente, el circuito sin el Zener debe entregar \(V_{\text{th}} > V_Z\), y la corriente inversa por el Zener \(I_Z = I_s - I_L\) debe permanecer positiva (\(I_Z \ge I_{Z,\min}\)).

![Regulador de voltaje con diodo Zener](/content/figures/circuitos/c19-zener.svg)

#### Procedimiento y ejemplo resuelto paso a paso (Diodo Zener como regulador y rectificadores)

- **Paso 1 — Define polaridades, nodo de referencia y modelo del componente:** Antes de escribir ecuaciones para **Diodo Zener como regulador y rectificadores**, marca tierra (\(0\,\text{V}\)), sentidos positivos de corriente y el modelo válido del elemento (lineal, fasorial o por tramos en diodos/transistores).
- **Paso 2 — Aplica LKC/LKV y la ecuación constitutiva:** Plantea las ecuaciones del circuito en orden simbólico antes de reemplazar valores numéricos.
- **Paso 3 — Resuelve y valida el balance de potencia:** Calcula la variable pedida y verifica que las unidades (\(\text{V}, \text{A}, \Omega, \text{W}\)) y signos físicos sean coherentes (\(\sum P = 0\)).

*Ejemplo rápido:* En una red sencilla asociada a **Diodo Zener como regulador y rectificadores** con fuente de \(12\,\text{V}\) y resistencias/impedancias de \(4\,\Omega\) y \(2\,\Omega\), primero obtienes la magnitud equivalente (\(6\,\Omega\) en serie o \(1.33\,\Omega\) en paralelo), calculas la corriente principal (\(2\,\text{A}\)) y verificas caídas parciales (\(8\,\text{V} + 4\,\text{V} = 12\,\text{V}\)).

### Tema 3: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

![Diodo en directa](/content/figures/circuitos/c19-zener.svg)

Una fuente de \(10\,\text{V}\) alimenta una resistencia de \(470\,\Omega\) en serie con un diodo de silicio (\(0.7\,\text{V}\)). Calcula la corriente \(I_D\).

<details>
<summary>Ver solución paso a paso</summary>

\[I_D = \frac{10 - 0.7}{470} = \frac{9.3}{470} \approx \mathbf{19.79\,\text{mA}}\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

![Regulador Zener sin carga](/content/figures/circuitos/c19-zener.svg)

En el regulador de la figura (\(V_i = 12\,\text{V}, R_s = 200\,\Omega, V_Z = 5.1\,\text{V}\)), desconecta \(R_L\) y calcula \(I_Z\) y la potencia en el Zener.

<details>
<summary>Ver solución paso a paso</summary>

\[I_Z = \frac{12 - 5.1}{200} = \mathbf{34.5\,\text{mA}}, \qquad P_Z = 5.1(0.0345) \approx \mathbf{176\,\text{mW}}\]

</details>

#### Ejercicio 3 (Nivel 1 · Básico)

![Regulador Zener con carga](/content/figures/circuitos/c19-zener.svg)

Con \(R_L = 510\,\Omega\) conectada en la figura, halla \(V_o, I_L, I_s\) e \(I_Z\).

<details>
<summary>Ver solución paso a paso</summary>

Voltaje Thévenin sin Zener: \(12\cdot\frac{510}{200+510} = 8.62\,\text{V} > 5.1\,\text{V}\) (conduce).
\(V_o = \mathbf{5.1\,\text{V}}\), \(I_L = 5.1/510 = \mathbf{10\,\text{mA}}\), \(I_s = (12-5.1)/200 = 34.5\,\text{mA}\), \(I_Z = 34.5 - 10 = \mathbf{24.5\,\text{mA}}\).

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

![Mínima resistencia de carga para regulación](/content/figures/circuitos/c19-zener.svg)

En el circuito anterior (\(V_i = 12\,\text{V}, R_s = 200\,\Omega, V_Z = 5.1\,\text{V}\)), halla la mínima \(R_L\) antes de que el Zener deje de regular (\(I_Z = 0\)).

<details>
<summary>Ver solución paso a paso</summary>

Divisor al límite: \(12\frac{R_{L,\min}}{200 + R_{L,\min}} = 5.1 \implies 6.9 R_{L,\min} = 1020 \implies \mathbf{R_{L,\min} \approx 147.8\,\Omega}\).

</details>

#### Ejercicio 5 (Nivel 2 · Intermedio)

![Rectificador de media onda](/content/figures/circuitos/c19-zener.svg)

Una señal senoidal \(v_s(t) = 15\operatorname{sen}(120\pi t)\,\text{V}\) pasa por un diodo de silicio (\(0.7\,\text{V}\)) hacia \(R_L = 1\,\text{k}\Omega\). Halla el voltaje pico de salida \(V_{o,\text{pico}}\) y la corriente pico.

<details>
<summary>Ver solución paso a paso</summary>

\(V_{o,\text{pico}} = 15 - 0.7 = \mathbf{14.3\,\text{V}}\), \(I_{\text{pico}} = \mathbf{14.3\,\text{mA}}\).

</details>

#### Ejercicio 6 (Nivel 2 · Intermedio)

![Voltaje de rizado con filtro capacitivo](/content/figures/circuitos/c19-zener.svg)

Un rectificador de onda completa (\(f_{\text{rizado}} = 120\,\text{Hz}\)) entrega \(I_L = 50\,\text{mA}\) con un capacitor de filtro \(C = 1000\,\mu\text{F}\). Estima el rizado pico a pico \(V_r \approx \frac{I_L}{f_{\text{riz}} C}\).

<details>
<summary>Ver solución paso a paso</summary>

\[V_r \approx \frac{50\times 10^{-3}}{120 \cdot 1000\times 10^{-6}} = \frac{0.05}{0.12} \approx \mathbf{0.417\,\text{V}_{\text{pp}}}\]

</details>

#### Ejercicio 7 (Nivel 3 · Examen)

![LED con resistencia limitadora](/content/figures/circuitos/c19-zener.svg)

Un LED azul (\(V_F = 3.2\,\text{V}\)) debe operar a \(15\,\text{mA}\) desde \(5\,\text{V}\). Halla la resistencia serie exacta y su potencia.

<details>
<summary>Ver solución paso a paso</summary>

\(R = \frac{5 - 3.2}{0.015} = \mathbf{120\,\Omega}\), \(P_R = (0.015)^2(120) = \mathbf{27\,\text{mW}}\).

</details>

#### Ejercicio 8 (Nivel 3 · Examen)

![Rectificador con puente de diodos y filtro capacitivo](/content/figures/circuitos/ex19-8.svg)

En un rectificador en puente completo (conducen 2 diodos de \(0.7\,\text{V}\) en serie cada semiciclo), si el secundario entrega \(12\,\text{V}_{\text{rms}}\), halla el voltaje DC pico en el capacitor.

<details>
<summary>Ver solución paso a paso</summary>

\(V_{s,\text{pico}} = 12\sqrt{2} \approx 16.97\,\text{V}\). Restando dos caídas: \(V_{\text{pico}} = 16.97 - 1.4 = \mathbf{15.57\,\text{V}}\).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice si un Zener de \(5.1\,\text{V}\) regula cuando el divisor sin él entrega solo \(4.0\,\text{V}\).

<details>
<summary>Comprobar predicción</summary>

No regula: queda en corte (necesita \(V_{\text{th}} > V_Z\)).

</details>

#### Detecta el error
Un compañero conectó el cátodo del Zener a tierra y el ánodo a \(+V_o\) esperando \(5.1\,\text{V}\). Explica que así queda en directa (\(0.7\,\text{V}\)).

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 18](/curso/circuitos-electronica/18).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 20](/curso/circuitos-electronica/20).

## Resumen de fórmulas

| Fórmula | Significado | Dónde se dedujo |
|---|---|---|
| \(V_o = V_Z,\; I_Z = I_s - I_L\) | Regulador Zener | Tema 2 |

## Bibliografía
- Boylestad, R. *Electrónica: teoría de circuitos y dispositivos electrónicos*, Pearson, Caps. 1–2.

#### Procedimiento y ejemplo resuelto paso a paso (Ejercicios propuestos)

- **Paso 1 — Define polaridades, nodo de referencia y modelo del componente:** Antes de escribir ecuaciones para **Ejercicios propuestos**, marca tierra (\(0\,\text{V}\)), sentidos positivos de corriente y el modelo válido del elemento (lineal, fasorial o por tramos en diodos/transistores).
- **Paso 2 — Aplica LKC/LKV y la ecuación constitutiva:** Plantea las ecuaciones del circuito en orden simbólico antes de reemplazar valores numéricos.
- **Paso 3 — Resuelve y valida el balance de potencia:** Calcula la variable pedida y verifica que las unidades (\(\text{V}, \text{A}, \Omega, \text{W}\)) y signos físicos sean coherentes (\(\sum P = 0\)).

*Ejemplo rápido:* En una red sencilla asociada a **Ejercicios propuestos** con fuente de \(12\,\text{V}\) y resistencias/impedancias de \(4\,\Omega\) y \(2\,\Omega\), primero obtienes la magnitud equivalente (\(6\,\Omega\) en serie o \(1.33\,\Omega\) en paralelo), calculas la corriente principal (\(2\,\text{A}\)) y verificas caídas parciales (\(8\,\text{V} + 4\,\text{V} = 12\,\text{V}\)).

