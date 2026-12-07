# Módulo 7: Bloques PID industriales en PLC y modo Manual/Automático (*Bumpless*)

**Objetivo:** Implementar un controlador PID discreto en interrupción cíclica (\(T_s\)), calcular el período de muestreo adecuado respecto a la constante de tiempo de la planta, evitar la saturación integral (*anti-windup*) y programar una transferencia sin saltos (*bumpless transfer*) entre modo Manual y Automático.

---

#### Problema de apertura
Un lazo de nivel está operando en modo **Manual** con la válvula abierta al \(65\,\%\) (\(u_{\text{man}} = 65\,\%\)) y el nivel estabilizado en \(SP = PV = 50\,\%\) (\(e = 0\)). El operador conmuta el bloque PID a modo **Automático**, pero la salida cae de golpe de \(65\,\%\) a \(0\,\%\) provocando un golpe de ariete en la tubería, y luego tarda minutos en recuperar el \(65\,\%\). ¿Por qué ocurrió ese salto y cómo se programa el *bumpless transfer* para eliminarlo?

---

#### Marco teórico y modelo mental

1. **Ecuación del PID discreto posicional (en interrupción cíclica `OB30` con período fijo \(T_s\)):**
   Sea el error \(e[k] = SP[k] - PV[k]\) (acción directa) o \(PV[k] - SP[k]\) (acción inversa):
   $$P[k] = K_p \cdot e[k]$$
   $$I[k] = I[k-1] + \frac{K_p \cdot T_s}{T_i} \cdot e[k]$$
   $$D[k] = K_p \cdot T_d \cdot \frac{-(PV[k] - PV[k-1])}{T_s} \quad \text{(Derivada sobre } PV \text{ para evitar *derivative kick*)}$$
   $$u[k] = \text{clamp}\big(P[k] + I[k] + D[k],\; u_{\min},\; u_{\max}\big)$$

   - **Elección de \(T_s\):** Debe ejecutarse en una **interrupción cíclica determinista** (nunca en el scan variable principal) con \(T_s \approx \frac{\tau}{10}\) a \(\frac{\tau}{5}\), donde \(\tau\) es la constante de tiempo dominante de la planta.

2. **Banda muerta (*Deadband*):**
   Si \(|e[k]| < \text{DB}\), se fuerza \(e[k] = 0\) para evitar que el ruido del sensor desgaste mecánicamente el vástago de la válvula.

3. ***Anti-Windup* (Integración condicional / *Clamping*):**
   Si la salida calculada \(u_{\text{raw}} = P + I + D\) satura en \(u_{\max}\) (\(100\,\%\)) o \(u_{\min}\) (\(0\,\%\)), el término integral **deja de acumular** en la dirección de la saturación (o se recalcula mediante *back-calculation*). Sin *anti-windup*, la integral crece indefinidamente durante una perturbación grande y provoca sobreoscilación severa al regresar al *setpoint*.

4. **Transferencia sin saltos (*Bumpless Transfer*, Manual \(\to\) Automático):**
   Mientras el controlador está en **Manual**, el algoritmo sigue rastreando (*tracking*) el acumulador integral para igualar la salida manual menos la parte proporcional:
   $$I[k] = u_{\text{man}}[k] - P[k]$$
   Así, en el instante exacto en que se pasa a **Automático**, \(u_{\text{auto}} = P + I + D = P + (u_{\text{man}} - P) + 0 = u_{\text{man}}\), logrando una transición **cero-salto**.

```mermaid
flowchart LR
    SP["Setpoint SP"] --> SUM(("+ / -"))
    PV["Variable Proceso PV"] --> SUM
    SUM -->|"e[k]"| PID["Bloque PID (P + I + D) + Anti-Windup"]
    MAN["Salida Manual u_man"] -->|"Tracking: I = u_man - P"| PID
    PID --> MUX{"Modo Auto?"}
    MAN --> MUX
    MUX -->|"Sí (Bumpless)"| OUT["Salida u[k] (0-100%)"]
    MUX -->|"No (Manual)"| OUT
```

---

#### Ejemplo resuelto paso a paso (Problema de apertura)

