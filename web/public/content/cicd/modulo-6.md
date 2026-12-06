# Módulo 6: Despliegues sin caídas: Rolling, Blue-Green, Canary y rollback automático

> **De dónde venimos:** En el [Módulo 5: Entornos y OIDC](/curso/cicd/5) dejaste listo en `~/labs/cicd/aurora-ci`: *Workflow .github/workflows/cd.yml con staging, aprobación de producción y OIDC*. Seguimos trabajando dentro de **la misma carpeta `~/labs/cicd/aurora-ci`** de **Pipeline Tienda Aurora (aurora-ci)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Despliegues sin caídas: Rolling, Blue-Green, Canary y rollback automático**.

## Aprende construyendo

### Tema 1: Comparativa práctica: Recreate, Rolling, Blue-Green y Canary · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar rolling + probes como base mínima en servicios stateless: Cero downtime sin duplicar infraestructura
- adoptar canary en servicios críticos de pagos/checkout: Limita el impacto de un bug inesperado al 5 % de tráfico
- practicar el rollback periódicamente en staging: Un rollback nunca probado falla el día del incidente

> **Antes de empezar:** Cada estrategia intercambia coste temporal, complejidad y velocidad de rollback.

> **Problema real:** Usar *Recreate* (apagar todo y encender lo nuevo) provoca 2 minutos de caída en cada despliegue.

> **Modelo mental:** **Rolling** reemplaza instancias gradualmente (bajo coste); **Blue-Green** mantiene 2 entornos completos (rollback en 1 s); **Canary** prueba la versión nueva con 5 % del tráfico real antes de subir al 100 %.

#### Cómo funciona

```mermaid
flowchart LR
  C["Canary 5%"] -->|"5xx < 0.5% y p95 OK"| M["25% -> 100%"]
  C -->|"Falla SLO"| RB["Rollback automático a 0%"]
```

1. **Usar Rolling + probes como base mínima en servicios stateless:** Cero downtime sin duplicar infraestructura.
2. **Adoptar Canary en servicios críticos de pagos/checkout:** Limita el impacto de un bug inesperado al 5 % de tráfico.
3. **Practicar el rollback periódicamente en staging:** Un rollback nunca probado falla el día del incidente.

#### Glosario del tema
- **Radio de impacto (*Blast Radius*):** Porcentaje de usuarios o sistemas afectados si un despliegue contiene un defecto.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline Tienda Aurora (aurora-ci)** · Carpeta única `~/labs/cicd/aurora-ci` · Archivo que creas o editas ahora: `docs/estrategias-cd.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/cicd/aurora-ci`: `.github/workflows/cd.yml` · Comando para probarlo: `test -f docs/estrategias-cd.md && echo "Matriz estrategias CD lista"`.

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

> **Salida esperada:**
> ```text
> Matriz estrategias CD lista
> ```

> **Trampa común:** Hacer Canary sin métricas automáticas ni logs etiquetados por versión (`app_version=v2`): no podrás distinguir si los errores vienen de v1 o de v2.

> **Si algo falla:**
> - **Imprescindible para Canary:** Incluye siempre la etiqueta `version` en tus métricas y logs.

> **Dudas frecuentes:**
> - *¿Qué es Shadow Traffic (Dark Launch)?* Duplicar tráfico real de forma asíncrona hacia v2 sin devolver su respuesta al cliente, para probar rendimiento con carga real sin riesgo.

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

> **Antes de empezar:** El despliegue NO termina cuando el comando `deploy` responde OK: termina cuando verificas que el entorno real responde sano a tráfico sintético.

> **Problema real:** Un despliegue termina «en verde» pero la página principal devuelve `500` por una variable de entorno mal escrita.

> **Modelo mental:** Tras desplegar, el pipeline corre un **smoke test** rápido (3–5 comprobaciones contra `/health` y una lectura real); si falla, dispara automáticamente el rollback a la revisión previa.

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

