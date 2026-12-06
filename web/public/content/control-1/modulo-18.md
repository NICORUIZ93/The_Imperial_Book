# Módulo 18: Acciones básicas de control: P, I, D

El controlador decide cuánta acción aplicar según el error. Aquí verás qué hace cada acción con números y no solo con palabras, para que puedas explicar ventajas y desventajas con argumentos.

**Al terminar podrás:**

- Escribir la ley de control y \(C(s)\) de ON/OFF, P, I, D, PI, PD y PID.
- Calcular el error en estado estacionario y ver por qué la acción integral lo elimina.
- Mostrar con un ejemplo numérico el efecto de cada ganancia.
- Responder el punto 4 del Parcial 1 con argumentos técnicos.

> **De dónde venimos:** En el [Módulo 17: Lugar de raíces](/curso/control-1/17) cerraste *Práctica verificable de Lugar de raíces*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)**) para dar el siguiente paso lógico: **Acciones básicas de control: P, I, D**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/control-1/aurora-control`.

## Aprende construyendo

### Tema 1: La idea de las acciones P, I y D: presente, pasado y tendencia · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Escribir la ley de control PID en el dominio del tiempo \(u(t)\) y su función de transferencia \(C(s)\) tanto en forma paralela \((K_p, K_i, K_d)\) como en forma estándar industrial \((K_p, T_i, T_d)\).
- Convertir sin ambigüedad entre ambas parametrizaciones mediante \(T_i = K_p/K_i\) y \(T_d = K_d/K_p\).
- Explicar la función física de cada término: presente (P), error acumulado pasado (I) y tendencia futura (D).

> **Problema real:** Más del 90 % de los lazos de control en refinerías, robótica y climatización utilizan controladores PID o sus subconjuntos (P, PI, PD). Sin embargo, un PLC suele pedir \((K_p, T_i, T_d)\) mientras un script de simulación pide \((K_p, K_i, K_d)\); confundir ambas convenciones desajusta por completo la planta.

> **Modelo mental:** Imagina que conduces un auto manteniéndolo en el centro del carril: la acción **P** corrige según qué tan desviado estás *ahora*, la acción **I** corrige una inclinación constante de la carretera acumulando el desvío *pasado*, y la acción **D** frena el giro del volante al ver qué tan rápido te acercas al centro (*tendencia*).

#### CÓMO FUNCIONA
En la **forma paralela** (ideal), la señal de control es la suma directa de las tres acciones:
\[
u(t) = K_p\,e(t) + K_i \int_0^t e(\tau)\,d\tau + K_d\,\frac{de(t)}{dt}
\;\Longleftrightarrow\;
C(s) = K_p + \frac{K_i}{s} + K_d s
\]
En la **forma estándar** (industrial), se factoriza la ganancia proporcional \(K_p\):
\[
C(s) = K_p\left(1 + \frac{1}{T_i s} + T_d s\right)
\]
Igualando término a término se obtienen las relaciones de conversión:
\[
T_i = \frac{K_p}{K_i} \quad (\text{tiempo integral, en s}), \qquad T_d = \frac{K_d}{K_p} \quad (\text{tiempo derivativo, en s})
\]
Observa que reducir \(T_i\) **aumenta** la acción integral (\(K_i = K_p/T_i\)), mientras que aumentar \(T_d\) **aumenta** la acción derivativa (\(K_d = K_p T_d\)).

#### Glosario del tema
- **Tiempo integral (\(T_i\)):**
  - **Definición técnica:** Constante de tiempo en la forma estándar \(C(s) = K_p(1 + \frac{1}{T_i s} + T_d s)\) que indica cuánto tarda la acción integral en igualar a la acción proporcional ante un error escalón constante.
  - **En palabras sencillas:** Qué tan rápido el controlador "recuerda" y acumula el error persistente; un \(T_i\) más pequeño significa integración más agresiva.
  - **Ejemplo:** Con \(K_p = 4\) y \(K_i = 2\), resulta \(T_i = 4/2 = 2\ \text{s}\).
  - **Error típico:** Poner \(T_i = 0\) en un PLC para intentar "apagar" la acción integral; como \(T_i\) está en el denominador, apagarla requiere \(T_i \to \infty\) (o \(K_i = 0\)).
- **Tiempo derivativo (\(T_d\)):**
  - **Definición técnica:** Constante de tiempo \(T_d = K_d/K_p\) que cuantifica cuánto anticipa la acción derivativa el cambio del error en el tiempo.
  - **En palabras sencillas:** Cuántos segundos "mira hacia adelante" el controlador para frenar antes de pasarse.
  - **Ejemplo:** Con \(K_p = 4\) y \(K_d = 0.5\), resulta \(T_d = 0.5/4 = 0.125\ \text{s}\).
  - **Error típico:** Implementar una derivada pura \(K_d s\) en presencia de ruido de alta frecuencia del sensor sin un filtro pasa-bajos derivativo \(\frac{K_d s}{1 + \tau_f s}\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```python
