# Módulo 14: Sistemas de ecuaciones diferenciales y forma matricial

**Vienes de:** [Cálculo, módulo 13](/curso/calculo/13) — ya resuelves EDO de segundo orden.
**Necesitas:** Autovalores y autovectores ([Matemáticas Base, módulo 13](/curso/matematicas-base/13)).
**Al terminar podrás:**
- Convertir cualquier EDO de orden \(n\) en un sistema de \(n\) EDO de primer orden.
- Escribir sistemas lineales en forma de espacio de estados \(\dot{\mathbf{x}} = A\mathbf{x} + B u\).
- Resolver sistemas \(2 \times 2\) homogéneos usando autovalores y autovectores.

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
El cálculo unifica dos preguntas geométricas y físicas: cómo medir la **tasa de cambio instantánea** (derivada: pendiente de la tangente) y cómo reconstruir la **acumulación total** a partir de tasas variables (integral: área neta), conectadas por el Teorema Fundamental del Cálculo y extendidas a ecuaciones diferenciales. En este módulo aplicas exactamente ese principio al trabajar con **Sistemas de ecuaciones diferenciales y forma matricial**.

**Ficha conceptual (las 5 preguntas clave para Sistemas de ecuaciones diferenciales y forma matricial):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Estudio formal del cambio instantáneo (derivadas), acumulación (integrales) y ecuaciones diferenciales. |
| **Para qué sirve** | Modelar movimiento, crecimiento, optimización y dinámica de sistemas físicos. |
| **De dónde sale** | De pasar al límite cocientes incrementales (\(\Delta y/\Delta x\)) y sumas infinitas de rectángulos (Riemann). |
| **Por qué se aplica aquí** | Porque toda ley física continua en ingeniería se formula como derivada o ecuación diferencial. |
| **Cómo se comprueba** | Derivando el resultado de una integral o sustituyendo la solución hallada de vuelta en la EDO. |


### Tema 1: Convertir una EDO de orden n en un sistema de primer orden · Básico · 30 min

#### Problema de apertura
Tienes una EDO de 2.º orden \(\ddot{y} + 5\dot{y} + 6y = u\). ¿Cómo la reescribes como sistema matricial de 1.er orden para resolverla con autovalores?

Definimos **variables de estado** para las derivadas sucesivas: \(x_1 = y\) y \(x_2 = \dot{y}\). Entonces \(\dot{x}_1 = x_2\) y \(\dot{x}_2 = \ddot{y}\), que despejamos directamente de la EDO.

#### Ejemplo resuelto 1.1: De EDO de 2.º orden a \(\dot{\mathbf{x}} = A\mathbf{x} + B u\)
Convierte \(\ddot{y} + 5\dot{y} + 6y = u(t)\) a forma matricial.

**Solución paso a paso:** Con \(x_1 = y\) y \(x_2 = \dot{y}\), se tiene \(\dot{x}_1 = x_2\) y \(\dot{x}_2 = -6x_1 - 5x_2 + u\):

\[
\begin{pmatrix} \dot{x}_1 \\ \dot{x}_2 \end{pmatrix} = \begin{pmatrix} 0 & 1 \\ -6 & -5 \end{pmatrix} \begin{pmatrix} x_1 \\ x_2 \end{pmatrix} + \begin{pmatrix} 0 \\ 1 \end{pmatrix} u(t)
\]

### Tema 2: Solución con autovalores y autovectores (2×2) · Intermedio · 35 min

