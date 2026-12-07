# Módulo 1: Tablas y DataFrames: selección, filtros e inspección

**Objetivo:** Carga de CSV/JSON, inspección de tipos (`dtypes`), filtrado booleano y selección por columnas.

#### Problema de apertura
Filtra pedidos completados mayores a 100 USD sin alterar el DataFrame original.

#### Marco teórico y modelo mental
Un DataFrame es una tabla en memoria donde cada columna tiene un tipo homogéneo vectorizado (operaciones rápidas sin escribir bucles `for` en Python).

**Ficha conceptual (las 5 preguntas clave para Tablas y DataFrames: selección, filtros e inspección):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Tablas y DataFrames: selección, filtros e inspección** dentro de `analisis-datos`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Tablas y DataFrames: selección, filtros e inspección** en proyectos de analisis datos. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `analisis-datos`. |
| **Por qué se aplica aquí** | Porque dominar **Tablas y DataFrames: selección, filtros e inspección** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Tablas y DataFrames: selección, filtros e inspección**. |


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

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Tablas y DataFrames: selección, filtros e inspección** justificando cada paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Se descompone el problema de analisis datos separando interfaz/entrada, lógica central y validación explícita de casos borde antes de producir la salida.
- **Paso 1 · Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Porque combina máscaras booleanas elemento a elemento vectorizadas.
- **Comprobación:** Ejecuta la solución sobre el caso nominal y al menos un caso borde verificando la salida y ausencia de errores.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un script modifica un slice de DataFrame recibiendo `SettingWithCopyWarning`.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un script modifica un slice de DataFrame recibiendo `SettingWithCopyWarning`. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La observabilidad correlaciona métricas (series temporales agregadas para SLIs/SLOs), logs estructurados (JSON con `trace_id`) y trazas distribuidas para localizar cuellos de botella en microservicios.
- **Paso 1 · Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Tablas y DataFrames: selección, filtros e inspección** y aplica la regla correcta.
- **Comprobación:** Verifica que la métrica o traza aparezca etiquetada correctamente sin explosión de cardinalidad.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Tablas y DataFrames: selección, filtros e inspección** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Tablas y DataFrames: selección, filtros e inspección** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
