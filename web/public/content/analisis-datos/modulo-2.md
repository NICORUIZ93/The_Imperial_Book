# Módulo 2: Limpieza de datos: nulos, duplicados y tipos

**Objetivo:** Estrategias ante `NaN` (eliminar vs imputar con criterio), parseo de fechas ISO y normalización de texto.

#### Problema de apertura
Una columna de precios viene como texto `'$1,250.50'`. ¿Cómo la conviertes a flotante?

#### Marco teórico y modelo mental
Borrar todas las filas con algún nulo puede sesgar tu análisis si los nulos no son aleatorios. Siempre mide primero cuántos nulos hay y por qué faltan.

**Ficha conceptual (las 5 preguntas clave para Limpieza de datos: nulos, duplicados y tipos):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Mecanismo técnico y modelo de ejecución que gobierna el componente o herramienta del módulo. |
| **Para qué sirve** | Construir software o infraestructura mantenible, predecible y verificable ante fallos. |
| **De dónde sale** | De la arquitectura subyacente del lenguaje, protocolo, sistema operativo o plataforma. |
| **Por qué se aplica aquí** | Porque conocer cómo funciona por dentro evita bugs silenciosos y facilita depurar rápido. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, inspeccionando salidas reales y validando casos borde. |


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

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Limpieza de datos: nulos, duplicados y tipos** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Resuelve el caso de *Práctica guiada* sobre **Limpieza de datos: nulos, duplicados y tipos** justificando cada paso.
- **Regla aplicada y por qué:** Separación de responsabilidades, manejo explícito de errores/tipos y validación de bordes.
- **Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Convierte valores corruptos en `NaN`/`NaT` en vez de abortar todo el script.
- **Comprobación:** Ejecuta la prueba, comando o petición HTTP verificando el estado y la salida esperada.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un analista rellena edades faltantes con `0` y luego calcula la edad promedio.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Identifica la falla lógica o técnica y corrígela: Un analista rellena edades faltantes con `0` y luego calcula la edad promedio.
- **Regla aplicada y por qué:** Separación de responsabilidades, manejo explícito de errores/tipos y validación de bordes.
- **Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Limpieza de datos: nulos, duplicados y tipos** y aplica la regla correcta.
- **Comprobación:** Ejecuta la prueba, comando o petición HTTP verificando el estado y la salida esperada.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Limpieza de datos: nulos, duplicados y tipos** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Limpieza de datos: nulos, duplicados y tipos** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