- **Causa del salto:** El acumulador integral `I_acc` valía `0.0` porque no se actualizó durante el modo Manual. Al pasar a Auto con \(e = 0\), \(P = 0\), \(D = 0\), \(I = 0 \Rightarrow u = 0\,\%\).
- **Solución *bumpless*:**
  En cada ejecución del bloque en modo Manual (`Auto = FALSE`), ejecutamos:
  ```iecst
  P_term  := Kp * e;
  I_acc   := u_man - P_term;
  PV_prev := PV;
  u_out   := u_man;
  ```
  Con \(u_{\text{man}} = 65{,}0\,\%\) y \(e = 0 \Rightarrow P = 0 \Rightarrow I_{\text{acc}} = 65{,}0\,\%\). Al pasar a Auto, \(u_{\text{out}} = 0 + 65{,}0 + 0 = 65{,}0\,\%\) (salto \(= 0{,}0\,\%\)). Incluso si hubiera un error residual (\(e = 2\,\%\), \(K_p = 1{,}5 \Rightarrow P = 3\,\%\)), \(I_{\text{acc}} = 65 - 3 = 62\,\%\), y al conmutar a Auto \(u_{\text{out}} = 3 + 62 = 65{,}0\,\%\).

---

#### Práctica guiada (predice antes de desplegar)
Un tanque tiene válvula de salida atascada y el nivel cae muy por debajo del *setpoint* (\(e = +40\,\%\)) durante 10 minutos. El PID no tiene *anti-windup* y su salida lleva 10 minutos saturada al \(100\,\%\). De repente se desatasca la válvula y el nivel alcanza el *setpoint* (\(e = 0\,\%\)). ¿La salida del PID bajará inmediatamente del \(100\,\%\)?

<details>
<summary>Comprobar predicción</summary>

**No.** Aunque \(e = 0\) (\(P = 0\)), el término integral `I_acc` acumuló un valor gigantesco (p. ej., \(I = +850\,\%\)) durante los 10 minutos de saturación. La salida permanecerá clavada al \(100\,\%\) hasta que el nivel **sobrepase** el *setpoint* (\(e < 0\)) durante suficiente tiempo para descargar todo ese exceso integral (*windup*), causando un rebalse o sobreoscilación grave.

</details>

---

#### Detecta el error
Un ingeniero programa la parte derivativa de su PID discreto como `D := Kp * Td * (e - e_prev) / Ts;` y la prueba en planta. Cada vez que el operador cambia el *setpoint* en escalón de \(50\,^\circ\text{C}\) a \(80\,^\circ\text{C}\), la válvula da un golpe violento al \(100\,\%\) durante un instante. ¿Por qué y cómo se corrige?

> **Diagnóstico:** Es el **golpe derivativo (*derivative kick*)**: un escalón en \(SP\) hace que \(\Delta e = 30\,^\circ\text{C}\) en un solo \(T_s\) (si \(T_s = 0{,}1\,\text{s}\), \(\Delta e / T_s = 300\,^\circ\text{C/s}\)), saturando la salida. Solución: calcular la derivada **únicamente sobre la variable de proceso** (`D := -Kp * Td * (PV - PV_prev) / Ts;`), ya que \(PV\) cambia de forma continua por la inercia física del proceso.

---

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Selección de \(T_s\) y cálculo de paso PID)
Un horno industrial tiene una constante de tiempo térmica \(\tau = 20\,\text{s}\).
a) Elige un período de muestreo \(T_s\) adecuado en segundos dentro de la regla \([\tau/10, \tau/5]\) y calcula la frecuencia de la interrupción cíclica.
b) Con \(K_p = 2{,}0\), \(T_i = 10\,\text{s}\), \(T_d = 1{,}0\,\text{s}\), \(T_s = 2{,}0\,\text{s}\) y partiendo de \(I[0] = 30{,}0\,\%\), \(PV[0] = 100\,^\circ\text{C}\), \(SP = 105\,^\circ\text{C}\), \(PV[1] = 101\,^\circ\text{C}\), calcula \(P[1]\), \(I[1]\), \(D[1]\) y \(u[1]\) (derivada sobre \(PV\)).

<details>
<summary>Ver solución paso a paso</summary>

- **a)** \(\tau/10 = 2{,}0\,\text{s}\) a \(\tau/5 = 4{,}0\,\text{s}\). Elegimos \(T_s = 2{,}0\,\text{s}\) (\(f_s = 0{,}5\,\text{Hz}\)).
- **b)** Error en \(k=1\): \(e[1] = 105 - 101 = +4{,}0\,^\circ\text{C}\).
  - \(P[1] = 2{,}0 \times 4{,}0 = 8{,}0\,\%\)
  - \(I[1] = 30{,}0 + \frac{2{,}0 \times 2{,}0}{10{,}0} \times 4{,}0 = 30{,}0 + 1{,}6 = 31{,}6\,\%\)
  - \(D[1] = -2{,}0 \times 1{,}0 \times \frac{101 - 100}{2{,}0} = -1{,}0\,\%\)
  - \(u[1] = 8{,}0 + 31{,}6 - 1{,}0 = 38{,}6\,\%\)

</details>

