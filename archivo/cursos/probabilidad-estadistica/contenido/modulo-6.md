# Módulo 6: Inferencia, intervalos de confianza y pruebas de hipótesis

**Objetivo:** Teorema Central del Límite, intervalos de confianza, p-valor, error Tipo I/II y pruebas A/B.

#### Problema de apertura
Cambias un algoritmo de caché y la conversión sube de 4.0 % a 4.4 % en 500 usuarios. ¿Es mejora real o azar?

#### Marco teórico y modelo mental
Una prueba A/B decide si una mejora real existe o es puro ruido muestral. El **p-valor** mide qué tan probable sería observar una diferencia igual o mayor suponiendo que la hipótesis nula (sin efecto) es cierta.

### Tema 1: Inferencia, intervalos de confianza y pruebas de hipótesis · Experto · 2,5 h

Una prueba A/B decide si una mejora real existe o es puro ruido muestral. El **p-valor** mide qué tan probable sería observar una diferencia igual o mayor suponiendo que la hipótesis nula (sin efecto) es cierta.

#### Procedimiento y ejemplo resuelto paso a paso

Paso 1: plantea \(H_0: p_B = p_A\). Paso 2: calcula el error estándar \(SE = \sqrt{\frac{p(1-p)}{n}}\). Paso 3: construye el intervalo al 95 % (\(\hat{p} \pm 1.96\,SE\)): si incluye la diferencia cero, no hay evidencia suficiente para rechazar \(H_0\).

#### Práctica guiada (predice antes de desplegar)
Si obtienes \(p = 0.02\) con umbral \(\alpha = 0.05\), ¿se rechaza \(H_0\)?

<details>
<summary>Comprobar predicción</summary>

Sí, porque \(0.02 < 0.05\): el resultado es estadísticamente significativo al nivel del 5 %.

</details>

#### Detecta el error
Un analista detiene un test A/B apenas ve \(p < 0.05\) al segundo día (*peeking*). Explica por qué infla falsos positivos.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Análisis de error)
Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un analista detiene un test A/B apenas ve \(p < 0.05\) al segundo día (*peeking*). Explica por qué infla falsos positivos.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** En electrónica de potencia los interruptores operan en conmutación (corte/saturación) para minimizar pérdidas. En régimen periódico estable, el voltaje promedio en el inductor durante un ciclo \(T_s\) es cero (balance volt-segundo) y la corriente promedio en el capacitor es cero (balance de carga).
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** El error proviene de omitir una hipótesis o regla estructural del tema. **Corrección:** Reaplica la definición formal de **Inferencia, intervalos de confianza y pruebas de hipótesis** verificando dimensiones/tipos/condiciones antes de concluir.
- **Comprobación:** Verifica que el ciclo útil esté en \(D \in (0, 1)\), las pérdidas térmicas sean seguras y el rizado cumpla la cota.

</details>

