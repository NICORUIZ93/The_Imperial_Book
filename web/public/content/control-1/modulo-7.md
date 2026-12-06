# Módulo 7: Circuitos y amplificadores operacionales

Con impedancias en Laplace, un circuito se resuelve como si solo tuviera resistencias. Es el atajo para el punto 2 del Parcial 1.

**Al terminar podrás:**

- Escribir la impedancia de R, C y L, y combinarlas en serie y en paralelo.
- Hallar \(G(s)\) de circuitos RC, RL y RLC con divisor de voltaje.
- Hallar \(G(s)\) de un op-amp inversor y de etapas en cascada.
- Reconocer qué acción de control (P, I, D, PI, PD) implementa cada circuito.

> **De dónde venimos:** En el [Módulo 6: Bloques y Mason](/curso/control-1/6) cerraste *Práctica verificable de Bloques y Mason*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)**) para dar el siguiente paso lógico: **Circuitos y amplificadores operacionales**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/control-1/aurora-control`.

## Aprende construyendo

### Tema 1: Impedancias de resistencia, bobina y condensador en s · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Escribir la impedancia operacional \(Z(s)\) de una resistencia (\(R\)), una bobina (\(sL\)) y un condensador (\(\frac{1}{sC}\)) asumiendo condiciones iniciales nulas.
- Combinar impedancias en serie y en paralelo utilizando las mismas reglas algebraicas que en circuitos puramente resistivos.
- Interpretar el comportamiento límite de \(Z_L(s)\) y \(Z_C(s)\) en continua (\(s \to 0\)) y a alta frecuencia (\(s \to \infty\)).

> **Problema real:** Un filtro analógico o una etapa de acondicionamiento de señal con bobinas y condensadores obedece ecuaciones integro-diferenciales en el tiempo. Resolverlas directamente para obtener la función de transferencia de una red de control sería lento y propenso a errores sin el dominio de Laplace.

> **Modelo mental:** La transformada de Laplace convierte derivadas en multiplicaciones por \(s\) e integrales en divisiones por \(s\); así, bobinas y condensadores se comportan como "resistencias que dependen de \(s\)" y toda la ley de Ohm se vuelve algebraica: \(V(s) = Z(s)I(s)\).

#### CÓMO FUNCIONA
Con condiciones iniciales nulas, las relaciones tensión-corriente en el dominio de Laplace son:
- **Resistencia:** \(v(t) = R\,i(t) \;\Rightarrow\; Z_R(s) = \frac{V(s)}{I(s)} = R\).
- **Bobina (inductor):** \(v(t) = L\frac{di(t)}{dt} \;\Rightarrow\; Z_L(s) = sL\). En continua (\(s=0\)) actúa como cortocircuito (\(0\ \Omega\)); a alta frecuencia se opone a cambios bruscos de corriente.
- **Condensador (capacitor):** \(i(t) = C\frac{dv(t)}{dt} \;\Rightarrow\; Z_C(s) = \frac{1}{sC}\). En continua (\(s=0\)) actúa como circuito abierto (\(\infty\ \Omega\)); a alta frecuencia deja pasar la señal casi sin oposición.

Para combinarlas se aplican las mismas fórmulas de circuitos resistivos:
\[
Z_{\text{serie}}(s) = Z_1(s) + Z_2(s), \qquad Z_{\text{paralelo}}(s) = \frac{Z_1(s)\,Z_2(s)}{Z_1(s) + Z_2(s)}
\]

#### Glosario del tema
- **Impedancia operacional (\(Z(s)\)):**
  - **Definición técnica:** Cociente \(Z(s) = V(s)/I(s)\) en el dominio de Laplace con condiciones iniciales nulas para un elemento o red pasiva de dos terminales.
  - **En palabras sencillas:** La "resistencia generalizada" que ofrece un componente a señales que varían en el tiempo.
  - **Ejemplo:** Una resistencia de \(2\ \text{k}\Omega\) en serie con una bobina de \(0.5\ \text{H}\) tiene \(Z(s) = 2000 + 0.5s\).
  - **Error típico:** Escribir \(sC\) en lugar de \(\frac{1}{sC}\) para la impedancia del condensador (confundiendo impedancia con admitancia).
- **Admitancia operacional (\(Y(s)\)):**
  - **Definición técnica:** Inverso de la impedancia, \(Y(s) = 1/Z(s) = I(s)/V(s)\), especialmente útil para sumar elementos conectados en paralelo.
  - **En palabras sencillas:** Qué tan fácil deja pasar corriente una rama del circuito.
  - **Ejemplo:** Para \(R\) y \(C\) en paralelo, \(Y(s) = \frac{1}{R} + sC\), de donde \(Z(s) = \frac{R}{RCs + 1}\).
  - **Error típico:** Sumar directamente \(R + \frac{1}{sC}\) cuando los elementos están en paralelo en lugar de en serie.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```python
