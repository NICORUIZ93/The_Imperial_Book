# Módulo 6: Calibración de transmisores: cero, span, histéresis e incertidumbre

**Objetivo:** Ejecutar y analizar una calibración de 5 puntos (\(0\text{–}25\text{–}50\text{–}75\text{–}100\,\%\)) en ciclo ascendente y descendente, distinguir errores de cero, span y linealidad, calcular histéresis e incertidumbre combinada (\(U = k \cdot u_c\)) y verificar la relación patrón-instrumento (\(\text{TUR} \ge 4:1\)).

---

#### Problema de apertura
Un transmisor de presión de rango \(0\text{–}10\,\text{bar}\) (\(4\text{–}20\,\text{mA}\), exactitud especificada \(\pm 0{,}25\,\%\) del Span) arroja en banco de calibración las siguientes lecturas ascendentes: \(4{,}20\,\text{mA}\) a \(0\,\text{bar}\), \(8{,}20\,\text{mA}\) a \(2{,}5\,\text{bar}\), \(12{,}20\,\text{mA}\) a \(5{,}0\,\text{bar}\), \(16{,}20\,\text{mA}\) a \(7{,}5\,\text{bar}\) y \(20{,}20\,\text{mA}\) a \(10{,}0\,\text{bar}\). ¿Qué tipo de error presenta (cero, span o linealidad), supera su tolerancia y qué ajuste debe aplicarse?

---

#### Marco teórico y modelo mental

1. **Parámetros de rango:**
   - **LRV (*Lower Range Value*):** Valor de proceso correspondiente al \(0\,\%\) (\(4\,\text{mA}\)).
   - **URV (*Upper Range Value*):** Valor de proceso correspondiente al \(100\,\%\) (\(20\,\text{mA}\)).
   - **Span (Alcance):** \(\text{Span} = \text{URV} - \text{LRV}\) (en corriente, \(\text{Span}_I = 20 - 4 = 16\,\text{mA}\)).

2. **Tipos de error sistemático en calibración:**
   - **Error de Cero (*Zero Shift*):** Desplazamiento constante paralelo en toda la curva (ej. \(+0{,}20\,\text{mA}\) en todos los puntos). Se corrige ajustando el **Cero** a \(0\,\%\).
   - **Error de Span (Ganancia/Pendiente):** La salida en \(0\,\%\) es correcta (\(4{,}00\,\text{mA}\)), pero la pendiente difiere y el error crece linealmente hacia el \(100\,\%\). Se corrige ajustando el **Span** a \(100\,\%\).
   - **Error de No Linealidad:** Desviación máxima respecto a la recta ideal aunque los extremos (\(0\,\%\) y \(100\,\%\)) sean exactos.
   - **Histéresis:** Diferencia máxima entre la lectura obtenida en recorrido **ascendente** y **descendente** para un mismo valor de entrada:
     $$\text{Histéresis (\% Span)} = \frac{\max |I_{\text{asc}} - I_{\text{desc}}|}{16\,\text{mA}} \times 100\,\%$$

3. **Incertidumbre y Relación de Exactitud (\(\text{TUR}\)):**
   - **Error porcentual respecto al Span:**
     $$e_{\%} = \frac{I_{\text{medido}} - I_{\text{ideal}}}{16\,\text{mA}} \times 100\,\%$$
   - **Incertidumbre combinada (fuentes independientes en \(\%\,\text{Span}\)):**
     $$u_c = \sqrt{u_{\text{patrón}}^2 + u_{\text{repet}}^2 + u_{\text{res}}^2}$$
   - **Incertidumbre expandida** (\(95\,\%\) de confianza, \(k = 2\)): \(U = 2 \cdot u_c\).
   - **Relación de Incertidumbre de Prueba (\(\text{TUR}\), *Test Uncertainty Ratio*):** El patrón debe ser al menos **4 veces más exacto** que el instrumento bajo prueba (\(\text{TUR} = \frac{\text{Tolerancia}_{\text{IBP}}}{U_{\text{patrón}}} \ge 4:1\)).

---

#### Ejemplo resuelto paso a paso (Problema de apertura)

**Datos:** \(\text{Span}_I = 16\,\text{mA}\), tolerancia \(= \pm 0{,}25\,\% \times 16\,\text{mA} = \pm 0{,}04\,\text{mA}\).

- **Paso 1 — Comparar cada punto con la salida ideal (\(4, 8, 12, 16, 20\,\text{mA}\)):**
  - \(0\,\%\): \(4{,}20 - 4{,}00 = +0{,}20\,\text{mA}\) (\(+1{,}25\,\%\))
  - \(25\,\%\): \(8{,}20 - 8{,}00 = +0{,}20\,\text{mA}\) (\(+1{,}25\,\%\))
  - \(50\,\%\): \(12{,}20 - 12{,}00 = +0{,}20\,\text{mA}\) (\(+1{,}25\,\%\))
  - \(75\,\%\): \(16{,}20 - 16{,}00 = +0{,}20\,\text{mA}\) (\(+1{,}25\,\%\))
  - \(100\,\%\): \(20{,}20 - 20{,}00 = +0{,}20\,\text{mA}\) (\(+1{,}25\,\%\))
