# Módulo 6: Procesamiento de entradas/salidas analógicas (escalado `NORM_X`/`SCALE_X`)

**Objetivo:** Convertir cuentas crudas de tarjetas analógicas de PLC (\(0\text{–}27648\) para \(4\text{–}20\,\text{mA}\) o \(0\text{–}10\,\text{V}\)) a unidades de ingeniería mediante las ecuaciones `NORM_X` y `SCALE_X`, implementar detección de rotura de hilo/sobrerango y aplicar filtrado digital pasa-bajos (EMA).

---

#### Problema de apertura
Una tarjeta de entrada analógica de PLC (\(4\text{–}20\,\text{mA}\), estándar de cuentas nominales `0` a `27648`) lee un transmisor de presión calibrado de \(-1{,}0\,\text{bar}\) a \(+9{,}0\,\text{bar}\). En pantalla de diagnóstico lees `Raw = 16589` cuentas. ¿Qué corriente está entrando al canal, qué presión real mide el proceso y qué alarma debes activar si `Raw` cae a `-3456`?

---

#### Marco teórico y modelo mental

1. **Mapa de cuentas crudas en módulos analógicos industriales (estándar S7 `0..27648` para \(4\text{–}20\,\text{mA}\)):**
   | Rango de cuentas (`INT`) | Corriente aprox. (\(4\text{–}20\,\text{mA}\)) | Estado del canal |
   |---|---|---|
   | \(> 32\,511\) (`32767`) | \(> 22{,}81\,\text{mA}\) | Desbordamiento (*Overflow* / Corto) |
   | \(27\,649 \dots 32\,511\) | \(20{,}01 \dots 22{,}81\,\text{mA}\) | Sobrerango (*Overrange*) |
   | **\(0 \dots 27\,648\)** | **\(4{,}00 \dots 20{,}00\,\text{mA}\)** | **Rango nominal de medición** |
   | \(-4\,864 \dots -1\) | \(1{,}185 \dots 3{,}99\,\text{mA}\) | Subrango (*Underrange*) |
   | \(< -4\,864\) (`-32768`) | \(< 1{,}185\,\text{mA}\) (o \(< 3{,}6\,\text{mA}\) NAMUR) | **Rotura de hilo / Falla de transmisor** |

   *(Nota: Otros fabricantes usan `0..32767`, `0..4095` en 12 bits o `6241..31208` para \(4\text{–}20\,\text{mA}\) en tarjetas \(0\text{–}20\,\text{mA}\); la fórmula matemática `NORM_X` + `SCALE_X` es idéntica cambiando `RawMin` y `RawMax`.)*

2. **Ecuaciones de `NORM_X` y `SCALE_X`:**
   - **Paso 1 — Normalización (`NORM_X`):** Convierte el entero crudo a un flotante normalizado \(u \in [0{,}0,\, 1{,}0]\):
     $$u = \frac{\text{Raw} - \text{Raw}_{\min}}{\text{Raw}_{\max} - \text{Raw}_{\min}}$$
   - **Paso 2 — Escalado (`SCALE_X`):** Convierte \(u\) a unidades de ingeniería (\(\text{LRV}\) a \(\text{URV}\)):
     $$PV = \text{LRV} + u \cdot (\text{URV} - \text{LRV})$$
   - **Salida analógica (`AO`):** Proceso inverso (`NORM_X` de ingeniería a \([0,1]\), luego `SCALE_X` a cuentas `0..27648`).

3. **Filtro pasa-bajos discreto (Media Móvil Exponencial, EMA):**
   Para suavizar ruido de alta frecuencia sin almacenar arreglos grandes:
   $$y[k] = \alpha \cdot x[k] + (1 - \alpha) \cdot y[k - 1] \qquad \text{con } \alpha = \frac{T_s}{\tau_f + T_s} \in (0, 1]$$
   donde \(T_s\) es el período de ejecución y \(\tau_f\) la constante de tiempo del filtro.

---

#### Ejemplo resuelto paso a paso (Problema de apertura)

**Datos:** \(\text{Raw}_{\min} = 0\), \(\text{Raw}_{\max} = 27648\), \(\text{LRV} = -1{,}0\,\text{bar}\), \(\text{URV} = +9{,}0\,\text{bar}\), \(\text{Raw} = 16589\).