**Fundamento teórico:** Un sistema acoplado \(\mathbf{x}' = A\mathbf{x}\) mezcla todas las variables entre sí. Encontrar los autovalores \(\lambda\) y autovectores \(\mathbf{v}\) de \(A\) equivale a encontrar las direcciones privilegiadas donde el sistema actúa como simples ecuaciones escalares desacopladas \(\mathbf{x}(t) = c_1 e^{\lambda_1 t}\mathbf{v}_1 + c_2 e^{\lambda_2 t}\mathbf{v}_2\).

Proponiendo \(\mathbf{x}(t) = \mathbf{v} e^{\lambda t}\) en \(\dot{\mathbf{x}} = A\mathbf{x}\) resulta \(\lambda \mathbf{v} e^{\lambda t} = A\mathbf{v} e^{\lambda t}\), es decir, \(A\mathbf{v} = \lambda\mathbf{v}\): ¡\(\lambda\) y \(\mathbf{v}\) son exactamente los **autovalores y autovectores** del [Módulo 13 de Matemáticas Base](/curso/matematicas-base/13)! Por tanto:

\[
\boxed{\,\mathbf{x}(t) = c_1 \mathbf{v}_1 e^{\lambda_1 t} + c_2 \mathbf{v}_2 e^{\lambda_2 t}\,}
\]

### Tema 3: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

Escribe \(\ddot{y} + 3\dot{y} + 7y = 2u(t)\) en la forma \(\dot{\mathbf{x}} = A\mathbf{x} + B u\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Escribe \(\ddot{y} + 3\dot{y} + 7y = 2u(t)\) en la forma \(\dot{\mathbf{x}} = A\mathbf{x} + B u\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** Con \(x_1 = y,\; x_2 = \dot{y}\):
\[A = \begin{pmatrix} 0 & 1 \\ -7 & -3 \end{pmatrix}, \qquad B = \begin{pmatrix} 0 \\ 2 \end{pmatrix}\]
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Resuelve \(\dot{\mathbf{x}} = \begin{pmatrix} -2 & 0 \\ 0 & -5 \end{pmatrix}\mathbf{x}\) con \(\mathbf{x}(0) = \begin{pmatrix} 3 \\ 4 \end{pmatrix}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve \(\dot{\mathbf{x}} = \begin{pmatrix} -2 & 0 \\ 0 & -5 \end{pmatrix}\mathbf{x}\) con \(\mathbf{x}(0) = \begin{pmatrix} 3 \\ 4 \end{pmatrix}\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** Las ecuaciones están desacopladas: \(\mathbf{x}(t) = \begin{pmatrix} 3e^{-2t} \\ 4e^{-5t} \end{pmatrix}\).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 3 (Nivel 2 · Intermedio)

Resuelve \(\dot{\mathbf{x}} = \begin{pmatrix} 0 & 1 \\ -6 & -5 \end{pmatrix}\mathbf{x}\) con \(\mathbf{x}(0) = \begin{pmatrix} 1 \\ 0 \end{pmatrix}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Resuelve \(\dot{\mathbf{x}} = \begin{pmatrix} 0 & 1 \\ -6 & -5 \end{pmatrix}\mathbf{x}\) con \(\mathbf{x}(0) = \begin{pmatrix} 1 \\ 0 \end{pmatrix}\).
- **Regla aplicada y por qué:** Definición de límite, regla de derivación/integración o EDO verificando hipótesis.
- **Desarrollo paso a paso:** Autovalores \(\lambda_1 = -2, \lambda_2 = -3\) y autovectores \(\mathbf{v}_1 = (1, -2)^T, \mathbf{v}_2 = (1, -3)^T\).\nDe \(c_1 + c_2 = 1\) y \(-2c_1 - 3c_2 = 0\): \(c_1 = 3,\; c_2 = -2\).
**Respuesta:** \(\mathbf{x(t) = 3\begin{pmatrix} 1 \\ -2 \end{pmatrix}e^{-2t} - 2\begin{pmatrix} 1 \\ -3 \end{pmatrix}e^{-3t}}\).
- **Comprobación:** Deriva el resultado (en integrales) o sustitúyelo en la EDO original.

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

Resuelve \(\dot{\mathbf{x}} = \begin{pmatrix} -2 & 1 \\ 1 & -2 \end{pmatrix}\mathbf{x}\) con \(\mathbf{x}(0) = \begin{pmatrix} 4 \\ 2 \end{pmatrix}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Resuelve \(\dot{\mathbf{x}} = \begin{pmatrix} -2 & 1 \\ 1 & -2 \end{pmatrix}\mathbf{x}\) con \(\mathbf{x}(0) = \begin{pmatrix} 4 \\ 2 \end{pmatrix}\).
- **Regla aplicada y por qué:** Definición de límite, regla de derivación/integración o EDO verificando hipótesis.
- **Desarrollo paso a paso:** Autovalores \(\lambda_1 = -1\) (\(\mathbf{v}_1=(1,1)^T\)) y \(\lambda_2 = -3\) (\(\mathbf{v}_2=(1,-1)^T\)).
\(c_1 + c_2 = 4\) y \(c_1 - c_2 = 2 \implies c_1 = 3, c_2 = 1\). **Respuesta:** \(\mathbf{x(t) = 3(1,1)^T e^{-t} + (1,-1)^T e^{-3t}}\).
- **Comprobación:** Deriva el resultado (en integrales) o sustitúyelo en la EDO original.

</details>

#### Ejercicio 5 (Nivel 3 · Examen)

Convierte \(y''' + 6y'' + 11y' + 6y = u\) a forma matricial \(3\times 3\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta — TE DAN:** Convierte \(y''' + 6y'' + 11y' + 6y = u\) a forma matricial \(3\times 3\).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** Con \(x_1=y, x_2=y', x_3=y''\):
\[A = \begin{pmatrix} 0 & 1 & 0 \\ 0 & 0 & 1 \\ -6 & -11 & -6 \end{pmatrix}, \qquad B = \begin{pmatrix} 0 \\ 0 \\ 1 \end{pmatrix}\]
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 6 (Nivel 3 · Examen)

¿Para qué valores de \(a\) es estable el sistema \(\dot{\mathbf{x}} = \begin{pmatrix} -1 & 2 \\ 0 & a \end{pmatrix}\mathbf{x}\)?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta — TE DAN:** ¿Para qué valores de \(a\) es estable el sistema \(\dot{\mathbf{x}} = \begin{pmatrix} -1 & 2 \\ 0 & a \end{pmatrix}\mathbf{x}\)?
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** Autovalores: \(-1\) y \(a\). Para que todas las exponenciales decrezcan a cero se requiere \(\mathbf{a < 0}\).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice los autovalores de \(\begin{pmatrix} 0 & 1 \\ -6 & -5 \end{pmatrix}\) comparando con las raíces de \(r^2+5r+6=0\).

<details>
<summary>Comprobar predicción</summary>

\(\mathbf{-2}\) y \(\mathbf{-3}\).

</details>

#### Detecta el error
Un compañero puso \([+6, +5]\) en la segunda fila de \(A\) sin cambiarles el signo al despejar \(\ddot{y}\). Corrige el signo.

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 13](/curso/calculo/13).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 15](/curso/calculo/15).

## Resumen de fórmulas

| Fórmula | Significado | Dónde se dedujo |
|---|---|---|
| \(\mathbf{x}(t) = \sum c_k \mathbf{v}_k e^{\lambda_k t}\) | Solución modal de \(\dot{\mathbf{x}} = A\mathbf{x}\) | Tema 2 |

## Bibliografía
- Ogata, K. *Ingeniería de control moderna*, Pearson, Cap. 2.5 y Cap. 9.