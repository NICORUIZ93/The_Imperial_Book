# Módulo 4: Series temporales y ventanas móviles

**Objetivo:** Índices de tiempo, remuestreo (`resample` diario/mensual) y promedios móviles para suavizar ruido.

#### Problema de apertura
¿Cómo calculas la media móvil de 7 días de tráfico web?

#### Marco teórico y modelo mental
Una ventana móvil (*rolling average* de 7 días) elimina picos de fin de semana para revelar la tendencia real de fondo.

**Ficha conceptual (las 5 preguntas clave para Series temporales y ventanas móviles):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Series temporales y ventanas móviles** dentro de `analisis-datos`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Series temporales y ventanas móviles** en proyectos de analisis datos. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `analisis-datos`. |
| **Por qué se aplica aquí** | Porque dominar **Series temporales y ventanas móviles** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Series temporales y ventanas móviles**. |


### Tema 1: Series temporales y ventanas móviles · Integración · 2 h

Una ventana móvil (*rolling average* de 7 días) elimina picos de fin de semana para revelar la tendencia real de fondo.

#### Procedimiento y ejemplo resuelto paso a paso

`df['visitas'].rolling(window=7).mean()` tras ordenar cronológicamente el índice.

#### Práctica guiada (predice antes de desplegar)
¿Por qué debes ordenar por fecha antes de calcular `.rolling()` o `.diff()`?

<details>
<summary>Comprobar predicción</summary>

Porque toman filas adyacentes en el orden físico de la tabla.

</details>

#### Detecta el error
Un reporte compara meses de 28 y 31 días sin normalizar a promedio diario.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Series temporales y ventanas móviles** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Series temporales y ventanas móviles** justificando cada paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Se descompone el problema de analisis datos separando interfaz/entrada, lógica central y validación explícita de casos borde antes de producir la salida.
- **Paso 1 · Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Porque toman filas adyacentes en el orden físico de la tabla.
- **Comprobación:** Ejecuta la solución sobre el caso nominal y al menos un caso borde verificando la salida y ausencia de errores.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un reporte compara meses de 28 y 31 días sin normalizar a promedio diario.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un reporte compara meses de 28 y 31 días sin normalizar a promedio diario. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Se descompone el problema de analisis datos separando interfaz/entrada, lógica central y validación explícita de casos borde antes de producir la salida.
- **Paso 1 · Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Series temporales y ventanas móviles** y aplica la regla correcta.
- **Comprobación:** Ejecuta la solución sobre el caso nominal y al menos un caso borde verificando la salida y ausencia de errores.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Series temporales y ventanas móviles** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Series temporales y ventanas móviles** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