# verificacion.py
Kp, Ki, Kd = 4, 2, 0.5
Ti = Kp / Ki
Td = Kd / Kp
print("Ti:", Ti)
print("Td:", Td)
```

```bash
python3 verificacion.py
```

> **Trampa común:** Cambiar \(K_p\) en la forma estándar \(K_p(1 + \frac{1}{T_i s} + T_d s)\) creyendo que solo se modifica la parte proporcional. Como \(K_p\) multiplica todo el paréntesis, escalar \(K_p\) escala simultáneamente \(K_i = K_p/T_i\) y \(K_d = K_p T_d\).

#### Ejercicio verificable 1
Un controlador PID industrial está configurado en forma estándar con \(K_p = 6\), \(T_i = 3\ \text{s}\) y \(T_d = 0.25\ \text{s}\). Calcula sus ganancias equivalentes en forma paralela \((K_p, K_i, K_d)\) y escribe \(C(s)\) como una única fracción racional.

<details>
<summary>Ver solución comentada</summary>

1. Calculamos las ganancias paralelas:
   - \(K_p = 6\)
   - \(K_i = \frac{K_p}{T_i} = \frac{6}{3} = 2\ \text{s}^{-1}\)
   - \(K_d = K_p T_d = 6 \times 0.25 = 1.5\ \text{s}\)
2. Escribimos \(C(s)\) con denominador común \(s\):
\[
C(s) = 6 + \frac{2}{s} + 1.5s = \frac{1.5s^2 + 6s + 2}{s}
\]

</details>

**Respuesta esperada:** \(K_p = 6\), \(K_i = 2\), \(K_d = 1.5\); \(C(s) = \frac{1.5s^2 + 6s + 2}{s}\).

</details>

### Tema 2: Error en estado estacionario · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Aplicar el teorema del valor final para calcular el error en estado estacionario \(e_{ss} = \lim_{s \to 0} s\,E(s)\) ante entradas escalón y rampa.
- Definir la constante de error de posición \(K_{\text{pos}} = \lim_{s \to 0} C(s)P(s)\) y demostrar por qué un integrador en \(C(s)P(s)\) anula el error al escalón.
- Verificar la estabilidad en lazo cerrado antes de invocar el teorema del valor final.

> **Problema real:** Un controlador proporcional en un horno o en un tanque mantiene siempre un pequeño error permanente (offset) entre la consigna y la salida medida. Saber calcular \(e_{ss}\) te dice de antemano si necesitas añadir acción integral para cumplir la tolerancia del proceso.

> **Modelo mental:** Para mantener una planta tipo 0 en una altura o temperatura distinta de cero, el actuador necesita una señal constante \(u_{\infty} \ne 0\). Un controlador puramente proporcional (\(u = K_p e\)) **necesita que exista un error distinto de cero** para producir ese esfuerzo; solo un integrador puede sostener \(u_{\infty} \ne 0\) cuando \(e_{\infty} = 0\).

#### CÓMO FUNCIONA
En un lazo cerrado estable con realimentación unitaria y función de lazo abierto \(L(s) = C(s)P(s)\), el error es:
\[
E(s) = \frac{1}{1 + C(s)P(s)}\,R(s)
\]
Ante un **escalón unitario** \(R(s) = \frac{1}{s}\), el teorema del valor final da:
\[
e_{ss} = \lim_{s \to 0} s\,E(s) = \lim_{s \to 0} \frac{1}{1 + C(s)P(s)} = \frac{1}{1 + K_{\text{pos}}}, \qquad K_{\text{pos}} = \lim_{s \to 0} C(s)P(s)
\]
- Si \(L(s)\) no tiene polos en el origen (**sistema tipo 0**), \(K_{\text{pos}}\) es finita y queda un error finito \(e_{ss} = \frac{1}{1 + K_{\text{pos}}} \ne 0\).
- Si el controlador añade un integrador (\(\frac{1}{s}\), control PI o PID), \(L(s)\) pasa a **tipo 1**, \(K_{\text{pos}} \to \infty\) y el error ante escalón cae exactamente a \(e_{ss} = 0\).

#### Glosario del tema
- **Error en estado estacionario (\(e_{ss}\)):**
  - **Definición técnica:** Límite \(\lim_{t \to \infty} e(t) = \lim_{s \to 0} sE(s)\) (siempre que todos los polos de \(sE(s)\) estén en el semiplano izquierdo abierto).
  - **En palabras sencillas:** La diferencia que nunca desaparece entre lo que pediste y lo que el sistema logró cuando ya se estabilizó.
  - **Ejemplo:** Con \(P(s) = \frac{1}{s+2}\) y \(C(s) = 4\), \(K_{\text{pos}} = 2\) y \(e_{ss} = \frac{1}{1+2} = \frac{1}{3}\).
  - **Error típico:** Aplicar el teorema del valor final a un lazo inestable y obtener un número finito completamente falso.
- **Tipo de sistema (\(N\)):**
  - **Definición técnica:** Número de polos en el origen (\(1/s^N\)) presentes en la función de transferencia de lazo abierto \(L(s) = C(s)P(s)\).
  - **En palabras sencillas:** Cuántos integradores puros hay en el lazo abierto para empujar el error hacia cero.
  - **Ejemplo:** Una planta \(P(s) = \frac{1}{s+2}\) con control P es tipo 0; con control PI \(C(s) = K_p + \frac{K_i}{s}\) se vuelve tipo 1.
  - **Error típico:** Contar el orden del denominador (grado del polinomio) en vez del número de factores \(s\) exactamente en el origen.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```python
