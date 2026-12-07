# Módulo 1: Tablas y DataFrames: selección, filtros e inspección

**Objetivo:** Carga de CSV/JSON, inspección de tipos (`dtypes`), filtrado booleano y selección por columnas.

#### Problema de apertura
Filtra pedidos completados mayores a 100 USD sin alterar el DataFrame original.

#### Marco teórico y modelo mental
Un DataFrame es una tabla en memoria donde cada columna tiene un tipo homogéneo vectorizado (operaciones rápidas sin escribir bucles `for` en Python).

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

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Tablas y DataFrames: selección, filtros e inspección** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

**Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Porque combina máscaras booleanas elemento a elemento vectorizadas.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un script modifica un slice de DataFrame recibiendo `SettingWithCopyWarning`.

<details>
<summary>Ver solución paso a paso</summary>

**Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Tablas y DataFrames: selección, filtros e inspección** y aplica la regla correcta.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Tablas y DataFrames: selección, filtros e inspección** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Tablas y DataFrames: selección, filtros e inspección** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