# verificacion.py
from sympy import symbols

s = symbols("s")
R, L = 2000, 0.5
Z = R + L * s
print("Z(s):", Z)
```

```bash
python3 verificacion.py
```

> **Trampa común:** Mezclar unidades sin convertirlas al Sistema Internacional (por ejemplo, usar \(R\) en \(\text{k}\Omega\) y \(C\) en \(\mu\text{F}\) como enteros sin sus potencias de \(10^3\) y \(10^{-6}\)). En `sympy` y en cálculo manual, convierte siempre a \(\Omega\), \(\text{H}\) y \(\text{F}\) antes de sustituir.

#### Ejercicio verificable 1
Halla la impedancia equivalente \(Z_{\text{eq}}(s)\) de una resistencia \(R = 10\ \text{k}\Omega\) en paralelo con un condensador \(C = 10\ \mu\text{F}\), exprésala como una fracción racional simplificada y verifica su valor en continua (\(s = 0\)).

<details>
<summary>Ver solución comentada</summary>

1. Convertimos a unidades SI: \(R = 10\,000\ \Omega\) y \(C = 10 \times 10^{-6} = 10^{-5}\ \text{F}\).
2. Calculamos el paralelo de \(Z_R = R\) y \(Z_C = \frac{1}{sC}\):
\[
Z_{\text{eq}}(s) = \frac{R \cdot \frac{1}{sC}}{R + \frac{1}{sC}} = \frac{R}{RCs + 1}
\]
3. Como \(RC = 10\,000 \times 10^{-5} = 0.1\ \text{s}\):
\[
Z_{\text{eq}}(s) = \frac{10\,000}{0.1s + 1} = \frac{100\,000}{s + 10}
\]
4. En \(s = 0\), \(Z_{\text{eq}}(0) = 10\,000\ \Omega = R\), coherente con que el condensador se comporta como circuito abierto en continua.

</details>

**Respuesta esperada:** \(Z_{\text{eq}}(s) = \frac{10\,000}{0.1s + 1} = \frac{100\,000}{s + 10}\ \Omega\); en \(s = 0\) vale \(10\ \text{k}\Omega\).

</details>

### Tema 2: Circuitos pasivos: divisor de voltaje · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Deducir la función de transferencia \(G(s) = V_o(s)/V_i(s)\) de circuitos pasivos RC, RL y RLC mediante el divisor de voltaje en el dominio de Laplace.
- Identificar la constante de tiempo \(\tau = RC\) o \(\tau = L/R\) y los polos del circuito directamente desde \(G(s)\).
- Reconocer la condición de "sin carga" requerida para que el divisor de voltaje sea exacto.

> **Problema real:** Un sensor analógico de presión entrega ruido eléctrico de alta frecuencia superpuesto a la señal útil. Diseñar un filtro pasa-bajos RC antes de la entrada del conversor ADC exige obtener \(G(s) = V_o(s)/V_i(s)\) para elegir \(R\) y \(C\) sin deformar la dinámica lenta de la planta.

> **Modelo mental:** En el dominio \(s\), un divisor de voltaje reparte la tensión de entrada proporcionalmente a la impedancia donde mides la salida: \(G(s) = \frac{Z_{\text{salida}}(s)}{Z_{\text{total}}(s)}\). No necesitas plantear ecuaciones diferenciales cuando no circula corriente hacia la etapa siguiente.

#### CÓMO FUNCIONA
Considera dos impedancias en serie \(Z_1(s)\) y \(Z_2(s)\) alimentadas por \(V_i(s)\), tomando la salida \(V_o(s)\) sobre \(Z_2(s)\) en circuito abierto (\(I_o(s) = 0\)). La misma corriente \(I(s) = \frac{V_i(s)}{Z_1(s)+Z_2(s)}\) recorre ambos elementos, por lo que:
\[
G(s) = \frac{V_o(s)}{V_i(s)} = \frac{Z_2(s)}{Z_1(s) + Z_2(s)}
\]
Para un **filtro RC pasa-bajos** (\(Z_1 = R\), \(Z_2 = \frac{1}{sC}\)):
\[
G(s) = \frac{\frac{1}{sC}}{R + \frac{1}{sC}} = \frac{1}{RCs + 1}
\]
Este circuito es un sistema de primer orden con ganancia estática \(K = 1\), constante de tiempo \(\tau = RC\) y polo en \(s = -\frac{1}{RC}\).

#### Glosario del tema
- **Divisor de voltaje en Laplace:**
  - **Definición técnica:** Relación \(V_o(s)/V_i(s) = Z_2(s)/(Z_1(s) + Z_2(s))\) válida para dos impedancias en serie cuando la corriente extraída por el nodo de salida es despreciable.
  - **En palabras sencillas:** La fracción de voltaje que se queda en el componente de salida respecto al total del camino serie.
  - **Ejemplo:** Con \(R = 10\ \text{k}\Omega\) y \(C = 100\ \mu\text{F}\), \(RC = 1\ \text{s}\) y \(G(s) = \frac{1}{s + 1}\).
  - **Error típico:** Encadenar dos filtros RC idénticos y multiplicar \(\frac{1}{RCs+1}\cdot\frac{1}{RCs+1}\) sin un seguidor de tensión entre ellos; la segunda etapa carga a la primera y cambia el denominador a \(R^2C^2s^2 + 3RCs + 1\).
- **Efecto de carga:**
  - **Definición técnica:** Alteración de la función de transferencia de una red pasiva cuando la etapa conectada a su salida extrae corriente no nula (\(Z_{\text{carga}} \not\gg Z_{\text{salida}}\)).
  - **En palabras sencillas:** Cuando conectar el siguiente circuito "jala" corriente y modifica el voltaje que acababas de calcular.
  - **Ejemplo:** Conectar una resistencia de carga de \(1\ \text{k}\Omega\) a la salida de un filtro RC con \(R = 10\ \text{k}\Omega\) reduce drásticamente su ganancia en continua.
  - **Error típico:** Ignorar la impedancia de entrada de la etapa siguiente al aplicar el divisor de voltaje.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```python
