# Módulo 6: Notación científica y prefijos SI (k, M, m, µ, n, p)

**Vienes de:** [Módulo 5: Raíces y exponentes fraccionarios](/curso/matematicas-base/5).

**Objetivo:** Convertirás magnitudes físicas entre prefijos SI (\(\text{M}, \text{k}, \text{m}, \mu, \text{n}, \text{p}\)) y operarás con potencias de 10 sin errores de ceros.

#### Marco teórico y modelo mental
Las matemáticas no son memorización de recetas mecánicas: son un sistema deductivo donde cada regla nueva (fracciones, potencias, ecuaciones, funciones) se justifica a partir de propiedades fundamentales de los números reales y relaciones geométricas. En este módulo aplicas exactamente ese principio al trabajar con **Notación científica y prefijos SI (k, M, m, µ, n, p)**.

**Ficha conceptual (las 5 preguntas clave para Notación científica y prefijos SI (k, M, m, µ, n, p)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Propiedades fundamentales de aritmética, álgebra, funciones, logaritmos y números complejos. |
| **Para qué sirve** | Manipular expresiones y despejar incógnitas con rapidez y cero errores de signo. |
| **De dónde sale** | De los axiomas de los números reales y su extensión al plano complejo con \(j = \sqrt{-1}\). |
| **Por qué se aplica aquí** | Porque todo error en Cálculo, Circuitos o Control suele originarse en un despeje o signo básico. |
| **Cómo se comprueba** | Sustituyendo el valor numérico hallado en la ecuación original para comprobar la igualdad. |


### Tema 1: De la situación concreta a la regla · Básico · 25 min

#### Problema de apertura
En un circuito tienes \(R = 4.7\,\text{k}\Omega\) y \(C = 10\,\mu\text{F}\). ¿Cuánto vale \(\tau = R\cdot C\) en segundos y en milisegundos sin escribir decenas de ceros?

#### Concepto mínimo
Los prefijos reemplazan bloques de tres ceros por una letra: \(\text{M}=10^6\), \(\text{k}=10^3\), \(\text{m}=10^{-3}\), \(\mu=10^{-6}\), \(\text{n}=10^{-9}\), \(\text{p}=10^{-12}\).

#### Formalización y por qué funciona
Por \(10^m \cdot 10^n = 10^{m+n}\) ([Módulo 4](/curso/matematicas-base/4)), multiplicas los números aparte y sumas los exponentes de 10:

\[
\boxed{\,\text{k}\Omega \times \text{mA} = 10^3 \cdot 10^{-3}\,\text{V} = 1\,\text{V}, \qquad \text{k}\Omega \times \mu\text{F} = 10^3 \cdot 10^{-6}\,\text{s} = 1\,\text{ms}\,}
\]

#### Ejemplo resuelto
Calcula \(\tau = (4.7\,\text{k}\Omega)(10\,\mu\text{F})\):

\[
\tau = (4.7\times 10^3)(10\times 10^{-6}) = 47\times 10^{-3}\,\text{s} = \mathbf{47\,\text{ms} = 0.047\,\text{s}}
\]

### Tema 2: Práctica activa, error típico y verificación · Aplicación · 35 min

#### Práctica guiada (predice antes de desplegar)
**Predice** en qué unidad directa queda dividir \(12\,\text{V}\) entre \(4\,\text{k}\Omega\), y calcúlalo.

<details>
<summary>Comprobar predicción y desarrollo</summary>

\(1/10^3 = 10^{-3} = \text{m}\), así que queda en miliamperios: \(\frac{12}{4\times 10^3} = \mathbf{3\,\text{mA}}\).

</details>

#### Práctica sola (incluye problema de esfuerzo real)
#### Problema 1 (Básico)

Convierte \(0.00022\,\text{F}\) a \(\mu\text{F}\) y \(1.5\,\text{M}\Omega\) a \(\text{k}\Omega\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Convierte \(0.00022\,\text{F}\) a \(\mu\text{F}\) y \(1.5\,\text{M}\Omega\) a \(\text{k}\Omega\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** Se identifican las variables conocidas y la incógnita del problema en matematicas base, aplicando la ley física o relación matemática deducida en el módulo en unidades consistentes del SI.
- **Paso 1 · Planteamiento y cálculo:** \(0.00022 = 220\times 10^{-6}\,\text{F} = \mathbf{220\,\mu\text{F}}\); \(1.5\times 10^6 = \mathbf{1500\,\text{k}\Omega}\).
- **Comprobación:** Sustituye el resultado obtenido en la relación original, verifica las unidades y confirma el sentido físico de la magnitud.

</details>

#### Problema 2 (Intermedio)

Calcula \(f = \dfrac{1}{2\pi (15.9\,\text{k}\Omega)(10\,\text{nF})}\) usando \(\pi \approx 3.1416\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(f = \dfrac{1}{2\pi (15.9\,\text{k}\Omega)(10\,\text{nF})}\) usando \(\pi \approx 3.1416\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Paso 1 · Planteamiento y cálculo:** \(RC = 159\times 10^{-6}\,\text{s}\); \(2\pi RC \approx 10^{-3}\,\text{s} \implies f \approx \mathbf{1\,\text{kHz}}\).
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

#### Problema 3 (Esfuerzo real · Abierto)

Un capacitor de \(100\,\text{nF}\) se reemplaza por otro de \(0.1\,\mu\text{F}\). ¿Cambió el valor físico del componente? Demuéstralo.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Un capacitor de \(100\,\text{nF}\) se reemplaza por otro de \(0.1\,\mu\text{F}\). **TE PIDEN:** ¿Cambió el valor físico del componente? Demuéstralo.
- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Paso 1 · Planteamiento:** No cambió: \(100\,\text{nF} = 100\times 10^{-9}\,\text{F} = 10^{-7}\,\text{F}\), y \(0.1\,\mu\text{F} = 0.1\times 10^{-6}\,\text{F} = 10^{-7}\,\text{F}\).
- **Paso 2 · Despeje y cálculo:** Son idénticos.
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

#### Detecta el error
Un compañero calculó \(I = \frac{10\,\text{V}}{2\,\text{k}\Omega} = 5\,\text{A}\). ¿Qué olvidó y cuál es la corriente real?

#### Verificación autónoma (rutas de retorno)
Comprueba estos 3 criterios sin mirar tus apuntes:
1. **Recuerdas de memoria las potencias de \(\text{M}, \text{k}, \text{m}, \mu, \text{n}, \text{p}\).** — *Si fallas:* Repasa el Concepto mínimo.
2. **Operas potencias de 10 por separado antes de ajustar el prefijo final.** — *Si fallas:* Repite el Ejemplo resuelto y el Problema 2.
3. **Conviertes entre \(\mu\text{F}\), \(\text{nF}\) y \(\text{pF}\) sin fallar.** — *Si fallas:* Repite los Problemas 1 y 3.

#### Puente a la siguiente unidad
Con toda la aritmética sólida, en la **Unidad 8** pasamos de números fijos a letras (variables) y expresiones algebraicas.
