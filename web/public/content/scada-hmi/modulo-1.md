# Módulo 1: Arquitectura SCADA vs HMI local: tags, drivers y polling

**Objetivo:** Comunicación por excepción vs sondeo cíclico, ancho de banda y redundancia de servidores.

### Tema 1: Arquitectura SCADA vs HMI local: tags, drivers y polling · Fundamentos · 2,0 h

#### Problema de apertura
Una planta tiene 5000 tags de 16 bits repartidos en 10 PLCs. El integrador configura el driver Modbus TCP del SCADA para sondear todos los tags cada \(500\,\text{ms}\) (\(2\,\text{Hz}\)). Aunque en planta el 95 % de las variables no cambia en varios segundos, la red se satura y la HMI tarda \(4\,\text{segundos}\) en refrescar una válvula. ¿Cuántos kbps consume ese sondeo continuo y cómo lo optimiza la arquitectura por excepción?

#### Marco teórico y modelo mental

##### 1. HMI local vs Sistema SCADA centralizado
- **HMI local (Panel de operador):** Reside junto a la máquina (Nivel 2 local), habla con 1 o pocos PLCs, no suele tener historiador masivo ni replicación corporativa. Si el servidor SCADA central cae, **la HMI local debe seguir permitiendo operar la máquina de forma segura**.
- **SCADA (*Supervisory Control and Data Acquisition*):** Plataforma centralizada (Nivel 2/3) que agrega miles de tags de múltiples PLCs mediante **drivers** (OPC-UA, Modbus TCP, S7, EtherNet/IP), gestiona alarmas ISA-18.2, historiador y redundancia.

##### 2. Sondeo cíclico (*Polling*) vs Reporte por Excepción (*RBE*)
- **Polling cíclico (ej. Modbus TCP):** El SCADA pregunta periódicamente *"¿qué valor tienes?"* aunque nada haya cambiado. Si los tags están dispersos en memoria no contigua, se multiplican las tramas pequeñas y el *overhead* de cabeceras Ethernet/IP/TCP.
- **Reporte por Excepción (*Report-by-Exception*, RBE — ej. OPC-UA Subscriptions / MQTT Sparkplug B):** El servidor/PLC solo transmite cuando el valor supera una banda muerta (*deadband*) o cambia de estado, más un *heartbeat* periódico para detectar desconexión.

```mermaid
flowchart LR
    PLC["PLC (5000 tags)"] -->|"Polling 2 Hz: 50 req/ciclo constantes"| DRV["Driver Modbus TCP"]
    PLC2["PLC / Edge (5000 tags)"] -->|"RBE (OPC-UA): solo 5% cambios/s"| DRV2["Cliente OPC-UA SCADA"]
    DRV --> SCADA["Motor de Tags + Redundancia (Activo/Standby)"]
    DRV2 --> SCADA
```

##### 3. Redundancia de servidores SCADA
En procesos críticos se despliega un par **Activo / Standby (*Hot Standby*)**: ambos servidores leen los PLCs (o el Standby sincroniza estado desde el Activo), pero **solo el Activo escribe consignas y gestiona alarmas** hacia los clientes. Un *heartbeat* dedicado vigila la conmutación (*failover*) en \(< 2\text{–}5\,\text{s}\).

#### Ejemplo resuelto paso a paso (verificado en Python)
Calcula el ancho de banda del problema de apertura: **5000 tags** de 16 bits (\(2\,\text{bytes}\)/tag), sondeados a **\(2\,\text{Hz}\)** (\(500\,\text{ms}\)) por Modbus TCP agrupados en bloques contiguos de **100 registros** por petición (50 peticiones/ciclo). Compara contra **RBE (OPC-UA)** si solo el \(5\,\%\) de los tags cambia por segundo (\(250\,\text{tags/s}\) con \(32\,\text{bytes}\) por evento).

- **Paso 1 (Tráfico por *Polling* Modbus TCP):**
  - Petición: \(66\,\text{B}\) (Ethernet+IP+TCP) \(+ 12\,\text{B}\) (MBAP+PDU) \(= 78\,\text{B}\).
  - Respuesta: \(66\,\text{B}\) (cabeceras) \(+ 9\,\text{B}\) (MBAP+FC03+ByteCount) \(+ 200\,\text{B}\) (\(100\,\text{regs} \times 2\,\text{B}\)) \(= 275\,\text{B}\).
  - Total por par petición/respuesta: \(78 + 275 = 353\,\text{bytes}\).
  - A \(50\,\text{pares/ciclo} \times 2\,\text{Hz} = 100\,\text{pares/s}\):
    $$\text{Tasa}_{\text{polling}} = 100 \times 353\,\text{B/s} \times 8\,\text{bits/B} = 282\,400\,\text{bps} = 282{,}40\,\text{kbps}$$
- **Paso 2 (Tráfico por RBE):**
  - \(250\,\text{eventos/s} \times 32\,\text{B/evento} \times 8\,\text{bits/B} = 64\,000\,\text{bps} = 64{,}00\,\text{kbps}\) (sin contar la reducción adicional de cabeceras al empaquetar múltiples notificaciones en un solo mensaje `Publish`).
