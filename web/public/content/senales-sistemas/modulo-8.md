# Módulo 8: Laplace aplicada: ecuaciones diferenciales y circuitos en el dominio s

**Vienes de:** [Señales y Sistemas, módulo 7](/curso/senales-sistemas/7).
**Necesitas:** Transitorios ([Circuitos, módulos 12–13](/curso/electronica-i/5)) y Laplace inversa ([Módulo 7](/curso/senales-sistemas/7)).
**Al terminar podrás:**
- Transformar circuitos RLC directamente al dominio \(s\) con impedancias \(sL\) y \(\frac{1}{sC}\) e incluir condiciones iniciales.
- Definir función de transferencia \(G(s)\), polos, ceros y leer la estabilidad en el plano \(s\).

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
Una señal representa la evolución de una magnitud física y un sistema LTI se caracteriza por completo mediante su **respuesta al impulso** \(h(t)\) en el tiempo (convolución) o su **función de transferencia / respuesta en frecuencia** \(H(s), H(j\omega)\) en el dominio transformado, donde las ecuaciones diferenciales se vuelven productos algebraicos. En este módulo aplicas exactamente ese principio al trabajar con **Laplace aplicada: ecuaciones diferenciales y circuitos en el dominio s**.

**Ficha conceptual (las 5 preguntas clave para Laplace aplicada: ecuaciones diferenciales y circuitos en el dominio s):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Representación de señales y sistemas LTI en el tiempo (convolución) y en frecuencia/Laplace/Z. |
| **Para qué sirve** | Predecir la salida de cualquier sistema lineal y convertir ecuaciones diferenciales en álgebra. |
| **De dónde sale** | De la superposición de impulsos desplazados (convolución) y autofunciones exponenciales \(e^{st}\). |
| **Por qué se aplica aquí** | Porque es la base matemática directa de filtros, comunicaciones y Control 1–2. |
| **Cómo se comprueba** | Comprobando la Región de Convergencia (ROC), polos en \(\operatorname{Re}(s)<0\) y estabilidad BIBO. |


### Tema 1: Circuitos en s, función de transferencia, polos y ceros · Integración · 45 min

#### Problema de apertura
¿Cómo resuelves un circuito RLC completo con condiciones iniciales sin plantear ninguna EDO en el tiempo?

Transformando \(v_L = L\,di/dt\) con Laplace obtenemos \(V_L(s) = sL\,I_L(s) - L\,i_L(0^-)\), y para el capacitor \(I_C(s) = sC\,V_C(s) - C\,v_C(0^-)\). Con **condiciones iniciales nulas**, todo circuito se vuelve puramente algebraico con impedancias \(Z_R = R\), \(Z_L = sL\) y \(Z_C = \frac{1}{sC}\):

![Circuito RLC transformado al dominio s](/content/figures/senales/s08-circuito-s.svg)

\[
\boxed{\,G(s) = \frac{V_o(s)}{V_i(s)} = \frac{\frac{1}{sC}}{R + sL + \frac{1}{sC}} = \frac{1}{LC s^2 + RC s + 1}\,}
\]

Las raíces del numerador son los **ceros**, las del denominador son los **polos** (¡los mismos autovalores que en [Cálculo, módulo 14](/curso/calculo/14)!). Un sistema LTI es estable si y solo si **todos sus polos están en el semiplano izquierdo** (\(\operatorname{Re}(p_k) < 0\)).

#### Procedimiento y ejemplo resuelto paso a paso (Circuitos en s, función de transferencia, polos y ceros)

- **Paso 1 — Caracteriza soporte temporal y linealidad/invariancia:** Para **Circuitos en s, función de transferencia, polos y ceros**, escribe primero la expresión analítica por tramos con escalones \(u(t)\) o verifica si la señal es de energía/potencia y causal.
- **Paso 2 — Aplica la integral o transformada correspondiente:** Evalúa los límites de integración con cuidado (especialmente cuando intervienen \(\delta(t)\) o regiones de convergencia) y simplifica términos algebraicos.
- **Paso 3 — Interpreta física y espectralmente:** Verifica valores extremos (\(t=0\), \(t\to\infty\), \(\omega=0\)) y estabilidad BIBO.

*Ejemplo ilustrativo:* Al analizar \(x(t) = 2e^{-3t}u(t)\) en el contexto de **Circuitos en s, función de transferencia, polos y ceros**, el escalón fija el límite inferior en \(t=0\), la parte exponencial garantiza convergencia para \(t\to\infty\) (polo en \(s=-3 < 0\)) y la evaluación directa produce un resultado finito verificable.

### Tema 2: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

![Función de transferencia RLC](/content/figures/senales/senales-sistemas-m8-fig2-719.svg)

