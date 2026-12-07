# Módulo 3: DNS: Resolución de nombres y registros clave

**Objetivo:** Registros `A`, `AAAA`, `CNAME`, `MX`, `TXT`, caché TTL y diagnóstico con `dig`.

#### Problema de apertura
Cambiaste la IP de tu servidor hace 10 minutos, pero algunos usuarios siguen yendo al servidor viejo. ¿Por qué?

### Tema 1: DNS: Resolución de nombres y registros clave · Aplicación · 1,5 h

DNS traduce nombres legibles (`api.ejemplo.com`) a direcciones IP consultando recursivamente servidores raíz, TLD y autoritativos, cacheando resultados según el TTL.

#### Procedimiento y ejemplo resuelto paso a paso

**Causa:** El **TTL** del registro DNS anterior aún no expiró en los resolvers intermedios.

#### Práctica guiada (predice antes de desplegar)
¿Para qué sirve un registro `CNAME`?

<details>
<summary>Comprobar predicción</summary>

Para crear un alias que apunta a otro nombre de dominio.

</details>

#### Detecta el error
Un equipo cambia el TTL a 1 semana justo antes de migrar servidores de IP.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un equipo cambia el TTL a 1 semana justo antes de migrar servidores de IP.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** Las redes de computadores operan por encapsulación en capas: IP enruta paquetes entre subredes (L3), TCP garantiza entrega ordenada con control de flujo (L4), UDP prioriza baja latencia y DNS/ARP resuelven nombres y direcciones físicas.
- **Comprobación:** Comprueba tablas de enrutamiento, máscaras/CIDR o captura de paquetes verificando puertos y cabeceras esperadas.

</details>

