# Módulo 6: Compose avanzado: healthchecks, profiles, secretos y desarrollo ágil

> **De dónde venimos:** En el [Módulo 5: Docker Compose básico](/curso/docker/5) dejaste listo en `~/labs/docker/aurora-ops`: *Archivo compose.yaml operativo levantando aurora-api y PostgreSQL en ~/labs/docker/aurora-ops*. Seguimos trabajando dentro de **la misma carpeta `~/labs/docker/aurora-ops`** de **Tienda Aurora Ops (aurora-ops)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Compose avanzado: healthchecks, profiles, secretos y desarrollo ágil**.

## Aprende construyendo

### Tema 1: HEALTHCHECK propio en tu aplicación y reinicios seguros · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir un chequeo ligero sin dependencias externas (usando node/wget): Rápido y sin consumir mucha CPU
- configurar `start_period` para apps lentas al arrancar (como java/spring): Evita falsos positivos durante el arranque
- observar el estado `(healthy)` en `docker compose ps`: Estado real de salud visible al instante

> **Antes de empezar:** Un contenedor puede tener su proceso vivo (`Up`), pero bloqueado en un deadlock sin responder HTTP. Un `healthcheck` detecta exactamente eso.

> **Problema real:** El balanceador sigue enviando tráfico a un contenedor congelado porque Docker solo veía que el PID 1 no había terminado.

> **Modelo mental:** `healthcheck` es tomarle el pulso a tu API cada 10 segundos llamando a `/health`: si falla 3 veces seguidas, Docker lo marca `unhealthy`.

#### Cómo funciona

```mermaid
flowchart LR
  HC["Cada 10s: GET /health"] -->|"200 OK"| H["healthy"]
  HC -->|"3 fallos"| U["unhealthy"]
```

1. **Escribir un chequeo ligero sin dependencias externas (usando Node/wget):** Rápido y sin consumir mucha CPU.
2. **Configurar `start_period` para apps lentas al arrancar (como Java/Spring):** Evita falsos positivos durante el arranque.
3. **Observar el estado `(healthy)` en `docker compose ps`:** Estado real de salud visible al instante.