# verificacion.py
from sympy import symbols, simplify, Rational

s = symbols("s")
R = 10000
C = Rational(1, 10000)  # 100 microfaradios
G = simplify((1 / (C * s)) / (R + 1 / (C * s)))
print("G(s):", G)
```

```bash
python3 verificacion.py
```

> **Trampa común:** Intercambiar el orden de \(R\) y \(C\) sin actualizar el numerador del divisor. Si tomas la salida sobre la resistencia \(R\) (con el condensador arriba), el circuito deja de ser pasa-bajos y se convierte en pasa-altos: \(G(s) = \frac{RCs}{RCs + 1}\), con un cero en el origen.

#### Ejercicio verificable 2
En un circuito RLC serie alimentado por \(V_i(s)\) con \(R = 4\ \Omega\), \(L = 1\ \text{H}\) y \(C = 0.25\ \text{F}\), se mide la salida \(V_o(s)\) en bornes del condensador (sin carga). Calcula \(G(s) = V_o(s)/V_i(s)\) en forma racional estándar y determina sus polos.

<details>
<summary>Ver solución comentada</summary>

1. Aplicamos el divisor de voltaje con \(Z_2(s) = \frac{1}{sC}\) y \(Z_{\text{total}}(s) = sL + R + \frac{1}{sC}\):
\[
G(s) = \frac{\frac{1}{sC}}{sL + R + \frac{1}{sC}} = \frac{1}{LCs^2 + RCs + 1}
\]
2. Sustituimos \(L = 1\), \(R = 4\), \(C = 0.25\): \(LC = 0.25\) y \(RC = 1\):
\[
G(s) = \frac{1}{0.25s^2 + s + 1} = \frac{4}{s^2 + 4s + 4} = \frac{4}{(s + 2)^2}
\]
3. El sistema tiene un polo doble real en \(s_{1,2} = -2\) (amortiguamiento crítico).

</details>

**Respuesta esperada:** \(G(s) = \frac{4}{s^2 + 4s + 4}\), con polo doble en \(s = -2\).

</details>

### Tema 3: El op-amp inversor · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Obtener la función de transferencia \(G(s) = -\frac{Z_f(s)}{Z_i(s)}\) de un amplificador operacional ideal en configuración inversora.
- Reconocer y sintetizar controladores analógicos P, I, PI, PD y PID mediante la elección de redes RC en \(Z_i(s)\) y \(Z_f(s)\).
- Explicar por qué las etapas basadas en op-amps pueden conectarse en cascada sin efecto de carga entre ellas.

> **Problema real:** Antes de digitalizar un controlador o en lazos analógicos ultrarrápidos (fuentes conmutadas, actuadores piezoeléctricos), las acciones proporcional, integral y derivativa se construyen con amplificadores operacionales, resistencias y condensadores cuya función de transferencia debe diseñarse con precisión.

> **Modelo mental:** Gracias a la realimentación negativa y la altísima ganancia del op-amp ideal, el nodo inversor (\(V_-\)) queda anclado a **tierra virtual** (\(0\ \text{V}\)) sin absorber corriente. Toda la corriente que entra por \(Z_i(s)\) tiene que escapar obligatoriamente por \(Z_f(s)\), fijando \(V_o(s)/V_i(s) = -Z_f(s)/Z_i(s)\).

#### CÓMO FUNCIONA
![Op-amp inversor con Zi a la entrada y Zf de realimentación](content/figures/control-1/opamp-inversor.svg)

Bajo el modelo de **op-amp ideal** con realimentación negativa:
1. Las corrientes en ambas entradas son nulas: \(I_+ = I_- = 0\).
2. Las tensiones de entrada se igualan: \(V_- = V_+ = 0\) (tierra virtual).

Aplicando la ley de corrientes de Kirchhoff en el nodo inversor:
\[
\frac{V_i(s) - 0}{Z_i(s)} + \frac{V_o(s) - 0}{Z_f(s)} = 0 \;\Longrightarrow\; G(s) = \frac{V_o(s)}{V_i(s)} = -\frac{Z_f(s)}{Z_i(s)}
\]

Esta fórmula permite implementar acciones de control clásicas directamente:
- **Control P:** \(Z_i = R_1\), \(Z_f = R_2 \;\Rightarrow\; G(s) = -\frac{R_2}{R_1}\).
- **Control I (integrador):** \(Z_i = R_1\), \(Z_f = \frac{1}{sC} \;\Rightarrow\; G(s) = -\frac{1}{R_1 C s}\).
- **Control PI:** \(Z_i = R_1\), \(Z_f = R_2 + \frac{1}{sC} \;\Rightarrow\; G(s) = -\left(\frac{R_2}{R_1} + \frac{1}{R_1 C s}\right)\).

Además, como la impedancia de salida del op-amp es idealmente nula, dos etapas inversoras en cascada simplemente multiplican sus ganancias (y cancelan el signo negativo).

#### Glosario del tema
- **Tierra virtual:**
  - **Definición técnica:** Nodo conectado a la entrada inversora (\(V_-\)) de un op-amp con realimentación negativa y \(V_+ = 0\), cuyo potencial se mantiene en \(0\ \text{V}\) sin estar conectado físicamente a masa.
  - **En palabras sencillas:** Un punto del circuito que está a \(0\ \text{V}\) gracias al trabajo del op-amp, pero por donde no se fuga corriente a tierra.
  - **Ejemplo:** El nodo donde se unen \(Z_i\) y \(Z_f\) en el amplificador inversor.
  - **Error típico:** Creer que la tierra virtual absorbe corriente hacia masa; la corriente entra al nodo y sigue íntegra hacia \(Z_f$.
- **Controlador PI analógico:**
  - **Definición técnica:** Etapa inversora con \(Z_i = R_1\) y \(Z_f = R_2 + \frac{1}{sC}\) cuya función de transferencia es \(-\left(K_p + \frac{K_i}{s}\right)\) con \(K_p = \frac{R_2}{R_1}\) y \(K_i = \frac{1}{R_1 C}\).
  - **En palabras sencillas:** Un circuito que amplifica el error presente y, al mismo tiempo, acumula el error pasado en el condensador.
  - **Ejemplo:** Con \(R_1 = 10\ \text{k}\Omega\), \(R_2 = 100\ \text{k}\Omega\) y \(C = 10\ \mu\text{F}\), se obtiene \(G(s) = -\left(10 + \frac{10}{s}\right)\).
  - **Error típico:** Colocar \(R_2\) y \(C\) en paralelo en \(Z_f\) pensando que es un PI; en paralelo se obtiene un filtro pasa-bajos con ganancia, no un integrador puro.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```python
