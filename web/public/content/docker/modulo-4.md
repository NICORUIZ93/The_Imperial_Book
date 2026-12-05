# Módulo 4: Docker Compose profesional: pilas completas, `healthcheck` y perfiles

> **Tu punto de partida real:** Ya dominas contenedores, imágenes, volúmenes y redes manualmente. En lugar de teclear seis comandos `docker run` interminables cada mañana, ahora orquestarás pilas completas reproducibles en un archivo `compose.yaml` con arranque ordenado mediante `healthcheck`, secretos en `.env`, perfiles por entorno y Floci local.

> **De dónde venimos:** En el [Módulo 3: Redes y DNS interno](/curso/docker/3) cerraste *Topología de doble red (pública e --internal) con conectividad por nombre DNS probada*. Ahora abres `~/labs/docker/m4` dentro del proyecto **Pila contenerizada de Tienda Aurora** para dar el siguiente paso lógico: **Docker Compose profesional: pilas completas, healthcheck y perfiles**.

## Aprende construyendo

### Tema 1: `compose.yaml`, redes automáticas y `depends_on` con `service_healthy` · Integración · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- definir múltiples servicios, volúmenes y redes en `compose.yaml` (formato actual sin la clave obsoleta `version:`);
- resolver el fallo clásico donde la API arranca 2 segundos antes de que PostgreSQL termine de inicializarse;
- usar `depends_on` con `condition: service_healthy` respaldado por un `healthcheck` real.

> **Antes de seguir:** En `compose.yaml`, Docker Compose crea automáticamente una red dedicada para todo el proyecto; cada servicio se alcanza por su **nombre de servicio** (ej. `postgres:5432` o `redis:6379`).

> **Problema real:** Pones `depends_on: [postgres]` esperando que la API arranque después de la base de datos; sin `healthcheck`, Compose solo espera 50 milisegundos a que el *contenedor* Postgres encienda su PID 1, pero PostgreSQL aún tarda 3 segundos ejecutando `initdb`, y tu API muere con `Connection refused`.

> **Modelo mental:** `depends_on` simple dice *"pulsa el botón de encendido de A antes que el de B"*. Añadir **`healthcheck`** + **`condition: service_healthy`** dice *"espera hasta que el médico de `postgres` (`pg_isready`) responda sano antes de lanzar `api`"*.

#### Cómo funciona

```mermaid
flowchart LR
  Up["docker compose up -d"] --> DB["Servicio db (inicia + healthcheck pg_isready)"]
  DB -->|"Espera hasta service_healthy"| API["Servicio api (arranca sobre red interna cuando db responde OK)"]
```

1. **Red implícita limpia:** `api` y `db` comparten red propia automáticamente, o declaras redes explícitas (`internal: true` para `db`).
2. **Healthcheck por servicio:** Comprueba disponibilidad real (`pg_isready`, `redis-cli ping`, HTTP `/health`), no solo si el proceso arrancó.
3. **`up -d` vs `down`:** `docker compose up -d` levanta/actualiza todo; `docker compose down` apaga contenedores y red conservando volúmenes nombrados intactos (solo `down -v` borra volúmenes).

#### Glosario del tema
- **`service_healthy`:** Condición en `depends_on` que bloquea el arranque de servicios dependientes hasta que la sonda `healthcheck` de la dependencia pase con éxito.
- **`compose.yaml`:** Nombre estándar moderno (v2+) para definir servicios, redes y volúmenes declarativamente; evita la vieja cabecera `version: '3.8'` que hoy genera advertencias.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pila contenerizada de Tienda Aurora** · Carpeta `~/labs/docker/m4` · Archivo/entorno `compose.yaml` · Estado previo: arrancas limpio en `~/labs/docker/m4` tras completar la preparación inicial del capítulo · Ejecución: `mkdir -p lab-compose && cd lab-compose`.

Escribe una pila mínima con NGINX esperando al servicio de caché Redis mediante `healthcheck` real (`redis-cli ping`):