# verificacion.py
from sympy import symbols, limit

s = symbols("s")
P = 1 / (s + 2)
C = 4
e_ss = limit(1 / (1 + C * P), s, 0)
print("e_ss:", e_ss)
```

```bash
python3 verificacion.py
```

> **Trampa común:** Olvidar multiplicar por la amplitud \(A\) del escalón cuando la referencia no es unitaria (\(R(s) = A/s\)). El error en estado estacionario ante un escalón de magnitud \(A\) es \(e_{ss} = \frac{A}{1 + K_{\text{pos}}}\), no \(\frac{1}{1 + K_{\text{pos}}}\).

#### Ejercicio verificable 2
Para la planta \(P(s) = \frac{3}{s + 5}\) en realimentación negativa unitaria con un controlador proporcional \(C(s) = K_p\), ¿qué valor mínimo de \(K_p\) garantiza un error en estado estacionario \(e_{ss} \le 0.1\) ante un escalón unitario?

<details>
<summary>Ver solución comentada</summary>

1. Calculamos la constante de error de posición:
\[
K_{\text{pos}} = \lim_{s \to 0} K_p \cdot \frac{3}{s + 5} = \frac{3 K_p}{5}
\]
2. Imponemos la condición de error:
\[
e_{ss} = \frac{1}{1 + \frac{3K_p}{5}} \le 0.1 \;\Longrightarrow\; 1 + \frac{3K_p}{5} \ge 10 \;\Longrightarrow\; \frac{3K_p}{5} \ge 9 \;\Longrightarrow\; K_p \ge 15
\]
3. El polo en lazo cerrado es \(s = -(5 + 3K_p) = -50 < 0\), así que el lazo es estable y el teorema del valor final es válido.

</details>

**Respuesta esperada:** \(K_p \ge 15\).

</details>

### Tema 3: Cada acción, con números · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Cuantificar el efecto de incrementar \(K_p\) sobre la rapidez, el sobreimpulso y el error en estado estacionario de una planta dada.
- Cuantificar cómo \(K_i\) elimina el error estacionario a costa de reducir el amortiguamiento relativo.
- Cuantificar cómo \(K_d\) añade amortiguamiento (aumenta \(\zeta\)) sin alterar la ganancia estática ni el error estacionario.

> **Problema real:** Decir de memoria que "subir \(K_p\) hace el sistema más rápido" no basta en una puesta en marcha ni en un examen técnico: necesitas demostrar con números cuánto baja \(e_{ss}\), cuánto sube \(\omega_n\) y cuánto cae \(\zeta\) al cambiar cada ganancia.

> **Modelo mental:** En una planta de segundo orden \(P(s) = \frac{1}{s^2 + 2s + 1}\), \(K_p\) endurece el "resorte" del lazo (sube \(\omega_n^2\)), \(K_d\) añade un "amortiguador" virtual (sube el coeficiente de \(s\)), y \(K_i\) añade un tercer polo en el origen que garantiza error nulo pero quita margen de estabilidad.

#### CÓMO FUNCIONA
![Efecto de subir Kp](content/figures/control-1/efecto-kp.svg)

Considera el efecto numérico sobre una planta de primer orden \(P(s) = \frac{1}{s + 1}\) en realimentación unitaria:
- **Con control P (\(C(s) = K_p\)):** \(T(s) = \frac{K_p}{s + 1 + K_p}\). Subir \(K_p\) de \(1\) a \(9\) mueve el polo de \(-2\) a \(-10\) (5 veces más rápido) y reduce el error al escalón de \(e_{ss} = 0.5\) a \(e_{ss} = \frac{1}{1+9} = 0.1\), pero nunca llega a \(0\).
- **Con control PI (\(C(s) = K_p + \frac{K_i}{s}\)):** \(T(s) = \frac{K_p s + K_i}{s^2 + (1 + K_p)s + K_i}\). Ahora \(T(0) = 1 \;\Rightarrow\; e_{ss} = 0\), pero el sistema pasa a segundo orden y puede presentar sobreimpulso si \(K_i\) es grande.
- **Con control PD (\(C(s) = K_p + K_d s\)) sobre una planta de segundo orden \(\frac{1}{s^2 + a s}\):** el término \(K_d s\) suma directamente al coeficiente amortiguador \((a + K_d)s\), reduciendo el sobreimpulso y acortando \(t_s\).

#### Glosario del tema
- **Offset (error estacionario residual):**
  - **Definición técnica:** Desviación permanente \(e_{ss} = \frac{1}{1 + K_p G_p(0)}\) inherente al control proporcional sobre plantas sin integrador.
  - **En palabras sencillas:** El error fijo que siempre sobra con control P, aunque subas mucho \(K_p\).
  - **Ejemplo:** Con \(P(0) = 1\) y \(K_p = 9\), el offset es \(1/10 = 10\%\) de la referencia.
  - **Error típico:** Intentar eliminar el offset subiendo \(K_p \to \infty\); en plantas reales de orden \(\ge 2\) eso satura actuadores y vuelve inestable el lazo.
- **Amortiguamiento derivativo:**
  - **Definición técnica:** Incremento en el coeficiente del término lineal en \(s\) del polinomio característico en lazo cerrado aportado por \(K_d s\), que incrementa \(\zeta\) y el margen de fase.
  - **En palabras sencillas:** El freno anticipado que evita que la salida rebote demasiado al llegar a la referencia.
  - **Ejemplo:** En \(P(s) = \frac{1}{s^2}\), un control P oscila sin parar (\(\zeta = 0\)), mientras que un PD estabiliza el sistema con \(\zeta = \frac{K_d}{2\sqrt{K_p}}\).
  - **Error típico:** Esperar que aumentar \(K_d\) reduzca el error en estado estacionario ante un escalón; en estado estacionario \(\dot e = 0\), así que la acción D aporta exactamente \(0\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```python