- **Paso 2 — Diagnóstico:** El error es idéntico en los 5 puntos (\(+0{,}20\,\text{mA}\)). Es un **error puro de Cero** de \(+1{,}25\,\%\) del Span, que excede la tolerancia de \(\pm 0{,}25\,\%\) (\(\pm 0{,}04\,\text{mA}\)).
- **Paso 3 — Acción correctiva:** Aplicar únicamente un **ajuste de Cero** (*Zero Trim*) de \(-0{,}20\,\text{mA}\) a \(0\,\text{bar}\) y verificar los 5 puntos nuevamente.

---

#### Práctica guiada (predice antes de desplegar)
Un transmisor tiene tolerancia de \(\pm 0{,}5\,\%\) del Span. Quieres calibrarlo en campo usando un manómetro patrón digital. ¿Cuál es la exactitud máxima permitida para el patrón si exiges un \(\text{TUR} \ge 4:1\)?

<details>
<summary>Comprobar predicción</summary>

La exactitud del patrón debe ser al menos 4 veces mejor que \(\pm 0{,}5\,\%\):
$$\text{Exactitud}_{\text{patrón}} \le \frac{0{,}5\,\%}{4} = \pm 0{,}125\,\%\,\text{del Span}$$

</details>

---

#### Detecta el error
Un técnico calibra un transmisor analógico ajustando primero el **Span** al \(100\,\%\) (\(20\,\text{mA}\)) y luego ajustando el **Cero** al \(0\,\%\) (\(4\,\text{mA}\)), sin volver a revisar el punto de \(100\,\%\). ¿Por qué queda descalibrado en transmisores con interacción cero/span?

> **Diagnóstico:** En transmisores convencionales (y muchos mecánicos/electrónicos), mover el ajuste de Cero desplaza toda la curva paralelamente, afectando también el valor en \(100\,\%\). La regla de oro es ajustar **Cero a \(0\,\% \to\) Span a \(100\,\% \to\) volver a verificar \(0\,\%\)** (iterando hasta que ambos estén dentro de tolerancia) y finalmente registrar los 5 puntos.

---

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Separación de error de cero y span)
Un transmisor \(4\text{–}20\,\text{mA}\) presenta las siguientes lecturas:
- Al \(0\,\%\): \(4{,}00\,\text{mA}\)
- Al \(50\,\%\): \(11{,}84\,\text{mA}\)
- Al \(100\,\%\): \(19{,}68\,\text{mA}\)
Determina el error en \(\text{mA}\) y en \(\%\,\text{Span}\) en cada punto, e identifica si el problema es de cero, span o no linealidad.

<details>
<summary>Ver solución paso a paso</summary>

- **Al \(0\,\%\):** \(4{,}00 - 4{,}00 = 0{,}00\,\text{mA}\) (\(0{,}0\,\%\)).
- **Al \(50\,\%\):** \(11{,}84 - 12{,}00 = -0{,}16\,\text{mA} \Rightarrow \frac{-0{,}16}{16} \times 100 = -1{,}0\,\%\).
- **Al \(100\,\%\):** \(19{,}68 - 20{,}00 = -0{,}32\,\text{mA} \Rightarrow \frac{-0{,}32}{16} \times 100 = -2{,}0\,\%\).
- **Diagnóstico:** El cero es exacto y el error crece proporcionalmente con la señal (\(0\,\% \to -1\,\% \to -2\,\%\)). Es un **error puro de Span** de \(-2{,}0\,\%\) (requiere aumentar la ganancia/span en \(+2{,}0\,\%\)).

</details>

#### Ejercicio 2 (Nivel 2 · Prueba de 5 puntos e histéresis)
En la calibración ascendente y descendente de un transmisor de \(0\text{–}100\,\text{kPa}\) (\(4\text{–}20\,\text{mA}\)) se obtienen los datos:

| Entrada (\(\text{kPa}\)) | Ideal (\(\text{mA}\)) | Ascendente (\(\text{mA}\)) | Descendente (\(\text{mA}\)) |
|---|---|---|---|
| \(0\) | \(4{,}00\) | \(4{,}02\) | \(4{,}04\) |
| \(25\) | \(8{,}00\) | \(8{,}01\) | \(8{,}07\) |
| \(50\) | \(12{,}00\) | \(11{,}98\) | \(12{,}08\) |
| \(75\) | \(16{,}00\) | \(16{,}00\) | \(16{,}06\) |
| \(100\) | \(20{,}00\) | \(20{,}01\) | \(20{,}01\) |