En la figura (\(R = 6\,\Omega, L = 1\,\text{H}, C = 0.125\,\text{F}\)), escribe \(G(s) = V_C(s)/V_i(s)\) y halla sus polos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** ¿Cómo resuelves un circuito RLC completo con condiciones iniciales sin plantear ninguna EDO en el tiempo?
- **Regla aplicada y por qué:** Convolución LTI, Transformada de Laplace/Fourier/Z y su Región de Convergencia (ROC).
- **Desarrollo paso a paso:** \[G(s) = \frac{1}{0.125 s^2 + 0.75 s + 1} = \frac{8}{s^2 + 6s + 8} = \frac{8}{(s+2)(s+4)}\]\nPolos en \(\mathbf{s = -2}\) y \(\mathbf{s = -4}\) (estable, sobreamortiguado).
- **Comprobación:** Verifica polos en Re(s)<0 (o |z|<1) para estabilidad BIBO.

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

![Respuesta al escalón por Laplace](/content/figures/senales/senales-sistemas-m8-fig3-719.svg)

Para el RLC anterior con \(V_i(s) = 12/s\) (escalón de \(12\,\text{V}\), reposo inicial), halla \(v_C(t)\) por Laplace y compárala con el Módulo 13 de Circuitos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Para el RLC anterior con \(V_i(s) = 12/s\) (escalón de \(12\,\text{V}\), reposo inicial), halla \(v_C(t)\) por Laplace y compárala con el Módulo 13 de Circuitos.
- **Regla aplicada y por qué:** Convolución LTI, Transformada de Laplace/Fourier/Z y su Región de Convergencia (ROC).
- **Desarrollo paso a paso:** \(V_C(s) = \frac{96}{s(s+2)(s+4)} = \frac{12}{s} - \frac{24}{s+2} + \frac{12}{s+4} \implies \mathbf{v_C(t) = (12 - 24e^{-2t} + 12e^{-4t})u(t)\,\text{V}}\) (idéntica a la resuelta por EDO).
- **Comprobación:** Verifica polos en Re(s)<0 (o |z|<1) para estabilidad BIBO.

</details>

#### Ejercicio 3 (Nivel 2 · Intermedio)

![Condición inicial en Laplace](/content/figures/senales/senales-sistemas-m8-fig4-719.svg)

Un inductor \(L = 0.5\,\text{H}\) con \(i_L(0^-) = 4\,\text{A}\) se conecta en \(t=0\) a \(R = 10\,\Omega\) sin fuente externa. Halla \(I_L(s)\) e \(i_L(t)\) por Laplace.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Un inductor \(L = 0.5\,\text{H}\) con \(i_L(0^-) = 4\,\text{A}\) se conecta en \(t=0\) a \(R = 10\,\Omega\) sin fuente externa. Halla \(I_L(s)\) e \(i_L(t)\) por Laplace.
- **Regla aplicada y por qué:** Convolución LTI, Transformada de Laplace/Fourier/Z y su Región de Convergencia (ROC).
- **Desarrollo paso a paso:** LKV en \(s\): \(10 I_L(s) + 0.5[s I_L(s) - 4] = 0 \implies (0.5s + 10)I_L(s) = 2 \implies I_L(s) = \frac{4}{s + 20} \implies \mathbf{i_L(t) = 4e^{-20t}u(t)\,\text{A}}\).
- **Comprobación:** Verifica polos en Re(s)<0 (o |z|<1) para estabilidad BIBO.

</details>

#### Ejercicio 4 (Nivel 3 · Examen)

![Estabilidad en el plano s](/content/figures/senales/senales-sistemas-m8-fig5-719.svg)

¿Qué polos posee \(G(s) = \dfrac{s + 5}{s(s^2 + 4s + 8)}\) y es BIBO estable?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta — TE DAN:** ¿Qué polos posee \(G(s) = \dfrac{s + 5}{s(s^2 + 4s + 8)}\) y es BIBO estable?
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
- **Regla aplicada y por qué:** Linealidad, invariancia en el tiempo y transformadas con su Región de Convergencia (ROC).
- **Desarrollo paso a paso:** Polos en \(\mathbf{s = 0}\) y \(\mathbf{s = -2 \pm j2}\). Por el polo en el origen \(s = 0\), **no es BIBO estable** (un escalón produce una rampa creciente).
- **Comprobación:** Verifica polos en \(\operatorname{Re}(s)<0\) para causalidad/estabilidad y valores en \(t=0, \infty\).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice dónde están los polos de un sistema estable en el plano \(s\).

<details>
<summary>Comprobar predicción</summary>

Todos estrictamente en el semiplano izquierdo (\(\operatorname{Re}(s) < 0\)).

</details>

#### Detecta el error
Un compañero olvidó las fuentes equivalentes de condición inicial \(L i_L(0^-)\) y \(C v_C(0^-)\) al transformar un circuito energizado.

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 7](/curso/senales-sistemas/7).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 9](/curso/senales-sistemas/9).

## Resumen de fórmulas
\(G(s) = \frac{Y(s)}{U(s)}\) (con condiciones iniciales nulas); estabilidad \(\iff \operatorname{Re}(\text{polos}) < 0\).

## Bibliografía
- Ogata, K. *Ingeniería de control moderna*, Pearson, Cap. 2.