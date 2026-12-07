# Módulo 6: OPC-UA: modelado semántico de datos y seguridad OT

**Objetivo:** Espacio de direcciones orientado a objetos, certificados X.509 y puente hacia la nube.

### Tema 1: OPC-UA: modelado semántico de datos y seguridad OT · Experto · 2,0 h

#### Problema de apertura
En Modbus TCP, el SCADA lee el registro `40001` y obtiene `2450`. Sin un documento Excel externo, nadie sabe si `2450` es \(24{,}50\,\text{bar}\), \(245{,}0\,^\circ\text{C}\) o el número de lote, ni quién tiene permiso para modificarlo. ¿Cómo resuelve **OPC-UA** (IEC 62541) tanto el contexto semántico como la seguridad criptográfica de extremo a extremo?

#### Marco teórico y modelo mental

##### 1. Del registro plano al Espacio de Direcciones (*Address Space*)
**OPC-UA (*Open Platform Communications Unified Architecture*)** reemplaza las tablas numéricas planas por un **grafo orientado a objetos** compuesto por **Nodos** y **Referencias**:
- Cada variable tiene un **`NodeId`** único (ej. `ns=2;s=Reactor1.Temperatura` o `ns=2;i=1004`), tipo de dato explícito (`Double`, `Boolean`, `String`), unidades de ingeniería (`EUInformation`: `°C`, `bar`), marca de tiempo (*SourceTimestamp*) y código de calidad (*StatusCode*: `Good`, `Uncertain`, `Bad`).
- **Companion Specifications:** Modelos estandarizados por industria (ej. PackML para empaquetado, Euromap para plásticos) para que cualquier SCADA entienda cualquier máquina compatible sin remapeo manual.

##### 2. Arquitectura de comunicación y modelo de seguridad
- **Puerto estándar:** `opc.tcp://<IP>:4840`.
- **Modos de comunicación:**
  - *Cliente/Servidor* con **Suscripciones (*Publish/Subscribe por cambio*)**: el cliente define un *PublishingInterval* y una banda muerta (*Deadband*), evitando el sondeo inútil de Modbus.
  - *PubSub* (sobre UDP multicast o MQTT/AMQP) para desacoplar hacia analítica en la nube.
- **Seguridad nativa por diseño:**
  - Autenticación de aplicaciones mediante **certificados X.509** (intercambio mutuo de listas de confianza *PKI / Trust List*).
  - Modos de seguridad de canal: `None` (solo laboratorio), `Sign` (integridad) y **`SignAndEncrypt`** (integridad + confidencialidad AES, ej. perfil `Basic256Sha256`).
  - Autenticación de usuario: Anónimo, Usuario/Contraseña o Certificado/Token.

```mermaid
flowchart LR
    PLC["PLC / Servidor OPC-UA (Puerto 4840)"] -->|"SignAndEncrypt (X.509 + Basic256Sha256)"| SCADA["Cliente SCADA / HMI"]
    PLC -->|"Suscripción por cambio (Deadband)"| GW["Edge / Puente Nube (MQTT/PubSub)"]
```

#### Ejemplo resuelto paso a paso
Diseña el intercambio mínimo de un cliente `asyncua` en Python (en Orange Pi) que se conecta de forma segura a un PLC OPC-UA en `192.168.10.20:4840`:
1. **Endpoint:** `opc.tcp://192.168.10.20:4840`
2. **Política de seguridad:** `Basic256Sha256`, modo `SignAndEncrypt`.
3. **Confianza mutua (PKI):**
   - El cliente presenta su certificado `client_cert.der`. Si el PLC no lo tiene en su carpeta *Trusted*, rechaza la conexión con `BadSecurityChecksFailed` hasta que el operador lo apruebe en el PLC.
   - El cliente valida el certificado del servidor (`server_cert.der`) antes de enviar credenciales.
4. **Lectura semántica:** El cliente navega a `ns=2;s=Linea1.Bomba1.Corriente` y recibe:
   - `Value = 12.45` (`Double`), `Unit = "A"`, `StatusCode = Good`, `SourceTimestamp = 2026-12-07T08:00:01.120Z`.

#### Práctica guiada (predice antes de desplegar)
Un servidor OPC-UA tiene 2000 variables, pero 1500 de ellas (como temperaturas ambientales y estados de válvulas) cambian menos de 1 vez por minuto. Si usas una **Suscripción OPC-UA** con `SamplingInterval = 500 ms` y `PublishingInterval = 1000 ms`, ¿se envían 2000 valores por segundo por la red?

<details>
<summary>Comprobar predicción</summary>