```bash
mkdir -p lab-compose && cd lab-compose
cat <<'EOF' > compose.yaml
services:
  cache:
    image: redis:7-alpine
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 3s
      retries: 5
    networks:
      - interna

  web:
    image: nginx:alpine
    depends_on:
      cache:
        condition: service_healthy
    ports:
      - "127.0.0.1:8092:80"
    networks:
      - borde
      - interna

networks:
  borde:
  interna:
    internal: true
EOF

docker compose up -d
docker compose ps
docker compose down
```

> **Salida esperada:** `docker compose ps` espera a que `cache` pase a `(healthy)` antes de levantar `web`, y al final `docker compose down` detiene y limpia todo sin dejar procesos huérfanos.

> **Trampa común:** Escribir `depends_on: - db` en formato lista simple esperando que `db` ya acepte conexiones SQL cuando `api` ejecute las migraciones; o correr `docker compose down -v` sin fijarte que `-v` elimina el volumen de datos de PostgreSQL en desarrollo.

> **Si algo falla:**
> - **El servicio dependiente falla el `healthcheck` antes de arrancar lento:** Aumenta `start_period: 15s` y `retries: 10` dentro de `healthcheck:` para darle margen inicial de arranque.

> **Dudas frecuentes:**
> - *¿El comando moderno lleva guion (`docker-compose`) o espacio (`docker compose`)?* Hoy es un plugin integrado **`docker compose`** (con espacio); `docker-compose` v1 en Python quedó obsoleto.

#### Ejercicio verificable 1
En `compose.yaml`, ¿qué valor de `condition:` bajo `depends_on` obliga a esperar a que el `healthcheck` del servicio dependiente responda con éxito antes de arrancar el servicio siguiente?

**Respuesta esperada:** service_healthy
</details>

### Tema 2: Variables con `.env`, perfiles por entorno y `compose watch` · Integración · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- parametrizar puertos, versiones y credenciales locales mediante `.env` (ignorado en `.gitignore`) y `env_file`;
- activar servicios opcionales (como `pgadmin`, `mailpit` o herramientas de prueba) únicamente cuando se soliciten usando **`profiles:`**;
- acelerar el flujo local de desarrollo sincronizando archivos y dependencias al vuelo con **`docker compose watch`**.

> **Antes de seguir:** Existe una diferencia sutil: el archivo **`.env`** junto a `compose.yaml` sirve para interpolar `${VARIABLE}` dentro del propio YAML; **`env_file:`** dentro de un servicio pasa todas esas variables directamente al proceso interno del contenedor.

> **Problema real:** Metes `pgAdmin`, `Redis Commander` y `Playwright` dentro del mismo `compose.yaml`; cada vez que un compañero solo quiere levantar la API con `docker compose up`, su portátil tiene que descargar y arrancar seis herramientas de análisis extra consumiendo 4 GB de RAM.

> **Modelo mental:** **`profiles:`** etiqueta servicios opcionales (como `[tools]` o `[debug]`): si alguien ejecuta `docker compose up`, solo arrancan los servicios base sin perfil; cuando alguien necesita la herramienta, corre `docker compose --profile tools up`. Y `.env` mantiene tus secretos locales fuera de Git junto con `.env.example` documentado.

#### Cómo funciona

```mermaid
flowchart LR
  Base["Servicios núcleo (sin profile): api + db"] --> Default["docker compose up -> levanta solo núcleo"]
  Opt["Servicios opcionales (profiles: ['tools']): adminer / pgadmin"] --> WithProf["docker compose --profile tools up -> levanta todo"]
  Env[".env (ignorado en Git)"] -->|"Interpolación ${DB_PASS} + env_file"| Base
```

1. **`.env.example` en Git, `.env` local:** Nunca subas contraseñas reales; comparte la plantilla con valores seguros de muestra y `${VAR:?Falta definir VAR}` para fallar rápido si falta una clave obligatoria.
2. **Perfiles selectivos (`profiles`):** Mantiene limpio el arranque estándar mientras agrupa utilidades, seeds o tests E2E bajo demanda.
3. **`develop.watch` (Compose v2.22+):** Sincroniza carpetas del editor sin bind mounts globales ni problemas de permisos, reconstruyendo únicamente si toca `package.json`.

