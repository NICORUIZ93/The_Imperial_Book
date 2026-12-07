# Módulo 3: Agrupaciones (GroupBy), pivotes y cruces (Merge)

**Objetivo:** Split-Apply-Combine (`groupby`), tablas dinámicas y uniones tipo SQL (`merge`).

#### Problema de apertura
Calcula total de ventas y número de pedidos por categoría.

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

