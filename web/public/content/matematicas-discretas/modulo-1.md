# Módulo 1: Lógica proposicional, equivalencias y cuantificadores

**Objetivo:** Tablas de verdad, implicación \(P \implies Q\), De Morgan y cuantificadores \(\forall, \exists\).

#### Problema de apertura
Simplifica la condición de acceso `!(esAdmin && activo)`.

#### Marco teórico y modelo mental
Una implicación \(P \implies Q\) solo es falsa cuando \(P\) es verdadera y \(Q\) falsa; su contrarrecíproca equivalente es \(\neg Q \implies \neg P\).

**Ficha conceptual (las 5 preguntas clave para Lógica proposicional, equivalencias y cuantificadores):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Principio técnico y modelo cuantitativo del módulo aplicado a sistemas físicos o industriales. |
| **Para qué sirve** | Resolver problemas de dimensionamiento, análisis y diagnóstico con criterios verificables. |
| **De dónde sale** | De leyes físicas de conservación, normas técnicas (ISA/IEC) y modelos matemáticos validados. |
| **Por qué se aplica aquí** | Porque garantiza que el diseño opere dentro de márgenes seguros sin depender de prueba y error. |
| **Cómo se comprueba** | Contrastando unidades del SI, casos extremos y límites nominales de operación. |


### Tema 1: Lógica proposicional, equivalencias y cuantificadores · Fundamentos · 2 h

Una implicación \(P \implies Q\) solo es falsa cuando \(P\) es verdadera y \(Q\) falsa; su contrarrecíproca equivalente es \(\neg Q \implies \neg P\).

![Diagrama conceptual de matematicas-discretas](/content/figures/fundamentos/gap-discretas.svg)

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** Aplica De Morgan: \(\neg(P\land Q) \equiv \neg P \lor \neg Q\). **Paso 2:** Equivale a `!esAdmin || !activo`.

#### Práctica guiada (predice antes de desplegar)
¿Cuándo es falsa la proposición `Si llueve, la calle se moja`?

<details>
<summary>Comprobar predicción</summary>

Únicamente cuando llueve y la calle NO se moja.

</details>

#### Detecta el error
Un estudiante confunde la recíproca (\(Q \implies P\)) con la contrarrecíproca (\(\neg Q \implies \neg P\)).

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Lógica proposicional, equivalencias y cuantificadores** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Lógica proposicional, equivalencias y cuantificadores** justificando cada paso. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En un BJT en región activa, la unión base-emisor está en directa (\(V_{BE} \approx 0.7\,\text{V}\)) y la corriente de colector es controlada por la base: \(I_C = \beta I_B\), con \(I_E = I_C + I_B\). Si al resolver resulta \(V_{CE} < V_{CE,\text{sat}} \approx 0.2\,\text{V}\), el transistor entra en saturación.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Únicamente cuando llueve y la calle NO se moja.
- **Comprobación:** Comprueba que \(I_B > 0\) y que \(V_{CE} > 0.2\,\text{V}\) (activa) o \(I_C < \beta I_B\) (saturación).

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un estudiante confunde la recíproca (\(Q \implies P\)) con la contrarrecíproca (\(\neg Q \implies \neg P\)).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un estudiante confunde la recíproca (\(Q \implies P\)) con la contrarrecíproca (\(\neg Q \implies \neg P\)). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** El cálculo de probabilidades exige definir el espacio muestral, verificar independencia o aplicar Teorema de Bayes para probabilidades condicionales. Las variables aleatorias se caracterizan por su esperanza, varianza y distribución acumulada.
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Lógica proposicional, equivalencias y cuantificadores** y aplica la regla correcta.
- **Comprobación:** Comprueba que toda probabilidad pertenezca a \([0, 1]\) y que la suma o integral sobre todo el espacio sea \(1\).

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Lógica proposicional, equivalencias y cuantificadores** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Lógica proposicional, equivalencias y cuantificadores** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
