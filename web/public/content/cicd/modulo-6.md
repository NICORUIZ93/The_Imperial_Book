# Módulo 6: Despliegues sin caídas: Rolling, Blue-Green, Canary y rollback automático

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Despliegues sin caídas: Rolling, Blue-Green, Canary y rollback automático**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Comparativa práctica: Recreate, Rolling, Blue-Green y Canary**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Despliegues sin caídas: Rolling, Blue-Green, Canary y rollback automático**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Integración Continua (CI) y Entrega/Despliegue Continuo (CD) automatizan compilación, pruebas y empaquetado de artefactos **inmutables** ante cada cambio de código. El principio clave es «construir una sola vez, promover el mismo artefacto» entre entornos cambiando únicamente configuración externa e inyectando secretos de forma segura. En este módulo aplicas exactamente ese principio al trabajar con **Despliegues sin caídas: Rolling, Blue-Green, Canary y rollback automático**.

**Ficha conceptual (las 5 preguntas clave para Despliegues sin caídas: Rolling, Blue-Green, Canary y rollback automático):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Despliegues sin caídas: Rolling, Blue-Green, Canary y rollback automático** dentro de `cicd`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Despliegues sin caídas: Rolling, Blue-Green, Canary y rollback automático** en proyectos de cicd. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cicd`. |
| **Por qué se aplica aquí** | Porque dominar **Despliegues sin caídas: Rolling, Blue-Green, Canary y rollback automático** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Despliegues sin caídas: Rolling, Blue-Green, Canary y rollback automático**. |


### Tema 1: Comparativa práctica: Recreate, Rolling, Blue-Green y Canary · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar rolling + probes como base mínima en servicios stateless: Cero downtime sin duplicar infraestructura
- adoptar canary en servicios críticos de pagos/checkout: Limita el impacto de un bug inesperado al 5 % de tráfico
- practicar el rollback periódicamente en staging: Un rollback nunca probado falla el día del incidente

**Problema real:** Usar *Recreate* (apagar todo y encender lo nuevo) provoca 2 minutos de caída en cada despliegue.

**Modelo mental:** **Rolling** reemplaza instancias gradualmente (bajo coste); **Blue-Green** mantiene 2 entornos completos (rollback en 1 s); **Canary** prueba la versión nueva con 5 % del tráfico real antes de subir al 100 %.

#### Cómo funciona

```mermaid
flowchart LR
  C["Canary 5%"] -->|"5xx < 0.5% y p95 OK"| M["25% -> 100%"]
  C -->|"Falla SLO"| RB["Rollback automático a 0%"]
```

1. **Usar Rolling + probes como base mínima en servicios stateless:** Cero downtime sin duplicar infraestructura.
2. **Adoptar Canary en servicios críticos de pagos/checkout:** Limita el impacto de un bug inesperado al 5 % de tráfico.
3. **Practicar el rollback periódicamente en staging:** Un rollback nunca probado falla el día del incidente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/cicd/aurora-ci` y crea o actualiza `docs/estrategias-cd.md`:

```markdown
# Matriz de estrategias de despliegue
- **Rolling:** 0 sobrecosto, requiere compatibilidad v1/v2.
- **Blue-Green:** rollback instantáneo, 2x cómputo temporal.
- **Canary:** validación gradual con métricas reales (Argo Rollouts / Flagger / ALB weighted targets).
```

Ejecuta en tu terminal dentro de `~/labs/cicd/aurora-ci`:

```bash
test -f docs/estrategias-cd.md && echo "Matriz estrategias CD lista"
```

Elegir la estrategia por criticidad del servicio evita tanto sobre-ingeniería como riesgos innecesarios.

**Salida esperada:**
```text
Matriz estrategias CD lista
```

> **Trampa común:** Hacer Canary sin métricas automáticas ni logs etiquetados por versión (`app_version=v2`): no podrás distinguir si los errores vienen de v1 o de v2.

**Si algo falla:**
- **Imprescindible para Canary:** Incluye siempre la etiqueta `version` en tus métricas y logs.

#### Ejercicio verificable 1
¿Qué dato indispensable deben incluir tus métricas y logs para que un despliegue Canary pueda evaluar si la versión nueva está fallando?

