# Módulo 1: Docker Compose y orquestación local


## Aprende construyendo


### Tema 1: Servicios, dependencias y healthchecks · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Definir un `healthcheck` real dentro de `compose.yaml` que valide la disponibilidad operativa del servicio y no solo que el proceso haya arrancado.
- Orquestar el arranque secuencial de servicios dependientes con `depends_on: condition: service_healthy`.

> **Problema real:** Una API arranca con `depends_on: [db]` simple; Docker inicia `postgres`, el contenedor aparece como `running` en 100 ms, pero la base de datos aún tarda 3 segundos en inicializar su almacenamiento e inicia la escucha TCP después. La API falla al conectar en el arranque y entra en bucle de reinicios.

> **Modelo mental:** En Compose, `depends_on` sin condición solo ordena el inicio de contenedores (*started*), no su disponibilidad lógica. Al añadir `healthcheck` con un comando real (`pg_isready`) y `condition: service_healthy`, Compose ejecuta una máquina de estados (`starting` -> `healthy`) y retiene a los consumidores hasta recibir éxito real.

#### Glosario del tema
- **`healthcheck`:** Sonda periódica ejecutada por el motor de contenedores dentro del servicio (`test`, `interval`, `retries`) para evaluar su salud funcional.
- **`condition: service_healthy`:** Regla en `depends_on` que bloquea el arranque del servicio dependiente hasta que la dependencia supera su `healthcheck`.
- **`CMD-SHELL`:** Formato de instrucción en `healthcheck.test` que ejecuta la sonda a través de `/bin/sh -c`, permitiendo usar variables o redirecciones.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    subgraph SinHC["Sin healthcheck"]
        direction LR
        S1["db arranca"] --> S2["app arranca, intenta conectar (puede fallar si db no lista)"]
    end
    subgraph ConHC["Con condition: service_healthy"]
        direction LR
        C1["db arranca"] --> C2{"healthcheck verifica ¿pg_isready OK?"}
        C2 -->|Sí| C3["app arranca"]
        C2 -->|No| C4["reintenta"]
    end
```

Sin una sonda configurada, `depends_on` solo espera a que el contenedor `db` cambie a estado `running`, lanzando `app` antes de que PostgreSQL termine de inicializar su almacenamiento y provocando fallos de conexión en bucle. Al declarar un `healthcheck` que ejecuta `pg_isready` periódicamente junto a `condition: service_healthy`, Compose evalúa la disponibilidad real de `db` y reintenta si falla hasta alcanzar `healthy`. Solo tras ese resultado positivo arranca `app`, evitando caídas prematuras durante despliegues en frío.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p academia-devops/src/modulo3/healthcheck && cd academia-devops/src/modulo3/healthcheck
```

Crea el archivo `compose.yaml`:

```yaml
services:
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_PASSWORD: demo
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 2s
      retries: 10
  app:
    image: postgres:16-alpine
    depends_on:
      db:
        condition: service_healthy
    command: ["sh", "-c", "pg_isready -h db -U postgres && echo 'app arrancó DESPUES de que db reportara healthy'"]
```

```bash
docker compose up -d
docker compose logs app
docker compose ps
```

> **Trampa común:** Definir un `healthcheck` con un `curl http://localhost` que solo verifica una ruta estática o que usa una herramienta (`curl`) que no está instalada dentro de una imagen mínima como `alpine` o `distroless`, dejando el contenedor atascado en estado `unhealthy` para siempre.

#### Ejercicio verificable 1
En el `compose.yaml` de este tema, ¿qué sucede con el arranque del servicio `app` si `db` falla 10 veces seguidas la ejecución de `pg_isready -U postgres` cada 2 segundos?

**Respuesta esperada:** El servicio `db` pasa de estado `starting` a `unhealthy` tras los 10 reintentos, y Docker Compose cancela el arranque de `app` reportando que la dependencia no alcanzó el estado `healthy`.

</details>

### Tema 2: Variables de entorno y .env · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Separar secretos y parámetros de entorno fuera de `compose.yaml` usando interpolación desde `.env`.
- Versionar únicamente una plantilla `.env.example` segura protegiendo el archivo `.env` real con `.gitignore`.
- Verificar los valores efectivos resueltos por Compose mediante `docker compose config`.

> **Problema real:** Un desarrollador coloca `POSTGRES_PASSWORD=prod_pass_99` directamente en `compose.yaml` o sube el archivo `.env` al repositorio público de GitHub; minutos después bots automatizados extraen la credencial del historial Git.

> **Modelo mental:** Docker Compose lee automáticamente el archivo `.env` del directorio del proyecto para interpolar `${VARIABLE:-default}` dentro de `compose.yaml` **en el cliente antes de crear los contenedores**. El código y la plantilla de nombres van a Git; los valores reales se inyectan en cada entorno de ejecución.