# verificacion.py
from sympy import symbols, simplify, Rational, apart

s = symbols("s")
R1, R2 = 10000, 100000
C = Rational(1, 100000)  # 10 microfaradios
Zf = R2 + 1 / (C * s)
G = simplify(-Zf / R1)
print("G(s):", apart(G))
```

```bash
python3 verificacion.py
```

> **Trampa común:** Olvidar el signo negativo de la configuración inversora (\(-Z_f/Z_i\)). Si conectas directamente una sola etapa inversora dentro de un lazo cerrado sin invertir de nuevo la señal, puedes convertir una realimentación negativa en positiva y desestabilizar el sistema.

#### Ejercicio verificable 3
Un amplificador operacional inversor tiene \(Z_i(s)\) formado por \(R_1 = 20\ \text{k}\Omega\) en paralelo con \(C_1 = 5\ \mu\text{F}\), y \(Z_f(s) = R_2 = 100\ \text{k}\Omega\). Obtén \(G(s) = V_o(s)/V_i(s)\) e identifica qué acción de control (P, PI o PD) implementa.

<details>
<summary>Ver solución comentada</summary>

1. La admitancia de entrada es \(Y_i(s) = \frac{1}{Z_i(s)} = \frac{1}{R_1} + sC_1\).
2. Aplicamos la fórmula del inversor:
\[
G(s) = -\frac{Z_f(s)}{Z_i(s)} = -R_2\left(\frac{1}{R_1} + sC_1\right) = -\left(\frac{R_2}{R_1} + R_2 C_1 s\right)
\]
3. Sustituimos \(R_1 = 20\,000\ \Omega\), \(R_2 = 100\,000\ \Omega\) y \(C_1 = 5 \times 10^{-6}\ \text{F}\):
   - \(\frac{R_2}{R_1} = \frac{100\,000}{20\,000} = 5\)
   - \(R_2 C_1 = 100\,000 \times 5 \times 10^{-6} = 0.5\ \text{s}\)
4. Por tanto \(G(s) = -(5 + 0.5s)\), que corresponde a un **controlador PD ideal** (con inversión de signo).

</details>

**Respuesta esperada:** \(G(s) = -(5 + 0.5s)\); implementa una acción de control **PD** (proporcional-derivativa).

</details>

### Tema 4: El op-amp no inversor y el regulador de tensión en serie · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Deducir la ganancia de un amplificador operacional no inversor \(V_o = V_+\left(1 + \frac{R_1}{R_2}\right)\) a partir del divisor de realimentación.
- Explicar el papel del diodo zener (referencia), el op-amp (controlador) y el transistor de paso \(Q_1\) (actuador) en un regulador de tensión serie.
- Verificar los límites físicos de operación: margen de entrada \(V_i - V_o\) y disipación térmica en el transistor de paso.

> **Problema real:** Las fuentes de laboratorio y muchos cargadores deben entregar una tensión fija aunque varíe la tensión de entrada o la corriente demandada por la carga. Un divisor resistivo simple falla porque su voltaje cae en cuanto conectas corriente; se necesita un lazo cerrado de control de tensión.

> **Modelo mental:** Un regulador serie es un sistema de control en lazo cerrado completo dentro de un circuito analógico: el zener fija la referencia \(V_+\), el divisor resistivo sensa \(V_o\), el op-amp calcula el error \(V_+ - V_-\) y el transistor de paso \(Q_1\) actúa como una válvula regulable que entrega la corriente necesaria para mantener \(V_- = V_+\).

#### CÓMO FUNCIONA
En el **amplificador no inversor**, la señal entra por la entrada (+) y la salida se realimenta a la entrada (−) mediante un divisor \(R_1\) (de la salida a −) y \(R_2\) (de − a tierra). Con realimentación negativa, el op-amp ajusta su salida hasta que \(V_- = V_+\). Como \(V_- = V_o \cdot \frac{R_2}{R_1+R_2}\):

\[ V_o = V_+ \left(1 + \frac{R_1}{R_2}\right) \]

La ganancia es siempre \(\ge 1\) y no invierte el signo.

Un **regulador serie** usa esa misma ecuación con tres piezas:
- **Referencia:** un zener fija \(V_+\) a una tensión estable.
- **Transistor de paso:** \(Q_1\) va entre la entrada y la salida y aporta la corriente que el op-amp no puede dar.
- **Op-amp:** maneja la base de \(Q_1\) para que la salida cumpla la ecuación.

**Reglas y casos límite:**
- **Margen de entrada.** El regulador solo funciona si \(V_i - V_o\) supera la caída mínima del transistor (unos \(0.7\ \text{V}\) de \(V_{BE}\) más la saturación del op-amp).
- **Potencia en \(Q_1\).** Disipa \((V_i - V_o)\cdot I_{\text{carga}}\). Cuando la diferencia es grande y la corriente es alta, requiere disipador o se reemplaza por un regulador conmutado.
- **La resistencia del zener** limita su corriente de polarización: \(I_z \approx (V_i - V_z)/R_z\).

#### Glosario del tema
- **Amplificador no inversor:**
  - **Definición técnica:** Configuración de op-amp con señal aplicada al terminal no inversor (\(+\)) y realimentación negativa por divisor resistivo, con ganancia \(A_v = 1 + \frac{R_1}{R_2}\) y alta impedancia de entrada.
  - **En palabras sencillas:** Un amplificador que multiplica el voltaje sin cambiarle el signo y sin cargar la fuente de entrada.
  - **Ejemplo:** Con \(V_+ = 6.2\ \text{V}\), \(R_1 = 30\ \text{k}\Omega\) y \(R_2 = 10\ \text{k}\Omega\), la salida es \(V_o = 6.2(1 + 3) = 24.8\ \text{V}\).
  - **Error típico:** Usar la fórmula del inversor \(R_1/R_2\) olvidando el término "\(1 +\)", lo que daría \(18.6\ \text{V}\) en lugar de \(24.8\ \text{V}\).
- **Transistor de paso (\(Q_1\)):**
  - **Definición técnica:** Transistor conectado en serie entre la alimentación no regulada \(V_i\) y la carga, gobernado en su base por el op-amp para absorber la caída \(V_i - V_o\) y suministrar la corriente de salida.
  - **En palabras sencillas:** La "llave de paso" de potencia que soporta la corriente que el op-amp por sí solo no podría entregar.
  - **Ejemplo:** Con \(V_i = 36\ \text{V}\), \(V_o = 24.8\ \text{V}\) e \(I_{\text{carga}} = 1\ \text{A}\), \(Q_1\) cae \(11.2\ \text{V}\) y disipa \(11.2\ \text{W}\).
  - **Error típico:** Diseñar el regulador olvidando verificar que \(V_i > V_o + V_{\text{dropout}}\) o sin calcular la potencia térmica en \(Q_1\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

**Ejemplo resuelto:** Entrada \(V_i = 36\) V. El zener de 6,2 V, polarizado con 1 kΩ, fija la entrada (+). El divisor de salida es de 30 kΩ (arriba) y 10 kΩ (abajo). ¿Cuánto vale \(V_o\)? Opciones: 12,4 V · 18,6 V · 24,8 V · 30,0 V.

\[ V_o\,\frac{10}{30+10} = 6{,}2 \;\Rightarrow\; V_o = 6{,}2\left(1+\frac{30}{10}\right) = 24{,}8\ \text{V} \]

**Archivo:** `regulador.py`

```python
# regulador.py — regulador serie: op-amp no inversor + transistor de paso
from sympy import Rational, symbols, solve

