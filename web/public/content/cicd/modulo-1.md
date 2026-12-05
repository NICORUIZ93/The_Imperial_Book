# Módulo 1: CD — estrategias de despliegue


## Aprende construyendo


### Tema 1: Blue-green deployment · Intermedio · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Implementar un corte de tráfico blue-green con NGINX entre dos entornos completos (`blue` y `green`).
- Ejecutar un rollback instantáneo hacia el entorno anterior sin reconstruir contenedores ni reiniciar procesos de aplicación.

> **Problema real:** Durante un despliegue directo reemplazando contenedores en el lugar, una migración falló a mitad de camino y la versión anterior tardó 14 minutos en recompilarse y volver a arrancar, dejando la plataforma caída mientras los usuarios recibían errores `502`.

> **Modelo mental:** Blue-green mantiene dos copias completas del servicio corriendo en paralelo: una atiende el 100 % del tráfico real y la otra recibe la nueva versión en frío para verificarla antes de girar la aguja del balanceador en un solo reload.

#### Glosario del tema
- **Blue / Green**: Nombres convencionales para el entorno actualmente activo en producción y el entorno paralelo que recibe la nueva versión.
- **Cutover**: Instante en que el balanceador o proxy inverso redirige el tráfico de un upstream al otro.
- **Hot standby**: Entorno anterior que permanece levantado tras el corte para permitir revertir el tráfico en segundos ante una falla.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```
┌── Antes del corte ────────────┐   ┌── Después del corte ────────────┐
│ Balanceador ──▶ Blue (v1, 100%)   │   │ Balanceador ──▶ Green (v2, 100%)    │
│           ╲──▶ Green (v2, standby) │   │           ╲──▶ Blue (v1, standby,   │
└─────────────────────┘   │              listo para rollback)  │
                              └─────────────────────────┘
```

```bash
mkdir -p academia-devops/src/modulo5/blue-green/nginx
cd academia-devops/src/modulo5/blue-green
```

Crea el archivo `nginx/activo.conf`:

```text
upstream activo {
    server blue:3000;
}
server {
    listen 80;
    location / { proxy_pass http://activo; }
}
```

Crea el archivo `compose.yaml`:

```yaml
services:
  blue:
    image: node:22-alpine
    command: ["node", "-e", "require('http').createServer((q,r)=>r.end('version BLUE (v1)')).listen(3000)"]
  green:
    image: node:22-alpine
    command: ["node", "-e", "require('http').createServer((q,r)=>r.end('version GREEN (v2)')).listen(3000)"]
  edge:
    image: nginx:1.30-alpine
    ports: ["8080:80"]
    volumes: ["./nginx/activo.conf:/etc/nginx/conf.d/default.conf:ro"]
    depends_on: [blue, green]
```

```bash
docker compose up -d
curl -s http://localhost:8080/
```

```bash
sed -i 's/server blue:3000;/server green:3000;/' nginx/activo.conf
docker compose exec edge nginx -s reload
curl -s http://localhost:8080/
```

> **Trampa común:** Apagar el entorno `blue` inmediatamente después del cutover o aplicar cambios destructivos de esquema de base de datos incompatibles con `v1`, lo cual anula la capacidad de rollback instantáneo.

#### Ejercicio verificable 1
Tras ejecutar `nginx -s reload` apuntando a `green:3000`, detectas un aumento de errores 500 en `green`. ¿Cuál es la operación mínima necesaria para revertir producción a `v1` sin reconstruir imágenes?

**Respuesta esperada:** Volver a cambiar `server green:3000;` por `server blue:3000;` en `nginx/activo.conf` y ejecutar `docker compose exec edge nginx -s reload`, ya que el contenedor `blue` sigue levantado en standby.

</details>

### Tema 2: Canary releases · Intermedio · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Enrutar un porcentaje pequeño y controlado del tráfico real hacia una versión candidata (`canary`) usando NGINX `split_clients`.
- Incrementar gradualmente la proporción de tráfico o revertir a `0 %` según las métricas observadas.

> **Problema real:** Una versión nueva contenía una fuga de memoria que solo aparecía con patrones reales de payload de clientes móviles; al desplegarla de golpe al 100 % de los usuarios, todo el clúster cayó simultáneamente antes de que las alertas dispararan.

