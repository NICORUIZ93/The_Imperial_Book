# Módulo 5: Vocabulario de Arquitectura, Cloud y Seguridad

**Objetivo:** Términos clave de sistemas distribuidos y seguridad (`Stateless`, `Idempotency`, `Blast radius`, `Least privilege`).

#### Problema de apertura
Un postmortem menciona: *The retry storm amplified the blast radius due to missing jitter*.

#### Marco teórico y modelo mental
Comprender términos como *blast radius* (alcance del daño), *backpressure* (contrapresión) y *graceful degradation* permite entender artículos de ingeniería de alto nivel sin ambigüedades.

### Tema 1: Vocabulario de Arquitectura, Cloud y Seguridad · Integración · 1,5 h

Comprender términos como *blast radius* (alcance del daño), *backpressure* (contrapresión) y *graceful degradation* permite entender artículos de ingeniería de alto nivel sin ambigüedades.

#### Procedimiento y ejemplo resuelto paso a paso

Traducción técnica precisa: «La tormenta de reintentos amplió el radio de impacto por falta de variación aleatoria (*jitter*) en los tiempos de espera».

#### Práctica guiada (predice antes de desplegar)
¿Qué significa *Least privilege* en IAM o Linux?

<details>
<summary>Comprobar predicción</summary>

Otorgar únicamente los permisos mínimos estrictamente necesarios para operar.

</details>

#### Detecta el error
Un alumno traduce *latency* y *throughput* como sinónimos. Distingue tiempo por petición vs peticiones por segundo.

