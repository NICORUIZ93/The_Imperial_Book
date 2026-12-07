# Módulo 0: Cómo estudiar Control 1

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** `senales-sistemas` (dueño de Laplace), `algebra-lineal` (matrices y autovalores para espacio de estados) y `circuitos-electronica` (op-amps).
> - **Resultado verificable:** Modelar plantas, evaluar estabilidad (Routh, Lugar de Raíces, Bode, Nyquist), sintonizar PID/compensadores y diseñar en espacio de estados.
> - **Qué NO cubre (Fuente Única de Verdad):** No re-enseña Laplace (`senales-sistemas` M5–M8), complejos (`matematicas-base` M15/M19) ni álgebra matricial (`algebra-lineal`). Las evaluaciones y parciales van al final como anexos (M27–M29).

Este curso empieza en cero y termina en el nivel de Ogata: cada fórmula se deduce antes de usarse. Aquí tienes el mapa, el método de estudio y el plan para llegar al examen.

**Objetivo:** Trazar la ruta de modelado, análisis de estabilidad y diseño de controladores para un sistema físico dado su diagrama o ecuación.

#### Problema de apertura
Tienes un motor de corriente continua cuya velocidad cae cada vez que aplicas una carga mecánica. ¿Por qué medir solo la entrada no basta para mantener la velocidad constante, y qué bloque matemático necesitas construir antes de diseñar un compensador?

#### Marco teórico y modelo mental
Un sistema de control en lazo cerrado mide la salida real, la compara con la referencia deseada y calcula una acción correctiva para reducir el error y rechazar perturbaciones sin volverse inestable. Modelar en \(s\) o espacio de estados permite ubicar polos y márgenes de estabilidad con precisión matemática antes de implementar el controlador. En este módulo aplicas exactamente ese principio al trabajar con **Cómo estudiar Control 1**.


### Repaso previo por enlace (Fuente Única de Verdad)
- **Números complejos y forma polar/Euler:** consulta `matematicas-base` (Módulos 15 y 19).
- **Transformada de Laplace e inversa por fracciones parciales:** consulta `senales-sistemas` (Módulos 5–8).
- **Espacio de estados, controlabilidad, LQR y control digital:** continúa después en `control-2`.

### Tema 1: El mapa del curso

El curso está ordenado por dependencia matemática, no por capítulos del libro:

| Bloque | Módulos | Qué resuelves |
|---|---|---|
| Fundamentos | 1–4 | Complejos, Laplace, antitransformada y \(G(s)\) |
| Modelado | 5–10 | Bloques, circuitos, sistemas físicos, linealización y estados |
| Dinámica | 11–14 | Primer orden, segundo orden, polos dominantes y error |
| Estabilidad y diseño | 15–20 | Routh, plano \(s\), lugar de raíces, PID, compensadores y Bode |
| Examen | 21–22 | Parciales y simulacro con formulario |
| Avanzado | 23–29 | Nyquist, compensación en frecuencia, estado, observadores, diseño algebraico e IoT |

**Por qué este orden.** No se puede analizar estabilidad sin polos, ni calcular polos sin resolver \(s^2+bs+c=0\), ni obtener \(G(s)\) sin Laplace. Cada módulo usa solo lo anterior.

#### Procedimiento y ejemplo resuelto paso a paso (El mapa del curso)

- **Paso 1 — Reduce al formato estándar del dominio:** En **El mapa del curso**, expresa la planta o polinomio en su forma normalizada (ganancia DC \(K\), constante de tiempo \(\tau\), \(\omega_n, \zeta\) o matrices \((A,B,C,D)\)).
- **Paso 2 — Calcula polos, ceros o márgenes clave:** Aplica el criterio correspondiente (Routh, ángulo/magnitud, Bode, Nyquist o Ackermann) mostrando cada fila o término intermedio.
- **Paso 3 — Contrasta con las especificaciones de diseño:** Verifica estabilidad absoluta (todos los polos en \(\operatorname{Re}\{s\}<0\)) y desempeño (\(M_p, t_s, e_{ss}\)).

