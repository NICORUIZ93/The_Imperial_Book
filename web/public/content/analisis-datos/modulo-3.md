# Módulo 3: Agrupaciones (GroupBy), pivotes y cruces (Merge)

**Objetivo:** Split-Apply-Combine (`groupby`), tablas dinámicas y uniones tipo SQL (`merge`).

#### Problema de apertura
Calcula total de ventas y número de pedidos por categoría.

#### Marco teórico y modelo mental
`groupby` replica exactamente `GROUP BY` de SQL en memoria: parte los datos por categoría, aplica agregaciones (`sum`, `mean`, `quantile`) y combina el resultado.

**Ficha conceptual (las 5 preguntas clave para Agrupaciones (GroupBy), pivotes y cruces (Merge)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Agrupaciones (GroupBy), pivotes y cruces (Merge)** dentro de `analisis-datos`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Agrupaciones (GroupBy), pivotes y cruces (Merge)** en proyectos de analisis datos. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `analisis-datos`. |
| **Por qué se aplica aquí** | Porque dominar **Agrupaciones (GroupBy), pivotes y cruces (Merge)** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Agrupaciones (GroupBy), pivotes y cruces (Merge)**. |


### Tema 1: Agrupaciones (GroupBy), pivotes y cruces (Merge) · Aplicación · 2 h

`groupby` replica exactamente `GROUP BY` de SQL en memoria: parte los datos por categoría, aplica agregaciones (`sum`, `mean`, `quantile`) y combina el resultado.

#### Procedimiento y ejemplo resuelto paso a paso

```python
resumen = df.groupby('categoria').agg(total=('monto', 'sum'), pedidos=('id', 'count'))
```

#### Práctica guiada (predice antes de desplegar)
¿Qué ocurre si haces `merge` entre dos tablas con claves duplicadas en ambos lados?

<details>
<summary>Comprobar predicción</summary>

Multiplicación cartesiana de filas (inflando totales).

</details>

#### Detecta el error
Un análisis suma totales después de un `LEFT JOIN` sin validar cardinalidad 1:N.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Agrupaciones (GroupBy), pivotes y cruces (Merge)** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Agrupaciones (GroupBy), pivotes y cruces (Merge)** justificando cada paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Multiplicación cartesiana de filas (inflando totales).
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un análisis suma totales después de un `LEFT JOIN` sin validar cardinalidad 1:N.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un análisis suma totales después de un `LEFT JOIN` sin validar cardinalidad 1:N. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Agrupaciones (GroupBy), pivotes y cruces (Merge)** y aplica la regla correcta.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Agrupaciones (GroupBy), pivotes y cruces (Merge)** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Agrupaciones (GroupBy), pivotes y cruces (Merge)** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