#### Glosario del tema
- **`start_period`:** Tiempo de gracia inicial tras arrancar el contenedor durante el cual los fallos de healthcheck no cuentan como fallo definitivo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Ops (aurora-ops)** · Carpeta única `~/labs/docker/aurora-ops` · Archivo que creas o editas ahora: `compose.avanzado.yaml` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/docker/aurora-ops`: `app/Dockerfile.multistage` · Comando para probarlo: `docker compose -f compose.avanzado.yaml config --quiet && echo "Healthcheck y profiles validos"`.

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `compose.avanzado.yaml`:

```yaml
services:
  api:
    build:
      context: ./app
      dockerfile: Dockerfile.multistage
    healthcheck:
      test: ["CMD", "node", "-e", "fetch('http://127.0.0.1:3000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
      interval: 10s
      timeout: 3s
      retries: 3
      start_period: 5s
  adminer:
    image: adminer:4
    profiles: ["tools"]
    ports: ["127.0.0.1:8085:8080"]
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
docker compose -f compose.avanzado.yaml config --quiet && echo "Healthcheck y profiles validos"
```

Usar `fetch` nativo de Node 22 dentro del `healthcheck` evita tener que instalar `curl` en la imagen mínima.

> **Salida esperada:**
> ```text
> Healthcheck y profiles validos
> ```

> **Trampa común:** Hacer un healthcheck que consulte a 4 APIs externas de internet: un fallo externo marcará tu propia API como caída.

> **Si algo falla:**
> - **`adminer` no arranca con `up` normal:** Es intencional gracias a `profiles: ["tools"]`; arráncalo solo cuando lo necesites con `--profile tools`.

> **Dudas frecuentes:**
> - *¿Docker reinicia solo un contenedor `unhealthy`?* Docker Compose lo reporta `unhealthy`; orquestadores como Kubernetes o Swarm son quienes lo reemplazan automáticamente.

#### Ejercicio verificable 1
¿Para qué sirve asignar `profiles: ["tools"]` a un servicio auxiliar como Adminer o Mailhog en Compose?

**Respuesta esperada:** Para que no arranque por defecto con docker compose up y se active únicamente cuando lo pides con --profile tools

</details>

### Tema 2: Secretos montados como archivos en Compose (sin variables planas) · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear carpeta `secrets/` excluida de git: Nunca subas archivos de secretos reales al repositorio
- declarar `secrets:` en compose: Docker monta el archivo dentro de `/run/secrets/`
- soportar `*_file` (como hace la imagen oficial de postgresql con `postgres_password_file`): Estándar de la industria en contenedores

> **Antes de empezar:** Pasar contraseñas por `environment:` las deja visibles en `docker inspect` y en volcados de entorno. Los secretos de Compose se montan como archivos de solo lectura en `/run/secrets/`.

> **Problema real:** Un reporte automático de diagnóstico imprime `process.env` y expone todas las contraseñas en un ticket de soporte.

> **Modelo mental:** Un secreto montado en `/run/secrets/db_password` es una carta en caja fuerte: tu código la lee del archivo solo cuando la necesita y nunca viaja en `docker inspect`.

#### Cómo funciona

```mermaid
flowchart LR
  Sec["./secrets/db_pass.txt (gitignored)"] -->|"secrets:"| Run["/run/secrets/db_password en el contenedor"]
```

1. **Crear carpeta `secrets/` excluida de Git:** Nunca subas archivos de secretos reales al repositorio.
2. **Declarar `secrets:` en Compose:** Docker monta el archivo dentro de `/run/secrets/`.
3. **Soportar `*_FILE` (como hace la imagen oficial de PostgreSQL con `POSTGRES_PASSWORD_FILE`):** Estándar de la industria en contenedores.

#### Glosario del tema
- **`/run/secrets/`:** Ruta estándar en contenedores donde Docker monta secretos en memoria/solo lectura.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Ops (aurora-ops)** · Carpeta única `~/labs/docker/aurora-ops` · Archivo que creas o editas ahora: `compose.secrets.yaml` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/docker/aurora-ops`: `compose.yaml` · Comando para probarlo: `mkdir -p secrets && echo "clave-demo-local" > secrets/db_password.txt && docker compose -f compose.secrets.yaml config --quiet && echo "Secretos configurados"`.

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `compose.secrets.yaml`:

```yaml
services:
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: aurora
      POSTGRES_PASSWORD_FILE: /run/secrets/db_password
    secrets:
      - db_password
secrets:
  db_password:
    file: ./secrets/db_password.txt
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
mkdir -p secrets && echo "clave-demo-local" > secrets/db_password.txt && docker compose -f compose.secrets.yaml config --quiet && echo "Secretos configurados"
```

La imagen oficial de PostgreSQL detecta automáticamente `POSTGRES_PASSWORD_FILE` y lee la clave del archivo seguro.

> **Salida esperada:**
> ```text
> Secretos configurados
> ```

> **Trampa común:** Olvidar añadir `secrets/` a `.gitignore` y subir `db_password.txt` a GitHub.

> **Si algo falla:**
> - **Salto de línea extra al final del secreto:** Al leer el archivo en Node/Java aplica siempre `.trim()`.

> **Dudas frecuentes:**
> - *¿Cómo funciona esto en Kubernetes?* Exactamente igual montando un objeto `Secret` como volumen de solo lectura.

#### Ejercicio verificable 2
¿Qué variable soporta la imagen oficial de PostgreSQL para leer la contraseña desde un archivo montado en lugar de una variable de entorno plana?

**Respuesta esperada:** POSTGRES_PASSWORD_FILE

</details>

### Tema 3: Compose Watch y desarrollo fluido sin reconstrucciones manuales · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- declarar `develop: watch:` en el servicio `api`: Sin volúmenes frágiles de `node_modules`
- usar `sync+restart` para archivos de servidor node/python: Reinicia el proceso automáticamente
- usar `rebuild` para manifiestos de dependencias: Reconstruye solo cuando hace falta

> **Antes de empezar:** En proyectos reales quieres que al guardar un archivo se sincronice al instante y si editas `package.json` se reconstruya automáticamente.

> **Problema real:** Desarrolladores se quejan de que usar Docker en local es lento porque reconstruyen a mano tras cada edición.

> **Modelo mental:** `develop.watch` en Compose observa tus archivos y decide automáticamente: si cambió código hace `sync`, si cambió `package.json` hace `rebuild`.

#### Cómo funciona

```mermaid
flowchart LR
  Edit["Guardas server.mjs"] -->|"action: sync+restart"| Cont["Contenedor actualizado en 1s"]
  Pkg["Guardas package.json"] -->|"action: rebuild"| Cont
```

1. **Declarar `develop: watch:` en el servicio `api`:** Sin volúmenes frágiles de `node_modules`.
2. **Usar `sync+restart` para archivos de servidor Node/Python:** Reinicia el proceso automáticamente.
3. **Usar `rebuild` para manifiestos de dependencias:** Reconstruye solo cuando hace falta.

#### Glosario del tema
- **`docker compose watch`:** Modo de desarrollo integrado en Compose v2.22+ que sincroniza o reconstruye servicios al guardar cambios.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Ops (aurora-ops)** · Carpeta única `~/labs/docker/aurora-ops` · Archivo que creas o editas ahora: `compose.dev.yaml` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/docker/aurora-ops`: `app/server.mjs`, `app/package.json` · Comando para probarlo: `docker compose -f compose.dev.yaml config --quiet && echo "Compose watch valido"`.

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `compose.dev.yaml`:

```yaml
services:
  api:
    build: ./app
    develop:
      watch:
        - action: sync+restart
          path: ./app/server.mjs
          target: /app/server.mjs
        - action: rebuild
          path: ./app/package.json
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
docker compose -f compose.dev.yaml config --quiet && echo "Compose watch valido"
```

Con `docker compose -f compose.dev.yaml watch` obtienes recarga fluida conservando el mismo entorno Linux de producción.

> **Salida esperada:**
> ```text
> Compose watch valido
> ```

> **Trampa común:** Usar `compose.dev.yaml` en servidores de producción: mantenlo separado del manifiesto productivo.

> **Si algo falla:**
> - **Compose indica que `watch` no existe:** Actualiza Docker Desktop / `docker-compose-plugin` a v2.22 o superior.

> **Dudas frecuentes:**
> - *¿Sirve para Flutter/Angular/React también?* Sí: con `action: sync` los dev servers con HMR recargan al instante en el navegador.

#### Ejercicio verificable 3
En `develop.watch` de Docker Compose, ¿qué acción conviene usar cuando cambia `package.json` frente a cuando cambia un archivo fuente?

**Respuesta esperada:** rebuild para package.json y sync (o sync+restart) para el código fuente

</details>

> **Hacia dónde vamos:** Ya tienes listo *Archivo compose.avanzado.yaml con healthcheck propio, perfil de herramientas y secretos montados* dentro de `~/labs/docker/aurora-ops`. En el [Módulo 7: Depuración y recursos](/curso/docker/7) continuaremos sobre estos mismos archivos para avanzar a **Depuración, logs estructurados, límites de CPU/RAM y cgroups**.
