# Módulo 8: Teoremas de Thévenin y Norton y máxima transferencia de potencia

**Vienes de:** [Circuitos, módulo 7](/curso/circuitos-electronica/7) — ya dominas transformación de fuentes.
**Necesitas:** Transformación de fuentes ([Módulo 7](/curso/circuitos-electronica/7)) y optimización por derivada ([Cálculo, módulo 4](/curso/calculo/4)).
**Al terminar podrás:**
- Reemplazar cualquier red lineal compleja vista desde dos terminales por su equivalente de Thévenin o Norton.
- Calcular \(R_{\text{th}}\) cuando existen fuentes dependientes mediante fuente de prueba.
- Calcular la máxima potencia transferible a una carga \(R_L\).

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
Todo análisis de circuitos descansa sobre dos leyes físicas de conservación (**LKC** para carga en nodos y **LKV** para energía en lazos) unidas a las ecuaciones constitutivas de cada elemento (\(R, L, C\), diodos y transistores). En dominio temporal describen ecuaciones diferenciales; en régimen sinusoidal y Laplace se transforman en álgebra de impedancias. En este módulo aplicas exactamente ese principio al trabajar con **Teoremas de Thévenin y Norton y máxima transferencia de potencia**.

### Tema 1: Teorema de Thévenin y Norton · Aplicación · 35 min

#### Problema de apertura
Solo te interesa cambiar la resistencia de carga \(R_L\) en un puerto \(a\text{–}b\) sin volver a resolver toda la red cada vez. ¿Cómo reduces todo el circuito a una fuente y una resistencia?

Cualquier red lineal vista desde dos terminales \(a\text{–}b\) se comporta hacia afuera exactamente igual que una fuente \(V_{\text{th}} = V_{ab\text{ (abierto)}}\) en serie con \(R_{\text{th}}\) (o su transformada de **Norton** \(I_N = I_{ab\text{ (corto)}}\) en paralelo con \(R_{\text{th}}\)):

![Red original y equivalente de Thévenin](/content/figures/circuitos/c08-thevenin.svg)

![Circuito equivalente de Thévenin entre a y b](/content/figures/circuitos/c08-thevenin-eq.svg)

#### Por qué no puedes usar \(R_{\text{th}} = \text{serie/paralelo}\) cuando hay fuentes dependientes
Una fuente dependiente responde al voltaje o corriente de otra parte del circuito; por tanto cambia la pendiente \(\Delta V / \Delta I\) vista desde los terminales \(a\text{–}b\) (incluso puede hacer que \(R_{\text{th}}\) parezca menor o mayor que cualquier resistor aislado). Por eso **nunca se apagan las fuentes dependientes**: apagas solo las independientes, conectas una fuente de prueba \(V_t = 1\,\text{V}\) en \(a\text{–}b\), calculas la corriente \(I_t\) que entra al puerto y obtienes \(R_{\text{th}} = V_t / I_t\).

#### Procedimiento y ejemplo resuelto paso a paso (Teorema de Thévenin y Norton)

- **Paso 1 — Define polaridades, nodo de referencia y modelo del componente:** Antes de escribir ecuaciones para **Teorema de Thévenin y Norton**, marca tierra (\(0\,\text{V}\)), sentidos positivos de corriente y el modelo válido del elemento (lineal, fasorial o por tramos en diodos/transistores).
- **Paso 2 — Aplica LKC/LKV y la ecuación constitutiva:** Plantea las ecuaciones del circuito en orden simbólico antes de reemplazar valores numéricos.
- **Paso 3 — Resuelve y valida el balance de potencia:** Calcula la variable pedida y verifica que las unidades (\(\text{V}, \text{A}, \Omega, \text{W}\)) y signos físicos sean coherentes (\(\sum P = 0\)).

*Ejemplo rápido:* En una red sencilla asociada a **Teorema de Thévenin y Norton** con fuente de \(12\,\text{V}\) y resistencias/impedancias de \(4\,\Omega\) y \(2\,\Omega\), primero obtienes la magnitud equivalente (\(6\,\Omega\) en serie o \(1.33\,\Omega\) en paralelo), calculas la corriente principal (\(2\,\text{A}\)) y verificas caídas parciales (\(8\,\text{V} + 4\,\text{V} = 12\,\text{V}\)).