> **Modelo mental:** Un canary funciona como una válvula dosificadora: envía primero una fracción mínima del tráfico real (por ejemplo 5 %) a la nueva versión para validar latencia y tasa de error con impacto acotado antes de abrir el paso completo.

#### Glosario del tema
- **Canary release**: Estrategia de despliegue progresivo que expone una nueva versión a un subconjunto reducido del tráfico de producción.
- **`split_clients`**: Directiva de NGINX que distribuye peticiones de forma determinista por hash de variables (`${remote_addr}${request_id}`) según porcentajes configurados.
- **Blast radius**: Alcance máximo de usuarios afectados en caso de que la versión candidata tenga un defecto no detectado en staging.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```
┌── 5% tráfico ──▶ v2 (nueva) ──┐  ┌── 95% tráfico ──▶ v1 (estable) ──┐
└───────────────────┘  └──────────────────────┘
¿métricas OK? Sí ──▶ incrementa a 25% ──▶ ... hasta 100%
              No ──▶ revierte a 0%, v1 sigue atendiendo todo
```

```bash
mkdir -p academia-devops/src/modulo5/canary/nginx
cd academia-devops/src/modulo5/canary
```

Crea el archivo `nginx/canary.conf`:

```text
split_clients "${remote_addr}${request_id}" $version {
    5%     canary;
    *      estable;
}
upstream estable { server v1:3000; }
upstream canary  { server v2:3000; }
server {
    listen 80;
    location / { proxy_pass http://$version; }
}
```

Crea el archivo `compose.yaml`:

```yaml
services:
  v1:
    image: node:22-alpine
    command: ["node", "-e", "require('http').createServer((q,r)=>r.end('v1 estable')).listen(3000)"]
  v2:
    image: node:22-alpine
    command: ["node", "-e", "require('http').createServer((q,r)=>r.end('v2 canary')).listen(3000)"]
  edge:
    image: nginx:1.30-alpine
    ports: ["8081:80"]
    volumes: ["./nginx/canary.conf:/etc/nginx/conf.d/default.conf:ro"]
    depends_on: [v1, v2]
```

```bash
docker compose up -d
```

```bash
for i in $(seq 100); do curl -s http://localhost:8081/; echo; done | sort | uniq -c
```

> **Trampa común:** Usar `split_clients` sobre una variable constante (o solo por IP cuando todos los usuarios salen detrás de un mismo proxy corporativo/NAT), provocando que el 100 % de un cliente grande caiga en el canary o nunca le toque la versión nueva.

#### Ejercicio verificable 2
En la configuración `split_clients "${remote_addr}${request_id}" $version`, ¿por qué se concatena `${request_id}` junto a `${remote_addr}` al probar desde `localhost` con `curl`?

**Respuesta esperada:** Porque todas las peticiones locales comparten la misma IP (`127.0.0.1`); sin `${request_id}` único por petición, el hash sería siempre idéntico y las 100 peticiones caerían todas en `estable` o todas en `canary` en lugar de repartirse aproximadamente 95 % / 5 %.

</details>

### Tema 3: Rolling updates · Intermedio · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Reemplazar instancias de una versión anterior por una nueva de forma incremental sin interrumpir el servicio.
- Calcular la capacidad mínima disponible y máxima simultánea controlando `maxUnavailable` y `maxSurge`.

> **Problema real:** Un servicio con 4 réplicas tenía configurado `maxUnavailable: 75%` en su despliegue; al lanzar una actualización en hora pico, el orquestador detuvo 3 instancias a la vez y la única instancia restante colapsó por saturación de CPU, tumbando el servicio en cascada.

> **Modelo mental:** Rolling update sustituye piezas del puente mientras los coches siguen cruzando: reemplaza instancias en lotes pequeños manteniendo siempre un piso mínimo de réplicas listas atendiendo tráfico (`replicas - maxUnavailable`).

#### Glosario del tema
- **Rolling update**: Actualización gradual que reemplaza réplicas antiguas por nuevas de forma escalonada sin tiempo de inactividad total.
- **`maxUnavailable`**: Número máximo (o porcentaje) de instancias que pueden estar fuera de servicio durante la actualización.
- **`maxSurge`**: Número máximo (o porcentaje) de instancias adicionales que pueden existir temporalmente por encima del total deseado mientras se reemplazan las viejas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```
┌── Instancias iniciales ──┐  [v1] [v1] [v1] [v1] [v1]
├── Paso 1 (maxUnavailable:1) ┤  [v2] [v1] [v1] [v1] [v1]  ← nunca menos de 4 disponibles
├── Paso 2 ────────────────┤  [v2] [v2] [v1] [v1] [v1]
└── Final ─────────────────┘  [v2] [v2] [v2] [v2] [v2]
```

