# Módulo 5: Ethernet Industrial en tiempo real: Profinet y EtherCAT

**Objetivo:** Procesamiento al vuelo en EtherCAT, clases RT/IRT en Profinet y topologías anillo.

### Tema 1: Ethernet Industrial en tiempo real: Profinet y EtherCAT · Integración · 2,5 h

#### Problema de apertura
Debes controlar 30 ejes servomotores distribuidos en una línea de \(40\,\text{m}\) con actualización simultánea cada \(250\,\mu\text{s}\). Si usaras Ethernet conmutado clásico enviando 30 paquetes individuales por ciclo, cada *switch* almacenaría y reenviaría (*store-and-forward*) cada trama. ¿Cómo logra **EtherCAT** actualizar los 30 esclavos en menos de \(50\,\mu\text{s}\) con una sola trama?

#### Marco teórico y modelo mental

##### 1. EtherCAT: Procesamiento al vuelo (*On-the-Fly*)
En **EtherCAT** (IEC 61158 Type 12), el maestro envía **una sola trama Ethernet** (EtherType `0x88A4`) que recorre todos los esclavos en topología línea o anillo abierto:
- Cada esclavo posee un chip dedicado (ESC) que **lee sus datos de salida e inserta sus datos de entrada en la misma trama mientras esta pasa a \(100\,\text{Mbps}\)** (retardo hardware típico de \(\sim 1\,\mu\text{s}\) por esclavo, sin *store-and-forward*).
- El último esclavo devuelve la trama hacia el maestro aprovechando el canal de retorno full-duplex.
- **Relojes Distribuidos (Distributed Clocks, DC):** Sincronizan todos los nodos con un jitter \(< 1\,\mu\text{s}\) compensando el retardo de propagación de cada cable.

```mermaid
flowchart LR
    M["Maestro EtherCAT"] -->|"Trama única 0x88A4 (ida)"| E1["Esclavo 1 (lee/escribe al vuelo)"]
    E1 --> E2["Esclavo 2 (lee/escribe al vuelo)"]
    E2 --> E3["Esclavo 3 (último, retorna)"]
    E3 -.->|"Retorno full-duplex sin procesar"| M
```

##### 2. Profinet: Clases RT e IRT y Redundancia MRP
**Profinet** (IEC 61158 Type 10) coexiste sobre Ethernet estándar (EtherType `0x8892` para tiempo real) y define dos clases principales:
- **Profinet RT (*Real-Time*):** Salta la pila TCP/IP para datos cíclicos (va directo sobre Capa 2 con prioridad VLAN 802.1Q, típicamente prioridad 6). Alcanza ciclos de \(1\text{–}10\,\text{ms}\) con *switches* industriales gestionados.
- **Profinet IRT (*Isochronous Real-Time*):** Reserva una ventana de tiempo exclusiva (TDMA) en el hardware de los *switches* Profinet IRT para tráfico síncrono (\(T_{\text{ciclo}} = 250\,\mu\text{s}\text{–}1\,\text{ms}\), \(J < 1\,\mu\text{s}\)), dejando el resto del ciclo para tráfico TCP/IP normal.
- **Redundancia en anillo MRP (*Media Redundancy Protocol*):** Permite topología en anillo físico con un gestor (MRM) que bloquea lógicamente un puerto para evitar bucles; ante corte de cable, conmuta en \(< 200\,\text{ms}\) (en RT estándar) o sin pérdida (*bumpless* con MRPD en IRT).

#### Ejemplo resuelto paso a paso (verificado en Python)
Calcula el tiempo total de ciclo en el cable para una red **EtherCAT** a \(100\,\text{Mbps}\) con **30 esclavos** usando una trama única de **128 bytes** (cabecera Ethernet + EtherCAT + datos útiles), sabiendo que en el cable se añaden \(8\,\text{bytes}\) de preámbulo/SFD y \(12\,\text{bytes}\) de *Interframe Gap* (IFG), y cada esclavo introduce \(1{,}0\,\mu\text{s}\) de retardo de paso (*forwarding delay*).

- **Paso 1 (Bytes totales en el cable):**
  $$128 + 8 + 12 = 148\,\text{bytes} = 1184\,\text{bits}$$
- **Paso 2 (Tiempo de serialización a \(100\,\text{Mbps}\), es decir \(10\,\text{ns/bit}\)):**
  $$t_{\text{wire}} = \frac{1184\,\text{bits}}{100 \times 10^6\,\text{bps}} = 11{,}84\,\mu\text{s}$$
- **Paso 3 (Retardo acumulado de los 30 esclavos al vuelo):**
  $$t_{\text{slaves}} = 30 \times 1{,}0\,\mu\text{s} = 30{,}00\,\mu\text{s}$$
- **Paso 4 (Tiempo total de ida y vuelta):**
  $$t_{\text{total}} = 11{,}84\,\mu\text{s} + 30{,}00\,\mu\text{s} = 41{,}84\,\mu\text{s} \ll 250\,\mu\text{s}$$
  Sobra más del \(80\,\%\) del tiempo de ciclo para cálculo del PLC y margen de seguridad.

#### Práctica guiada (predice antes de desplegar)
¿Puedes conectar un *switch* Ethernet no gestionado de oficina entre el maestro EtherCAT y los esclavos para dividir la red en estrella?

<details>
<summary>Comprobar predicción</summary>

**No es recomendable (y rompe el determinismo).** Un *switch* estándar introduce latencia *store-and-forward* y *jitter* variable en las tramas EtherCAT, degradando la sincronización de Relojes Distribuidos (DC). En EtherCAT se encadenan los esclavos en línea/anillo o se usan **EtherCAT Junctions** (acopladores de estrella pasivos en Capa 1/2 sin *store-and-forward*).

