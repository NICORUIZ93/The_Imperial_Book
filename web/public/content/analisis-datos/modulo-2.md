# Módulo 2: Limpieza de datos: nulos, duplicados y tipos

**Objetivo:** Estrategias ante `NaN` (eliminar vs imputar con criterio), parseo de fechas ISO y normalización de texto.

#### Problema de apertura
Una columna de precios viene como texto `'$1,250.50'`. ¿Cómo la conviertes a flotante?

### Tema 1: Limpieza de datos: nulos, duplicados y tipos · Aplicación · 2 h

Borrar todas las filas con algún nulo puede sesgar tu análisis si los nulos no son aleatorios. Siempre mide primero cuántos nulos hay y por qué faltan.

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** Elimina `'$'` y `','`. **Paso 2:** Convierte con `pd.to_numeric(..., errors='coerce')`.

#### Práctica guiada (predice antes de desplegar)
¿Qué hace `errors='coerce'` al convertir fechas o números?

<details>
<summary>Comprobar predicción</summary>

Convierte valores corruptos en `NaN`/`NaT` en vez de abortar todo el script.

</details>

#### Detecta el error
Un analista rellena edades faltantes con `0` y luego calcula la edad promedio.