### Tema 2: Thévenin con fuentes dependientes y máxima transferencia de potencia · Aplicación · 35 min

**Fundamento teórico:** En **Thévenin con fuentes dependientes y máxima transferencia de potencia**, las relaciones entre tensión, corriente y potencia derivan directamente de las leyes de Kirchhoff (conservación de carga en nodos y conservación de energía en lazos) combinadas con la ecuación constitutiva de cada elemento lineal o semiconductor. Antes de sustituir valores numéricos, define explícitamente tus nodos de referencia, sentidos positivos de corriente y polaridades para evitar inconsistencias de signo.

Si hay fuentes dependientes, no se pueden apagar; para hallar \(R_{\text{th}}\), apagamos solo las fuentes independientes y conectamos una **fuente de prueba** \(V_t = 1\,\text{V}\) en \(a\text{–}b\) para medir \(I_t\): entonces \(R_{\text{th}} = V_t / I_t\).

Conectando una carga \(R_L\) al equivalente de Thévenin, la potencia en la carga es \(P = \frac{V_{\text{th}}^2 R_L}{(R_{\text{th}} + R_L)^2}\). Como demostramos derivando en [Cálculo, módulo 4](/curso/calculo/4):

\[
\boxed{\,R_L = R_{\text{th}} \implies P_{\max} = \frac{V_{\text{th}}^2}{4 R_{\text{th}}}\,}
\]

#### Procedimiento y ejemplo resuelto paso a paso (Thévenin con fuentes dependientes y máxima transferencia de potencia)

- **Paso 1 — Define polaridades, nodo de referencia y modelo del componente:** Antes de escribir ecuaciones para **Thévenin con fuentes dependientes y máxima transferencia de potencia**, marca tierra (\(0\,\text{V}\)), sentidos positivos de corriente y el modelo válido del elemento (lineal, fasorial o por tramos en diodos/transistores).
- **Paso 2 — Aplica LKC/LKV y la ecuación constitutiva:** Plantea las ecuaciones del circuito en orden simbólico antes de reemplazar valores numéricos.
- **Paso 3 — Resuelve y valida el balance de potencia:** Calcula la variable pedida y verifica que las unidades (\(\text{V}, \text{A}, \Omega, \text{W}\)) y signos físicos sean coherentes (\(\sum P = 0\)).

*Ejemplo rápido:* En una red sencilla asociada a **Thévenin con fuentes dependientes y máxima transferencia de potencia** con fuente de \(12\,\text{V}\) y resistencias/impedancias de \(4\,\Omega\) y \(2\,\Omega\), primero obtienes la magnitud equivalente (\(6\,\Omega\) en serie o \(1.33\,\Omega\) en paralelo), calculas la corriente principal (\(2\,\text{A}\)) y verificas caídas parciales (\(8\,\text{V} + 4\,\text{V} = 12\,\text{V}\)).

### Tema 3: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

![Equivalente de Thévenin básico](/content/figures/circuitos/c08-thevenin.svg)

Halla \(V_{\text{th}}\) y \(R_{\text{th}}\) entre los terminales \(a\text{–}b\) de la figura (\(15\,\text{V}, 6\,\Omega, 3\,\Omega, 2\,\Omega\)).

<details>
<summary>Ver solución paso a paso</summary>

1. Con \(a\text{–}b\) abierto, por \(2\,\Omega\) no pasa corriente: \(V_{\text{th}} = 15\cdot\frac{3}{6+3} = \mathbf{5\,\text{V}}\).
2. Apagando \(15\,\text{V}\) (corto): \(R_{\text{th}} = (6\parallel 3) + 2 = 2 + 2 = \mathbf{4\,\Omega}\).

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

![Equivalente de Norton](/content/figures/circuitos/c08-thevenin-eq.svg)

