# Módulo 5: NAT, Firewalls, Proxies Inversos y Diagnóstico

**Objetivo:** Diferencia entre proxy directo e inverso (Nginx), balanceo L4 vs L7 y flujo de diagnóstico por capas.

#### Problema de apertura
Un usuario no llega a tu API. ¿En qué orden exacto diagnosticas red?

### Tema 1: NAT, Firewalls, Proxies Inversos y Diagnóstico · Integración · 1,5 h

Un proxy inverso termina TLS en el borde, oculta los servidores internos y enruta peticiones HTTP según ruta o dominio.

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** Resolución DNS (`dig`). **Paso 2:** Conectividad TCP al puerto (`nc -vz` / `curl -v`). **Paso 3:** Certificado TLS y respuesta HTTP.

#### Práctica guiada (predice antes de desplegar)
¿Qué hace NAT (*Network Address Translation*) en tu router?

<details>
<summary>Comprobar predicción</summary>

Traduce múltiples IPs privadas internas a una IP pública compartida usando puertos.

</details>

#### Detecta el error
Un ingeniero reinicia la base de datos antes de comprobar si el DNS resolvía correctamente.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un ingeniero reinicia la base de datos antes de comprobar si el DNS resolvía correctamente.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** Las redes de computadores operan por encapsulación en capas: IP enruta paquetes entre subredes (L3), TCP garantiza entrega ordenada con control de flujo (L4), UDP prioriza baja latencia y DNS/ARP resuelven nombres y direcciones físicas.
- **Comprobación:** Comprueba tablas de enrutamiento, máscaras/CIDR o captura de paquetes verificando puertos y cabeceras esperadas.

</details>