Calcula:
a) El error máximo absoluto en \(\%\,\text{Span}\) considerando ambos recorridos.
b) La histéresis máxima en \(\text{mA}\) y en \(\%\,\text{Span}\).

<details>
<summary>Ver solución paso a paso</summary>

- **a) Desviaciones respecto al ideal:**
  - \(0\,\text{kPa}\): \(+0{,}02\) / \(+0{,}04\,\text{mA}\)
  - \(25\,\text{kPa}\): \(+0{,}01\) / \(+0{,}07\,\text{mA}\)
  - \(50\,\text{kPa}\): \(-0{,}02\) / **\(+0{,}08\,\text{mA}\)** (máximo absoluto)
  - \(75\,\text{kPa}\): \(0{,}00\) / \(+0{,}06\,\text{mA}\)
  - \(100\,\text{kPa}\): \(+0{,}01\) / \(+0{,}01\,\text{mA}\)
  $$e_{\max} = \frac{0{,}08}{16} \times 100\,\% = 0{,}50\,\%\,\text{del Span}$$
- **b) Diferencias \(|I_{\text{asc}} - I_{\text{desc}}|\):**
  - \(0\,\text{kPa}\): \(0{,}02\,\text{mA}\)
  - \(25\,\text{kPa}\): \(0{,}06\,\text{mA}\)
  - \(50\,\text{kPa}\): **\(0{,}10\,\text{mA}\)** (máxima histéresis)
  - \(75\,\text{kPa}\): \(0{,}06\,\text{mA}\)
  - \(100\,\text{kPa}\): \(0{,}00\,\text{mA}\)
  $$\text{Histéresis}_{\max} = \frac{0{,}10}{16} \times 100\,\% = 0{,}625\,\%\,\text{del Span}$$

</details>

#### Ejercicio 3 (Nivel 3 · Presupuesto de incertidumbre combinada y expandida)
Para certificar un transmisor se identifican tres fuentes independientes de incertidumbre estándar (en \(\%\,\text{Span}\)):
- Incertidumbre del calibrador patrón: \(u_{\text{patrón}} = 0{,}030\,\%\)
- Repetibilidad de 5 lecturas: \(u_{\text{repet}} = 0{,}040\,\%\)
- Resolución del display: \(u_{\text{res}} = 0{,}015\,\%\)
Calcula la incertidumbre estándar combinada \(u_c\) y la incertidumbre expandida \(U\) para un factor de cobertura \(k = 2\) (\(\approx 95\,\%\) de nivel de confianza).

<details>
<summary>Ver solución paso a paso</summary>

- **Incertidumbre combinada (\(u_c\)):**
  $$u_c = \sqrt{0{,}030^2 + 0{,}040^2 + 0{,}015^2} = \sqrt{0{,}0009 + 0{,}0016 + 0{,}000225} = \sqrt{0{,}002725} = 0{,}0522\,\%\,\text{Span}$$
- **Incertidumbre expandida (\(U\), \(k = 2\)):**
  $$U = 2 \times 0{,}0522\,\% = 0{,}1044\,\% \approx 0{,}10\,\%\,\text{del Span}$$

</details>

---

### Resumen de fórmulas
| Concepto | Fórmula | Unidades |
|---|---|---|
| Span | \(\text{Span} = \text{URV} - \text{LRV}\) | Unid. ing. o \(16\,\text{mA}\) |
| Error porcentual del Span | \(e_{\%} = \frac{I_{\text{med}} - I_{\text{ideal}}}{16\,\text{mA}} \times 100\,\%\) | \(\%\,\text{Span}\) |
| Histéresis | \(H_{\%} = \frac{\max |I_{\text{asc}} - I_{\text{desc}}|}{16\,\text{mA}} \times 100\,\%\) | \(\%\,\text{Span}\) |
| Incertidumbre expandida | \(U = k \sqrt{\sum u_i^2} \quad (k = 2)\) | \(\%\,\text{Span}\) |

---

### Bibliografía
1. Creus Solé, A. (2011). *Instrumentación Industrial* (8.ª ed.). Marcombo. Cap. 1 (Generalidades y Metrología).
2. JCGM 100:2008 (GUM): *Evaluation of measurement data — Guide to the expression of uncertainty in measurement*.
3. ISA-RP51.1 / ANSI/NCSL Z540.3: *Requirements for the Calibration of Measuring and Test Equipment*.

#### Cierre del curso
Has completado **Instrumentación Industrial** desde el lazo \(4\text{–}20\,\text{mA}\) y sensores de temperatura/presión/caudal hasta válvulas, P&ID ISA-5.1, HART y metrología de calibración. El siguiente paso natural en tu ruta es [Automatización Industrial](/curso/automatizacion-industrial/0), donde conectarás estas señales a un **PLC** para programar secuencias y lazos PID.
