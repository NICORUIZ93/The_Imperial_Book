# Módulo 5: Estadística descriptiva y percentiles p50, p95, p99 (SLOs)

**Objetivo:** Media vs mediana, rango intercuartílico y lectura de colas largas mediante percentiles para Observabilidad.

#### Problema de apertura
En 100 peticiones, 95 tardan 20 ms y 5 tardan 2000 ms. ¿Por qué el p95 y el p99 cuentan historias completamente distintas a la media?

#### Marco teórico y modelo mental
En latencias web y tiempos de respuesta la distribución es fuertemente asimétrica hacia la derecha. La media se distorsiona con pocos valores extremos y oculta problemas de cola; por eso los SLOs de SRE se definen sobre **p95** y **p99**.

**Ficha conceptual (las 5 preguntas clave para Estadística descriptiva y percentiles p50, p95, p99 (SLOs)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Principio técnico y modelo cuantitativo del módulo aplicado a sistemas físicos o industriales. |
| **Para qué sirve** | Resolver problemas de dimensionamiento, análisis y diagnóstico con criterios verificables. |
| **De dónde sale** | De leyes físicas de conservación, normas técnicas (ISA/IEC) y modelos matemáticos validados. |
| **Por qué se aplica aquí** | Porque garantiza que el diseño opere dentro de márgenes seguros sin depender de prueba y error. |
| **Cómo se comprueba** | Contrastando unidades del SI, casos extremos y límites nominales de operación. |


### Tema 1: Estadística descriptiva y percentiles p50, p95, p99 (SLOs) · Integración · 2 h

En latencias web y tiempos de respuesta la distribución es fuertemente asimétrica hacia la derecha. La media se distorsiona con pocos valores extremos y oculta problemas de cola; por eso los SLOs de SRE se definen sobre **p95** y **p99**.

#### Procedimiento y ejemplo resuelto paso a paso

Paso 1: ordena las 100 muestras. Paso 2: \(p_{50} = 20\,\text{ms}\), \(p_{95} = 20\,\text{ms}\), pero \(p_{99} = \mathbf{2000\,\text{ms}}\) (el 1 % más lento sufre 2 s de espera). Media = \(0.95(20) + 0.05(2000) = 119\,\text{ms}\).

#### Práctica guiada (predice antes de desplegar)
¿Puedes promediar los p99 de dos servidores para obtener el p99 global?

<details>
<summary>Comprobar predicción</summary>

**No.** Los percentiles no son aditivos ni promediables; necesitas combinar histogramas.

</details>

#### Detecta el error
Un equipo reporta «latencia media de 30 ms» como prueba de que nadie sufre lentitud. Explica el engaño.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Aplica directamente el concepto central de **Estadística descriptiva y percentiles p50, p95, p99 (SLOs)** al caso planteado en la práctica guiada y comprueba tus cálculos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Aplica directamente el concepto central de **Estadística descriptiva y percentiles p50, p95, p99 (SLOs)** al caso planteado en la práctica guiada y comprueba tus cálculos. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En un BJT en región activa, la unión base-emisor está en directa (\(V_{BE} \approx 0.7\,\text{V}\)) y la corriente de colector es controlada por la base: \(I_C = \beta I_B\), con \(I_E = I_C + I_B\). Si al resolver resulta \(V_{CE} < V_{CE,\text{sat}} \approx 0.2\,\text{V}\), el transistor entra en saturación.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Identifica los datos del problema y verifica las condiciones del método. **Paso 2:** Ejecuta la operación o transformación sin omitir signos. **Resultado:** **No.** Los percentiles no son aditivos ni promediables; necesitas combinar histogramas.
- **Comprobación:** Comprueba que \(I_B > 0\) y que \(V_{CE} > 0.2\,\text{V}\) (activa) o \(I_C < \beta I_B\) (saturación).

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un equipo reporta «latencia media de 30 ms» como prueba de que nadie sufre lentitud. Explica el engaño.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un equipo reporta «latencia media de 30 ms» como prueba de que nadie sufre lentitud. Explica el engaño. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En electrónica de potencia los interruptores operan en conmutación (corte/saturación) para minimizar pérdidas. En régimen periódico estable, el voltaje promedio en el inductor durante un ciclo \(T_s\) es cero (balance volt-segundo) y la corriente promedio en el capacitor es cero (balance de carga).
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** El error proviene de omitir una hipótesis o regla estructural del tema. **Corrección:** Reaplica la definición formal de **Estadística descriptiva y percentiles p50, p95, p99 (SLOs)** verificando dimensiones/tipos/condiciones antes de concluir.
- **Comprobación:** Verifica que el ciclo útil esté en \(D \in (0, 1)\), las pérdidas térmicas sean seguras y el rizado cumpla la cota.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Puedo explicar con mis palabras el porqué de **Estadística descriptiva y percentiles p50, p95, p99 (SLOs)** sin leer fórmulas? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Resolví el ejemplo paso a paso y el Ejercicio 1 sin consultar la solución hasta terminar? — Si fallas, repite el *Procedimiento paso a paso*.
3. **Criterio 3:** ¿Detecté y corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Estadística descriptiva y percentiles p50, p95, p99 (SLOs)** consolidado, ya cuentas con el prerrequisito exacto para avanzar al siguiente módulo de la secuencia.