**Respuesta esperada:** La etiqueta o campo de versión (ej. version=v2 vs v1) para comparar tasas de error y latencia por separado

</details>

### Tema 2: Smoke tests post-despliegue y rollback automático ante fallos · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- mantener smoke tests de solo lectura y menores a 30 segundos: Nunca borres ni ensucies datos reales de producción
- combinar con verificación de métricas durante 5–10 minutos en canary: Detecta fugas o errores lentos
- escribir `scripts/smoke_deploy.sh` reutilizable: Verifica código de negocio y formato de salida

**Problema real:** Un despliegue termina «en verde» pero la página principal devuelve `500` por una variable de entorno mal escrita.

**Modelo mental:** Tras desplegar, el pipeline corre un **smoke test** rápido (3–5 comprobaciones contra `/health` y una lectura real); si falla, dispara automáticamente el rollback a la revisión previa.

#### Cómo funciona

```mermaid
flowchart LR
  Dep["Desplegar v2"] --> Smk["Smoke Test (/health + lectura)"]
  Smk -->|"OK"| Done["Release confirmado"]
  Smk -->|"Fallo"| RB["Rollback automático a v1"]
```

1. **Mantener smoke tests de solo lectura y menores a 30 segundos:** Nunca borres ni ensucies datos reales de producción.
2. **Combinar con verificación de métricas durante 5–10 minutos en Canary:** Detecta fugas o errores lentos.
3. **Escribir `scripts/smoke_deploy.sh` reutilizable:** Verifica código de negocio y formato de salida.

#### Conceptos clave
- **Smoke test post-deploy:** Conjunto mínimo de comprobaciones ejecutadas inmediatamente tras desplegar para confirmar que el servicio responde correctamente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/cicd/aurora-ci` y crea o actualiza `scripts/smoke_deploy.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
node -e "import('./app/precio.mjs').then(m => { if (m.calcularTotal(1000, 2, 10) !== 1800) process.exit(1); console.log('Smoke post-deploy OK'); })"
```

Ejecuta en tu terminal dentro de `~/labs/cicd/aurora-ci`:

```bash
bash scripts/smoke_deploy.sh
```

Verifica en 1 segundo el comportamiento real del módulo desplegado con salida `0` o fallo inmediato.

**Salida esperada:**
```text
Smoke post-deploy OK
```

> **Trampa común:** Hacer smoke tests que crean pedidos falsos en producción sin limpiarlos ni aislarlos.

**Si algo falla:**
- **Nota:** En HTTP real usa `curl -sfS --max-time 5 https://api.aurora.com/health`.

#### Ejercicio verificable 2
¿Qué característica deben cumplir los smoke tests ejecutados contra producción justo después de un despliegue?

**Respuesta esperada:** Deben ser rápidos, deterministas y no destructivos (solo lectura o aislados sin alterar datos reales de clientes)

</details>

### Tema 3: Feature Flags y migraciones de base de datos sin cortes en CD · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- ejecutar migraciones compatibles hacia atrás como paso previo (o job) antes de rotar pods: Así v1 sigue funcionando mientras migra y v2 nace lista
- desplegar código nuevo detrás de un feature flag por defecto apagado: Permite rollback instantáneo en 1 clic sin redesplegar
- agendar limpieza del feature flag y fase contract una vez estabilizado: Mantiene limpio el código y el esquema

**Problema real:** Un equipo bloquea despliegues durante 2 semanas esperando a terminar una pantalla nueva o haciendo una ventana de mantenimiento nocturna por un cambio SQL.

**Modelo mental:** Combina **Feature Flags** (el código se despliega apagado hoy y se enciende cuando negocio decida) con **Expand & Contract** en SQL (nunca borres ni renombres una columna que aún usa la versión anterior).

#### Cómo funciona

```mermaid
flowchart LR
  DB["1. Expand SQL (compatible v1+v2)"] --> Code["2. Desplegar v2 (Flag OFF -> ON)"] --> Clean["3. Contract SQL (borrar columna vieja)"]
```

