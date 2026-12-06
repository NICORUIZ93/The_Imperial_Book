# Módulo 10: Programación de PLCs (IEC 61131-3: Ladder, FBD y Structured Text)

Comprenderás el ciclo determinista de barrido (Scan Cycle) de un PLC real y traducirás lógica entre Ladder y Structured Text.

### Tema 1: Teoría puntual y representación visual

Un PLC ejecuta un ciclo continuo vigilado por un temporizador hardware (**Watchdog**): (1) lee entradas físicas a la Imagen de Proceso `I`, (2) ejecuta `OB1` / `FB` / `FC` de arriba abajo, (3) escribe la Imagen `Q` a salidas físicas. Un **FB (Function Block)** conserva memoria en su **DB de instancia**; un **FC** no.

\[
T_{\text{scan}} = T_{\text{I}} + T_{\text{lógica}} + T_{\text{Q}} < T_{\text{watchdog}}
\]

![Renglón Ladder IEC 61131-3 equivalente al circuito de mando](/content/figures/senales/mando-motor-trifasico-ladder.svg)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Arranque–paro con retardo a la conexión (TON) en Structured Text (IEC 61131-3)

Implementa en Structured Text el enclavamiento de `Q_Motor` y un temporizador `TON` de 3 segundos que encienda `Q_BombaAux`.

```pascal
Q_Motor := I_Paro_NC AND I_Termico_NC AND (I_Marcha OR Q_Motor);
TON_Aux(IN := Q_Motor, PT := T#3S);
Q_BombaAux := TON_Aux.Q;
```

### Tema 3: Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)

¿Qué diferencia a un bloque **FB** de un **FC** en Siemens Step 7 / TIA Portal?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\text{FB posee memoria propia (DB de instancia); FC no conserva memoria entre ciclos}
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

¿Qué ocurre si un bucle infinito supera el tiempo del *Watchdog*?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\text{El PLC pasa a modo STOP seguro desenergizando salidas}
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

¿Por qué es un error grave escribir la misma bobina física `Q0.0` en dos renglones distintos de Ladder?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\text{Doble bobina: el último renglón sobrescribe al primero al final del scan}
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Diferencia entre un temporizador `TON` y un `TOF`.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\text{TON retarda el encendido; TOF retarda el apagado}
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Escribe en Structured Text la lógica de un motor que enciende con `I_Start` si `I_NivelOK`, se apaga con `NOT I_Stop_NC` o `I_Falla`.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\texttt{Q\_Motor := I\_Stop\_NC AND (NOT I\_Falla) AND I\_NivelOK AND (I\_Start OR Q\_Motor);}
\end{aligned}
\]

</details>

**Referencia de estudio:** Pilar Mengual, *Step 7: Una manera fácil de programar PLC de Siemens*, Caps. 1–4; Bolton, *PLCs*.
