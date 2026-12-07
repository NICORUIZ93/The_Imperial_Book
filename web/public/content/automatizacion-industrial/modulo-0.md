# Módulo 0: Orientación y Puerta de Entrada

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** [Instrumentación Industrial](/curso/instrumentacion-industrial/0) y [Diseño Digital](/curso/diseno-digital/0).
> - **Resultado verificable:** Programar secuencias industriales seguras en Ladder (LD), GRAFCET/SFC y Texto Estructurado (ST) bajo IEC 61131-3, escalar señales analógicas \(4\text{–}20\,\text{mA}\) y sintonizar lazos PID discretos con transferencia *bumpless* y seguridad cableada.
> - **Qué NO cubre (Fuente Única de Verdad):** No cubre protocolos de red multi-equipo ([Redes Industriales](/curso/redes-industriales/0)) ni diseño de pantallas de supervisión ([SCADA y HMI](/curso/scada-hmi/0)).

**Objetivo:** Verificar que dominas los fundamentos de lógica digital combinacional/secuencial y señales analógicas \(4\text{–}20\,\text{mA}\) mediante un diagnóstico de 10 preguntas antes de iniciar el Módulo 1.

---

#### Problema de apertura
En una línea de embotellado, un PLC lee un sensor óptico de botella, ejecuta un temporizador de llenado y acciona una electroválvula. Si el programa tarda demasiado en ejecutarse o si alguien cablea el botón de Paro de Emergencia como contacto normalmente abierto (NO) dependiendo solo del software del PLC, la máquina puede desbordar producto o no detenerse cuando un cable se suelta. ¿Cómo garantiza un PLC el determinismo temporal en cada ciclo de scan y cómo se combinan Ladder, GRAFCET, ST, PID y seguridad funcional para que la planta opere sin fallos? Este curso responde a esa pregunta de principio a fin.

---

#### Mapa del curso (Módulos 1 al 9)

| Módulo | Tema central | Pregunta clave que resuelve |
|---|---|---|
| [Módulo 1](/curso/automatizacion-industrial/1) | Arquitectura hardware de un PLC y ciclo de Scan | ¿Cómo funciona la imagen de entradas/salidas (PII/PIQ) y cuál es el tiempo de respuesta en peor caso? |
| [Módulo 2](/curso/automatizacion-industrial/2) | Lenguaje Ladder (LD): contactos, bobinas, enclavamiento y flancos | ¿Por qué un paro NC en campo se programa como contacto NO en Ladder y cómo evitan carreras los flancos? |
| [Módulo 3](/curso/automatizacion-industrial/3) | Temporizadores (`TON`, `TOF`, `TP`) y Contadores (`CTU`, `CTD`) | ¿Cómo diseñar secuencias temporizadas y detección de atascos sin bloquear el ciclo de scan? |
| [Módulo 4](/curso/automatizacion-industrial/4) | Metodología GRAFCET / SFC para secuencias | ¿Cómo modelar ramas paralelas (AND) y alternativas (OR) y traducirlas a PLC sin estados fantasmas? |
| [Módulo 5](/curso/automatizacion-industrial/5) | Texto Estructurado (ST): estructuras, bucles y funciones | ¿Cuándo conviene usar `CASE` y `FOR` acotados en ST en lugar de Ladder para cálculos y arrays? |
| [Módulo 6](/curso/automatizacion-industrial/6) | Entradas/salidas analógicas (`NORM_X`/`SCALE_X`) | ¿Cómo convertir cuentas crudas (\(0\text{–}27648\)) a ingeniería y detectar rotura de hilo \(< 4\,\text{mA}\)? |
| [Módulo 7](/curso/automatizacion-industrial/7) | Bloques PID en PLC y modo Manual/Auto (*Bumpless*) | ¿Cómo evitar saltos al pasar de Manual a Auto y frenar la saturación integral (*anti-windup*)? |
| [Módulo 8](/curso/automatizacion-industrial/8) | Seguridad funcional: relés de seguridad y paros | ¿Por qué la parada de emergencia debe ir por relé de seguridad doble canal y qué es la categoría 0/1? |
| [Módulo 9](/curso/automatizacion-industrial/9) | Proyecto integrador: estación de bombeo / embotelladora | ¿Cómo integrar ISA-88/PackML, alternancia de bombas, PID y alarmas en un programa completo? |

```mermaid
flowchart LR
    M0["M0: Diagnóstico"] --> M1["M1: Hardware y Scan"]
    M1 --> M2["M2: Ladder (LD)"]
    M2 --> M3["M3: Timers y Contadores"]
    M3 --> M4["M4: GRAFCET / SFC"]
    M4 --> M5["M5: Texto Estructurado (ST)"]
    M5 --> M6["M6: Analógicas NORM_X/SCALE_X"]
    M6 --> M7["M7: PID Bumpless"]
    M7 --> M8["M8: Seguridad Funcional"]
    M8 --> M9["M9: Proyecto Integrador"]
```

---

### Instalación del entorno desde cero (Windows, macOS y Linux)
- **Windows:** Python 3 + OpenPLC Editor (`openplcproject.com`) o CODESYS / TIA Portal (según laboratorio).
- **macOS:** Python 3 (`brew install python3`) y OpenPLC Editor / Docker para simulación de lógica.
- **Linux:** `sudo apt install python3` y OpenPLC Editor / Beremiz.

---

### Diagnóstico de entrada (10 preguntas)