#### Glosario del tema
- **Compose Profile (`profiles:`):** Mecanismo declarativo para excluir servicios de `docker compose up` salvo cuando se indica explícitamente `--profile <nombre>`.
- **`docker compose watch`:** Modo de desarrollo que observa cambios locales y sincroniza código o reinicia el servicio según reglas configuradas bajo `develop.watch`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pila contenerizada de Tienda Aurora** · Carpeta `~/labs/docker/m4` · Archivo/entorno `compose.yaml` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/docker/m4` · Ejecución: `WEB_PORT=8093`.

Parametriza tu Compose con valores obligatorios en `.env` y un servicio administrativo encapsulado tras un perfil:

```bash
cat <<'EOF' > .env
WEB_PORT=8093
ADMINER_PORT=8094
EOF

cat <<'EOF' > compose.profiles.yaml
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:-demo_local}

  web:
    image: nginx:alpine
    ports:
      - "127.0.0.1:${WEB_PORT:-8080}:80"

  adminer:
    image: adminer:4
    profiles: ["tools"]
    ports:
      - "127.0.0.1:${ADMINER_PORT:-8090}:8080"
EOF

docker compose -f compose.profiles.yaml config --services
docker compose -f compose.profiles.yaml --profile tools config --services
```

> **Salida esperada:** El primer `config --services` lista solo `postgres` y `web`; el segundo con `--profile tools` añade `adminer`.

> **Trampa común:** Commitear el archivo `.env` lleno de llaves al repositorio para que Compose funcione "directo al clonar". Versiona siempre `.env.example` y agrega `.env` a `.gitignore` (y si un secreto real es obligatorio, usa `${API_KEY:?Debes definir API_KEY en .env}`).

> **Si algo falla:**
> - **Compose sustituye `${VAR}` con cadena vacía:** Verifica que el `.env` esté en la misma carpeta que `compose.yaml` o pásalo con `--env-file ruta/.env`.

> **Dudas frecuentes:**
> - *¿Puedo tener un `compose.override.yaml` automático para desarrollo?* Sí: Compose lee automáticamente `compose.yaml` + `compose.override.yaml` si existe (para puertos locales extra), mientras en producción lanzas `docker compose -f compose.yaml up -d`.

#### Ejercicio verificable 2
En un archivo `compose.yaml` con un servicio marcado bajo `profiles: ["debug"]`, ¿qué bandera debes pasarle a `docker compose` para que ese servicio también se inicie?

**Respuesta esperada:** --profile debug
</details>

### Tema 3: Pila local completa con servicios cloud emulados (Floci AWS en Docker) · Integración · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- combinar una base de datos real, caché y emulador cloud local (**Floci AWS** en puerto `4566`) dentro del mismo `compose.yaml`;
- verificar disponibilidad de Floci mediante su endpoint oficial `/_floci/health` en `healthcheck`;
- conectar herramientas CLI o SDK apuntando a `--endpoint-url=http://localhost:4566` sin depender de cuentas cloud reales ni tarjeta de crédito.

> **Antes de seguir:** Muchos sistemas reales integran S3, colas SQS o DynamoDB. En lugar de desplegar a AWS en cada prueba lenta, puedes levantar **Floci** (`floci/floci:latest`) dentro de Compose respondiendo en el puerto estándar `4566`.

> **Problema real:** Desarrolladores novatos crean cuentas personales de cloud para probar subir un archivo a S3 o enviar mensajes a una cola, dejan recursos encendidos y amanecen con facturas inesperadas o claves filtradas; otros prueban con mocks falsos en memoria que no validan llamadas reales del SDK.

> **Modelo mental:** Levantar **Floci** en Docker Compose convierte tu laptop en una mini-nube aislada y desechable: tu aplicación cambia únicamente la variable `AWS_ENDPOINT_URL=http://floci:4566` dentro de Compose (o `http://localhost:4566` desde tu terminal) y conversa usando el protocolo HTTP real de AWS sin salir de tu máquina.

#### Cómo funciona