#### Glosario del tema
- **Interpolación de variables (`${VAR:-default}`):** Sintaxis que sustituye `VAR` desde el entorno o `.env` y aplica `default` si no está definida o está vacía.
- **`.env.example`:** Plantilla versionada que documenta las claves obligatorias del proyecto con valores vacíos o de ejemplo sin exponer secretos.
- **`docker compose config`:** Subcomando que valida la sintaxis de `compose.yaml` y muestra el manifiesto final con todas las variables ya resueltas.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    E1[".env.example (SÍ se versiona)<br/>POSTGRES_PASSWORD="]
    E2[".env (NO se versiona, en .gitignore)<br/>POSTGRES_PASSWORD=real-secreto-123"]
```

Antes de levantar contenedores, `docker compose` lee el archivo `.env` local para interpolar expresiones como `${POSTGRES_PASSWORD:-sin-configurar}` directamente dentro de `compose.yaml`. Para no filtrar credenciales, el repositorio solo versiona la plantilla `.env.example` con claves vacías, mientras `.env` queda listado en `.gitignore` con los secretos reales de cada entorno. Puedes auditar el resultado final resuelto con `docker compose config`, asegurando portabilidad entre máquinas sin exponer contraseñas en el historial de Git.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p academia-devops/src/modulo3/env-demo && cd academia-devops/src/modulo3/env-demo
echo "POSTGRES_PASSWORD=" > .env.example
echo "POSTGRES_PASSWORD=desarrollo123" > .env
echo ".env" > .gitignore
```

Crea el archivo `compose.yaml`:

```yaml
services:
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:-sin-configurar}
```

```bash
docker compose config | grep POSTGRES_PASSWORD
mv .env .env.bak
docker compose config | grep POSTGRES_PASSWORD
mv .env.bak .env
```

> **Trampa común:** Confundir el archivo `.env` usado por Compose para interpolar variables dentro de `compose.yaml` con `env_file:` que inyecta variables directamente en el entorno interno del contenedor; además, olvidar que las variables ya definidas en tu shell del host tienen prioridad sobre `.env`.

#### Ejercicio verificable 2
En el laboratorio mueves temporalmente `.env` a `.env.bak` y ejecutas `docker compose config | grep POSTGRES_PASSWORD`. ¿Qué valor muestra antes y después de mover `.env`?

**Respuesta esperada:** Con `.env` presente muestra `POSTGRES_PASSWORD: desarrollo123`; sin `.env` aplica el valor de respaldo de la expresión `${POSTGRES_PASSWORD:-sin-configurar}` y muestra `POSTGRES_PASSWORD: sin-configurar`.

</details>

### Tema 3: Redes y descubrimiento por nombre de servicio · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Explicar el funcionamiento del DNS interno de Docker Compose para resolver contenedores por su nombre de servicio.
- Comprender el aislamiento automático de redes por proyecto (`<proyecto>_default`) cuando dos stacks coexisten en el mismo host.

> **Problema real:** Un desarrollador levanta dos proyectos distintos en el mismo equipo, ambos con un servicio llamado `db`; asume que ambos comparten base de datos o teme colisiones de puertos internos, sin notar que uno está leyendo una instancia completamente distinta o que no logra comunicarse entre proyectos.

> **Modelo mental:** Cada proyecto Compose crea su propia red bridge dedicada (`<nombre-carpeta>_default`). Dentro de esa red, el servidor DNS embebido de Docker (`127.0.0.11`) resuelve el nombre de cada servicio (`db`, `cache`) a la IP privada del contenedor en esa red, aislando el tráfico respecto a otros proyectos salvo que se declare una red `external: true`.

#### Glosario del tema
- **Red por defecto del proyecto:** Red bridge creada automáticamente por Compose para aislar los servicios declarados en un mismo proyecto.
- **Descubrimiento de servicios por DNS:** Mecanismo mediante el cual el DNS interno de Docker traduce nombres de servicio (`db`) a la IP actual del contenedor sin usar IPs fijas.
- **Red externa (`external: true`):** Red preexistente declarada en `compose.yaml` para comunicar intencionalmente servicios pertenecientes a proyectos Compose separados.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    subgraph P1["Proyecto &quot;app-principal&quot; (red: app-principal_default)"]
        direction LR
        A1["app"] -->|por nombre| D1["db"]
        A1 -->|por nombre| Cc1["cache"]
    end
    subgraph P2["Proyecto &quot;otro-proyecto&quot; (red: otro-proyecto_default)"]
        direction LR
        W1["web"] -->|SU PROPIO db, sin relación con el otro proyecto| D2["db"]
    end
```

Cada invocación de `docker compose up` crea automáticamente una red bridge aislada por proyecto (`app-principal_default` y `otro-proyecto_default`). Dentro de cada red, el servidor DNS embebido de Docker (`127.0.0.11`) resuelve los nombres lógicos de servicio: `app` alcanza a `db` y `cache` por nombre, mientras `web` en `otro-proyecto` resuelve únicamente a su propio `db`. Este aislamiento evita colisiones entre stacks que comparten nombres de servicio en un mismo host y elimina la necesidad de usar IPs fijas o `localhost`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p academia-devops/src/modulo3/proyecto-a academia-devops/src/modulo3/proyecto-b
```