- **Conclusión:** El *polling* consume más de **\(4{,}4\times\)** ancho de banda continuo aunque la planta esté en estado estacionario.

#### Práctica guiada (predice antes de desplegar)
Si esos mismos 5000 tags estuvieran en direcciones dispersas (no contiguas) obligando a hacer 1 petición Modbus por cada tag en lugar de agrupar de a 100, ¿qué pasaría con el ancho de banda y la CPU del PLC?

<details>
<summary>Comprobar predicción</summary>

En lugar de 100 peticiones/s habría **\(10\,000\) peticiones/s**, multiplicando el *overhead* de cabeceras Ethernet/IP/TCP casi por \(100\times\) (\(\sim 12\,\text{Mbps}\) de puro protocolo) y saturando la cola de sockets TCP del PLC, que suele aceptar solo \(8\text{–}32\) transacciones simultáneas. **Regla de oro:** En Modbus, agrupa siempre los tags en bloques contiguos de memoria.

</details>

#### Detecta el error
Un integrador configura dos servidores SCADA redundantes (Activo y Standby) apuntando al mismo PLC por Modbus TCP. Para que ambos estén al día, habilita un script de **escritura cíclica** de consigna en ambos servidores al mismo tiempo. ¿Qué falla en la planta?

<details>
<summary>Ver diagnóstico del error</summary>

Si el Standby también escribe en el PLC, puede sobreescribir consignas del operador con valores desactualizados o generar condiciones de carrera (*split-brain*). En arquitectura Activo/Standby, el **Standby debe permanecer en modo solo lectura** (o recibir el estado por replicación interna) hasta que el *heartbeat* confirme que el Activo cayó.

</details>

---

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Explica tres diferencias operativas entre una **HMI local** de máquina y un **servidor SCADA** de planta (alcance, almacenamiento histórico y comportamiento ante fallo de red de planta).

<details>
<summary>Ver solución paso a paso</summary>

1. **Alcance:** La HMI local supervisa una máquina o celda puntual; el SCADA centraliza múltiples líneas/áreas.
2. **Histórico:** La HMI local guarda tendencias breves en memoria local; el SCADA alimenta historiadores de largo plazo (meses/años).
3. **Fallo de red:** Si cae la red de planta, la HMI local sigue conectada directamente al PLC de la máquina permitiendo operación segura local.

</details>

#### Ejercicio 2 (Nivel 2 · Aplicación)
Un PLC tiene un límite máximo de \(50\,\text{transacciones Modbus TCP/s}\). Tienes \(2400\) registros contiguos que debes leer cada \(1{,}0\,\text{s}\) en bloques de máximo \(120\) registros por trama. ¿Cuántas transacciones por segundo requiere tu SCADA y cumple el límite del PLC?

<details>
<summary>Ver solución paso a paso</summary>

1. Número de bloques por ciclo:
   $$N_{\text{req}} = \frac{2400\,\text{registros}}{120\,\text{registros/req}} = 20\,\text{transacciones/ciclo}$$
2. Tasa de transacciones a \(1\,\text{Hz}\) (\(1{,}0\,\text{s}\)):
   $$20\,\text{transacciones/s} \le 50\,\text{transacciones/s}$$
3. **Resultado:** Cumple con un margen del \(60\,\%\).

</details>

#### Ejercicio 3 (Nivel 3 · Diseño)
Diseñas la adquisición de una planta con 4 PLCs legacy (solo Modbus TCP) y 2000 tags cada uno. Propón una estrategia para minimizar el *polling* en la red de Nivel 2–3 sin cambiar los PLCs.

<details>
<summary>Ver solución paso a paso</summary>

1. **Agrupación contigua en PLC:** Reordenar los tags en bloques contiguos por velocidad de cambio (tags críticos cada \(500\,\text{ms}\), temperaturas lentas cada \(5\,\text{s}\)).
2. **Edge Gateway / Concentrador local:** Colocar un *Edge* junto a los PLCs que haga el *polling* Modbus local y publique hacia el SCADA central por **OPC-UA (RBE)** o **MQTT Sparkplug B**, enviando por la red troncal únicamente los cambios reales.

</details>

---

### Resumen de fórmulas y criterios
- **Transacciones por segundo (Polling):** \(R_{\text{tx}} = \left\lceil \frac{N_{\text{tags}}}{N_{\text{tags/bloque}}} \right\rceil \times f_{\text{sondeo}}\).
- **Ancho de banda Polling:** \(BW = R_{\text{tx}} \times (\text{Bytes}_{\text{req}} + \text{Bytes}_{\text{resp}}) \times 8\,\text{bps}\).
- **Optimización:** Agrupar registros contiguos, usar clases de escaneo diferenciadas (*scan classes*) y preferir RBE (OPC-UA).

### Bibliografía
- Boyer, S. A. (2010). *SCADA: Supervisory Control and Data Acquisition* (4th ed.). ISA.
- Bailey, D., & Wright, E. (2003). *Practical SCADA for Industry*. Newnes.
