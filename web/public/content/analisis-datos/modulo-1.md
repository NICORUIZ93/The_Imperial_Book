# Módulo 1: Tablas y DataFrames: selección, filtros e inspección

**Objetivo:** Carga de CSV/JSON, inspección de tipos (`dtypes`), filtrado booleano y selección por columnas.

#### Problema de apertura
Filtra pedidos completados mayores a 100 USD sin alterar el DataFrame original.

### Tema 1: Tablas y DataFrames: selección, filtros e inspección · Fundamentos · 2 h

Un DataFrame es una tabla en memoria donde cada columna tiene un tipo homogéneo vectorizado (operaciones rápidas sin escribir bucles `for` en Python).

![Diagrama conceptual de analisis-datos](/content/figures/fundamentos/gap-datos.svg)

#### Procedimiento y ejemplo resuelto paso a paso

```python
filtro = df[(df['estado'] == 'pagado') & (df['total'] > 100)].copy()
```

#### Práctica guiada (predice antes de desplegar)
¿Por qué en pandas se usa `&` y paréntesis en vez de `and` al filtrar filas?

<details>
<summary>Comprobar predicción</summary>

Porque combina máscaras booleanas elemento a elemento vectorizadas.

</details>

#### Detecta el error
Un script modifica un slice de DataFrame recibiendo `SettingWithCopyWarning`.

