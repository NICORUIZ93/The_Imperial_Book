# Módulo 5: Docker Compose básico: orquestar API + PostgreSQL con un solo comando

> **De dónde venimos:** En el [Módulo 4: Redes y DNS interno](/curso/docker/4) dejaste listo en `~/labs/docker/aurora-ops`: *Red privada aurora-net comunicando contenedores por nombre lógico sin exponer puertos internos*. Seguimos trabajando dentro de **la misma carpeta `~/labs/docker/aurora-ops`** de **Tienda Aurora Ops (aurora-ops)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Docker Compose básico: orquestar API + PostgreSQL con un solo comando**.

## Aprende construyendo

### Tema 1: Tu primer compose.yaml: servicios, puertos, redes y volúmenes declarativos · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar la sintaxis moderna `docker compose` (v2) y archivo `compose.yaml`: No requiere el campo obsoleto `version: "3.8"`
- declarar `api` (construido desde `./app`) y `db` (`postgres:16-alpine`): Conectados automáticamente a la red del proyecto
- validar sintaxis sin arrancar con `docker compose config`: Atrapa errores de YAML antes de levantar nada

> **Antes de empezar:** Cuando tu proyecto tiene 3 contenedores, recordar 3 comandos `docker run` con 10 flags cada uno es inviable. `compose.yaml` lo convierte en código versionado.

> **Problema real:** Un compañero nuevo tarda medio día en levantar el entorno local porque las instrucciones estaban dispersas en un chat.

> **Modelo mental:** `compose.yaml` es el plano de tu maqueta completa: `docker compose up -d` construye, conecta y arranca todo idéntico en cualquier computadora.

#### Cómo funciona

```mermaid
flowchart LR
  File["compose.yaml"] -->|"docker compose up -d"| Stack["aurora-api (:3000) + postgres (volumen pg_data)"]
```

1. **Usar la sintaxis moderna `docker compose` (v2) y archivo `compose.yaml`:** No requiere el campo obsoleto `version: "3.8"`.
2. **Declarar `api` (construido desde `./app`) y `db` (`postgres:16-alpine`):** Conectados automáticamente a la red del proyecto.
3. **Validar sintaxis sin arrancar con `docker compose config`:** Atrapa errores de YAML antes de levantar nada.

#### Glosario del tema
- **Docker Compose:** Herramienta declarativa para definir y ejecutar aplicaciones multi-contenedor mediante un archivo YAML.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Ops (aurora-ops)** · Carpeta única `~/labs/docker/aurora-ops` · Archivo que creas o editas ahora: `compose.yaml` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/docker/aurora-ops`: `app/Dockerfile.multistage` · Comando para probarlo: `docker compose config --quiet && echo "compose.yaml valido"`.

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `compose.yaml`:

```yaml
services:
  api:
    build:
      context: ./app
      dockerfile: Dockerfile.multistage
    ports:
      - "127.0.0.1:3000:3000"
    environment:
      PORT: "3000"
      DATABASE_URL: postgres://aurora:aurora@db:5432/aurora
    depends_on:
      db:
        condition: service_healthy
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: aurora
      POSTGRES_PASSWORD: aurora
      POSTGRES_DB: aurora
    volumes:
      - pg_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U aurora -d aurora"]
      interval: 5s
      timeout: 3s
      retries: 10
volumes:
  pg_data:
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
docker compose config --quiet && echo "compose.yaml valido"
```

`depends_on` con `condition: service_healthy` espera a que PostgreSQL responda realmente a `pg_isready`, no solo a que arranque el proceso.

> **Salida esperada:**
> ```text
> compose.yaml valido
> ```

> **Trampa común:** Usar `depends_on: [db]` simple sin `healthcheck`: la API arranca 2 segundos antes de que Postgres acepte conexiones y falla al iniciar.

> **Si algo falla:**
> - **`docker-compose` (con guion) no encontrado:** En Docker moderno se usa `docker compose` (con espacio).

> **Dudas frecuentes:**
> - *¿Cómo bajo todo sin borrar los datos de Postgres?* Con `docker compose down` (sin `-v`).

#### Ejercicio verificable 1
¿Por qué `depends_on` simple sin `condition: service_healthy` suele fallar al arrancar una API junto a PostgreSQL?

**Respuesta esperada:** Porque solo espera a que el contenedor de Postgres inicie el proceso, no a que la base de datos esté lista para aceptar conexiones

</details>

### Tema 2: Comandos diarios de Compose: up, logs -f, ps, exec y down · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- seguir logs en vivo con `docker compose logs -f --tail=50 api`: Filtra el ruido de otros contenedores
- ejecutar consultas dentro de `db` con `docker compose exec db psql -u aurora`: Sin instalar `psql` en tu portátil
- reconstruir solo `api` cuando cambia código: `docker compose up -d --build api`

> **Antes de empezar:** Dominar los 5 subcomandos cotidianos de Compose te permite iterar, depurar y reiniciar cualquier servicio en segundos.

> **Problema real:** Desarrolladores reinician todo el stack completo con `down && up` cuando solo cambiaron una línea en `api`.

> **Modelo mental:** Puedes reconstruir y reiniciar solo un servicio con `docker compose up -d --build api` dejando PostgreSQL encendido sin interrupción.

#### Cómo funciona

```mermaid
flowchart LR
  Up["compose up -d"] --> Logs["compose logs -f api"] --> Build1["compose up -d --build api"] --> Down["compose down"]
