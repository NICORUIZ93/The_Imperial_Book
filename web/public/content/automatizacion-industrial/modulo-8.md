# Módulo 8: Seguridad funcional básica: relés de seguridad, paros y enclavamientos

**Objetivo:** Comprender por qué la parada de emergencia NO debe depender únicamente del software de un PLC estándar, distinguir las Categorías de Parada 0, 1 y 2 (IEC 60204-1), cablear un relé de seguridad de doble canal con monitoreo de realimentación (EDM) y calcular distancias de seguridad para cortinas ópticas (ISO 13855).

---

#### Problema de apertura
En una prensa hidráulica, un integrador conecta el pulsador de Paro de Emergencia (E-Stop) a una entrada digital `I0.0` de un PLC estándar, y en Ladder programa que cuando `I0.0 = 0`, se apague la salida `Q0.0` del contactor principal. ¿Qué ocurre si el transistor de salida `Q0.0` se queda en cortocircuito interno o si el contactor principal queda con sus contactos soldados por un arco eléctrico?

---

#### Marco teórico y modelo mental

1. **¿Por qué un PLC estándar NO es un dispositivo de seguridad?**
   Un PLC estándar no tiene arquitectura redundante ni autodiagnóstico de fallas en sus tarjetas de E/S ni en su CPU: un solo fallo (*single-point failure*, como un transistor en corto, un relé soldado o un error de memoria) puede impedir que la máquina se detenga. Por eso las funciones de seguridad deben ejecutarse mediante **relés de seguridad certificados** o **PLCs de seguridad (Safety PLC)** bajo ISO 13849-1 / IEC 62061.

2. **Categorías de Parada (IEC 60204-1):**
   - **Categoría 0 (Parada incontrolada):** Corte inmediato e incondicional de energía a los actuadores mediante contactores redundantes en serie. La máquina se detiene por inercia/freno mecánico.
   - **Categoría 1 (Parada controlada + corte de energía):** Se mantiene energía brevemente para que un variador frene activamente un eje de alta inercia y, tras un tiempo certificado o velocidad cero, se corta físicamente la energía.
   - **Categoría 2 (Parada controlada con energía mantenida):** Se detiene el movimiento pero se mantiene alimentación (NO válida para Paro de Emergencia).

3. **Arquitectura de doble canal y Monitoreo de Dispositivos Externos (EDM):**
   - **Doble canal (S11-S12 y S21-S22):** El E-Stop tiene dos contactos NC independientes. El relé de seguridad detecta si un solo canal se abre o si hay cortocircuito entre canales (*cross-fault*).
   - **EDM (*External Device Monitoring*):** Los contactos auxiliares **NC** (guiados mecánicamente) de los dos contactores redundantes `KM1` y `KM2` se cablean en serie en el lazo de **Reset/Start** del relé de seguridad. Si `KM1` queda soldado en cerrado al intentar parar, su auxiliar NC permanece abierto e impide que el relé de seguridad vuelva a rearmarse.

```mermaid
flowchart TD
    ESTOP["E-Stop Doble Canal (2x NC)"] --> SR["Relé de Seguridad Certificado"]
    EDM["Lazo EDM + Reset (Aux NC KM1 y KM2 en serie)"] --> SR
    SR -->|"Salida Segura 13-14"| KM1["Contactor KM1"]
    SR -->|"Salida Segura 23-24"| KM2["Contactor KM2"]
    KM1 --> MOT["Motor / Actuador (Corte redundante en serie)"]
    KM2 --> MOT
```

4. **Distancia mínima de seguridad para resguardos electro-sensibles (ISO 13855):**
   $$S = K \cdot (t_1 + t_2) + C$$
   donde \(K\) es la velocidad de aproximación del cuerpo/mano (típicamente \(K = 2000\,\text{mm/s}\) para mano hasta \(500\,\text{mm}\), o \(1600\,\text{mm/s}\) más allá), \(t_1\) es el tiempo de respuesta de la cortina + relé de seguridad, \(t_2\) el tiempo de parada de la máquina, y \(C\) es la distancia de intrusión adicional por resolución de la cortina (p. ej. \(C = 8(d - 14)\,\text{mm}\) para \(d \le 40\,\text{mm}\)).