#### Glosario del tema
- **Smoke test post-deploy:** Conjunto mínimo de comprobaciones ejecutadas inmediatamente tras desplegar para confirmar que el servicio responde correctamente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline Tienda Aurora (aurora-ci)** · Carpeta única `~/labs/cicd/aurora-ci` · Archivo que creas o editas ahora: `scripts/smoke_deploy.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/cicd/aurora-ci`: `app/precio.mjs`, `scripts/` · Comando para probarlo: `bash scripts/smoke_deploy.sh`.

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

> **Salida esperada:**
> ```text
> Smoke post-deploy OK
> ```

> **Trampa común:** Hacer smoke tests que crean pedidos falsos en producción sin limpiarlos ni aislarlos.

> **Si algo falla:**
> - **Nota:** En HTTP real usa `curl -sfS --max-time 5 https://api.aurora.com/health`.

> **Dudas frecuentes:**
> - *¿Qué pasa si el rollback también falla?* Por eso mantienes siempre compatibilidad de base de datos (Expand & Contract) entre la versión N y N-1.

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

> **Antes de empezar:** El mayor obstáculo para desplegar continuamente son las migraciones de base de datos y las funcionalidades grandes a medio construir.

> **Problema real:** Un equipo bloquea despliegues durante 2 semanas esperando a terminar una pantalla nueva o haciendo una ventana de mantenimiento nocturna por un cambio SQL.

> **Modelo mental:** Combina **Feature Flags** (el código se despliega apagado hoy y se enciende cuando negocio decida) con **Expand & Contract** en SQL (nunca borres ni renombres una columna que aún usa la versión anterior).

#### Cómo funciona

```mermaid
flowchart LR
  DB["1. Expand SQL (compatible v1+v2)"] --> Code["2. Desplegar v2 (Flag OFF -> ON)"] --> Clean["3. Contract SQL (borrar columna vieja)"]
```

1. **Ejecutar migraciones compatibles hacia atrás como paso previo (o Job) antes de rotar Pods:** Así v1 sigue funcionando mientras migra y v2 nace lista.
2. **Desplegar código nuevo detrás de un Feature Flag por defecto apagado:** Permite rollback instantáneo en 1 clic sin redesplegar.
3. **Agendar limpieza del Feature Flag y fase Contract una vez estabilizado:** Mantiene limpio el código y el esquema.

#### Glosario del tema
- **Desacoplar despliegue de lanzamiento:** Subir código a producción sin exponer todavía la nueva funcionalidad al usuario final hasta activar su Feature Flag.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline Tienda Aurora (aurora-ci)** · Carpeta única `~/labs/cicd/aurora-ci` · Archivo que creas o editas ahora: `docs/migraciones-y-flags.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/cicd/aurora-ci`: `docs/estrategias-cd.md` · Comando para probarlo: `test -f docs/migraciones-y-flags.md && echo "Guia migraciones CD lista"`.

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

> **Salida esperada:**
> ```text
> Guia migraciones CD lista
> ```

> **Trampa común:** Hacer `DROP COLUMN` o `RENAME COLUMN` en el mismo despliegue donde cambia el código de la aplicación.

> **Si algo falla:**
> - **Nota:** Si necesitas hacer rollback de v2 a v1, gracias a la fase Expand la base de datos sigue siendo 100 % compatible con v1.

> **Dudas frecuentes:**
> - *¿Debo hacer rollback de migraciones SQL destructivas?* Rara vez es seguro; es mucho mejor avanzar con migraciones forward-only compatibles hacia atrás.

#### Ejercicio verificable 3
¿Por qué las migraciones de base de datos en entrega continua deben aplicarse antes que el código nuevo y ser compatibles hacia atrás con la versión anterior?

**Respuesta esperada:** Porque durante el despliegue conviven la versión anterior y la nueva del código, y además permite hacer rollback del código sin romper la base de datos

</details>

> **Hacia dónde vamos:** Ya tienes listo *Diseño y verificación de humo post-despliegue con rollback automático* dentro de `~/labs/cicd/aurora-ci`. En el [Módulo 7: Escala en CI/CD](/curso/cicd/7) continuaremos sobre estos mismos archivos para avanzar a **Workflows reutilizables, runners seguros y CI en monorepos**.
