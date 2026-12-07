# Módulo 1: Capas TCP/IP, Direccionamiento IP y Subredes CIDR

**Objetivo:** Encapsulación por capas, direcciones privadas RFC 1918 y máscaras `/24`, `/16`.

#### Problema de apertura
¿Cuántas IPs utilizables caben en una subred `192.168.10.0/24`?

### Tema 1: Capas TCP/IP, Direccionamiento IP y Subredes CIDR · Fundamentos · 2 h

La máscara CIDR `/N` indica cuántos bits identifican la red y cuántos al host (`32 - N`). En redes privadas (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`) se aislan servicios internos.

![Diagrama conceptual de redes](/content/figures/fundamentos/gap-redes.svg)

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** Bits de host = \(32 - 24 = 8\). **Paso 2:** \(2^8 - 2 = \mathbf{254}\) hosts utilizables (descontando red `.0` y broadcast `.255`).

#### Práctica guiada (predice antes de desplegar)
¿Qué representa `0.0.0.0` al enlazar un servidor (`bind`)?

<details>
<summary>Comprobar predicción</summary>

Escuchar en todas las interfaces de red de la máquina.

</details>

#### Detecta el error
Un servicio escucha solo en `127.0.0.1` dentro de un contenedor Docker y nadie puede alcanzarlo desde fuera.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Capas TCP/IP, Direccionamiento IP y Subredes CIDR** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** Las redes de computadores operan por encapsulación en capas: IP enruta paquetes entre subredes (L3), TCP garantiza entrega ordenada con control de flujo (L4), UDP prioriza baja latencia y DNS/ARP resuelven nombres y direcciones físicas.
- **Paso 1 · Desarrollo paso a paso:** **Resultado:** Escuchar en todas las interfaces de red de la máquina.
- **Comprobación:** Comprueba tablas de enrutamiento, máscaras/CIDR o captura de paquetes verificando puertos y cabeceras esperadas.

</details>

