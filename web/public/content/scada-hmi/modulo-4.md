# Módulo 4: Historiadores de series temporales y trazabilidad de lotes

**Objetivo:** Compresión por banda muerta (*Swinging Door*), retención y auditoría regulatoria.

### Tema 1: Historiadores de series temporales y trazabilidad de lotes · Integración · 2,0 h

#### Problema de apertura
Una planta farmacéutica muestrea **1000 tags analógicos a \(1\,\text{Hz}\)** (\(12\,\text{bytes}\) por muestra: `8B timestamp + 4B float32`). Si guarda cada punto sin comprimir en una base de datos SQL estándar, en un año acumularía cientos de gigabytes con consultas lentísimas. ¿Cuánto almacenamiento diario consume sin compresión y cómo logra un **historiador industrial** reducir ese volumen un \(85\,\%\) sin perder la forma de la curva?

#### Marco teórico y modelo mental

##### 1. Por qué un Historiador supera a SQL relacional para series temporales
Las bases de datos relacionales (MySQL, PostgreSQL sin extensiones) indexan filas pensadas para transacciones bancarias, no para millones de lecturas de sensores por minuto. Un **historiador de procesos** (OSIsoft PI, InfluxDB, TimescaleDB, Canary) optimiza la escritura secuencial por tiempo y aplica **dos etapas de compresión con pérdida acotada**:

1. **Filtro de Excepción (*Exception Reporting / Deadband* en el colector):** Descarta muestras sucesivas que no difieren más de \(\pm \Delta_{\text{exc}}\) respecto al último valor reportado (elimina ruido blanco en estado estacionario).
2. **Compresión *Swinging Door Trending* (SDT) en el servidor:** A partir del último punto archivado \((t_0, y_0)\), traza dos pendientes límite hacia \((t_i, y_i \pm \Delta_{\text{comp}})\). Mientras los nuevos puntos queden dentro del "cono" formado por ambas puertas, no se guardan; en cuanto un punto sale del cono, **se archiva el punto anterior** (vértice del tramo lineal) y se abre un nuevo cono.

```mermaid
flowchart LR
    S["Sensor 1 Hz"] -->|"Filtro Excepción (±Δ_exc)"| C["Colector / Edge"]
    C -->|"Solo cambios significativos"| H["Historiador (Swinging Door ±Δ_comp)"]
    H -->|"Archivo comprimido (~15%)"| D["Disco / Trazabilidad de Lotes"]
```

##### 2. Trazabilidad de lotes y auditoría regulatoria (FDA 21 CFR Part 11)
En industrias reguladas (alimentos, farma), la compresión nunca puede ocultar excursiones fuera de especificación:
- Se fija un **`CompMax`** (tiempo máximo sin archivar aunque no haya cambios, ej. \(10\,\text{min}\)) para demostrar que el sensor seguía vivo.
- Se registran *Audit Trails* inmutables (quién cambió qué consigna, cuándo y por qué) y sincronización horaria **NTP/PTP**.

#### Ejemplo resuelto paso a paso (verificado en Python)
Calcula el volumen diario de datos del problema de apertura (**1000 tags a \(1\,\text{Hz}\)**, \(12\,\text{bytes/muestra}\)) sin compresión y con una compresión efectiva del **\(85\,\%\)** (retiene el \(15\,\%\) de las muestras):

- **Paso 1 (Muestras por día):**
  $$1000\,\text{tags} \times 86\,400\,\text{s/día} = 86\,400\,000\,\text{muestras/día}$$
- **Paso 2 (Tamaño diario sin compresión):**
  $$86\,400\,000 \times 12\,\text{bytes} = 1\,036\,800\,000\,\text{bytes} = 1036{,}80\,\text{MB/día} \approx 1{,}04\,\text{GB/día}$$
- **Paso 3 (Tamaño diario con \(85\,\%\) de compresión):**
  $$1036{,}80\,\text{MB/día} \times (1 - 0{,}85) = 1036{,}80 \times 0{,}15 = 155{,}52\,\text{MB/día}$$
  En un año (\(365\,\text{días}\)), pasa de \(\approx 378{,}4\,\text{GB}\) a \(\approx 56{,}8\,\text{GB}\), con reconstrucción lineal exacta dentro de \(\pm \Delta_{\text{comp}}\).

#### Práctica guiada (predice antes de desplegar)
Si configuras un *deadband* de compresión demasiado grande (\(\Delta_{\text{comp}} = 10\,^\circ\text{C}\)) en un horno cuya tolerancia de proceso es \(\pm 2\,^\circ\text{C}\), ¿qué problema ocurre al auditar un lote defectuoso?

<details>
<summary>Comprobar predicción</summary>

