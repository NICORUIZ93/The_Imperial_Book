# Módulo 0: Orientación y Diagnóstico de Comunicación Técnica

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** `ingles-tecnico` (lectura técnica base).
> - **Resultado verificable:** Redactar ADRs, informes ejecutivos/técnicos de vulnerabilidades y postmortems sin culpables con evidencia verificable.
> - **Qué NO cubre (Fuente Única de Verdad):** No cubre redacción literaria ni diseño gráfico editorial.

**Objetivo:** Módulo 0 de orientación y puerta de entrada diagnóstica de 10 preguntas.

### Instalación del entorno desde cero (Windows, macOS y Linux)
- **Windows / macOS / Linux:** cualquier editor Markdown (VS Code, Obsidian o editor de texto plano).

#### Problema de apertura
¿Por qué falla un proyecto cuando sus decisiones clave viven solo en chats olvidados?

#### Marco teórico y modelo mental
La escritura técnica no busca adornar texto sino reducir la ambigüedad a cero para que otro ingeniero reproduzca o audite tu trabajo meses después.

**Ficha conceptual (las 5 preguntas clave para Orientación y Diagnóstico de Comunicación Técnica):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Orientación y Diagnóstico de Comunicación Técnica** dentro de `escritura-tecnica`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Orientación y Diagnóstico de Comunicación Técnica** en proyectos de escritura tecnica. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `escritura-tecnica`. |
| **Por qué se aplica aquí** | Porque dominar **Orientación y Diagnóstico de Comunicación Técnica** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Orientación y Diagnóstico de Comunicación Técnica**. |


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

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Orientación y Diagnóstico de Comunicación Técnica** justificando cada paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las redes de computadores operan por encapsulación en capas: IP enruta paquetes entre subredes (L3), TCP garantiza entrega ordenada con control de flujo (L4), UDP prioriza baja latencia y DNS/ARP resuelven nombres y direcciones físicas.
- **Paso 1 · Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Omitir las suposiciones, comandos exactos o el porqué se descartaron otras alternativas.
- **Comprobación:** Comprueba tablas de enrutamiento, máscaras/CIDR o captura de paquetes verificando puertos y cabeceras esperadas.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un informe mezcla opiniones personales con mediciones sin distinguir qué se observó realmente.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un informe mezcla opiniones personales con mediciones sin distinguir qué se observó realmente. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Se descompone el problema de escritura tecnica separando interfaz/entrada, lógica central y validación explícita de casos borde antes de producir la salida.
- **Paso 1 · Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Orientación y Diagnóstico de Comunicación Técnica** y aplica la regla correcta.
- **Comprobación:** Ejecuta la solución sobre el caso nominal y al menos un caso borde verificando la salida y ausencia de errores.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Orientación y Diagnóstico de Comunicación Técnica** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Orientación y Diagnóstico de Comunicación Técnica** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