---

#### Ejemplo resuelto paso a paso (Problema de apertura)

- **Fallo 1 (Transistor en corto en `Q0.0`):** Aunque Ladder ordene `Q0.0 := FALSE`, el contactor `KM1` sigue energizado y la prensa no para.
- **Fallo 2 (Contactos soldados en `KM1`):** Incluso con relé de seguridad, si solo hay un contactor, la máquina sigue corriendo.
- **Corrección normativa (Categoría 0, PL d/e):**
  1. Cablear E-Stop doble canal NC al relé de seguridad.
  2. Colocar **dos contactores en serie** (`KM1` y `KM2`) alimentando el motor/válvula hidráulica.
  3. Cablear los contactos auxiliares NC de `KM1` y `KM2` en serie al circuito de realimentación (**EDM**) del relé de seguridad, y enviar un contacto auxiliar seco del relé al PLC estándar **solo como señal informativa** de estado (`I_EStop_OK`).

---

#### Práctica guiada (predice antes de desplegar)
Un relé de seguridad está configurado en **Rearme Manual Supervisado** (*Monitored Manual Reset*). Ocurre un paro de emergencia, el operario gira y suelta el hongo del E-Stop (ambos canales NC vuelven a cerrarse), pero nadie ha presionado el botón azul de `Reset`. ¿Arrancarán los contactores `KM1` y `KM2`?

<details>
<summary>Comprobar predicción</summary>

**No.** La norma exige que el simple restablecimiento del dispositivo de paro de emergencia **nunca** reinicie la máquina automáticamente. El relé de seguridad permanece bloqueado hasta recibir un flanco válido en el botón de `Reset` (y verificar que `EDM` esté cerrado).

</details>

---

#### Detecta el error
Para ahorrar un botón en el tablero, un técnico puentea los bornes de `Reset` del relé de seguridad para dejarlo en **Rearme Automático** (*Auto-Reset*) en una máquina cortadora con acceso manual a la zona de peligro. ¿Por qué es una violación grave de seguridad?

> **Diagnóstico:** En *Auto-Reset*, en cuanto el operador libera el E-Stop o saca la mano de una cortina óptica, la máquina puede re-energizarse instantáneamente mientras el operador aún está dentro o cerca de la zona peligrosa. El *Auto-Reset* está prohibido tras un E-Stop o en resguardos donde pueda haber cuerpo entero dentro de la zona.

---

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Selección de Categoría de Parada)
Clasifica qué Categoría de Parada (0 o 1 según IEC 60204-1) corresponde a cada máquina y justifica por qué:
a) Una cinta transportadora ligera de cajas con freno mecánico de resorte (*fail-safe*).
b) Una centrífuga industrial de gran masa cuyo tambor tardaría 4 minutos en detenerse por inercia sin frenado regenerativo del variador.

<details>
<summary>Ver solución paso a paso</summary>

- **a) Categoría 0:** Al cortar energía inmediatamente mediante contactores en serie, el freno mecánico actúa por resorte y detiene la cinta en milisegundos de forma segura.
- **b) Categoría 1:** Cortar energía de golpe dejaría el tambor girando por inercia durante 4 minutos sin control. Se ordena al variador frenar al máximo par (p. ej. en \(5\,\text{s}\)) mediante parada segura y, al cumplirse el retardo certificado del relé de seguridad, los contactores abren físicamente la alimentación.

</details>

#### Ejercicio 2 (Nivel 2 · Diagnóstico de falla en lazo EDM)
En un circuito con dos contactores `KM1` y `KM2` en serie, el lazo EDM está conectado a los auxiliares NC `KM1_NC` y `KM2_NC` en serie con el pulsador `Reset`. Completa la tabla de diagnóstico:

| Escenario | `E-Stop` (NC1/NC2) | `KM1_NC` | `KM2_NC` | ¿Permite rearmar? | Diagnóstico |
|---|---|---|---|---|---|
| 1 | Cerrado / Cerrado | Cerrado | Cerrado | ? | ? |
| 2 | Cerrado / Cerrado | **Abierto** | Cerrado | ? | ? |
| 3 | Cerrado / **Abierto** | Cerrado | Cerrado | ? | ? |

<details>
<summary>Ver solución paso a paso</summary>

- **Escenario 1:** **Sí** permite rearmar. Ambos canales del E-Stop y ambos contactores están en reposo correcto.
- **Escenario 2:** **No** permite rearmar. `KM1_NC` está abierto, lo que indica que el contactor principal `KM1` tiene **sus contactos soldados** (o falla en su auxiliar). El sistema queda bloqueado en estado seguro hasta reemplazar `KM1`.
- **Escenario 3:** **No** permite rearmar. Discrepancia entre canales del E-Stop (un contacto NC abierto o cable roto en el canal 2).

</details>

#### Ejercicio 3 (Nivel 3 · Distancia mínima de seguridad ISO 13855)
Una cortina óptica de seguridad con resolución \(d = 24\,\text{mm}\) protege el acceso a una prensa. El tiempo de respuesta de la cortina + relé de seguridad es \(t_1 = 22\,\text{ms}\), y el tiempo de frenado total de la prensa es \(t_2 = 180\,\text{ms}\). Usando \(K = 2000\,\text{mm/s}\) y \(C = 8 \cdot (d - 14)\,\text{mm}\), calcula la distancia mínima \(S\) a la que debe instalarse la cortina respecto a la zona de peligro.

<details>
<summary>Ver solución paso a paso</summary>

- **Paso 1 — Tiempo total de parada (\(T\)):**
  $$T = t_1 + t_2 = 0{,}022\,\text{s} + 0{,}180\,\text{s} = 0{,}202\,\text{s}$$
- **Paso 2 — Distancia de intrusión (\(C\)):**
  $$C = 8 \cdot (24 - 14) = 8 \times 10 = 80\,\text{mm}$$
- **Paso 3 — Distancia mínima \(S\):**
  $$S = 2000\,\text{mm/s} \times 0{,}202\,\text{s} + 80\,\text{mm} = 404 + 80 = 484\,\text{mm}$$
  (Si \(S \le 500\,\text{mm}\), el uso de \(K = 2000\,\text{mm/s}\) es válido; la cortina debe instalarse al menos a **\(484\,\text{mm}\)**, típicamente \(500\,\text{mm}\)).

</details>

---

### Resumen de normas y criterios
| Concepto | Regla clave | Norma |
|---|---|---|
| Categoría 0 vs. 1 | Cat 0: corte inmediato; Cat 1: frenado controlado + corte | IEC 60204-1 |
| Redundancia y EDM | Doble canal + 2 contactores en serie + auxiliares NC en EDM | ISO 13849-1 |
| Distancia cortina óptica | \(S = K(t_1 + t_2) + C\) | ISO 13855 |

---

### Bibliografía
1. ISO 13849-1: *Safety of machinery — Safety-related parts of control systems*.
2. IEC 60204-1: *Safety of machinery — Electrical equipment of machines*.
3. ISO 13855: *Safety of machinery — Positioning of safeguards with respect to the approach speeds of parts of the human body*.

#### Puente al siguiente módulo
Con la seguridad funcional integrada, estás listo para el [Módulo 9](/curso/automatizacion-industrial/9): el **Proyecto Integrador**, donde combinarás modos Manual/Auto (ISA-88), alternancia de equipos, escalado analógico, PID *bumpless* y alarmas en un sistema completo.
