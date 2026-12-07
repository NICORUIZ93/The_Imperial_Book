# Módulo 2: TCP vs UDP y ciclo de vida de sockets

**Objetivo:** Three-way handshake (`SYN`, `SYN-ACK`, `ACK`), retransmisiones, estados `LISTEN` y `TIME_WAIT`.

#### Problema de apertura
¿Qué significa ver un socket en estado `LISTEN` vs `ESTABLISHED` en `ss -tulnp`?

### Tema 1: TCP vs UDP y ciclo de vida de sockets · Aplicación · 2 h

TCP garantiza orden y entrega fiable mediante secuencia y confirmaciones; UDP envía datagramas sin conexión ni retransmisión (ideal para DNS, streaming, VoIP).

#### Procedimiento y ejemplo resuelto paso a paso

`LISTEN` indica un servidor esperando conexiones entrantes; `ESTABLISHED` indica una conexión activa en curso.

#### Práctica guiada (predice antes de desplegar)
¿Por qué `Connection refused` suele diagnosticarse más rápido que `Timeout`?

<details>
<summary>Comprobar predicción</summary>

Porque el host respondió activamente con un paquete `RST` (nadie escucha en ese puerto), mientras que un timeout suele indicar paquete descartado silenciosamente por un firewall.

</details>

#### Detecta el error
Un alumno culpa a TCP de ser lento cuando el servidor simplemente agotó su pool de conexiones.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un alumno culpa a TCP de ser lento cuando el servidor simplemente agotó su pool de conexiones.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** Las redes de computadores operan por encapsulación en capas: IP enruta paquetes entre subredes (L3), TCP garantiza entrega ordenada con control de flujo (L4), UDP prioriza baja latencia y DNS/ARP resuelven nombres y direcciones físicas.
- **Comprobación:** Comprueba tablas de enrutamiento, máscaras/CIDR o captura de paquetes verificando puertos y cabeceras esperadas.

</details>