# verificacion.py
from sympy import Rational

Kp = 9
e_ss = Rational(1, 1 + Kp)
print("e_ss:", e_ss)
```

```bash
python3 verificacion.py
```

> **Trampa común:** Asumir que la acción integral mejora siempre todos los indicadores. Si bien lleva \(e_{ss}\) a cero ante escalones, añade un polo en el origen (\(-90^\circ\) de fase en baja frecuencia) que incrementa el sobreimpulso y puede inestabilizar plantas que ya tienen un integrador.

#### Ejercicio verificable 3
A la planta integradora doble \(P(s) = \frac{1}{s^2}\) se le aplica un controlador PD \(C(s) = K_p + K_d s\) en realimentación negativa unitaria. Halla la función de transferencia en lazo cerrado \(T(s)\) y calcula los valores de \(K_p\) y \(K_d\) para que el denominador tenga \(\omega_n = 4\ \text{rad/s}\) y \(\zeta = 0.7\).

<details>
<summary>Ver solución comentada</summary>

1. Calculamos \(T(s)\):
\[
T(s) = \frac{C(s)P(s)}{1 + C(s)P(s)} = \frac{K_d s + K_p}{s^2 + K_d s + K_p}
\]
2. Igualamos el denominador con \(s^2 + 2\zeta\omega_n s + \omega_n^2\):
   - \(K_p = \omega_n^2 = 4^2 = 16\)
   - \(K_d = 2\zeta\omega_n = 2 \times 0.7 \times 4 = 5.6\)

</details>

**Respuesta esperada:** \(T(s) = \frac{K_d s + K_p}{s^2 + K_d s + K_p}\); \(K_p = 16\), \(K_d = 5.6\).

</details>

### Tema 4: Ventajas y desventajas (punto 4 del Parcial 1) · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Comparar con argumentos técnicos y cuantitativos las acciones ON/OFF, P, I, D, PI, PD y PID.
- Calcular la constante de error de velocidad \(K_v = \lim_{s \to 0} s\,C(s)G(s)\) y el error estacionario ante entrada rampa \(e_{ss,\text{rampa}} = 1/K_v\).
- Seleccionar la estructura de controlador adecuada según las prioridades de la planta (precisión, ruido de medición, estabilidad y costo).

> **Problema real:** No toda planta necesita un PID completo: en un lazo de caudal muy ruidoso, activar la acción D amplifica el ruido y desgasta la válvula en días; en un termostato doméstico barato, un control ON/OFF con histéresis es suficiente. Elegir el controlador correcto exige conocer sus ventajas y límites exactos.

> **Modelo mental:** Cada acción resuelve un problema concreto e introduce una contrapartida: **ON/OFF** es barato pero oscila; **P** es simple pero deja offset; **I** elimina el offset pero quita estabilidad; **D** amortigua y acelera pero amplifica ruido de alta frecuencia.

#### CÓMO FUNCIONA
Resumen técnico para seleccionar y justificar cada estructura:
- **ON/OFF (todo-nada):** solo dos estados de salida; muy económico, pero genera ciclos límite continuos (oscilación alrededor de la consigna) y desgaste mecánico.
- **P:** simple y mejora la velocidad, pero mantiene error estacionario \(e_{ss} = \frac{1}{1+K_{\text{pos}}}\) en plantas tipo 0.
- **PI:** elimina el error ante escalón (\(K_{\text{pos}} = \infty\)) y da error finito ante rampa (\(e_{ss,\text{rampa}} = \frac{1}{K_v}\) con \(K_v = \lim_{s \to 0} s\,C(s)G(s)\)); es el estándar industrial en lazos con ruido, aunque aumenta el sobreimpulso.
- **PD:** mejora el transitorio (menos sobreimpulso y menor \(t_s\)) y añade margen de fase, pero no elimina el offset y amplifica el ruido de medición.
- **PID:** combina precisión estacionaria (I) con rapidez y amortiguamiento (P y D), pero requiere sintonizar tres parámetros y filtrar la derivada.

#### Glosario del tema
- **Constante de error de velocidad (\(K_v\)):**
  - **Definición técnica:** Límite \(K_v = \lim_{s \to 0} s\,C(s)G(s)\) que determina el error en estado estacionario ante una entrada rampa unitaria \(r(t) = t\) mediante \(e_{ss,\text{rampa}} = 1/K_v\).
  - **En palabras sencillas:** Qué tan bien sigue el sistema una referencia que cambia a velocidad constante (como un radar siguiendo un avión).
  - **Ejemplo:** Para \(C(s)G(s) = \frac{4}{s(s+2)}\), \(K_v = \frac{4}{2} = 2\ \text{s}^{-1}\) y el error de seguimiento a la rampa es \(1/2 = 0.5\).
  - **Error típico:** Calcular \(K_v\) sin multiplicar por \(s\), obteniendo \(\infty\) en un sistema tipo 1.
- **Amplificación de ruido derivativo:**
  - **Definición técnica:** Crecimiento lineal de la ganancia \(|K_d j\omega| = K_d\omega\) con la frecuencia, que convierte pequeñas fluctuaciones rápidas del sensor en picos bruscos en el actuador.
  - **En palabras sencillas:** El efecto por el cual la acción D hace "temblar" una válvula o motor cuando el sensor tiene ruido eléctrico.
  - **Ejemplo:** Un ruido de \(0.01\ \text{V}\) a \(100\ \text{rad/s}\) multiplicado por \(K_d = 1\) produce una oscilación de \(1\ \text{V}\) en el mando.
  - **Error típico:** Activar la acción D en sensores de caudal o presión sin filtrado previo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```python
