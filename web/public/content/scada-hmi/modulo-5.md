# Módulo 5: KPIs de producción: cálculo de OEE (Disponibilidad × Rendimiento × Calidad)

**Objetivo:** Identificación de las 6 grandes pérdidas e integración vertical hacia sistemas MES/ERP.

### Tema 1: KPIs de producción: cálculo de OEE (Disponibilidad × Rendimiento × Calidad) · Integración · 2,0 h

![Descomposición de OEE](/content/figures/circuitos/scada-hmi-m5-oee.svg)

#### Problema de apertura
Una línea de embotellado trabaja un turno de \(480\,\text{min}\) con \(30\,\text{min}\) de almuerzo programado. Sufre \(45\,\text{min}\) de paradas por averías/cambios de formato, produce \(20\,250\) botellas (su velocidad nominal es \(60\,\text{botellas/min}\)) y rechaza \(405\) por mal etiquetado. El gerente cree que la máquina estuvo al \(90\,\%\) porque solo paró \(45\,\text{min}\). ¿Cuál es el **OEE real** de la línea?

#### Marco teórico y modelo mental

##### 1. Ecuación fundamental del OEE (*Overall Equipment Effectiveness*)
El **OEE** mide qué porcentaje del tiempo planificado de producción se traduce realmente en **piezas buenas a velocidad nominal**:
$$\text{OEE} = \text{Disponibilidad} \times \text{Rendimiento} \times \text{Calidad}$$

1. **Disponibilidad (\(D\)):** Penaliza las pérdidas por parada (averías + ajustes/cambios de formato):
   $$D = \frac{T_{\text{operativo}}}{T_{\text{planificado}}}, \quad \text{donde } T_{\text{planificado}} = T_{\text{turno}} - T_{\text{paradas programadas}}$$
   $$T_{\text{operativo}} = T_{\text{planificado}} - T_{\text{paradas no programadas}}$$
2. **Rendimiento (\(R\)):** Penaliza las pérdidas de velocidad (microparadas + velocidad reducida):
   $$R = \frac{N_{\text{total}} \times T_{\text{ciclo ideal}}}{T_{\text{operativo}}}$$
   *(Equivalente a \(\frac{\text{Producción real}}{\text{Producción teórica en } T_{\text{operativo}}}\); nunca debe superar \(100\,\%\) salvo error en \(T_{\text{ciclo ideal}}\).)*
3. **Calidad (\(C\)):** Penaliza los defectos de arranque y defectos en proceso:
   $$C = \frac{N_{\text{buenas}}}{N_{\text{total}}} = \frac{N_{\text{total}} - N_{\text{defectuosas}}}{N_{\text{total}}}$$

```mermaid
flowchart TB
    TT["Tiempo Total Turno (480 min)"] -->|"Menos Paradas Programadas (30 min)"| TP["Tiempo Planificado (450 min)"]
    TP -->|"Disponibilidad: -45 min averías/cambios"| TO["Tiempo Operativo (405 min = 90.0%)"]
    TO -->|"Rendimiento: velocidad real vs nominal"| TN["Tiempo Neto (337.5 min = 83.33%)"]
    TN -->|"Calidad: -405 piezas defectuosas"| TV["Tiempo Productivo Neto (98.0% -> OEE = 73.50%)"]
```

##### 2. Las 6 Grandes Pérdidas (TPM)
- **Disponibilidad:** (1) Fallas de equipo, (2) Preparación y ajustes (*setup*).
- **Rendimiento:** (3) Microparadas y marcha en vacío, (4) Velocidad reducida.
- **Calidad:** (5) Defectos de proceso / retrabajo, (6) Pérdidas de arranque (*startup scrap*).

#### Ejemplo resuelto paso a paso (verificado en Python)
Resolvemos el problema de apertura:
- **Paso 1 (Disponibilidad):**
  - \(T_{\text{planificado}} = 480 - 30 = 450\,\text{min}\)
  - \(T_{\text{operativo}} = 450 - 45 = 405\,\text{min}\)
  - \(D = \frac{405}{450} = 0{,}9000\) (**\(90{,}00\,\%\)**)
- **Paso 2 (Rendimiento):**
  - \(T_{\text{ciclo ideal}} = \frac{1}{60\,\text{piezas/min}} = 0{,}01667\,\text{min/pieza}\)
  - Tiempo ideal para \(20\,250\) piezas: \(\frac{20\,250}{60} = 337{,}5\,\text{min}\)
  - \(R = \frac{337{,}5}{405} = 0{,}83333\) (**\(83{,}33\,\%\)**)
- **Paso 3 (Calidad):**
  - \(N_{\text{buenas}} = 20\,250 - 405 = 19\,845\)
  - \(C = \frac{19\,845}{20\,250} = 0{,}9800\) (**\(98{,}00\,\%\)**)
- **Paso 4 (OEE total):**
  $$\text{OEE} = 0{,}90 \times 0{,}83333 \times 0{,}98 = 0{,}7350 = \mathbf{73{,}50\,\%}$$
  El gerente creía estar en \(90\,\%\), pero la pérdida de velocidad (\(83{,}33\,\%\)) redujo la efectividad real a \(73{,}50\,\%\).

#### Práctica guiada (predice antes de desplegar)
Si en un turno el SCADA reporta un **Rendimiento del \(112\,\%\)**, ¿qué error de configuración existe en los datos maestros del MES/SCADA?

<details>
<summary>Comprobar predicción</summary>

