# Módulo 0: Orientación y Diagnóstico de Comunicación Técnica

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Qué NO cubre (Fuente Única de Verdad):** No cubre redacción literaria ni diseño gráfico editorial.

**Objetivo:** Módulo 0 de orientación y puerta de entrada diagnóstica de 10 preguntas.

### Instalación del entorno desde cero (Windows, macOS y Linux)
- **Windows / macOS / Linux:** cualquier editor Markdown (VS Code, Obsidian o editor de texto plano).

#### Problema de apertura
¿Por qué falla un proyecto cuando sus decisiones clave viven solo en chats olvidados?

### Tema 1: Orientación y Diagnóstico de Comunicación Técnica · Fundamentos · 0,5 h

La escritura técnica no busca adornar texto sino reducir la ambigüedad a cero para que otro ingeniero reproduzca o audite tu trabajo meses después.

#### Procedimiento y ejemplo resuelto paso a paso

Responde las 10 preguntas del diagnóstico sobre claridad, audiencia, evidencia, trade-offs y reproducibilidad.

**Criterios clave:** 1) Audiencia ejecutiva vs técnica; 2) Hecho vs inferencia; 3) Evidencia reproducible; 4) Contexto antes de conclusión.

#### Práctica guiada (predice antes de desplegar)
¿Cuál es el error más grave en un documento técnico?

<details>
<summary>Comprobar predicción</summary>

Omitir las suposiciones, comandos exactos o el porqué se descartaron otras alternativas.

</details>

#### Detecta el error
Un informe mezcla opiniones personales con mediciones sin distinguir qué se observó realmente.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Orientación y Diagnóstico de Comunicación Técnica** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** Las redes de computadores operan por encapsulación en capas: IP enruta paquetes entre subredes (L3), TCP garantiza entrega ordenada con control de flujo (L4), UDP prioriza baja latencia y DNS/ARP resuelven nombres y direcciones físicas.
- **Paso 1 · Desarrollo paso a paso:** **Resultado:** Omitir las suposiciones, comandos exactos o el porqué se descartaron otras alternativas.
- **Comprobación:** Comprueba tablas de enrutamiento, máscaras/CIDR o captura de paquetes verificando puertos y cabeceras esperadas.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un informe mezcla opiniones personales con mediciones sin distinguir qué se observó realmente.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** Se descompone el problema de escritura tecnica separando interfaz/entrada, lógica central y validación explícita de casos borde antes de producir la salida.

</details>