```bash
mkdir -p academia-devops/src/modulo5/rolling && cd academia-devops/src/modulo5/rolling
```

Crea el archivo `compose.yaml`:

```yaml
services:
  app:
    image: node:22-alpine
    command: ["node", "-e", "require('http').createServer((q,r)=>r.end('version: '+process.env.VERSION)).listen(3000)"]
    environment:
      VERSION: v1
```

```bash
docker compose up -d --scale app=3
docker compose ps
```

```bash
CONTENEDOR=$(docker compose ps -q app | head -1)
docker compose stop "$CONTENEDOR"
docker compose rm -f "$CONTENEDOR"
sed -i.bak 's/VERSION: v1/VERSION: v2/' compose.yaml
docker compose up -d --scale app=3 --no-recreate
docker compose ps
```

> **Trampa común:** No definir un `readinessProbe` (o healthcheck de disponibilidad) al hacer rolling update: el orquestador asume que el nuevo contenedor está listo en cuanto arranca el proceso y retira instancias `v1` antes de que `v2` haya abierto conexiones a base de datos.

#### Ejercicio verificable 3
Si ejecutas un rolling update sobre un servicio de 5 réplicas con `maxUnavailable: 1` y `maxSurge: 1`, ¿cuál es el número mínimo de réplicas atendiendo tráfico y el máximo de réplicas existiendo al mismo tiempo durante el despliegue?

**Respuesta esperada:** Mínimo 4 réplicas disponibles (`5 - 1`) y máximo 6 réplicas existiendo simultáneamente (`5 + 1`).

</details>

### Tema 4: Feature flags vs branches por entorno · Intermedio · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Desacoplar el despliegue de artefactos hacia producción del lanzamiento funcional visible para usuarios mediante feature flags.
- Explicar por qué las ramas de larga duración por entorno acumulan conflictos y bloquean la integración continua.

> **Problema real:** Un equipo mantenía ramas separadas `develop`, `staging` y `main`; tras tres semanas de cambios paralelos, fusionar una funcionalidad urgente en `main` arrastró código sin probar de otros equipos y obligó a revertir todo el release del viernes por la noche.

> **Modelo mental:** Deploy es un evento técnico (subir código dormido al servidor); release es una decisión de negocio (activar el interruptor `FLAG_NUEVA_FUNCION=true`). Los feature flags permiten integrar código a `main` todos los días sin exponer funcionalidades incompletas.

#### REGLA PRÁCTICA
Un feature flag separa "el código ya está en producción" de "el código ya es visible": el mismo despliegue puede llegar con el flag en `false` y activarse después sin un nuevo deploy, incluso para un subconjunto de usuarios. Una rama por entorno (`develop`/`staging`/`main`) en cambio ata la visibilidad al propio despliegue: para que algo se vea hay que desplegar esa rama, lo que acopla "cuándo se sube el código" con "cuándo lo ve el usuario".

#### Glosario del tema
- **Feature flag (toggle)**: Interruptor de configuración evaluado en tiempo de ejecución que habilita o deshabilita una ruta de código sin redesplegar binarios.
- **Trunk-based development**: Práctica de integrar cambios frecuentes directamente en una rama principal (`main`), protegiendo código inacabado con feature flags.
- **Deuda de flags**: Acumulación de condicionales obsoletos en el código cuando un flag ya lanzado al 100 % nunca se limpia.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```
┌── Sin feature flag (acoplado) ──┐   ┌── Con feature flag (desacoplado) ──┐
│ deploy = release                    │   │ deploy (código en producción, flag=false) │
│ código visible para TODOS               │   │ tiempo después: flag=true ──▶ visible      │
│ inmediatamente                            │   │ (para todos, o solo un subconjunto)         │
└─────────────────────┘   └──────────────────────────┘
```

```bash
mkdir -p academia-devops/src/modulo5/feature-flag && cd academia-devops/src/modulo5/feature-flag
```

Crea el archivo `app.js`:

