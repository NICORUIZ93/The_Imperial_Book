# Módulo 17: Exponenciales, número e, logaritmos y decibeles

**Vienes de:** [Módulo 5: Raíces](/curso/matematicas-base/5) y [Módulo 16: Funciones y rectas](/curso/matematicas-base/16).

**Objetivo:** Resolverás ecuaciones exponenciales usando las leyes de los logaritmos y calcularás ganancias en decibeles (\(\text{dB}\)).

#### Marco teórico y modelo mental
Las matemáticas no son memorización de recetas mecánicas: son un sistema deductivo donde cada regla nueva (fracciones, potencias, ecuaciones, funciones) se justifica a partir de propiedades fundamentales de los números reales y relaciones geométricas. En este módulo aplicas exactamente ese principio al trabajar con **Exponenciales, número e, logaritmos y decibeles**.

**Ficha conceptual (las 5 preguntas clave para Exponenciales, número e, logaritmos y decibeles):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Propiedades fundamentales de aritmética, álgebra, funciones, logaritmos y números complejos. |
| **Para qué sirve** | Manipular expresiones y despejar incógnitas con rapidez y cero errores de signo. |
| **De dónde sale** | De los axiomas de los números reales y su extensión al plano complejo con \(j = \sqrt{-1}\). |
| **Por qué se aplica aquí** | Porque todo error en Cálculo, Circuitos o Control suele originarse en un despeje o signo básico. |
| **Cómo se comprueba** | Sustituyendo el valor numérico hallado en la ecuación original para comprobar la igualdad. |


### Tema 1: De la situación concreta a la regla · Básico · 25 min

#### Problema de apertura
Un capacitor se descarga siguiendo \(v(t) = 12\,e^{-t/0.02}\). ¿En qué instante \(t\) el voltaje cae al \(1\%\) (\(0.12\,\text{V}\))?

#### Concepto mínimo
Necesitas la operación inversa de \(e^u\): el **logaritmo natural** \(\ln(x)\), que responde a *¿a qué exponente elevo \(e\) para obtener \(x\)?* La base \(e \approx 2.71828\) surge de capitalizar crecimiento continuamente: \((1 + 1/n)^n \to e\).

![Gráficas de e^x, ln(x) y decaimiento exponencial](/content/figures/matematicas-base/m07-exp-log-db.svg)

#### Formalización y por qué funciona
Si \(M = b^u\) y \(N = b^v\), de las leyes de exponentes nacen todas las leyes logarítmicas:

\[
\boxed{\,\log_b(MN) = \log_b M + \log_b N, \quad \log_b(M^k) = k\log_b M, \quad G_{\text{dB}} = 10\log_{10}\frac{P_o}{P_i} = 20\log_{10}\frac{V_o}{V_i}\,}
\]
(El factor \(20\) sale de \(P = V^2/R\): el exponente \(2\) baja multiplicando al \(10\).)

#### Ejemplo resuelto
Resuelve \(12\,e^{-t/0.02} = 0.12\):

\[
e^{-t/0.02} = 0.01 \implies -\frac{t}{0.02} = \ln(0.01) \approx -4.6052 \implies \mathbf{t \approx 92.1\,\text{ms}}
\]

### Tema 2: Práctica activa, error típico y verificación · Aplicación · 35 min

#### Práctica guiada (predice antes de desplegar)
Si una ganancia de voltaje es \(A_v = 100\), **predice** cuántos \(\text{dB}\) vale sin usar calculadora.

<details>
<summary>Comprobar predicción y desarrollo</summary>

\(\log_{10}(100) = 2\), luego \(20 \times 2 = \mathbf{40\,\text{dB}}\).

</details>

#### Práctica sola (incluye problema de esfuerzo real)
#### Problema 1 (Básico)

Evalúa sin calculadora: \(\log_2(32)\), \(\log_{10}(0.001)\) y \(\ln(e^{-4})\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Evalúa sin calculadora: \(\log_2(32)\), \(\log_{10}(0.001)\) y \(\ln(e^{-4})\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** Se identifican las variables conocidas y la incógnita del problema en matematicas base, aplicando la ley física o relación matemática deducida en el módulo en unidades consistentes del SI.
- **Paso 1 · Planteamiento y cálculo:** \(\mathbf{5}\), \(\mathbf{-3}\) y \(\mathbf{-4}\).
- **Comprobación:** Sustituye el resultado obtenido en la relación original, verifica las unidades y confirma el sentido físico de la magnitud.

</details>

#### Problema 2 (Intermedio)

Resuelve \(\log_2(x) + \log_2(x - 2) = 3\) cuidando el dominio \(x > 2\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve \(\log_2(x) + \log_2(x - 2) = 3\) cuidando el dominio \(x > 2\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** Se identifican las variables conocidas y la incógnita del problema en matematicas base, aplicando la ley física o relación matemática deducida en el módulo en unidades consistentes del SI.
- **Paso 1 · Planteamiento y cálculo:** \(x(x-2) = 8 \implies (x-4)(x+2)=0 \implies \mathbf{x = 4}\) (se descarta \(-2\)).
- **Comprobación:** Sustituye el resultado obtenido en la relación original, verifica las unidades y confirma el sentido físico de la magnitud.

</details>

#### Problema 3 (Esfuerzo real · Abierto)

Resuelve \(e^{2x} - 5e^x + 6 = 0\) dejando la respuesta exacta con logaritmos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve \(e^{2x} - 5e^x + 6 = 0\) dejando la respuesta exacta con logaritmos. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** La manipulación algebraica y trigonométrica exige respetar la prioridad de operaciones, las leyes de exponentes/logaritmos y las identidades en el círculo unitario (\(\operatorname{sen}^2\theta + \cos^2\theta = 1\)), cuidando el cuadrante al pasar a forma polar.
- **Paso 1 · Planteamiento y cálculo:** Con \(u = e^x\): \((u-2)(u-3)=0 \implies \mathbf{x = \ln 2}\) y \(\mathbf{x = \ln 3}\).
- **Comprobación:** Sustituye el valor obtenido en la expresión o ecuación original para confirmar la igualdad numérica.

</details>

#### Detecta el error
Un compañero escribió \(\ln(A + B) = \ln A + \ln B\). Compruébalo con \(A = 1, B = 1\) y explica el error.

#### Verificación autónoma (rutas de retorno)
Comprueba estos 3 criterios sin mirar tus apuntes:
1. **Despejas exponentes aplicando \(\ln\) o \(\log_{10}\) a ambos lados.** — *Si fallas:* Repite el Ejemplo resuelto.
2. **Justificas por qué el voltaje usa \(20\log_{10}\) y la potencia \(10\log_{10}\).** — *Si fallas:* Revisa la Formalización.
3. **Descartas soluciones negativas dentro de un logaritmo.** — *Si fallas:* Repite el Problema 2.

#### Puente a la siguiente unidad
En la **Unidad 19** estudiarás ondas senoidales y el círculo unitario, base de la corriente alterna.
