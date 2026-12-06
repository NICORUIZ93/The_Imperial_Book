# Módulo 19: Compensadores de adelanto y atraso

> Cuando ajustar solo una ganancia proporcional \(K\) no alcanza para cumplir rapidez y error estacionario a la vez, añades un compensador dinámico \(G_c(s) = K_c \frac{s+z}{s+p}\): un cero y un polo colocados estratégicamente para moldear el lugar de las raíces o la respuesta en frecuencia.

\[G_c(s) = K_c\,\frac{s+z}{s+p}\qquad \text{adelanto: } z<p \qquad \text{atraso: } z>p\]

> **De dónde venimos:** En el [Módulo 18: Acciones P, I, D](/curso/control-1/18) cerraste *Práctica verificable de Acciones P, I, D*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)**) para dar el siguiente paso lógico: **Compensadores de adelanto y atraso**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/control-1/aurora-control`.

## Aprende construyendo

### Tema 1: Diseño de un compensador de adelanto (Lead) · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- distinguir cuándo elegir un compensador de **adelanto** (\(z < p\)) frente a uno de atraso;
- calcular la deficiencia angular \(\phi\) necesaria para forzar el lugar de las raíces por un polo deseado \(s_d\);
- ubicar \(z\) y \(p\) con bisectriz geométrica o cancelación y ajustar \(K_c\) por condición de magnitud.

**Conceptos clave:** `compensador de adelanto`, `condición de ángulo`, `deficiencia angular`, `transitorio`

> **Problema real:** Necesitas un tiempo de asentamiento dos veces menor y menor sobrepaso en un servo, pero subir la ganancia \(K\) vuelve el lazo inestable porque las ramas del lugar de las raíces se doblan hacia el semiplano derecho.

> **Modelo mental:** Un compensador de adelanto es como mirar un paso adelante en una curva (similar a un PD): como el cero \(z\) está más cerca del origen que el polo \(p\), aporta ángulo positivo que «jala» todo el lugar de las raíces hacia la izquierda (más rápido y más amortiguado).

#### Glosario del tema

**compensador de adelanto (lead)**
- **Definición técnica:** Red dinámica de primer orden \(G_c(s) = K_c \frac{s+z}{s+p}\) con \(0 < z < p\), que aporta adelanto de fase positivo para mejorar el transitorio y el margen de fase.
- **En palabras sencillas:** Un filtro que inyecta anticipación de fase para hacer el sistema más rápido y estable en su respuesta transitoria.
- **Dónde se rompe la comparación:** Aunque reduce el error algo al aumentar la ganancia en altas/medias frecuencias, su foco no es multiplicar \(K_v\) por 10x como el atraso, sino mover polos dominantes a la izquierda.
- **Ejemplo:** Con deficiencia angular \(\phi = 30^\circ\), el parámetro \(\alpha = \frac{1 - \operatorname{sen}(30^\circ)}{1 + \operatorname{sen}(30^\circ)} = \frac{1}{3}\).
- **Error típico:** Colocar \(p < z\) creyendo que estás haciendo un adelanto (con \(p < z\) añades atraso de fase y empeoras la estabilidad transitoria).

#### CÓMO FUNCIONA

```mermaid
flowchart LR
  P["Polo deseado s_d"] --> A["Medir deficiencia angular phi"]
  A --> B["Ubicar cero z < polo p"]
  B --> C["Calcular ganancia K_c por magnitud"]
```

> **Trampa común:** El ángulo que aporta un solo par cero-polo de adelanto práctico suele limitarse a \(\phi \le 60^\circ\) para evitar una relación \(p/z\) enorme que amplifique ruido de alta frecuencia.

#### Checkpoint 1.1
En \(G_c(s) = K_c \frac{s+z}{s+p}\), ¿qué relación entre \(z\) y \(p\) define a un compensador de adelanto?

Respuesta: \(z < p\) (el cero está más cerca del origen que el polo).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Código y verificación
```python
# verificacion.py
from sympy import sin, pi, N