Crea el archivo `academia-devops/src/modulo3/proyecto-a/compose.yaml`:

```yaml
services:
  db:
    image: alpine
    command: sleep 300
  cliente:
    image: alpine
    depends_on: [db]
    command: sh -c "ping -c 2 db"
```

```bash
cp academia-devops/src/modulo3/proyecto-a/compose.yaml academia-devops/src/modulo3/proyecto-b/compose.yaml
cd academia-devops/src/modulo3/proyecto-a && docker compose up -d db
cd ../proyecto-b && docker compose up -d db
cd ../proyecto-a && docker compose run --rm cliente
```

> **Trampa común:** Configurar la URL de conexión dentro de una aplicación apuntando a `localhost:5432` cuando Postgres corre en otro servicio llamado `db`: dentro del contenedor `app`, `localhost` es el propio contenedor `app`, no la red de Compose ni el host; debes usar `db:5432`.

#### Ejercicio verificable 3
Si tanto `proyecto-a` como `proyecto-b` tienen un servicio llamado `db` corriendo al mismo tiempo, ¿a qué contenedor responde el comando `ping -c 2 db` ejecutado desde `cliente` dentro de `proyecto-a` y por qué no hay conflicto de nombres?

**Respuesta esperada:** Responde únicamente al `db` de `proyecto-a`, porque Compose asigna a cada proyecto su propia red aislada (`proyecto-a_default` vs `proyecto-b_default`) y el DNS interno solo resuelve nombres dentro de la red compartida por cada proyecto.

</details>

### Tema 4: Perfiles para distintos entornos · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Segmentar servicios opcionales (administración, semillas de datos, depuración) usando `profiles` en `compose.yaml`.
- Controlar qué servicios se levantan por defecto frente a los activados explícitamente con `--profile` o `COMPOSE_PROFILES`.

> **Problema real:** Un repositorio tiene un único `compose.yaml` con 9 servicios incluyendo pgAdmin, Mailhog, un generador de datos de prueba y Grafana; los desarrolladores que solo quieren correr el backend consumen 8 GB de RAM innecesarios cada vez que ejecutan `docker compose up`.

> **Modelo mental:** Los servicios sin `profiles` pertenecen al conjunto base y arrancan siempre. Todo servicio etiquetado con `profiles: ["debug"]` queda excluido del ciclo de vida normal hasta que el usuario o entorno solicita ese perfil de forma explícita, manteniendo una única fuente de verdad sin duplicar archivos Compose.

#### Glosario del tema
- **`profiles`:** Atributo de servicio en Compose que condiciona su creación y arranque a la activación de al menos uno de los perfiles listados.
- **`--profile <nombre>`:** Bandera CLI de `docker compose` (equivalente a la variable `COMPOSE_PROFILES`) que habilita un grupo de servicios opcionales.
- **`docker compose ps --services`:** Subcomando útil para inspeccionar los nombres lógicos de los servicios activos o definidos en el proyecto.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    C["docker-compose.yml"]
    C --> A["app (sin perfil → siempre se levanta)"]
    C --> D["db (sin perfil → siempre se levanta)"]
    C --> AD["admin-db (profiles: [&quot;debug&quot;] → solo con --profile debug)"]
    C --> G["generador (profiles: [&quot;seed&quot;] → solo con --profile seed)"]
```

Por defecto, `docker compose up` levanta únicamente los servicios base sin etiqueta de perfil (`app` y `db`) y omite por completo los servicios opcionales. Aquellos marcados con `profiles: ["debug"]` como `admin-db` o `profiles: ["seed"]` como `generador` solo se crean cuando los activas explícitamente con `--profile debug`, `--profile seed` o la variable `COMPOSE_PROFILES`. Así mantienes un único manifiesto para todo el equipo sin consumir gigabytes de RAM en herramientas auxiliares cuando solo necesitas el núcleo del sistema.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p academia-devops/src/modulo3/perfiles && cd academia-devops/src/modulo3/perfiles
```

Crea el archivo `compose.yaml`:

```yaml
services:
  app:
    image: alpine
    command: sleep 300
  admin-db:
    image: alpine
    command: sleep 300
    profiles: ["debug"]
```

```bash
docker compose up -d
docker compose ps --services
```

```bash
docker compose --profile debug up -d
docker compose ps --services
```

> **Trampa común:** Ejecutar `docker compose down` esperando detener también los servicios opcionales que levantaste antes con `--profile debug`, sin pasar `--profile debug` al comando `down` (o usar `COMPOSE_PROFILES`): en versiones y flujos sin el perfil activo, algunos subcomandos ignoran los servicios perfilados si no especificas el perfil.

#### Ejercicio verificable 4
En el `compose.yaml` de este tema, ¿qué servicios aparecen activos al ejecutar `docker compose up -d` sin banderas adicionales, y cuál se añade al pasar `--profile debug`?

**Respuesta esperada:** Sin banderas solo arranca `app` (que no tiene `profiles` asignado); al añadir `--profile debug` arranca también `admin-db`.

</details>