*Ejemplo rápido:* Dada la planta de prueba \(G(s)=\frac{4}{s+2}\) en lazo unitario, la función cerrada es \(T(s)=\frac{4}{s+6}\), el polo se mueve a \(s=-6\) (estable), \(\tau=1/6\,\text{s}\) y el valor estacionario ante escalón es \(T(0)=4/6=0.667\).

### Tema 2: Cómo está armado cada módulo

**Fundamento teórico:** En **Cómo está armado cada módulo**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador.

Cada tema sigue tres pasos:

1. **De dónde sale la fórmula.** Se parte de la ley física o de la definición matemática y se llega a la expresión. No se enuncia nada "por sabido".
2. **Ejemplo resuelto.** Un caso numérico completo, con unidades y comprobación.
3. **Ejercicios graduados.** Nivel 1 (mecánico), Nivel 2 (aplicación) y Nivel 3 (tipo parcial), con solución plegable.

**Cómo estudiar una fórmula.** No la memoricen: reprodúzcanla en papel desde el paso anterior. Después cambien un dato y predigan qué pasa antes de calcular. Si la predicción falla, el concepto aún no está claro.

**Qué NO hacer.** Copiar la solución y decir "entiendo". El examen pide producir el desarrollo, no reconocerlo. Tapa la solución, resuelve, y solo entonces compara.

### Tema 3: Plan de estudio y diagnóstico

**Plan de seis semanas** (una hora diaria):

| Semana | Módulos | Meta |
|---|---|---|
| 1 | 1–4 | Transformar, antitransformar y obtener \(G(s)\) sin errores |
| 2 | 5–8 | Reducir bloques y modelar circuitos y sistemas físicos |
| 3 | 9–12 | Linealizar y leer \(K\), \(\tau\), \(\zeta\), \(M_p\), \(t_s\) |
| 4 | 13–17 | Error, Routh, plano \(s\) y lugar de raíces |
| 5 | 18–20 | P/I/D, compensadores y Bode |
| 6 | 21–22 | Parciales cronometrados y formulario propio |

**Los cuatro errores que más cuestan en el Parcial 1:**

- resolver un circuito en el tiempo en vez de usar impedancias en \(s\);
- olvidar el retardo \(e^{-Ts}\) al escribir la respuesta;
- confundir la constante de tiempo \(\tau\) con el tiempo de establecimiento;
- repetir "I elimina el error" sin demostrarlo con la función de transferencia.

**La regla de oro del curso.** Toda respuesta numérica se comprueba con un caso límite: \(s=0\) (continua), \(t\to\infty\) (valor final), \(\omega\to0\) o \(\omega\to\infty\) (Bode). Si el límite no coincide, hay un error antes de seguir.

#### Procedimiento y ejemplo resuelto paso a paso (Plan de estudio y diagnóstico)

- **Paso 1 — Reduce al formato estándar del dominio:** En **Plan de estudio y diagnóstico**, expresa la planta o polinomio en su forma normalizada (ganancia DC \(K\), constante de tiempo \(\tau\), \(\omega_n, \zeta\) o matrices \((A,B,C,D)\)).
- **Paso 2 — Calcula polos, ceros o márgenes clave:** Aplica el criterio correspondiente (Routh, ángulo/magnitud, Bode, Nyquist o Ackermann) mostrando cada fila o término intermedio.
- **Paso 3 — Contrasta con las especificaciones de diseño:** Verifica estabilidad absoluta (todos los polos en \(\operatorname{Re}\{s\}<0\)) y desempeño (\(M_p, t_s, e_{ss}\)).