**No.** El servidor muestrea internamente cada \(500\,\text{ms}\), pero **solo incluye en el mensaje `Publish` las variables cuyo valor cambió** (superando su *Deadband*) y mantiene un `KeepAlive` liviano cuando no hay cambios. Esto reduce drásticamente el ancho de banda frente al *polling* continuo de Modbus TCP.

</details>

#### Detecta el error
Un estudiante configura un cliente OPC-UA en Python contra un PLC Siemens S7-1500 usando `Basic256Sha256` + `SignAndEncrypt`, pero recibe inmediatamente `UaStatusCodeError: BadCertificateUntrusted`. Sin embargo, ambos equipos responden al `ping` y el puerto `4840` está abierto. ¿Qué ocurrió y cómo NO debe "resolverse" en producción?

<details>
<summary>Ver diagnóstico del error</summary>

El servidor OPC-UA rechazó el certificado X.509 del cliente porque aún no está en su lista de confianza (*Trust List*).
- **Solución correcta:** Importar/aprobar el certificado del cliente en la *Trust List* del PLC (y viceversa).
- **Cómo NO resolverlo:** Nunca desactivar la seguridad pasando a `SecurityPolicy = None` en producción para "quitar el error".

</details>

---

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Asocia cada componente de OPC-UA con su función:
1. `NodeId` (`ns=3;s="Motor1"."RPM"`)
2. `StatusCode` (`0x00000000` / `Good`)
3. Certificado X.509
4. `MonitoredItem` con *Deadband*

<details>
<summary>Ver solución paso a paso</summary>

1. **`NodeId`:** Identificador único del nodo dentro de un *Namespace* (`ns=3`) del servidor.
2. **`StatusCode`:** Indica si el dato es fiable (`Good`), dudoso (`Uncertain`) o fallido (`BadSensorFailure`, `BadCommunicationError`).
3. **Certificado X.509:** Identidad criptográfica para autenticar aplicación cliente y servidor y establecer cifrado.
4. **`MonitoredItem`:** Elemento suscrito que solo notifica cuando el valor cambia más allá de la banda muerta configurada.

</details>

#### Ejercicio 2 (Nivel 2 · Aplicación)
Un servidor OPC-UA publica una temperatura en el rango \(0\text{–}200\,^\circ\text{C}\) con `PercentDeadband = 0.5 %`. Si el último valor publicado al cliente SCADA fue \(100{,}0\,^\circ\text{C}\), ¿cuál debe ser la temperatura mínima o máxima para que el servidor envíe una nueva notificación?

<details>
<summary>Ver solución paso a paso</summary>

En OPC-UA, `PercentDeadband` se calcula sobre el **rango (`EURange`)** de la variable:
$$\Delta = 0{,}5\,\% \times (200 - 0)\,^\circ\text{C} = 0{,}005 \times 200 = 1{,}0\,^\circ\text{C}$$
Por tanto, solo se notificará si la temperatura supera \(101{,}0\,^\circ\text{C}\) o baja de \(99{,}0\,^\circ\text{C}\).

</details>

#### Ejercicio 3 (Nivel 3 · Integración)
Diseña la arquitectura de comunicación para enviar datos de 5 PLCs heterogéneos (Modbus TCP y Profinet) hacia un *broker* MQTT en la nube sin exponer los PLCs a Internet. Explica el rol de un *Edge Gateway* con servidor/cliente OPC-UA y qué puertos se abren en cada sentido.

<details>
<summary>Ver solución paso a paso</summary>

1. **Nivel Celda (OT):** El *Edge Gateway* (en DMZ o frontera de celda) actúa como cliente Modbus/S7/OPC-UA hacia los PLCs (puerto `4840` o `502` saliente desde el *Edge* hacia la red de control).
2. **Normalización semántica:** El *Edge* modela las variables en un espacio de direcciones OPC-UA unificado (con unidades, calidad y *timestamp*).
3. **Salida hacia Nube (IT):** El *Edge* abre una única conexión **saliente** cifrada TLS (`MQTT sobre puerto 8883` o `HTTPS 443`) hacia el *broker* en la nube; **ningún puerto entrante** se abre desde Internet hacia la planta.

</details>

---

### Resumen de fórmulas y criterios
- **Puerto estándar OPC-UA:** `4840/TCP` (`opc.tcp://`).
- **Deadband porcentual:** \(\Delta = \frac{\text{PercentDeadband}}{100} \times (\text{EURange}_{\max} - \text{EURange}_{\min})\).
- **Seguridad mínima recomendada:** `Basic256Sha256` en modo `SignAndEncrypt` con validación mutua de certificados X.509.

### Bibliografía
- IEC 62541 (Partes 1–14): *OPC Unified Architecture*.
- Mahnke, W., Leitner, S. H., & Damm, M. (2009). *OPC Unified Architecture*. Springer.
