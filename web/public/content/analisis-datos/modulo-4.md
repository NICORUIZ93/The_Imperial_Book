# Módulo 4: Series temporales y ventanas móviles

**Objetivo:** Índices de tiempo, remuestreo (`resample` diario/mensual) y promedios móviles para suavizar ruido.

#### Problema de apertura
¿Cómo calculas la media móvil de 7 días de tráfico web?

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

#### Ejercicio 1 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un reporte compara meses de 28 y 31 días sin normalizar a promedio diario.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** Se descompone el problema de analisis datos separando interfaz/entrada, lógica central y validación explícita de casos borde antes de producir la salida.

</details>