#### Ejercicio 2 (Nivel 2 · Lógica *anti-windup* en Texto Estructurado)
Escribe en ST el bloque de cálculo de \(u[k]\) con límites \([0{,}0,\, 100{,}0]\) e integración condicional (*clamping*): solo actualiza `I_acc` si la salida no está saturada o si el error ayuda a salir de la saturación. Verifica qué ocurre si `u_raw = 112.0` y `e = +5.0`.

<details>
<summary>Ver solución paso a paso</summary>

```iecst
P_term := Kp * e;
D_term := -Kp * Td * (PV - PV_prev) / Ts;
I_cand := I_acc + (Kp * Ts / Ti) * e;
u_raw  := P_term + I_cand + D_term;

(* Anti-windup por clamping *)
IF (u_raw > 100.0) AND (e > 0.0) THEN
    (* Saturado arriba y error positivo: congelar integral *)
    u_out := 100.0;
ELSIF (u_raw < 0.0) AND (e < 0.0) THEN
    (* Saturado abajo y error negativo: congelar integral *)
    u_out := 0.0;
ELSE
    I_acc := I_cand;
    IF u_raw > 100.0 THEN
        u_out := 100.0;
    ELSIF u_raw < 0.0 THEN
        u_out := 0.0;
    ELSE
        u_out := u_raw;
    END_IF;
END_IF;
PV_prev := PV;
```
- Con `u_raw = 112.0` y `e = +5.0`, entra en la primera rama: **`I_acc` se congela** (no acepta `I_cand`) y `u_out := 100.0`.

</details>

#### Ejercicio 3 (Nivel 3 · Traza *bumpless* Manual \(\to\) Auto con error distinto de cero)
Un lazo PID (\(K_p = 1{,}5\), \(T_i = 15\,\text{s}\), \(T_d = 0\,\text{s}\), \(T_s = 1{,}0\,\text{s}\)) está en Manual con \(u_{\text{man}} = 42{,}0\,\%\), \(SP = 60{,}0\) y \(PV = 56{,}0\) (\(e = +4{,}0\)). En \(k = 1\) se conmuta a Automático (sin cambiar \(SP\) ni \(PV\), es decir \(e[1] = +4{,}0\)).
a) ¿Qué valor debe tener `I_acc` justo antes de conmutar en \(k = 0\)?
b) Calcula \(P[1]\), \(I[1]\) y \(u[1]\) en el primer ciclo en Automático y comprueba la magnitud del salto inicial.

<details>
<summary>Ver solución paso a paso</summary>

- **a)** En \(k = 0\) (Manual), \(P[0] = 1{,}5 \times 4{,}0 = 6{,}0\,\%\).
  Para transferencia *bumpless*:
  $$I_{\text{acc}}[0] = u_{\text{man}} - P[0] = 42{,}0 - 6{,}0 = 36{,}0\,\%$$
- **b)** En \(k = 1\) (primer ciclo en Auto, con \(e[1] = +4{,}0\)):
  - \(P[1] = 1{,}5 \times 4{,}0 = 6{,}0\,\%\)
  - \(I[1] = 36{,}0 + \frac{1{,}5 \times 1{,}0}{15{,}0} \times 4{,}0 = 36{,}0 + 0{,}4 = 36{,}4\,\%\)
  - \(u[1] = 6{,}0 + 36{,}4 = 42{,}4\,\%\)
  El cambio es suave (\(+0{,}4\,\%\) debido únicamente al paso integral de \(1\,\text{s}\)), **sin ningún salto brusco** desde \(42{,}0\,\%\).

</details>

---

### Resumen de fórmulas
| Concepto | Fórmula | Notas |
|---|---|---|
| Período de muestreo PID | \(T_s \in [\tau/10,\; \tau/5]\) | En interrupción cíclica fija |
| Derivada sin golpe | \(D[k] = -K_p T_d \frac{PV[k] - PV[k-1]}{T_s}\) | Derivada sobre \(PV\), no sobre \(e\) |
| Precarga *Bumpless* (Manual) | \(I_{\text{acc}} = u_{\text{man}} - K_p e\) | Evita saltos al pasar a Auto |

---

### Bibliografía
1. Ogata, K. (2010). *Ingeniería de Control Moderna* (5.ª ed.). Pearson. Cap. 8 (Controladores PID).
2. Åström, K. J., & Hägglund, T. (2006). *Advanced PID Control*. ISA. Cap. 3 (Anti-windup & Bumpless Transfer).

#### Puente al siguiente módulo
Ya sabes controlar procesos continuos con PID; en el [Módulo 8](/curso/automatizacion-industrial/8) abordarás la capa crítica que protege vidas y equipos: **seguridad funcional, relés de seguridad, categorías de parada y enclavamientos cableados**.
