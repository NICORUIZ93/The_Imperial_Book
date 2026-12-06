# Módulo 9: Automatización secuencial estructurada con GRAFCET (IEC 60848)

Especificarás máquinas automáticas complejas sin conflictos de estados mediante etapas, transiciones y divergencias O/Y.

### Tema 1: Teoría puntual y representación visual

GRAFCET modela procesos secuenciales respetando la alternancia estricta **Etapa → Transición → Etapa**. La etapa inicial (doble cuadrado) arranca activa. Una transición se franquea cuando su etapa previa está activa **y** su receptividad booleana es verdadera. Usa **divergencia en O** para selección exclusiva de rama y **divergencia en Y** (doble barra) para ramas simultáneas sincronizadas.

\[
\text{Activar } E_{k+1} \iff E_k \land \text{Receptividad}_k, \qquad \text{Desactivar } E_k \text{ al franquear}
\]

![Lógica secuencial de enclavamiento y transición industrial](/content/figures/senales/mando-motor-trifasico-ladder.svg)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Ecuaciones de activación de una secuencia lineal de 3 etapas

Plantea las ecuaciones de memoria Set/Reset para \(E_0\) (Reposo) \(\xrightarrow{\text{Marcha}\cdot S_1}\) \(E_1\) (Llenar) \(\xrightarrow{\text{NivelAlto}}\) \(E_2\) (Tapar) \(\xrightarrow{T_{3s}}\) \(E_0\).

\[
\begin{aligned}
\text{Set } E_1 &= E_0 \cdot \text{Marcha} \cdot S_1, & \text{Reset } E_1 &= E_2 \\ \text{Set } E_2 &= E_1 \cdot \text{NivelAlto}, & \text{Reset } E_2 &= E_0
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)

¿Qué símbolo distingue a la etapa inicial en GRAFCET?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\text{Un cuadrado con doble borde}
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

¿Pueden conectarse dos etapas directamente sin transición?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\text{No: viola la regla de alternancia etapa–transición}
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

¿Qué condición debe cumplirse en una convergencia en Y (ramas \(E_3\) y \(E_5\)) para activar \(E_6\)?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
E_3 \land E_5 \land \text{Receptividad}
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

En una divergencia en O hacia dos recetas (\(A\) o \(B\)), ¿qué error grave ocurre si ambas receptividades pueden ser ciertas a la vez?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\text{Se activarían ambas ramas simultáneamente rompiendo la exclusividad}
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Escribe las ecuaciones Set/Reset de la etapa \(E_0\) del Ejemplo 1 incluyendo el pulso de inicialización `FirstScan`.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\text{Set } E_0 = \text{FirstScan} + (E_2 \cdot T_{3s}), \qquad \text{Reset } E_0 = E_1
\end{aligned}
\]

</details>

**Referencia de estudio:** *Automatización Industrial*, Cap. 5 (GRAFCET IEC 60848).