Resuelve las siguientes 10 preguntas antes de pasar al Módulo 1. Si fallas más de 2, repasa la ruta de retorno indicada.

1. **Álgebra de Boole:** Simplifica la expresión lógica \(Y = A \cdot B + A \cdot \overline{B}\).
2. **Leyes de De Morgan:** ¿A qué es equivalente \(\overline{A + B}\)?
3. **Lógica secuencial (Flip-Flop SR):** En un biestable SR con prioridad al Reset, si \(S = 1\) y \(R = 1\) simultáneamente, ¿qué valor toma la salida \(Q\)?
4. **Representación binaria y cuentas ADC:** Un módulo analógico entrega \(15\) bits de resolución positiva (\(0\) a \(2^{15} - 1\), o bien rango nominal \(0\text{–}27648\) en Siemens). ¿Cuánto vale \(2^{15} - 1\)?
5. **Conversión 4–20 mA:** Un sensor de nivel de \(0\text{–}5\,\text{m}\) entrega \(10{,}4\,\text{mA}\). ¿Qué nivel mide?
6. **Seguridad de contacto NC vs. NO:** Un pulsador de Paro de Emergencia está cableado en campo como **Normalmente Cerrado (NC)**. Cuando nadie lo ha presionado, ¿qué estado lógico (`1` o `0`) llega a la entrada digital del PLC?
7. **Frecuencia de muestreo vs. período:** Si una interrupción cíclica de PLC se ejecuta cada \(T_s = 20\,\text{ms}\), ¿cuál es su frecuencia de muestreo en \(\text{Hz}\)?
8. **Lógica de enclavamiento:** Tienes un motor con botón de marcha \(M\) (NO) y botón de paro \(P\) (NC en campo, entrega `1` en reposo). Escribe la ecuación booleana de la bobina \(K\) con auto-enclavamiento y prioridad al paro.
9. **Detección de cable roto:** Si una entrada analógica \(4\text{–}20\,\text{mA}\) cae repentinamente a \(0\,\text{mA}\), ¿qué ocurrió físicamente?
10. **Máquina de estados (FSM):** ¿Por qué una secuencia industrial con 5 pasos consecutivos NO debe depender solo de temporizadores encadenados sin sensores de confirmación de fin de carrera?

<details>
<summary>Ver soluciones del diagnóstico y rutas de retorno</summary>

1. **Respuesta:** \(Y = A \cdot (B + \overline{B}) = A \cdot 1 = A\).
   - *Si fallaste:* Repasa álgebra booleana en [Diseño Digital](/curso/diseno-digital/0).
2. **Respuesta:** \(\overline{A + B} = \overline{A} \cdot \overline{B}\).
   - *Si fallaste:* Repasa De Morgan en [Diseño Digital](/curso/diseno-digital/0).
3. **Respuesta:** \(Q = 0\) (el Reset domina para garantizar estado seguro).
   - *Si fallaste:* Repasa biestables en [Diseño Digital](/curso/diseno-digital/0).
4. **Respuesta:** \(2^{15} - 1 = 32\,768 - 1 = 32\,767\). (En Siemens S7, \(27\,648\) corresponde al \(100\,\%\) nominal y \(27\,649\text{–}32\,511\) a sobrerango).
5. **Respuesta:** \(h = 5 \cdot \frac{10{,}4 - 4}{16} = 5 \cdot 0{,}40 = 2{,}0\,\text{m}\).
   - *Si fallaste:* Repasa el estándar \(4\text{–}20\,\text{mA}\) en [Instrumentación Industrial M1](/curso/instrumentacion-industrial/1).
6. **Respuesta:** Llega un **`1` lógico** (\(24\,\text{V}_{\text{DC}}\)). Al presionarlo o al cortarse el cable, la entrada cae a `0`.
7. **Respuesta:** \(f_s = \frac{1}{0{,}020\,\text{s}} = 50\,\text{Hz}\).
8. **Respuesta:** \(K = (M + K) \cdot P\) (donde \(P = 1\) en reposo y \(P = 0\) al pulsar paro).
9. **Respuesta:** Rotura de cable, fusible abierto o falla de alimentación del transmisor (pérdida del cero vivo \(< 4\,\text{mA}\)).
   - *Si fallaste:* Repasa [Instrumentación Industrial M1](/curso/instrumentacion-industrial/1).
10. **Respuesta:** Porque un actuador real puede atascarse o moverse más lento por fricción/presión; avanzar por tiempo ciego provoca colisiones mecánicas. Siempre se valida la transición con sensores reales (lazo cerrado secuencial).

</details>

---

### Verificación autónoma y rutas de retorno
- **8–10 respuestas correctas:** Listo para iniciar el [Módulo 1](/curso/automatizacion-industrial/1).
- **5–7 respuestas correctas:** Repasa los temas fallados con los enlaces indicados y continúa al [Módulo 1](/curso/automatizacion-industrial/1).
- **0–4 respuestas correctas:** Refuerza [Diseño Digital](/curso/diseno-digital/0) e [Instrumentación Industrial](/curso/instrumentacion-industrial/0) antes de programar PLCs.

#### Puente al siguiente módulo
Con la base lógica y analógica lista, en el [Módulo 1](/curso/automatizacion-industrial/1) abrirás la arquitectura interna de un PLC para entender el **ciclo de Scan, las imágenes de proceso y el Watchdog**.