```

1. **Seguir logs en vivo con `docker compose logs -f --tail=50 api`:** Filtra el ruido de otros contenedores.
2. **Ejecutar consultas dentro de `db` con `docker compose exec db psql -U aurora`:** Sin instalar `psql` en tu portátil.
3. **Reconstruir solo `api` cuando cambia código:** `docker compose up -d --build api`.

#### Glosario del tema
- **`docker compose exec`:** Ejecuta un comando interactivo o puntual dentro de un servicio ya en ejecución del stack.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Ops (aurora-ops)** · Carpeta única `~/labs/docker/aurora-ops` · Archivo que creas o editas ahora: `12_compose_comandos.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/docker/aurora-ops`: `compose.yaml` · Comando para probarlo: `bash 12_compose_comandos.sh`.

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `12_compose_comandos.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
docker compose config --services
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
bash 12_compose_comandos.sh
```

Lista los servicios declarados en tu `compose.yaml` (`api` y `db`).

> **Salida esperada:**
> ```text
> api
> db
> ```

> **Trampa común:** Ejecutar `docker compose down -v` por costumbre y perder todos los datos locales de tu base de datos.

> **Si algo falla:**
> - **Los cambios en `server.mjs` no aparecen tras `docker compose up`:** Añade `--build` para reconstruir la imagen cuando cambiaste código.

> **Dudas frecuentes:**
> - *¿Qué hace `docker compose watch`?* Sincroniza archivos o reconstruye automáticamente en segundo plano al guardar cambios en desarrollo.

#### Ejercicio verificable 2
¿Qué comando de Docker Compose reconstruye y reinicia únicamente el servicio `api` sin detener `db`?

**Respuesta esperada:** docker compose up -d --build api

</details>

### Tema 3: Variables con .env y archivos override por entorno · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar interpolación `${api_port:-3000}` en compose: Permite personalizar puertos desde `.env` con valor por defecto
- inspeccionar el resultado final fusionado con `docker compose config`: Nunca adivines cómo quedó la mezcla de archivos
- guardar `.env.example` versionado en git: Documenta todas las variables disponibles

> **Antes de empezar:** Puedes mantener un `compose.yaml` base limpio y superponer un `compose.override.yaml` para desarrollo local (por ejemplo activando puertos extra o recarga en vivo).

> **Problema real:** Alguien edita `compose.yaml` para abrir puertos de depuración y accidentalmente los sube al entorno de staging.

> **Modelo mental:** Compose fusiona automáticamente `compose.yaml` + `compose.override.yaml` en local, mientras en CI/producción pasas explícitamente `-f compose.yaml -f compose.prod.yaml`.

#### Cómo funciona

```mermaid
flowchart LR
  Base["compose.yaml (base)"] --> Merge["Fusión automática"]
  Ovr["compose.prod.yaml (producción)"] --> Merge
```

1. **Usar interpolación `${API_PORT:-3000}` en Compose:** Permite personalizar puertos desde `.env` con valor por defecto.
2. **Inspeccionar el resultado final fusionado con `docker compose config`:** Nunca adivines cómo quedó la mezcla de archivos.
3. **Guardar `.env.example` versionado en Git:** Documenta todas las variables disponibles.

#### Glosario del tema
- **Override file:** Archivo Compose complementario que extiende o sobrescribe ajustes del archivo base según el entorno.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Ops (aurora-ops)** · Carpeta única `~/labs/docker/aurora-ops` · Archivo que creas o editas ahora: `compose.prod.yaml` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/docker/aurora-ops`: `compose.yaml` · Comando para probarlo: `docker compose -f compose.yaml -f compose.prod.yaml config --quiet && echo "Fusion prod valida"`.

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `compose.prod.yaml`:

```yaml
services:
  api:
    restart: unless-stopped
    read_only: true
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
docker compose -f compose.yaml -f compose.prod.yaml config --quiet && echo "Fusion prod valida"
```

Validaste la fusión de `compose.yaml` + `compose.prod.yaml` sin levantar contenedores todavía.

> **Salida esperada:**
> ```text
> Fusion prod valida
> ```

> **Trampa común:** No poner políticas de reinicio (`restart: unless-stopped`) en servidores standalone: si el servidor se reinicia tras una actualización, los contenedores quedan apagados.

> **Si algo falla:**
> - **¿Por qué `read_only: true` en producción?** Impide que un atacante modifique binarios o escriba malware en el sistema de archivos del contenedor.

> **Dudas frecuentes:**
> - *¿Y si la app necesita escribir en `/tmp` con `read_only: true`?* Añade `tmpfs: [/tmp]` al servicio.

#### Ejercicio verificable 3
¿Qué comando muestra el YAML final resultante tras fusionar `compose.yaml`, `compose.prod.yaml` y las variables `.env`?

**Respuesta esperada:** docker compose -f compose.yaml -f compose.prod.yaml config

</details>

> **Hacia dónde vamos:** Ya tienes listo *Archivo compose.yaml operativo levantando aurora-api y PostgreSQL en ~/labs/docker/aurora-ops* dentro de `~/labs/docker/aurora-ops`. En el [Módulo 6: Compose avanzado](/curso/docker/6) continuaremos sobre estos mismos archivos para avanzar a **Compose avanzado: healthchecks, profiles, secretos y desarrollo ágil**.
