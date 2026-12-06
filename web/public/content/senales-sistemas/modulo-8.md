# Módulo 8: Sensores industriales, lazo 4–20 mA y control de motores trifásicos

Escalarás lazos de corriente industriales 4–20 mA con detección de cable roto y leerás circuitos reales de mando para motores trifásicos.

### Tema 1: Teoría puntual y representación visual

El lazo estándar **4–20 mA** transmite la medida por corriente (inmune a caídas de voltaje en cables largos) y usa **4 mA como cero vivo** para distinguir una lectura del \(0\%\) de una falla de cable roto (\(I < 3.6\,\text{mA}\)). En el mando de un **motor trifásico**, el paro de emergencia y el relé térmico (95–96) se cablean siempre **Normalmente Cerrados (NC)** para diseño seguro ante falla (*fail-safe*).

\[
Y = Y_{\min} + \frac{I_{\text{mA}} - 4}{16}\left(Y_{\max} - Y_{\min}\right), \qquad I < 3.6\,\text{mA} \implies \text{FALLA DE LAZO}
\]

![Esquema de mando de motor trifásico con paro NC, relé térmico y enclavamiento KM1](/content/figures/senales/mando-motor-trifasico-ladder.svg)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Escalado de transmisor de temperatura 4–20 mA

Un sensor calibrado en \(0\text{–}150\,^\circ\text{C}\) entrega \(16\,\text{mA}\). Halla la temperatura medida.

\[
\begin{aligned}
T &= 0 + \frac{16 - 4}{16}(150 - 0) = 0.75(150) = 112.5\,^\circ\text{C}
\end{aligned}
\]

#### Ejemplo 2: Lógica booleana del circuito de mando trifásico

Escribe la ecuación lógica del contactor \(KM_1\) a partir del esquema superior.

\[
\begin{aligned}
KM_1 &= \text{Paro}_{\text{NC}} \cdot \text{Térmico}_{95\text{–}96} \cdot \left(\text{Marcha}_{\text{NO}} + KM_1\right)
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)

Un transmisor \(0\text{–}10\,\text{bar}\) entrega \(12\,\text{mA}\). ¿Qué presión indica?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\frac{12 - 4}{16}(10) = 5.0\,\text{bar}
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

¿Qué corriente entrega un sensor \(0\text{–}100\,^\circ\text{C}\) cuando mide \(25\,^\circ\text{C}\)?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
I = 4 + 0.25(16) = 8.0\,\text{mA}
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Un PLC lee \(0.0\,\text{mA}\) en una entrada 4–20 mA de nivel de caldera. ¿Significa tanque vacío?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\text{No: } 0\,\text{mA} < 3.6\,\text{mA} \text{ indica cable roto o transmisor sin energía (alarma)}
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Calcula el voltaje que cae sobre una resistencia de precisión de \(250\,\Omega\) en un lazo 4–20 mA (conversor a 1–5 V).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
4\,\text{mA}\cdot 250\,\Omega = 1.0\,\text{V}; \qquad 20\,\text{mA}\cdot 250\,\Omega = 5.0\,\text{V}
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

En un inversor de giro de motor trifásico (\(KM_1\) horario, \(KM_2\) antihorario), ¿qué protección eléctrica obligatoria evita un cortocircuito entre fases?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\text{Enclavamiento cruzado: contacto NC de } KM_2 \text{ en serie con } KM_1 \text{ y NC de } KM_1 \text{ en serie con } KM_2
\end{aligned}
\]

</details>

**Referencia de estudio:** Creus Solé, *Instrumentación Industrial* (8ª ed.), Cap. 1–2; *Automatización Industrial*, Cap. 2–3.