```js
const http = require('node:http');
http.createServer((req, res) => {
  const flagNuevaFuncion = process.env.FLAG_NUEVA_FUNCION === 'true';
  const respuesta = flagNuevaFuncion
    ? 'funcion nueva ACTIVA'
    : 'funcion nueva desactivada (comportamiento anterior)';
  res.end(respuesta);
}).listen(3000);
```

```bash
docker run -d --name app-flag -p 3002:3000 -v "$(pwd)":/app -w /app -e FLAG_NUEVA_FUNCION=false node:22-alpine node app.js
curl -s http://localhost:3002/
```

```bash
docker rm -f app-flag
docker run -d --name app-flag -p 3002:3000 -v "$(pwd)":/app -w /app -e FLAG_NUEVA_FUNCION=true node:22-alpine node app.js
curl -s http://localhost:3002/
```

> **Trampa común:** Dejar feature flags temporales en el código durante meses sin fecha de retiro o usarlos alrededor de cambios destructivos de esquema de BD sin mantener compatibilidad hacia atrás cuando el flag está apagado.

#### Ejercicio verificable 4
¿En qué se diferencia desactivar una funcionalidad rota cambiando un feature flag a `false` frente a revertir un despliegue basado en ramas por entorno?

**Respuesta esperada:** Cambiar el flag a `false` detiene la funcionalidad defectuosa en segundos sin recompilar ni reiniciar el pipeline de entrega, y sin tener que revertir otros commits sanos que viajaron en el mismo despliegue.

</details>

### Tema 5: Rollback automático por métricas · Intermedio · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Diseñar e implementar un mecanismo de vigilancia automatizada que dispare un rollback cuando una métrica supere un umbral definido.
- Verificar el código de salida y la acción correctiva de un script de rollback automático ante fallos HTTP 5xx.

> **Problema real:** Un despliegue en horario nocturno elevó la tasa de errores HTTP 500 al 35 % durante 22 minutos porque nadie vio la alerta de Slack hasta que el equipo de guardia despertó; un rollback automático habría cortado la degradación en menos de 60 segundos.

> **Modelo mental:** Un despliegue no termina cuando el contenedor arranca, sino cuando las métricas reales confirman salud sostenida; un controlador automático evalúa un SLI (tasa de error, latencia p99) contra un umbral y revierte sin esperar intervención humana si se viola el presupuesto.

#### Glosario del tema
- **SLI (Service Level Indicator)**: Métrica cuantitativa directa del comportamiento del servicio (por ejemplo, porcentaje de respuestas HTTP 5xx).
- **Umbral de rollback**: Límite numérico y ventana temporal a partir de los cuales el controlador aborta el despliegue y restaura la versión previa.
- **Error budget**: Margen tolerable de fallos antes de congelar despliegues o revertir cambios automáticamente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```
Despliegue canario en curso (5% del tráfico en v2)
   Monitorea: tasa de error
   ¿tasa de error > umbral durante > X minutos?
     Sí ──▶ ROLLBACK AUTOMÁTICO (revierte a v1, sin intervención humana)
     No ──▶ continúa, incrementa gradualmente el porcentaje hacia v2
```

```bash
mkdir -p academia-devops/src/modulo5/rollback-auto && cd academia-devops/src/modulo5/rollback-auto
```

Crea el archivo `app-fallido.js`:

```js
const http = require('node:http');
let total = 0, errores = 0;
http.createServer((req, res) => {
  total++;
  if (Math.random() < 0.4) { errores++; res.writeHead(500).end('error'); return; }
  res.end('ok');
  if (req.url === '/metricas') res.end(JSON.stringify({total, errores}));
}).listen(3000);
```

```bash
docker run -d --name backend-canario -p 3003:3000 -v "$(pwd)":/app -w /app node:22-alpine node app-fallido.js
```

Crea el archivo `vigilar.sh`:

```bash
#!/bin/bash
set -euo pipefail
UMBRAL=20
ERRORES=0
TOTAL=0
for i in $(seq 20); do
  CODIGO=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3003/)
  TOTAL=$((TOTAL+1))
  [ "$CODIGO" = "500" ] && ERRORES=$((ERRORES+1))
done
PORCENTAJE=$((ERRORES * 100 / TOTAL))
echo "tasa de error observada: ${PORCENTAJE}% (umbral: ${UMBRAL}%)"
if [ "$PORCENTAJE" -gt "$UMBRAL" ]; then
  echo "ROLLBACK AUTOMATICO: tasa de error supera el umbral"
  docker rm -f backend-canario
  exit 1
fi
echo "metricas OK, continua el despliegue"
```