- **Paso 1 — `NORM_X`:**
  $$u = \frac{16589 - 0}{27648 - 0} = 0{,}600007 \approx 0{,}600$$
- **Paso 2 — Corriente equivalente:**
  $$I = 4 + 16 \times 0{,}600 = 13{,}60\,\text{mA}$$
- **Paso 3 — `SCALE_X` (Presión en bar):**
  $$P = -1{,}0 + 0{,}600 \times (9{,}0 - (-1{,}0)) = -1{,}0 + 0{,}600 \times 10{,}0 = +5{,}00\,\text{bar}$$
- **Paso 4 — Diagnóstico para `Raw = -3456`:**
  La corriente equivalente es \(I = 4 + 16 \cdot \frac{-3456}{27648} = 4 + 16(-0{,}125) = 2{,}00\,\text{mA}\). Como \(2{,}00\,\text{mA} < 3{,}6\,\text{mA}\) (NAMUR NE 43), se debe activar la alarma **`Falla_Rotura_Lazo`**.

---

#### Práctica guiada (predice antes de desplegar)
Si una tarjeta analógica está configurada para **\(0\text{–}20\,\text{mA}\)** (`0..27648`), pero conectas un transmisor de **\(4\text{–}20\,\text{mA}\)** (\(0\text{–}100\,\%\)), ¿qué valor de cuentas `Raw` leerá el PLC cuando el transmisor esté al \(0\,\%\) (\(4\,\text{mA}\)) y qué `RawMin` debes poner en `NORM_X`?

<details>
<summary>Comprobar predicción</summary>

\(4\,\text{mA}\) es el \(20\,\%\) de \(0\text{–}20\,\text{mA}\), por lo que leerá \(0{,}20 \times 27648 = \mathbf{5529{,}6 \approx 5530}\) cuentas. En `NORM_X` debes configurar `RawMin = 5530` y `RawMax = 27648` (y vigilar `Raw < 4977` para detectar \(< 3{,}6\,\text{mA}\)).

</details>

---

#### Detecta el error
Un programador implementa `NORM_X` en Texto Estructurado usando división entera:
```iecst
u := Raw_INT / 27648; (* u es REAL, Raw_INT y 27648 son INT *)
PV := u * 100.0;
```
Cuando `Raw_INT = 13824` (\(50\,\%\)), `PV` marca `0.0` en pantalla. ¿Por qué?

> **Diagnóstico:** En IEC 61131-3 ST, dividir dos literales/variables `INT` (`13824 / 27648`) realiza una **división entera truncada**, cuyo resultado es `0`, y luego lo convierte a `0.0` al asignarlo a `u`. Debe convertirse explícitamente antes de dividir: `u := INT_TO_REAL(Raw_INT) / 27648.0;`.

---

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Escalado `NORM_X` / `SCALE_X` de entrada y salida)
Un lazo de temperatura (\(0\text{–}250\,^\circ\text{C}\)) entra por una tarjeta \(4\text{–}20\,\text{mA}\) (`0..27648`).
a) Si `Raw = 6912`, calcula `u` y la temperatura `T` en \(^\circ\text{C}\).
b) El PLC comanda una válvula proporcional por salida analógica (`0..27648` para \(0\text{–}100\,\%\)) al \(37{,}5\,\%\). ¿Qué valor entero debe escribir en la salida analógica `AQW`?

<details>
<summary>Ver solución paso a paso</summary>

- **a)** `NORM_X`: \(u = \frac{6912}{27648} = 0{,}250\).
  `SCALE_X`: \(T = 0 + 0{,}250 \times (250 - 0) = 62{,}5\,^\circ\text{C}\).
- **b)** `NORM_X` inverso: \(u = \frac{37{,}5 - 0}{100 - 0} = 0{,}375\).
  `SCALE_X` a cuentas: \(\text{AQW} = 0{,}375 \times 27648 = 10\,368\).

</details>

