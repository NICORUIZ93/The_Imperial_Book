# Módulo 11: Redes industriales (Modbus/OPC UA), SCADA, DCS/ISA-88 y puente al Ogata

Integrarás la pirámide de automatización ISA-95 y cerrarás tu preparación para entrar de lleno a Control 1 (Ogata).

### Tema 1: Teoría puntual y representación visual

La norma **ISA-95** organiza la planta en cinco niveles: **0** (campo 4–20 mA), **1** (PLC/PID), **2** (SCADA/HMI/DCS), **3** (MES) y **4** (ERP). Mientras **Modbus TCP** intercambia registros simples sin cifrado (requiere red OT aislada), **OPC UA** aporta seguridad TLS y modelado de datos. Para fabricación por lotes, **ISA-88** separa las recetas del equipamiento físico.

\[
\text{Nivel 0 (4–20 mA)} \to \text{Nivel 1 (PLC/PID)} \to \text{Nivel 2 (SCADA/DCS)} \to \text{Niveles 3–4 (MES/ERP)}
\]

![Puente directo hacia Control Moderno (Ogata)](/content/figures/senales/plano-s-a-plano-z.svg)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Lectura y escalado de registros Modbus Holding (40001–40002)

Un PLC expone temperatura en `40001` (entero \(\times 10\)) y corriente de lazo en `40002` (entero \(\times 100\)). Si lees `725` y `1200`, interpreta ambos valores.

\[
\begin{aligned}
T &= \frac{725}{10} = 72.5\,^\circ\text{C}, \qquad I = \frac{1200}{100} = 12.00\,\text{mA} \;(50\% \text{ del lazo})
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)

¿En qué niveles ISA-95 operan el PLC y el SCADA?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\text{PLC en Nivel 1; SCADA/HMI en Nivel 2}
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

¿Qué estándar define la automatización de procesos por lotes (*batch*)?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\text{ISA-88 (S88)}
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

¿Por qué un PLC con Modbus TCP nunca debe exponerse directamente a Internet?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\text{Modbus TCP carece de autenticación y cifrado nativos (norma de defensa OT: IEC 62443)}
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Diferencia clave entre una arquitectura PLC+SCADA y un DCS (ej. PlantPAx).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\text{El DCS usa base de datos única, ingeniería integrada y redundancia nativa para procesos continuos}
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Conecta todo: tienes un tanque \(G(s) = \frac{5}{10s+1}\) con sensor 4–20 mA y PLC con PID. ¿Cuál es el siguiente paso en Control 1 (Ogata)?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\text{Diseñar } K_p,\; K_i \text{ en lazo cerrado para lograr error estacionario nulo y estabilidad con márgenes de Bode/Nyquist}
\end{aligned}
\]

</details>

**Referencia de estudio:** Siguiente paso final de la ruta: [Control 1 — Sistemas de control desde cero (Ogata)](/curso/control-1/0).