```bash
chmod +x vigilar.sh
```

```bash
docker run --rm --network host -v "$(pwd)":/w -w /w alpine sh -c "apk add --no-cache curl bash >/dev/null 2>&1; bash vigilar.sh"
```

> **Trampa común:** Disparar rollback automático sobre una muestra demasiado pequeña (por ejemplo, 1 o 2 peticiones aisladas) causando falsos positivos, o no limitar los reintentos provocando un bucle infinito de despliegue y rollback.

#### Ejercicio verificable 5
En `vigilar.sh`, si de 20 peticiones al canary `5` responden `500` y `UMBRAL=20`, ¿qué porcentaje calcula el script y qué acción ejecuta?

**Respuesta esperada:** Calcula `5 * 100 / 20 = 25%`; como `25 -gt 20`, imprime `ROLLBACK AUTOMATICO`, elimina el contenedor `backend-canario` y sale con código `1` para abortar la promoción.

</details>

### Tema 6: Rollback ensayado y compatibilidad del artefacto anterior · Intermedio · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Ensayar una promoción de versión protegida por verificación automática previa al cambio del puntero activo.
- Garantizar la compatibilidad del artefacto anterior para ejecutar un rollback seguro y comprobado.

> **Problema real:** Un equipo tenía documentado un comando de rollback que nunca había probado en producción; durante una caída crítica descubrieron que el artefacto `v1` había sido eliminado del registro y su configuración antigua ya no arrancaba con las variables de entorno actuales.

> **Modelo mental:** Un rollback que no se ensaya periódicamente es solo una hipótesis; la promoción debe verificar al candidato antes de mover el puntero (`active.txt`) y comprobar además que el artefacto conocido sigue respondiendo el contrato esperado.

#### Glosario del tema
- **Puntero de versión (`active.txt` / symlink / selector)**: Referencia atómica que indica qué artefacto atiende tráfico en un momento dado.
- **Smoke check**: Prueba rápida posterior a un cambio o rollback que confirma que el servicio responde su contrato básico de arranque.
- **Compatibilidad hacia atrás (backward compatibility)**: Propiedad por la cual la versión `v1` puede seguir operando sobre la base de datos o mensajes actuales si se revierte desde `v2`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```bash
mkdir ensayo-release
cd ensayo-release
```

Crea `release.sh`:

```bash
#!/usr/bin/env bash
# release.sh — promueve un candidato solo si pasa la verificación; si no, se queda el artefacto conocido
set -uo pipefail
printf '#!/bin/sh\necho "ENV-42 listo"\n' > v1.sh
printf '#!/bin/sh\necho "configuración inválida" >&2\nexit 1\n' > v2.sh
chmod +x v1.sh v2.sh
echo v1.sh > active.txt
anterior=$(cat active.txt)
candidato=v2.sh

# La verificación observa salida y código de salida antes de cambiar el puntero.
salida=$(./"$candidato" 2>/dev/null); codigo=$?
if [[ $codigo -eq 0 && "$salida" == *"ENV-42 listo"* ]]; then
  echo "$candidato" > active.txt; resultado="Candidato promovido"
else
  echo "$anterior" > active.txt; resultado="Candidato rechazado (código $codigo)"
fi

[[ $(./"$(cat active.txt)") == "ENV-42 listo" ]] || { echo "fallo: la versión activa no responde"; exit 1; }
echo "$resultado; activa: $(cat active.txt)"
```

```bash
chmod +x release.sh
./release.sh
```

```text
Candidato rechazado (código 1); activa: v1.sh
```

Cambia `candidato=v2.sh` por `candidato=v1.sh` y vuelve a ejecutar: `Candidato promovido; activa: v1.sh`.

> **Trampa común:** Usar `set -e` en Bash alrededor de la captura de código de salida de un candidato (`salida=$(./"$candidato"); codigo=$?`), provocando que el script aborte antes de entrar al bloque `else` que ejecuta la restauración de `anterior`.

#### Ejercicio verificable 6
En `release.sh`, ¿por qué el script verifica `[[ $(./"$(cat active.txt)") == "ENV-42 listo" ]]` incluso después de rechazar al candidato `v2.sh`?