1. **Ejecutar migraciones compatibles hacia atrás como paso previo (o Job) antes de rotar Pods:** Así v1 sigue funcionando mientras migra y v2 nace lista.
2. **Desplegar código nuevo detrás de un Feature Flag por defecto apagado:** Permite rollback instantáneo en 1 clic sin redesplegar.
3. **Agendar limpieza del Feature Flag y fase Contract una vez estabilizado:** Mantiene limpio el código y el esquema.

#### Conceptos clave
- **Desacoplar despliegue de lanzamiento:** Subir código a producción sin exponer todavía la nueva funcionalidad al usuario final hasta activar su Feature Flag.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/cicd/aurora-ci` y crea o actualiza `docs/migraciones-y-flags.md`:

```markdown
# Entrega continua con Bases de Datos y Feature Flags
1. Migración SQL **Expand** (nueva columna nullable o con default).
2. Despliegue de código v2 (compatible con v1 y v2, feature tras Flag).
3. Activación gradual del Flag (10 % -> 100 %).
4. Migración SQL **Contract** en un despliegue posterior limpio.
```

Ejecuta en tu terminal dentro de `~/labs/cicd/aurora-ci`:

```bash
test -f docs/migraciones-y-flags.md && echo "Guia migraciones CD lista"
```

Dominar esta secuencia elimina para siempre las «ventanas de mantenimiento de domingo a las 2 AM».

**Salida esperada:**
```text
Guia migraciones CD lista
```

**Trampa común:** Hacer `DROP COLUMN` o `RENAME COLUMN` en el mismo despliegue donde cambia el código de la aplicación.

**Si algo falla:**
- **Nota:** Si necesitas hacer rollback de v2 a v1, gracias a la fase Expand la base de datos sigue siendo 100 % compatible con v1.

#### Ejercicio verificable 3
¿Por qué las migraciones de base de datos en entrega continua deben aplicarse antes que el código nuevo y ser compatibles hacia atrás con la versión anterior?

**Respuesta esperada:** Porque durante el despliegue conviven la versión anterior y la nueva del código, y además permite hacer rollback del código sin romper la base de datos

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Comparativa práctica: Recreate, Rolling, Blue-Green y Canary**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Despliegues sin caídas: Rolling, Blue-Green, Canary y rollback automático** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
El pipeline ejecuta el despliegue a producción incluso cuando la etapa de tests unitarios falla o se omite con `continue-on-error: true`.

#### Procedimiento recomendado antes de programar (Despliegues sin caídas: Rolling, Blue-Green, Canary y rollback automático)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Despliegues sin caídas: Rolling, Blue-Green, Canary y rollback automático** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Despliegues sin caídas: Rolling, Blue-Green, Canary y rollback automático** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Un pipeline CI/CD confiable ejecuta etapas rápidas primero (*lint* → unit tests → build → integración → despliegue), cachea dependencias deterministas y usa estrategias *blue-green* o *canary* para revertir en segundos ante degradación.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba que el pipeline falle en rojo si un test o chequeo falla y que el artefacto generado sea reproducible.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Despliegues sin caídas: Rolling, Blue-Green, Canary y rollback automático** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Despliegues sin caídas: Rolling, Blue-Green, Canary y rollback automático** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Un pipeline CI/CD confiable ejecuta etapas rápidas primero (*lint* → unit tests → build → integración → despliegue), cachea dependencias deterministas y usa estrategias *blue-green* o *canary* para revertir en segundos ante degradación.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba que el pipeline falle en rojo si un test o chequeo falla y que el artefacto generado sea reproducible.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Despliegues sin caídas: Rolling, Blue-Green, Canary y rollback automático** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Despliegues sin caídas: Rolling, Blue-Green, Canary y rollback automático** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Un pipeline CI/CD confiable ejecuta etapas rápidas primero (*lint* → unit tests → build → integración → despliegue), cachea dependencias deterministas y usa estrategias *blue-green* o *canary* para revertir en segundos ante degradación.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Comprueba que el pipeline falle en rojo si un test o chequeo falla y que el artefacto generado sea reproducible.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 5](/curso/cicd/5) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 7](/curso/cicd/7).