# verificacion.py
from sympy import symbols, limit

s = symbols("s")
CG = 4 / (s * (s + 2))
Kv = limit(s * CG, s, 0)
print("Kv:", Kv)
print("error_rampa:", 1 / Kv)
```

```bash
python3 verificacion.py
```

> **Trampa común:** Afirmar que un sistema tipo 1 (con un integrador en \(C(s)G(s)\)) tiene error cero ante una entrada rampa. Un sistema tipo 1 tiene error cero ante **escalón**, pero error **constante y finito** (\(1/K_v\)) ante una rampa; para error cero ante rampa se requiere un sistema tipo 2.

#### Ejercicio verificable 4
Un lazo con realimentación unitaria tiene función de transferencia de lazo abierto \(C(s)G(s) = \frac{K}{s(s + 4)}\). ¿Qué valor de \(K\) se requiere para que el error en estado estacionario ante una entrada rampa unitaria \(r(t) = t\) sea exactamente \(e_{ss,\text{rampa}} = 0.2\)? Verifica que el lazo cerrado sea estable para ese \(K\).

<details>
<summary>Ver solución comentada</summary>

1. Calculamos \(K_v\):
\[
K_v = \lim_{s \to 0} s \cdot \frac{K}{s(s + 4)} = \frac{K}{4}
\]
2. Imponemos \(e_{ss,\text{rampa}} = \frac{1}{K_v} = 0.2 \;\Rightarrow\; K_v = 5\ \text{s}^{-1}\):
\[
\frac{K}{4} = 5 \;\Longrightarrow\; K = 20
\]
3. El polinomio característico en lazo cerrado es \(s^2 + 4s + 20 = 0\), cuyas raíces son \(s = -2 \pm j4\) (parte real negativa), por lo que el lazo es estable.

</details>

**Respuesta esperada:** \(K = 20\) (con polos estables en \(s = -2 \pm j4\)).

</details>

### Tema 5: Sintonía de Ziegler-Nichols · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Describir el procedimiento experimental del método de oscilación última (lazo cerrado) de Ziegler-Nichols para medir \(K_u\) y \(P_u\).
- Calcular las ganancias iniciales de controladores P, PI y PID aplicando la tabla clásica de Ziegler-Nichols.
- Reconocer los límites y el carácter agresivo (razón de decaimiento \(1/4\)) de esta sintonía como punto de partida que suele requerir ajuste fino.

> **Problema real:** En planta industrial muchas veces no existe un modelo matemático exacto de un intercambiador de calor o un reactor, pero necesitas poner en marcha el controlador PID hoy mismo. El método de Ziegler-Nichols permite obtener ganancias iniciales razonables a partir de una prueba directa en lazo cerrado.

> **Modelo mental:** Llevas el sistema con control puramente proporcional al borde exacto de la inestabilidad (oscilación sostenida) para medir dos huellas dactilares de la planta: cuánta ganancia aguanta (\(K_u\)) y a qué ritmo oscila (\(P_u\)). Luego retrocedes un margen de seguridad fijo según la tabla.

#### CÓMO FUNCIONA
El **segundo método de Ziegler-Nichols (lazo cerrado)** sigue dos pasos:
1. Anula las acciones integral y derivativa (\(T_i = \infty\), \(T_d = 0\)) y aumenta \(K_p\) progresivamente hasta que la salida presente una oscilación sostenida de amplitud constante. Registra esa **ganancia última** \(K_u\) y el **periodo último** \(P_u\) (en segundos).
2. Calcula los parámetros de la forma estándar \(C(s) = K_p(1 + \frac{1}{T_i s} + T_d s)\):
   - **Control P:** \(K_p = 0.5\,K_u\)
   - **Control PI:** \(K_p = 0.45\,K_u\), \(T_i = \frac{P_u}{1.2}\)
   - **Control PID:** \(K_p = 0.6\,K_u\), \(T_i = \frac{P_u}{2}\), \(T_d = \frac{P_u}{8}\)

Estas reglas buscan una razón de decaimiento de \(1/4\) entre picos consecutivos, lo que suele producir sobreimpulsos elevados (del orden de \(25\%\)–\(50\%\)) que luego se suavizan ajustando \(K_p\) y \(T_i\).

#### Glosario del tema
- **Ganancia última (\(K_u\)):**
  - **Definición técnica:** Valor mínimo de ganancia proporcional que sitúa un par de polos en lazo cerrado exactamente sobre el eje imaginario (\(s = \pm j\omega_u\)), produciendo estabilidad marginal.
  - **En palabras sencillas:** La ganancia exacta con la que la planta empieza a oscilar sin apagarse ni explotar.
  - **Ejemplo:** Si con \(K_u = 10\) la salida oscila de forma sostenida, la sintonía PID inicial usa \(K_p = 0.6 \times 10 = 6\).
  - **Error típico:** Intentar aplicar el método a plantas de primer o segundo orden puro sin retardo, donde el lazo nunca cruza el eje imaginario para ningún \(K_p > 0\) (\(K_u\) no existe).
- **Periodo último (\(P_u\)):**
  - **Definición técnica:** Duración de un ciclo completo de la oscilación sostenida obtenida en \(K_p = K_u\), relacionado con la frecuencia de cruce por \(P_u = 2\pi/\omega_u\).
  - **En palabras sencillas:** El tiempo en segundos entre dos crestas seguidas cuando el sistema oscila al límite.
  - **Ejemplo:** Con \(P_u = 2\ \text{s}\), la sintonía PID fija \(T_i = 1\ \text{s}\) y \(T_d = 0.25\ \text{s}\).
  - **Error típico:** Usar la frecuencia angular \(\omega_u\) (en \(\text{rad/s}\)) directamente en las fórmulas de \(T_i\) y \(T_d\) en lugar del periodo \(P_u = 2\pi/\omega_u\) (en segundos).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```python