**Respuesta esperada:** Para demostrar empíricamente que el rollback funcionó y que el artefacto conocido (`v1.sh`) que quedó en `active.txt` realmente arranca y responde con el contrato esperado, en lugar de asumirlo sin comprobar.

</details>

### Tema 7: A/B testing y shadow traffic: medir sin convertir usuarios en cobayas · Intermedio · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Distinguir cuándo aplicar un experimento A/B, un canary release o un despliegue shadow traffic.
- Implementar asignación determinista por hash de usuario y envío de tráfico espejo descartando la respuesta shadow sin afectar al usuario real.

> **Problema real:** Un equipo probó un nuevo motor de facturación enviando tráfico shadow a un servicio que no desactivó los cobros externos; cada petición del usuario generó un cargo duplicado real en la pasarela de pagos mientras el usuario solo veía la respuesta de `v1`.

> **Modelo mental:** Canary mide salud técnica con tráfico real limitado; A/B asigna variantes estables por usuario para medir conversión de negocio; Shadow duplica peticiones hacia `v2` en segundo plano descartando su respuesta, por lo que exige que `v2` sea de solo lectura o tenga efectos externos aislados.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    R["Tráfico real"] --> A["A/B: variante estable por usuario"]
    R --> C["Canary: porcentaje a la candidata"]
    R --> S["Shadow: copia de la petición"]
    A --> AM["Métrica de producto por grupo"]
    C --> CM["Decisión de continuar o revertir"]
    S --> SD["Respuesta espejo descartada"]
    SD --> SR["Se entrega solo la respuesta estable"]
```

1. En **A/B**, `abVariant(userId, split)` aplica hashing `sha256` sobre el usuario para asignarlo siempre a la misma variante y comparar métricas de producto sin mezclar grupos.
2. En **Canary**, un porcentaje acotado del tráfico real recibe la versión candidata para medir salud técnica y decidir si avanzar o revertir.
3. En **Shadow**, `serveWithShadow` duplica la petición hacia `shadow(request)` con `timeoutMs` acotado, descarta su respuesta y entrega solo `stableResult`, validando `v2` bajo carga real sin exponer fallos al cliente siempre que no duplique efectos externos.

#### Glosario del tema
- **A/B testing**: Experimento controlado que enruta consistentemente a un usuario hacia la variante A o B para comparar métricas de producto o negocio.
- **Shadow traffic (dark launch)**: Replicación asíncrona de peticiones reales hacia una versión candidata descartando su respuesta hacia el cliente.
- **Bucketing determinista**: Asignación reproducible de un identificador (`userId`) a una variante mediante hashing (`sha256`) sin depender de estado en memoria.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-deploy-strategies
cd ejemplo-deploy-strategies
```

```json
{
  "name": "rutaflow-deployment-strategies",
  "private": true,
  "type": "module",
  "scripts": { "test": "node deployment.test.mjs" }
}
```

```js
import { createHash } from 'node:crypto';

/**
 * Asigna siempre el mismo usuario a la misma variante dentro de este ejemplo.
 * No es un sistema de experimentación de producción: no persiste consentimiento,
 * métricas, exclusiones ni reglas de privacidad.
 */
export function abVariant(userId, split = 0.1) {
  if (!userId || !Number.isFinite(split) || split < 0 || split > 1) {
    throw new Error('userId y split válido (0..1) son obligatorios');
  }
  const digest = createHash('sha256').update(userId).digest();
  const bucket = digest.readUInt32BE(0) / 0x1_0000_0000;
  return bucket < split ? 'canary' : 'stable';
}

/**
 * Ejecuta el comportamiento estable y envía una copia a la variante shadow.
 * La respuesta shadow se descarta y el callback recibe solo la respuesta real.
 * El handler shadow debe ser de solo lectura o idempotente para no duplicar
 * efectos de negocio.
 */
export async function serveWithShadow({ request, stable, shadow, timeoutMs = 100 }) {
  if (typeof stable !== 'function' || typeof shadow !== 'function') {
    throw new Error('stable y shadow deben ser funciones');
  }
  const shadowWork = Promise.resolve()
    .then(() => shadow(request))
    .catch(() => undefined);
  const stableResult = await stable(request);
  await Promise.race([
    shadowWork,
    new Promise(resolve => setTimeout(resolve, timeoutMs)),
  ]);
  return stableResult;
}
```