Convierte el Thévenin del ejercicio 1 (\(V_{\text{th}} = 5\,\text{V}, R_{\text{th}} = 4\,\Omega\)) a su equivalente de Norton.

<details>
<summary>Ver solución paso a paso</summary>

\[I_N = \frac{V_{\text{th}}}{R_{\text{th}}} = \frac{5}{4} = \mathbf{1.25\,\text{A}} \quad \text{en paralelo con } \mathbf{R_N = 4\,\Omega}\]

</details>

#### Ejercicio 3 (Nivel 1 · Básico)

![Máxima transferencia de potencia](/content/figures/circuitos/c08-thevenin-eq.svg)

¿Qué resistencia de carga \(R_L\) conectada entre \(a\text{–}b\) en el ejercicio 1 extrae la potencia máxima, y cuánto vale esa potencia?

<details>
<summary>Ver solución paso a paso</summary>

Por el teorema demostrado con derivadas: \(R_L = R_{\text{th}} = \mathbf{4\,\Omega}\).
\[P_{\max} = \frac{V_{\text{th}}^2}{4 R_{\text{th}}} = \frac{25}{16} = \mathbf{1.5625\,\text{W}}\]

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

![Thévenin con dos fuentes](/content/figures/circuitos/c07-superposicion.svg)

En el circuito de superposición del Módulo 7 (\(12\,\text{V}, 6\,\Omega, 3\,\Omega, 2\,\text{A}\)), halla el equivalente de Thévenin visto desde el nodo \(V_x\) respecto a tierra.

<details>
<summary>Ver solución paso a paso</summary>

Ya hallamos \(V_{\text{th}} = V_x = \mathbf{8\,\text{V}}\). Apagando \(12\,\text{V}\) (corto) y \(2\,\text{A}\) (abierto): \(R_{\text{th}} = 6\parallel 3 = \mathbf{2\,\Omega}\).

</details>

#### Ejercicio 5 (Nivel 2 · Intermedio)

![Thévenin con fuente dependiente (fuente de prueba)](/content/figures/circuitos/c08-thevenin-eq.svg)

Un circuito sin fuentes independientes tiene entre \(a\text{–}b\) un resistor de \(4\,\Omega\) en paralelo con una fuente de corriente dependiente \(0.5 V_o\), donde \(V_o\) es el voltaje en terminales \(a\text{–}b\) (la flecha de \(0.5V_o\) baja hacia tierra). Halla \(R_{\text{th}}\).

<details>
<summary>Ver solución paso a paso</summary>

Aplicamos una fuente de prueba \(V_t = 1\,\text{V}\) (\(V_o = 1\,\text{V}\)). La corriente entrante por \(a\) es \(I_t = \frac{1}{4} + 0.5(1) = 0.75\,\text{A}\).
\[R_{\text{th}} = \frac{V_t}{I_t} = \frac{1}{0.75} = \mathbf{\frac{4}{3}\,\Omega \approx 1.333\,\Omega}\]

</details>

#### Ejercicio 6 (Nivel 2 · Intermedio)

![Corriente de carga usando Thévenin](/content/figures/circuitos/c08-thevenin-eq.svg)

Al equivalente \(V_{\text{th}} = 5\,\text{V}, R_{\text{th}} = 4\,\Omega\) se conecta \(R_L = 6\,\Omega\). Halla \(I_L\) y \(V_L\).

<details>
<summary>Ver solución paso a paso</summary>

\(I_L = \frac{5}{4+6} = \mathbf{0.5\,\text{A}}\), \(V_L = 0.5(6) = \mathbf{3\,\text{V}}\).

</details>

#### Ejercicio 7 (Nivel 3 · Examen)

![Thévenin completo con fuente dependiente e independiente](/content/figures/circuitos/c08-thevenin.svg)

Fuente de \(12\,\text{V}\) en serie con \(4\,\Omega\), nodo \(a\) (donde baja \(8\,\Omega\) a tierra), y fuente dependiente de corriente \(2 I_x\) entrando a \(a\), donde \(I_x\) baja por \(8\,\Omega\). Halla \(V_{\text{th}}, R_{\text{th}}\).

