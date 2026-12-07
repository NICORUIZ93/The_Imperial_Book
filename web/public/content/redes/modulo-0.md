# Módulo 0: Orientación y Puerta de Entrada

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Qué NO cubre (Fuente Única de Verdad):** No cubre pentesting ofensivo (`ciberseguridad`) ni configuración de routers físicos de proveedor.

**Objetivo:** Módulo 0 de orientación y test diagnóstico de 10 preguntas.

### Instalación del entorno desde cero (Windows, macOS y Linux)
- **Windows / macOS / Linux:** terminal con `curl`, `ping`, `dig`/`nslookup` y `ss`/`netstat`.

#### Problema de apertura
Una app dice *Connection timed out* vs *Connection refused*. ¿Cómo sabes al instante si es un firewall o un proceso caído?

### Tema 1: Orientación y Puerta de Entrada · Fundamentos · 0,5 h

Cada petición API, consulta de base de datos o ataque de red viaja encapsulada en tramas, paquetes IP, segmentos TCP/UDP y mensajes de aplicación.

#### Procedimiento y ejemplo resuelto paso a paso

Completa el diagnóstico de 10 preguntas sobre IPs, puertos y protocolos antes de iniciar el Módulo 1.

#### Práctica guiada (predice antes de desplegar)
¿Qué puerto estándar usa HTTPS y cuál PostgreSQL?

<details>
<summary>Comprobar predicción</summary>

HTTPS usa `443` y PostgreSQL `5432`.

</details>

#### Detecta el error
Un desarrollador confunde `127.0.0.1` (loopback local) con la IP LAN de la máquina.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un desarrollador confunde `127.0.0.1` (loopback local) con la IP LAN de la máquina.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** Las redes de computadores operan por encapsulación en capas: IP enruta paquetes entre subredes (L3), TCP garantiza entrega ordenada con control de flujo (L4), UDP prioriza baja latencia y DNS/ARP resuelven nombres y direcciones físicas.
- **Comprobación:** Comprueba tablas de enrutamiento, máscaras/CIDR o captura de paquetes verificando puertos y cabeceras esperadas.

</details>

