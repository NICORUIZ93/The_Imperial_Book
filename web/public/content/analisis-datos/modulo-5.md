# Módulo 5: Visualización efectiva y detección de sesgos

**Objetivo:** Elección de gráfico (barras, líneas, histograma, dispersión) y ejes honestos sin truncar.

#### Problema de apertura
¿Qué gráfico revela si una variable tiene dos picos (bimodal) mejor que un boxplot?

### Tema 1: Visualización efectiva y detección de sesgos · Integración · 1,5 h

Usa líneas para evolución temporal, barras (desde cero) para comparar categorías, histogramas para distribuciones y dispersión para correlaciones.

#### Procedimiento y ejemplo resuelto paso a paso

Un **histograma** o gráfico de densidad, ya que el boxplot oculta distribuciones bimodales.

#### Práctica guiada (predice antes de desplegar)
¿Por qué truncar el eje Y en un gráfico de barras engaña al lector?

<details>
<summary>Comprobar predicción</summary>

Exagera visualmente diferencias porcentuales mínimas.

</details>

#### Detecta el error
Un dashboard usa gráfico de torta (pie chart) con 14 categorías casi iguales.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un dashboard usa gráfico de torta (pie chart) con 14 categorías casi iguales.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** Se descompone el problema de analisis datos separando interfaz/entrada, lógica central y validación explícita de casos borde antes de producir la salida.

</details>