```js
import assert from 'node:assert/strict';
import { abVariant, serveWithShadow } from './deployment.mjs';

assert.equal(abVariant('ENV-42', 0), 'stable');
assert.equal(abVariant('ENV-42', 1), 'canary');
assert.equal(abVariant('ENV-42'), abVariant('ENV-42'));

const calls = [];
const response = await serveWithShadow({
  request: { id: 'ENV-42' },
  stable: async request => {
    calls.push(`stable:${request.id}`);
    return { status: 200, source: 'stable' };
  },
  shadow: async request => {
    calls.push(`shadow:${request.id}`);
    return { status: 500, source: 'shadow' };
  },
});
assert.deepEqual(response, { status: 200, source: 'stable' });
assert.deepEqual(calls.sort(), ['shadow:ENV-42', 'stable:ENV-42']);
console.log('deployment strategies: ok');
```

```bash
npm test
```

> **Trampa común:** Esperar indefinidamente a que termine `shadow(request)` antes de responder al cliente en `serveWithShadow`, o enviar peticiones mutantes (`POST /pagos`) en shadow contra la misma base de datos de producción sin modo dry-run.

#### Ejercicio verificable 7
En `serveWithShadow`, si la función `shadow` tarda 5 segundos y lanza un `Error`, ¿qué recibe quien llamó a `serveWithShadow` con `timeoutMs = 100`?

**Respuesta esperada:** Recibe `stableResult` (la respuesta de `stable`) tras esperar como máximo `timeoutMs` (100 ms) por el trabajo shadow, porque la promesa `shadowWork` captura los errores con `.catch(() => undefined)` y `Promise.race` acota el tiempo de espera.

</details>

### Tema 8: Mapa de decisión: las siete estrategias de despliegue · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Comparar las siete estrategias de despliegue según disponibilidad, convivencia de versiones, costo de infraestructura y velocidad de rollback.
- Seleccionar la estrategia óptima para cada servicio de acuerdo con su volumen de tráfico, criticidad y compatibilidad de datos.

> **Problema real:** Un equipo aplicó estrategia `Recreate` en el servicio de checkout por costumbre de su entorno local y `Canary` en un panel interno con 8 visitas al día; el checkout sufrió 3 minutos de caída total en cada deploy y el canary jamás reunió muestra estadística válida.

> **Modelo mental:** Cada estrategia intercambia costo de cómputo, complejidad de red y convivencia de versiones a cambio de riesgo reducido: elige `Recreate` solo cuando `v1` y `v2` no puedan coexistir, `Blue/Green` cuando el rollback instantáneo justifique el doble de pods, y `Canary`/`Ramped` cuando quieras validar progresivamente con tráfico suficiente.

#### Motivación

Ya viste cada estrategia por separado en este módulo y en el 7. Ahora toca elegir la adecuada para cada servicio de Tienda Aurora. Usar la equivocada sale caro: un canary en un servicio con 50 visitas al día nunca junta datos suficientes, y un recreate en el checkout deja la tienda caída en plena venta.

#### Concepto

Las estrategias se dividen en dos grupos:
- **Integradas en Kubernetes** (rolling update, ramped y recreate): se configuran en el propio Deployment.
- **Con herramientas adicionales** (blue/green, canary, A/B y shadow): necesitan un balanceador, una malla de servicios (Istio, Linkerd) o una herramienta de entrega progresiva (Argo Rollouts, Flagger).

| Estrategia | Cómo funciona | ¿Caída de servicio? | ¿Versiones mezcladas? | Costo extra | Rollback | Úsala cuando… |
|---|---|---|---|---|---|---|
| Rolling update | Reemplaza pods por lotes (`maxSurge`, `maxUnavailable`) | No | Sí, durante el despliegue | Bajo | Otro rolling update | Valor por defecto para servicios sin estado |
| Ramped | Rolling update de uno en uno, verificando cada paso | No | Sí, más tiempo | Bajo | Detener y revertir | Quieres observar cada pod nuevo antes de seguir |
| Recreate | Borra todos los v1 y luego crea los v2 | **Sí** | No | Ninguno | Redesplegar v1 | v1 y v2 no pueden convivir (p. ej., migración de esquema incompatible) |
| Blue/Green | Dos entornos completos; el Service cambia de uno a otro | No | No | **2× pods** | Instantáneo: volver a apuntar | Necesitas rollback inmediato y puedes pagar el doble |
| Canary | Un % pequeño del tráfico va a v2 y se amplía si va bien | No | Sí, controlado | Bajo | Mandar el 0 % a v2 | Hay tráfico real suficiente para medir errores |
| A/B testing | Divide por usuario o cabecera para comparar métricas de negocio | No | Sí, por diseño | Medio | Terminar el experimento | Decides por conversión, no solo por errores técnicos |
| Shadow | Copia el tráfico real a v2 y descarta sus respuestas | No | No (el usuario solo ve v1) | **2× carga** | No aplica | Probar v2 con carga de producción sin riesgo |