<details>
<summary>Ver solución paso a paso</summary>

1. En abierto: \(I_x = V_{\text{th}}/8\). LKC en \(a\): \(\frac{12-V_{\text{th}}}{4} + 2\frac{V_{\text{th}}}{8} = \frac{V_{\text{th}}}{8} \implies 3 - 0.25V_{\text{th}} + 0.25V_{\text{th}} = 0.125V_{\text{th}} \implies \mathbf{V_{\text{th}} = 24\,\text{V}}\).
2. Apagando \(12\,\text{V}\) y poniendo \(V_t\) en \(a\): \(I_t = \frac{V_t}{4} + \frac{V_t}{8} - 2\frac{V_t}{8} = \frac{V_t}{8} \implies \mathbf{R_{\text{th}} = 8\,\Omega}\).

</details>

#### Ejercicio 8 (Nivel 3 · Examen)

![Eficiencia en máxima transferencia](/content/figures/circuitos/c08-thevenin-eq.svg)

Cuando \(R_L = R_{\text{th}}\), ¿qué porcentaje de la potencia total entregada por \(V_{\text{th}}\) llega a la carga \(R_L\)?

<details>
<summary>Ver solución paso a paso</summary>

Mitad cae en \(R_{\text{th}}\) y mitad en \(R_L\), por lo que la eficiencia es exactamente \(\mathbf{50\%}\).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice con qué \(R_L\) se extrae máxima potencia de una batería con \(R_{\text{th}} = 4\,\Omega\).

<details>
<summary>Comprobar predicción</summary>

\(R_L = R_{\text{th}} = \mathbf{4\,\Omega}\).

</details>

#### Detecta el error
Un alumno apagó una fuente dependiente al calcular \(R_{\text{th}}\). Explica por qué debe dejarse activa y usar fuente de prueba.

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 7](/curso/circuitos-electronica/7).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 9](/curso/circuitos-electronica/9).

## Resumen de fórmulas

| Fórmula | Significado | Dónde se dedujo |
|---|---|---|
| \(V_{\text{th}} = V_{ab,\text{oc}},\; I_N = V_{\text{th}}/R_{\text{th}}\) | Equivalentes Thévenin y Norton | Tema 1 |
| \(P_{\max} = \frac{V_{\text{th}}^2}{4R_{\text{th}}}\) (\(R_L = R_{\text{th}}\)) | Máxima transferencia de potencia | [Cálculo, módulo 4](/curso/calculo/4) |

## Bibliografía
- Sadiku, M. *Fundamentos de circuitos eléctricos*, McGraw-Hill, Cap. 4.5–4.8.

#### Procedimiento y ejemplo resuelto paso a paso (Ejercicios propuestos)

- **Paso 1 — Define polaridades, nodo de referencia y modelo del componente:** Antes de escribir ecuaciones para **Ejercicios propuestos**, marca tierra (\(0\,\text{V}\)), sentidos positivos de corriente y el modelo válido del elemento (lineal, fasorial o por tramos en diodos/transistores).
- **Paso 2 — Aplica LKC/LKV y la ecuación constitutiva:** Plantea las ecuaciones del circuito en orden simbólico antes de reemplazar valores numéricos.
- **Paso 3 — Resuelve y valida el balance de potencia:** Calcula la variable pedida y verifica que las unidades (\(\text{V}, \text{A}, \Omega, \text{W}\)) y signos físicos sean coherentes (\(\sum P = 0\)).

*Ejemplo rápido:* En una red sencilla asociada a **Ejercicios propuestos** con fuente de \(12\,\text{V}\) y resistencias/impedancias de \(4\,\Omega\) y \(2\,\Omega\), primero obtienes la magnitud equivalente (\(6\,\Omega\) en serie o \(1.33\,\Omega\) en paralelo), calculas la corriente principal (\(2\,\text{A}\)) y verificas caídas parciales (\(8\,\text{V} + 4\,\text{V} = 12\,\text{V}\)).