phi = pi / 6  # 30 grados
alpha = N((1 - sin(phi)) / (1 + sin(phi)), 3)
print("alpha:", alpha)
```

```bash
python3 verificacion.py
```

#### Ejercicio verificable 1
Avanzado. Para \(\phi = 30^\circ\), ¿qué valor exacto tiene \(\alpha = \frac{1 - \operatorname{sen}\phi}{1 + \operatorname{sen}\phi}\)?

<details>
<summary>Ver solución comentada</summary>

\(\operatorname{sen}(30^\circ) = 0.5\), luego \(\alpha = \frac{1 - 0.5}{1 + 0.5} = \frac{0.5}{1.5} = \frac{1}{3} \approx 0.333\).

</details>

**Respuesta esperada:** 0.333

</details>

### Tema 2: Diseño de un compensador de atraso (Lag) · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- multiplicar la constante de error estático (\(K_p\) o \(K_v\)) en un factor \(\beta = z/p > 1\);
- colocar el par dipolo \(z, p\) muy cerca del origen para que aporte menos de \(5^\circ\) de atraso en \(s_d\);
- conservar casi intactos los polos dominantes ya logrados mientras mejoras la precisión en estado estacionario.

**Conceptos clave:** `compensador de atraso`, `error estacionario`, `factor β = z/p`, `dipolo`

> **Problema real:** El sistema ya responde rápido y bien amortiguado, pero el error en estado estacionario ante rampa sigue siendo 10 veces mayor de lo permitido por especificación.

> **Modelo mental:** Un compensador de atraso coloca un cero y un polo pegados cerca del origen como una pareja silenciosa: lejos de ahí (en el polo rápido \(s_d\)) sus ángulos se cancelan casi por completo, pero en \(s = 0\) (bajas frecuencias) multiplican la ganancia por \(\beta = z/p\).

#### CÓMO FUNCIONA

En \(s \to 0\):
\[G_c(0) = \frac{z}{p} = \beta > 1 \qquad (z > p \text{ y ambos } \ll |s_d|)\]
Si quieres mejorar \(K_v\) por 10 sin mover los polos dominantes, eliges \(p = 0.01\) y \(z = 0.1\) (\(\beta = 10\)).

> **Trampa común:** Ubicar el cero \(z\) demasiado lejos del origen resta demasiado ángulo negativo sobre \(s_d\), desestabilizando el transitorio.

#### Checkpoint 2.1
Si un compensador de atraso tiene \(z = 0.1\) y \(p = 0.01\), ¿en qué factor \(\beta\) multiplica a \(K_v\) (asumiendo \(K_c \approx 1\))?

Respuesta: \(\beta = z/p = 0.1 / 0.01 = 10\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Código y verificación
```python
# verificacion.py
z, p = 0.1, 0.01
print("beta:", z / p)
```

```bash
python3 verificacion.py
```

#### Ejercicio verificable 2
Avanzado. ¿En qué relación deben estar el cero \(z\) y el polo \(p\) en un compensador de **atraso** para aumentar la ganancia DC por \(\beta = z/p > 1\)?

<details>
<summary>Ver solución comentada</summary>

Para que \(\beta = z/p > 1\), se cumple \(z > p\) (el polo está más cerca del origen que el cero).

</details>

**Respuesta esperada:** z > p

</details>

### Tema 3: Implementación física con amplificadores operacionales · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- traducir un cero \(-z\) y un polo \(-p\) matemáticos en valores concretos de resistencias \(R_1, R_2\) y condensadores \(C_1, C_2\);
- calcular las frecuencias de corte reales \(\omega_z = \frac{1}{R_1 C_1}\) y \(\omega_p = \frac{1}{R_2 C_2}\);
- verificar valores comerciales realistas (evitando resistencias de \(0.1\,\Omega\) o capacitores de \(10\text{ F}\)).

**Conceptos clave:** `op-amp`, `redes RC`, `implementación analógica`

#### CÓMO FUNCIONA

Una red inversora con impedancias RC en entrada (\(R_1 \parallel C_1\)) y realimentación (\(R_2 \parallel C_2\)) implementa:
\[G_c(s) = -\frac{R_2}{R_1}\cdot\frac{R_1 C_1 s + 1}{R_2 C_2 s + 1} = -\frac{C_1}{C_2}\cdot\frac{s + \frac{1}{R_1 C_1}}{s + \frac{1}{R_2 C_2}}\]
Seguida de una etapa inversora unitaria para recuperar signo positivo.

> **Trampa común:** Olvidar el signo negativo de la configuración inversora del op-amp y omitir el inversor unitario de salida.

#### Checkpoint 3.1
Con \(R_1 = 100\text{ k}\Omega\) y \(C_1 = 1\,\mu\text{F}\), ¿en qué frecuencia \(s = -1/(R_1 C_1)\) queda el cero de la red?

Respuesta: En \(s = -1 / (10^5 \cdot 10^{-6}) = -10\text{ rad/s}\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Código y verificación
```python
# verificacion.py
R1, C1, R2, C2 = 100e3, 1e-6, 10e3, 1e-6
cero = -1 / (R1 * C1)
polo = -1 / (R2 * C2)
print("cero:", cero)
print("polo:", polo)
```

```bash
python3 verificacion.py
```

#### Resumen
- **Adelanto (`z < p`)** aporta fase positiva y acelera la respuesta transitoria.
- **Atraso (`z > p`)** multiplica ganancia en baja frecuencia sin alterar casi los polos dominantes.
- Con redes RC + op-amp trasladas \(z = 1/(R_1 C_1)\) y \(p = 1/(R_2 C_2)\) a circuito real.

#### Ejercicio verificable 3
Avanzado. Con \(R_2 = 10\,\text{k}\Omega\) y \(C_2 = 1\,\mu\text{F}\), ¿qué valor numérico (con signo) tiene el polo \(-1/(R_2 C_2)\)?

<details>
<summary>Ver solución comentada</summary>

\(R_2 C_2 = 10^4 \cdot 10^{-6} = 0.01\text{ s}\), por lo que el polo está en \(-1 / 0.01 = -100\).

</details>

**Respuesta esperada:** -100

</details>

> **Hacia dónde vamos:** En el [Módulo 20: Bode](/curso/control-1/20) continuarás dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (sin empezar en carpetas desconectadas) para avanzar hacia **Respuesta en frecuencia y diagramas de Bode**.