Atención con shadow: si v2 escribe en la base de datos o llama a pagos, el tráfico copiado ejecuta esas acciones de verdad. Solo es seguro con operaciones de lectura o con efectos aislados.

#### Glosario del tema
- **Ramped deployment**: Variante conservadora de rolling update con `maxSurge: 1`, `maxUnavailable: 0` y `minReadySeconds` para validar cada pod nuevo paso a paso.
- **Recreate**: Estrategia que destruye todas las réplicas anteriores antes de levantar las nuevas, asumiendo una ventana breve de indisponibilidad.
- **Compatibilidad hacia atrás de esquema**: Diseño de migraciones (expand-and-contract) necesario cuando `v1` y `v2` conviven leyendo la misma base de datos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Ramped** es un rolling update configurado para ir de uno en uno sin perder capacidad:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api-pedidos
spec:
  replicas: 4
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1          # como mucho 1 pod extra durante el cambio
      maxUnavailable: 0    # nunca menos de 4 pods listos
  minReadySeconds: 30      # un pod nuevo debe estar 30 s listo antes de seguir
  selector:
    matchLabels: { app: api-pedidos }
  template:
    metadata:
      labels: { app: api-pedidos }
    spec:
      containers:
        - name: api
          image: registro.local/api-pedidos:2.0.0
          readinessProbe:
            httpGet: { path: /actuator/health/readiness, port: 8080 }
```

Con `maxUnavailable: 0` y `maxSurge: 1`, Kubernetes crea un pod v2, espera a que pase la readiness probe y 30 segundos más, y solo entonces retira un v1. `kubectl rollout pause deployment/api-pedidos` congela el avance si ves algo raro.

#### Reglas y casos límite

- **Sin readiness probe, ninguna estrategia es segura:** Kubernetes daría por listo un pod que todavía no atiende.
- **Las versiones mezcladas exigen compatibilidad.** Durante un rolling update, v1 y v2 leen la misma base de datos y reciben los mismos mensajes; los cambios de esquema se hacen en pasos compatibles hacia atrás.
- **Blue/Green duplica también los recursos externos** que cada entorno use (colas, cachés); planifica la capacidad.

> **Trampa común:** Asumir que `Blue/Green` permite hacer cambios destructivos en la base de datos compartida en el momento del corte; aunque no haya tráfico mezclado simultáneo, si haces rollback instantáneo hacia `blue`, el código `v1` seguirá fallando contra el esquema modificado por `v2`.

#### Ejercicio verificable 8

1. Para el checkout (mucho tráfico, error caro), el panel de administración (5 usuarios) y un servicio de recomendaciones nuevo, ¿qué estrategia eliges en cada caso y por qué?
2. Con `replicas: 6`, `maxSurge: 2` y `maxUnavailable: 2`, ¿cuántos pods como mínimo y como máximo existen durante el despliegue?

**Respuesta esperada:**
1. Checkout: **Canary** (o **Blue/Green** si el presupuesto permite 2× pods y se busca rollback inmediato sin mezcla), porque hay tráfico suficiente para detectar fallos antes de exponer al 100 %. Panel de administración: **Rolling update** o **Recreate** (si requiere esquema incompatible), porque 5 usuarios no generan señal estadística para canary y una breve pausa puede asumirse. Servicio de recomendaciones nuevo: **Shadow** (para probar rendimiento bajo carga real sin afectar al usuario) o **A/B testing** (para medir si las recomendaciones nuevas aumentan la conversión).
2. Mínimo `4` pods disponibles (`6 - 2`) y máximo `8` pods simultáneos (`6 + 2`).

</details>