#### Ejercicio 2 (Nivel 2 · Bloque ST completo con detección de falla NAMUR NE 43)
Escribe una función o bloque en ST que convierta `Raw : INT` (\(0..27648\) para \(4\text{–}20\,\text{mA}\)) a `PV : REAL` en el rango `[LRV, URV]`, acote `PV` dentro de `[LRV, URV]` ante pequeños sobrerangos, y active `Falla_Sensor := TRUE` si la corriente equivalente cae por debajo de \(3{,}6\,\text{mA}\) o supera \(21{,}0\,\text{mA}\). Calcula los umbrales exactos en cuentas `Raw`.

<details>
<summary>Ver solución paso a paso</summary>

- **Umbral inferior (\(3{,}6\,\text{mA}\)):**
  $$\text{Raw}_{\text{low}} = 27648 \cdot \frac{3{,}6 - 4{,}0}{16{,}0} = 27648 \cdot (-0{,}025) = -691{,}2 \approx -691$$
- **Umbral superior (\(21{,}0\,\text{mA}\)):**
  $$\text{Raw}_{\text{high}} = 27648 \cdot \frac{21{,}0 - 4{,}0}{16{,}0} = 27648 \cdot 1{,}0625 = 29\,376$$
- **Código ST:**
  ```iecst
  Falla_Sensor := (Raw < -691) OR (Raw > 29376);
  u := INT_TO_REAL(Raw) / 27648.0;
  IF u < 0.0 THEN u := 0.0; ELSIF u > 1.0 THEN u := 1.0; END_IF;
  PV := LRV + u * (URV - LRV);
  ```

</details>

#### Ejercicio 3 (Nivel 3 · Filtro pasa-bajos exponencial EMA)
Un filtro EMA \(y[k] = \alpha x[k] + (1 - \alpha) y[k-1]\) se ejecuta cada \(T_s = 100\,\text{ms}\) con constante de tiempo \(\tau_f = 0{,}4\,\text{s}\). Partiendo de \(y[0] = 20{,}0\,^\circ\text{C}\), la entrada sufre un escalón a \(x[k] = 60{,}0\,^\circ\text{C}\) para \(k = 1, 2, 3\). Calcula \(\alpha\), \(y[1]\), \(y[2]\) e \(y[3]\).

<details>
<summary>Ver solución paso a paso</summary>

- **Factor \(\alpha\):**
  $$\alpha = \frac{T_s}{\tau_f + T_s} = \frac{0{,}1}{0{,}4 + 0{,}1} = \frac{0{,}1}{0{,}5} = 0{,}20$$
- **Iteraciones:**
  - \(y[1] = 0{,}20(60{,}0) + 0{,}80(20{,}0) = 12{,}0 + 16{,}0 = 28{,}0\,^\circ\text{C}\)
  - \(y[2] = 0{,}20(60{,}0) + 0{,}80(28{,}0) = 12{,}0 + 22{,}4 = 34{,}4\,^\circ\text{C}\)
  - \(y[3] = 0{,}20(60{,}0) + 0{,}80(34{,}4) = 12{,}0 + 27{,}52 = 39{,}52\,^\circ\text{C}\)

</details>

---

### Resumen de fórmulas
| Concepto | Fórmula | Notas |
|---|---|---|
| Normalización (`NORM_X`) | \(u = \frac{\text{Raw} - \text{Raw}_{\min}}{\text{Raw}_{\max} - \text{Raw}_{\min}}\) | Usar conversión a `REAL` antes de dividir |
| Escalado (`SCALE_X`) | \(PV = \text{LRV} + u \cdot (\text{URV} - \text{LRV})\) | Unidades de ingeniería |
| Filtro EMA | \(y[k] = \alpha x[k] + (1-\alpha)y[k-1]\) | \(\alpha = \frac{T_s}{\tau_f + T_s}\) |

---

### Bibliografía
1. Siemens AG (2020). *SIMATIC S7-1200/S7-1500 Analog Value Processing Manual*.
2. NAMUR NE 43: *Standardization of the Signal Level for the Failure Information of Digital Transmitters*.

#### Puente al siguiente módulo
Ahora que sabes leer y filtrar variables analógicas en el PLC, en el [Módulo 7](/curso/automatizacion-industrial/7) cerrarás el lazo con **bloques PID discretos, *anti-windup* y transferencia sin saltos (*bumpless*)**.