La compresión descartaría picos o caídas de \(8\,^\circ\text{C}\) que violaron la especificación del lote, haciendo que la curva archivada parezca plana y válida. **Regla práctica:** \(\Delta_{\text{comp}}\) debe ser menor que la mitad de la tolerancia o precisión requerida del proceso (y \(\Delta_{\text{exc}} \le \frac{1}{2}\Delta_{\text{comp}}\)).

</details>

#### Detecta el error
Para ahorrar disco en un historiador, un ingeniero aplica compresión *Swinging Door* a una variable discreta booleana (`Bomba_Marcha`: `0` o `1`) y además activa interpolación lineal al graficarla. ¿Qué muestra el gráfico entre el instante en que la bomba estuvo apagada (\(0\)) y el instante en que arrancó (\(1\))?

<details>
<summary>Ver diagnóstico del error</summary>

La interpolación lineal dibujará una **rampa diagonal** (\(0 \rightarrow 0{,}5 \rightarrow 1\)) como si la bomba hubiera estado al \(50\,\%\), lo cual es físicamente falso para un estado discreto. Las variables booleanas o enteras de estado deben almacenarse con **compresión desactivada (solo cambio de estado)** y graficarse en modo **escalón (*step / stepped*)**.

</details>

---

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Explica la diferencia entre el parámetro `Exception Deadband` (en la interfaz/colector) y `Compression Deadband` (*Swinging Door* en el servidor historiador).

<details>
<summary>Ver solución paso a paso</summary>

- **`Exception Deadband`:** Filtra en el origen (borde/PLC) para no enviar por red muestras que están dentro de una banda plana respecto al último valor enviado.
- **`Compression Deadband` (*Swinging Door*):** Filtra en el historiador analizando la **pendiente** de tres o más puntos para conservar únicamente los puntos de inflexión de la tendencia lineal.

</details>

#### Ejercicio 2 (Nivel 2 · Aplicación)
Una línea de envasado tiene 400 tags muestreados a \(2\,\text{Hz}\) (\(12\,\text{bytes/muestra}\)). Si el algoritmo *Swinging Door* logra una razón de compresión del \(80\,\%\) (conserva el \(20\,\%\)), calcula cuántos **MB por día** y cuántos **GB en 180 días** requiere el historiador.

<details>
<summary>Ver solución paso a paso</summary>

1. Muestras brutas/día: \(400 \times 2\,\text{Hz} \times 86\,400\,\text{s} = 69\,120\,000\,\text{muestras/día}\).
2. Bytes brutos/día: \(69\,120\,000 \times 12 = 829\,440\,000\,\text{bytes} = 829{,}44\,\text{MB/día}\).
3. Con \(80\,\%\) de compresión (retiene \(20\,\%\)):
   $$829{,}44 \times 0{,}20 = 165{,}888\,\text{MB/día}$$
4. En 180 días:
   $$165{,}888\,\text{MB/día} \times 180 = 29\,859{,}84\,\text{MB} \approx 29{,}86\,\text{GB}$$

</details>

#### Ejercicio 3 (Nivel 3 · Integración)
Implementa en Python un filtro simple de **banda muerta (*Exception Reporting*)** con `CompMax = 60 s` sobre una lista de lecturas `(t, valor)` y comprueba cuántas muestras se descartan en una señal estable con ruido de \(\pm 0{,}2\) usando `deadband = 0.5`.

<details>
<summary>Ver solución paso a paso</summary>

```python
def filtrar_excepcion(muestras, deadband=0.5, comp_max=60.0):
    archivadas = []
    ultimo_t, ultimo_v = None, None
    for t, v in muestras:
        if ultimo_v is None or abs(v - ultimo_v) > deadband or (t - ultimo_t) >= comp_max:
            archivadas.append((t, v))
            ultimo_t, ultimo_v = t, v
    return archivadas

datos = [(0, 50.0), (1, 50.1), (2, 49.9), (3, 50.2), (4, 52.0), (65, 52.1)]
print(filtrar_excepcion(datos))
# Conserva (0, 50.0), (4, 52.0) por cambio > 0.5, y (65, 52.1) por CompMax >= 60s
```

</details>

---

### Resumen de fórmulas y criterios
- **Tamaño bruto diario:** \(\text{Bytes/día} = N_{\text{tags}} \times f_{\text{muestreo}} \times 86\,400 \times \text{Bytes/muestra}\).
- **Regla de ajuste:** \(\Delta_{\text{exc}} \le \frac{1}{2}\Delta_{\text{comp}}\); señales booleanas siempre en modo **escalón (*stepped*)**.

### Bibliografía
- Bristol, E. H. (1990). *Swinging Door Trending: Adaptive Trend Recording?*. ISA National Conference Proceedings.
- FDA 21 CFR Part 11: *Electronic Records; Electronic Signatures*.