Un rendimiento \(> 100\,\%\) indica que el **tiempo de ciclo ideal (\(T_{\text{ciclo ideal}}\))** configurado en el sistema es **más lento** que la capacidad física real de la máquina (o que el contador de piezas está contando pulsos dobles por rebote de sensor). El ciclo ideal debe corresponder al máximo teórico de diseño.

</details>

#### Detecta el error
Un analista calcula el OEE promedio mensual promediando aritméticamente los porcentajes diarios, o resta el almuerzo dentro de las "paradas no programadas". ¿Por qué ambos criterios distorsionan el OEE?

<details>
<summary>Ver diagnóstico del error</summary>

1. **Almuerzo como parada no programada:** Baja artificialmente la Disponibilidad de la máquina cuando en realidad no había orden de producción programada (en OEE estándar, las paradas programadas sin demanda/mantenimiento preventivo/almuerzo salen de \(T_{\text{planificado}}\)).
2. **Promedio simple de OEE diarios:** Si el lunes se trabajó \(2\,\text{horas}\) al \(50\,\%\) y el martes \(10\,\text{horas}\) al \(90\,\%\), el promedio simple da \(70\,\%\), pero el OEE real ponderado por tiempo es mucho mayor. Siempre se suman los tiempos y piezas del periodo y se aplica la fórmula global.

</details>

---

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Asocia cada problema observado en planta con una de las **6 grandes pérdidas** y el factor de OEE al que afecta (\(D\), \(R\) o \(C\)):
a) Atasco de \(15\,\text{s}\) cada \(5\,\text{minutos}\) en el alimentador que no genera orden de mantenimiento.
b) Rotura de rodamiento que detiene la línea \(90\,\text{min}\).
c) Primeras 40 piezas desechadas mientras el extrusor alcanza temperatura estable.

<details>
<summary>Ver solución paso a paso</summary>

- **a)** Microparadas / marcha en vacío → afecta **Rendimiento (\(R\))**.
- **b)** Falla de equipo → afecta **Disponibilidad (\(D\))**.
- **c)** Pérdidas de arranque (*startup scrap*) → afecta **Calidad (\(C\))**.

</details>

#### Ejercicio 2 (Nivel 2 · Aplicación)
Una máquina tiene \(D = 85\,\%\), \(R = 80\,\%\) y \(C = 95\,\%\). Calcula el OEE actual y determina qué mejora aporta mayor ganancia de OEE: subir \(C\) al \(99\,\%\) o subir \(R\) al \(90\,\%\).

<details>
<summary>Ver solución paso a paso</summary>

- **OEE actual:** \(0{,}85 \times 0{,}80 \times 0{,}95 = 0{,}646 = 64{,}6\,\%\).
- **Opción A (\(C = 99\,\%\)):** \(0{,}85 \times 0{,}80 \times 0{,}99 = 67{,}32\,\%\) (\(+2{,}72\) puntos).
- **Opción B (\(R = 90\,\%\)):** \(0{,}85 \times 0{,}90 \times 0{,}95 = 72{,}68\,\%\) (\(+8{,}08\) puntos).
- **Conclusión:** Atacar las pérdidas de velocidad (\(R\)) tiene casi \(3\times\) más impacto.

</details>

#### Ejercicio 3 (Nivel 3 · Integración)
Calcula \(D\), \(R\), \(C\) y \(\text{OEE}\) para un turno de \(8\,\text{horas}\) (\(480\,\text{min}\)) sin paradas programadas, donde hubo \(60\,\text{min}\) de paradas no programadas, el tiempo de ciclo ideal es \(0{,}5\,\text{min/unidad}\) (\(2\,\text{unid/min}\)), se produjeron \(756\,\text{unidades}\) totales y hubo \(24\,\text{rechazos}\).

<details>
<summary>Ver solución paso a paso</summary>

1. **Disponibilidad:** \(T_{\text{plan}} = 480\,\text{min}\), \(T_{\text{op}} = 480 - 60 = 420\,\text{min}\).
   $$D = \frac{420}{480} = 0{,}8750 = \mathbf{87{,}50\,\%}$$
2. **Rendimiento:** Tiempo ideal producido \(= 756 \times 0{,}5 = 378\,\text{min}\).
   $$R = \frac{378}{420} = 0{,}9000 = \mathbf{90{,}00\,\%}$$
3. **Calidad:** Piezas buenas \(= 756 - 24 = 732\).
   $$C = \frac{732}{756} = 0{,}96825 = \mathbf{96{,}83\,\%}$$
4. **OEE:**
   $$\text{OEE} = 0{,}875 \times 0{,}90 \times \frac{732}{756} = 0{,}7625 = \mathbf{76{,}25\,\%}$$

</details>

---

### Resumen de fórmulas y criterios
- \(\text{OEE} = D \times R \times C\) (referencia *World Class* en manufactura discreta suele situarse \(\ge 85\,\%\)).
- \(D = \frac{T_{\text{op}}}{T_{\text{plan}}}\), \(\quad R = \frac{N_{\text{total}} \cdot T_{\text{ciclo ideal}}}{T_{\text{op}}}\), \(\quad C = \frac{N_{\text{buenas}}}{N_{\text{total}}}\).

### Bibliografía
- Nakajima, S. (1988). *Introduction to TPM: Total Productive Maintenance*. Productivity Press.
- ISO 22400-2: *Automation systems and integration — Key performance indicators (KPIs) for manufacturing operations management*.