*Ejemplo rápido:* Dada la planta de prueba \(G(s)=\frac{4}{s+2}\) en lazo unitario, la función cerrada es \(T(s)=\frac{4}{s+6}\), el polo se mueve a \(s=-6\) (estable), \(\tau=1/6\,\text{s}\) y el valor estacionario ante escalón es \(T(0)=4/6=0.667\).

### Tema 4: Entorno de trabajo (opcional)

El curso se resuelve a mano. Para verificar resultados o trazar una respuesta puedes usar Python; no es obligatorio y ningún ejercicio depende de él.

| Sistema | Instalación |
|---|---|
| Windows 11/10 | `winget install -e --id Python.Python.3.12` |
| macOS | `brew install python` (o verifica con `python3 --version`) |
| Linux (Ubuntu/Debian) | `sudo apt update && sudo apt install -y python3 python3-pip` |

Librerías útiles: `python3 -m pip install numpy scipy control sympy matplotlib`. Si el comando falla por permisos, usa un entorno virtual (`python3 -m venv .venv`).

**Regla del curso.** La herramienta verifica, no sustituye el desarrollo. Si no puedes explicar el resultado sin mirar la pantalla, todavía no lo dominas.

#### Ejercicio 1 (Nivel 1 · Básico)

¿Por qué no se puede calcular la respuesta de un sistema antes de conocer su función de transferencia?

<details>
<summary>Ver solución paso a paso</summary>

La función de transferencia contiene la dinámica del sistema (polos y ceros). La salida es \(Y(s)=G(s)U(s)\): sin \(G(s)\) no hay relación entre entrada y salida. Conocer solo la ganancia de continua no alcanza, porque no dice cómo llega el sistema a ese valor.

</details>

#### Ejercicio 2 (Nivel 2 · Aplicación)

Un compañero memorizó \(M_p=e^{-\pi\zeta/\sqrt{1-\zeta^2}}\) pero no sabe qué es \(\zeta\). ¿Qué debería estudiar primero y por qué?

<details>
<summary>Ver solución paso a paso</summary>

Debe estudiar la forma estándar de segundo orden:

\[
\begin{aligned}
G(s) &= \frac{\omega_n^2}{s^2+2\zeta\omega_n s+\omega_n^2}
\end{aligned}
\]

\(\zeta\) es el amortiguamiento y sale de comparar el denominador real con la forma estándar. Sin ese paso, la fórmula de \(M_p\) es un símbolo sin significado y no se puede aplicar a un denominador que no esté normalizado.

</details>

**Referencia de estudio:** Ogata, *Ingeniería de control moderna* (5ª ed.), caps. 1–2; Nise, *Sistemas de control moderno*, cap. 1.

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa el Tema 1 de este módulo para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 1](/curso/control-1/1).

#### Procedimiento y ejemplo resuelto paso a paso (Entorno de trabajo (opcional))

- **Paso 1 — Reduce al formato estándar del dominio:** En **Entorno de trabajo (opcional)**, expresa la planta o polinomio en su forma normalizada (ganancia DC \(K\), constante de tiempo \(\tau\), \(\omega_n, \zeta\) o matrices \((A,B,C,D)\)).
- **Paso 2 — Calcula polos, ceros o márgenes clave:** Aplica el criterio correspondiente (Routh, ángulo/magnitud, Bode, Nyquist o Ackermann) mostrando cada fila o término intermedio.
- **Paso 3 — Contrasta con las especificaciones de diseño:** Verifica estabilidad absoluta (todos los polos en \(\operatorname{Re}\{s\}<0\)) y desempeño (\(M_p, t_s, e_{ss}\)).

*Ejemplo rápido:* Dada la planta de prueba \(G(s)=\frac{4}{s+2}\) en lazo unitario, la función cerrada es \(T(s)=\frac{4}{s+6}\), el polo se mueve a \(s=-6\) (estable), \(\tau=1/6\,\text{s}\) y el valor estacionario ante escalón es \(T(0)=4/6=0.667\).