```mermaid
flowchart LR
  CLI["Tu terminal / API local"] -->|"AWS_ENDPOINT_URL=http://localhost:4566"| Floci["Contenedor floci/floci:latest (:4566)"]
  Floci -->|"Healthcheck"| Health["GET /_floci/health -> 200 OK"]
  Floci --> Data["Volumen persistente local S3 / SQS / DynamoDB"]
```

1. **Puerto único `4566`:** Expone los servicios emulados AWS detrás de un solo endpoint unificado.
2. **Verificación `/_floci/health`:** Permite comprobar que el motor local ya aceptará comandos `aws` o llamadas del SDK.
3. **Aislamiento de credenciales de prueba:** Usa llaves ficticias (`test` / `test`) configuradas localmente únicamente contra `4566`.

#### Glosario del tema
- **Floci (`floci/floci`):** Emulador ligero en contenedor Docker para practicar servicios AWS (S3, SQS, DynamoDB, KMS, etc.) de forma totalmente local y reproducible.
- **`--endpoint-url`:** Bandera de AWS CLI y propiedad `AWS_ENDPOINT_URL` en SDKs que redirige peticiones hacia un servidor local (`http://localhost:4566`) en vez de `amazonaws.com`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pila contenerizada de Tienda Aurora** · Carpeta `~/labs/docker/m4` · Archivo/entorno `compose.yaml` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/docker/m4` · Ejecución: `services:`.

Declara Floci dentro de tu `compose.floci.yaml` con su endpoint de salud oficial `/_floci/health` y verifica con `curl` y `docker compose config`:

```bash
cat <<'EOF' > compose.floci.yaml
services:
  floci:
    image: floci/floci:latest
    ports:
      - "127.0.0.1:4566:4566"
    healthcheck:
      test: ["CMD-SHELL", "wget -qO- http://127.0.0.1:4566/_floci/health || exit 1"]
      interval: 5s
      timeout: 3s
      retries: 10
EOF

docker compose -f compose.floci.yaml config
```

Para levantarlo y probarlo desde tu terminal con AWS CLI (cuando tengas `aws` instalado):

```bash
# docker compose -f compose.floci.yaml up -d
# curl -s http://localhost:4566/_floci/health
# AWS_ACCESS_KEY_ID=test AWS_SECRET_ACCESS_KEY=test aws s3 ls --endpoint-url=http://localhost:4566
```

> **Salida esperada:** `docker compose config` valida el esquema completo del servicio `floci`, y al levantarlo `http://localhost:4566/_floci/health` devuelve HTTP `200 OK`.

> **Trampa común:** Olvidar pasar `--endpoint-url=http://localhost:4566` (o `AWS_ENDPOINT_URL`) cuando tienes credenciales locales configuradas, enviando comandos hacia una cuenta real de AWS o fallando con credenciales inválidas.

> **Si algo falla:**
> - **`/_floci/health` tarda los primeros segundos tras `up -d`:** El arranque inicial toma entre 10 y 35 segundos dependiendo de la máquina; usa `docker compose logs -f floci` y espera a que el estado marque `(healthy)`.

> **Dudas frecuentes:**
> - *¿Si uso Floci local necesito tarjeta de crédito en AWS?* No; corre 100 % en Docker dentro de tu computador.

#### Ejercicio verificable 3
¿Qué ruta HTTP dentro del puerto `4566` verifica el estado saludable del contenedor `floci/floci:latest`?

**Respuesta esperada:** /_floci/health
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra la capa de Compose configurando:
1. Un `compose.yaml` con una app web dependiendo de Redis o Postgres mediante `condition: service_healthy`.
2. Variables en `.env` (con `.env.example` documentado) y un servicio administrativo bajo `profiles: ["tools"]`.
3. Validación sin errores con `docker compose config`, arranque limpio con `up -d` y verificación con `docker compose ps`.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Pila compose.yaml multi-servicio con healthchecks reales, perfiles opcionales y Floci local validado* en `~/labs/docker/m4`. En el [Módulo 5: Multi-Stage y BuildKit](/curso/docker/5) tomarás exactamente esta base para construir **Optimización avanzada, Multi-Stage y BuildKit moderno**.