Vo = symbols("Vo")
Vz, R1, R2, Vi = Rational(62, 10), 30_000, 10_000, 36

# El op-amp iguala sus entradas: la tensión del divisor vale lo mismo que la del zener
salida = solve(Vo * R2 / (R1 + R2) - Vz, Vo)[0]
print("Vo =", float(salida), "V")
print("Caída en Q1 =", float(Vi - salida), "V")
```

```text
$ python3 regulador.py
Vo = 24.8 V
Caída en Q1 = 11.2 V
```

Respuesta: **24,8 V**. Las opciones 12,4 y 18,6 salen de errores típicos: usar el doble de \(V_z\) (12,4 V), o multiplicar solo por \(R_1/R_2\), que es la ganancia del inversor (18,6 V). Aquí sobran \(11{,}2\ \text{V}\) de margen, la potencia en \(Q_1\) con \(1\ \text{A}\) es \(11{,}2\ \text{W}\), y la corriente del zener es \((36 - 6{,}2)/1\,\text{k}\Omega \approx 29{,}8\ \text{mA}\).

> **Trampa común:** Invertir los roles de \(R_1\) (de la salida a \(V_-\)) y \(R_2\) (de \(V_-\) a tierra) en la fórmula \(1 + R_1/R_2\). Comprueba siempre que si \(R_1 = 0\) (cortocircuito de realimentación), obtienes un seguidor unitario con \(V_o = V_+\).

#### Ejercicio verificable 4
Con el mismo regulador serie del ejemplo (\(V_i = 36\ \text{V}\), zener \(V_z = 6{,}2\ \text{V}\) y \(R_2 = 10\ \text{k}\Omega\) abajo):
1. ¿Qué resistencia superior \(R_1\) da exactamente \(V_o = 15\ \text{V}\) de salida?
2. Si reemplazas el zener por uno de \(5{,}1\ \text{V}\) manteniendo el divisor original (\(R_1 = 30\ \text{k}\Omega\), \(R_2 = 10\ \text{k}\Omega\)), ¿cuánto vale \(V_o\)?

<details>
<summary>Ver solución comentada</summary>

1. De \(V_o = V_z\left(1 + \frac{R_1}{R_2}\right)\) despejamos \(R_1\):
\[
R_1 = R_2\left(\frac{V_o}{V_z} - 1\right) = 10\,\text{k}\Omega \left(\frac{15}{6{,}2} - 1\right) \approx 14{,}19\,\text{k}\Omega
\]
2. Con \(V_z = 5{,}1\ \text{V}\) y el divisor original (\(1 + 30/10 = 4\)):
\[
V_o = 5{,}1 \times 4 = 20{,}4\ \text{V}
\]

</details>

**Respuesta esperada:** 1) \(R_1 \approx 14{,}19\ \text{k}\Omega\); 2) \(V_o = 20{,}4\ \text{V}\).

</details>

> **Hacia dónde vamos:** En el [Módulo 8: Sistemas físicos](/curso/control-1/8) continuarás dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (sin empezar en carpetas desconectadas) para avanzar hacia **Modelado de sistemas físicos**.
