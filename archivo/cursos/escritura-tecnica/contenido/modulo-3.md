# Módulo 3: Informes de Pentest y Auditoría de Seguridad

**Objetivo:** Resumen ejecutivo de impacto de negocio y sección técnica reproducible (PoC, CVSS, remediación).

#### Problema de apertura
Encontraste un IDOR crítico en `/api/orders/{id}`. ¿Cómo lo reportas para que lo prioricen y corrijan rápido?

### Tema 1: Informes de Pentest y Auditoría de Seguridad · Aplicación · 2 h

Un informe de seguridad habla a dos lectores: gerencia (riesgo de negocio y prioridad) e ingeniería (pasos exactos para reproducir el fallo y parche concreto).

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** Título + Severidad (CVSS). **Paso 2:** Impacto de negocio claro. **Paso 3:** Petición `curl` reproducible paso a paso. **Paso 4:** Corrección recomendada con ejemplo de código.

#### Práctica guiada (predice antes de desplegar)
¿Debe ir el detalle de comandos de explotación en el Resumen Ejecutivo?

<details>
<summary>Comprobar predicción</summary>

No; el resumen ejecutivo explica riesgo, impacto y prioridad sin jerga de terminal.

</details>

#### Detecta el error
Un reporte escribe «la API es insegura» sin endpoint, sin payload ni mitigación.