# verificacion.py
Ku, Pu = 10, 2
Kp_P = 0.5 * Ku
Kp_PI, Ti_PI = 0.45 * Ku, Pu / 1.2
Kp_PID, Ti_PID, Td_PID = 0.6 * Ku, Pu / 2, Pu / 8
print("P:", Kp_P)
print("PI:", Kp_PI, Ti_PI)
print("PID:", Kp_PID, Ti_PID, Td_PID)
```

```bash
python3 verificacion.py
```

> **Trampa común:** Cargar los valores \(T_i\) y \(T_d\) de Ziegler-Nichols directamente como si fueran \(K_i\) y \(K_d\) en un controlador de forma paralela. Recuerda convertir siempre: \(K_i = K_p / T_i\) y \(K_d = K_p T_d\).

#### Ejercicio verificable 5
En una prueba en lazo cerrado con control proporcional puro sobre una planta térmica, se observa oscilación sostenida con \(K_u = 20\) y periodo \(P_u = 4\ \text{s}\). Calcula los parámetros \((K_p, T_i, T_d)\) del PID de Ziegler-Nichols y sus ganancias equivalentes en forma paralela \((K_p, K_i, K_d)\).

<details>
<summary>Ver solución comentada</summary>

1. Aplicamos la tabla de Ziegler-Nichols para PID:
   - \(K_p = 0.6\,K_u = 0.6 \times 20 = 12\)
   - \(T_i = \frac{P_u}{2} = \frac{4}{2} = 2\ \text{s}\)
   - \(T_d = \frac{P_u}{8} = \frac{4}{8} = 0.5\ \text{s}\)
2. Convertimos a la forma paralela:
   - \(K_i = \frac{K_p}{T_i} = \frac{12}{2} = 6\ \text{s}^{-1}\)
   - \(K_d = K_p T_d = 12 \times 0.5 = 6\ \text{s}\)

</details>

**Respuesta esperada:** Forma estándar: \(K_p = 12\), \(T_i = 2\ \text{s}\), \(T_d = 0.5\ \text{s}\); forma paralela: \(K_p = 12\), \(K_i = 6\), \(K_d = 6\).

</details>

> **Hacia dónde vamos:** En el [Módulo 19: Compensadores](/curso/control-1/19) continuarás dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (sin empezar en carpetas desconectadas) para avanzar hacia **Compensadores de adelanto y atraso**.