</details>

#### Detecta el error
Un técnico configura una red **Profinet RT** con 12 variadores en anillo MRP. Al desconectar un cable de prueba, la red tarda \(3\,\text{segundos}\) en recuperarse y los variadores disparan falla de *Watchdog* (\(6\,\text{ms}\)). Al revisar el *switch*, descubre que activó **RSTP** en lugar de **MRP**. ¿Por qué falló?

<details>
<summary>Ver diagnóstico del error</summary>

**RSTP (*Rapid Spanning Tree Protocol*)** tarda típicamente entre \(1\) y \(5\,\text{segundos}\) en reconverger topologías grandes o mixtas, superando el *Watchdog* de Profinet RT. Además, mezclar RSTP y MRP en el mismo anillo provoca bucles o bloqueos prolongados. En Profinet se debe usar **MRP** (conmutación \(< 200\,\text{ms}\), ajustando el *Watchdog* acorde) o **MRPD** (cero pérdida en IRT).

</details>

---

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Compara EtherCAT y Profinet RT en tres criterios: (a) mecanismo de transmisión de datos de proceso, (b) EtherType utilizado en Capa 2, y (c) si requieren *switches* especiales para alcanzar \(T_{\text{ciclo}} = 500\,\mu\text{s}\).

<details>
<summary>Ver solución paso a paso</summary>

- **a) Mecanismo:** EtherCAT usa una trama única procesada al vuelo (*on-the-fly*) por cada esclavo; Profinet RT usa tramas Ethernet individuales por dispositivo con prioridad VLAN 802.1Q.
- **b) EtherType:** EtherCAT usa `0x88A4`; Profinet RT/IRT usa `0x8892`.
- **c) Hardware para \(500\,\mu\text{s}\):** EtherCAT no usa *switches* externos (los esclavos tienen dos puertos ESC integrados); Profinet requiere escalar a **Profinet IRT** con ASIC/switches compatibles con reserva de ancho de banda TDMA.

</details>

#### Ejercicio 2 (Nivel 2 · Aplicación)
En una red **Profinet RT**, un PLC se comunica con un bloque de válvulas con tiempo de actualización configurado en \(4\,\text{ms}\) y un factor de *Watchdog* \(= 3\) (\(12\,\text{ms}\)). Si el anillo MRP sufre un corte de cable y el tiempo de reconvergencia medido del MRM es de \(150\,\text{ms}\), ¿qué ocurrirá con las salidas de las válvulas? ¿Qué parámetro debes ajustar si no usas IRT/MRPD?

<details>
<summary>Ver solución paso a paso</summary>

1. Como el tiempo de corte (\(150\,\text{ms}\)) es mayor que el *Watchdog* (\(12\,\text{ms}\)), el bloque de válvulas asumirá pérdida de comunicación y llevará sus salidas a **estado seguro** (*fail-safe*).
2. Si el proceso tolera una breve pausa sin detenerse y no se dispone de IRT/MRPD, debe aumentarse el factor de *Watchdog* en la configuración del dispositivo Profinet para cubrir \(> 150\,\text{ms}\) (por ejemplo, tiempo de actualización \(8\,\text{ms} \times 25 = 200\,\text{ms}\)), siempre validando que sea seguro para la máquina.

</details>

#### Ejercicio 3 (Nivel 3 · Integración)
Una línea automática requiere: (1) 16 servomotores sincronizados a \(500\,\mu\text{s}\), y (2) 2 cámaras de visión artificial que envían imágenes de \(2\,\text{MB}\) por TCP/IP cada \(500\,\text{ms}\). Explica por qué **Profinet IRT** puede compartir el mismo cable troncal sin perder sincronismo (y cómo lo hace), mientras que en **EtherCAT** sería un error conectar las cámaras directamente dentro del anillo de los servos.

<details>
<summary>Ver solución paso a paso</summary>

- **Profinet IRT:** Divide cada ciclo de \(500\,\mu\text{s}\) en fases temporales (TDMA): reserva una **fase roja** exclusiva para las tramas isócronas de los 16 servos y deja una **fase verde** abierta para tráfico TCP/IP estándar (cámaras), garantizando cero interferencia sobre el movimiento.
- **EtherCAT:** Está optimizado exclusivamente para tramas `0x88A4` procesadas al vuelo por los ESC de los servos. Inyectar tráfico TCP/IP masivo de cámaras dentro de la cadena física de servos requiere túneles EoE (*Ethernet over EtherCAT*) que consumen tiempo de ciclo y complican la topología; lo correcto es usar una tarjeta de red separada en el controlador para las cámaras.

</details>

---

### Resumen de fórmulas y criterios
- **Tiempo en cable EtherCAT:** \(t_{\text{total}} = \frac{(\text{Bytes}_{\text{trama}} + 8 + 12) \times 8}{100 \times 10^6} + N_{\text{esclavos}} \cdot t_{\text{paso}}\).
- **Watchdog Profinet:** \(t_{\text{WD}} = \text{Update Time} \times \text{Watchdog Factor}\) (debe superar el tiempo de conmutación MRP si se requiere continuidad ante corte).

### Bibliografía
- IEC 61158 / IEC 61784: *Industrial communication networks — Profiles (Type 10 Profinet, Type 12 EtherCAT)*.
- EtherCAT Technology Group (ETG): *EtherCAT System Description*.
- PROFIBUS & PROFINET International (PI): *PROFINET System Description*.
