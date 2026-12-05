# Módulo 3: Redes en Docker: Bridge, DNS embebido, aislamiento y diagnóstico

> **Tu punto de partida real:** Ya empaquetas imágenes limpias y gestionas persistencia sin perder datos. Ahora resolverás uno de los errores más comunes de principiantes ("¿por qué `localhost` no conecta mi API con PostgreSQL?"): dominarás las redes virtuales de Docker, el DNS interno automático, la publicación segura de puertos y redes `internal` aisladas.

> **De dónde venimos:** En el [Módulo 2: Volúmenes y permisos](/curso/docker/2) cerraste *Estrategia de persistencia, corrección de ownership UID/GID y respaldo restaurable verificado*. Ahora abres `~/labs/docker/m3` dentro del proyecto **Pila contenerizada de Tienda Aurora** para dar el siguiente paso lógico: **Redes en Docker: Bridge, DNS embebido, aislamiento y diagnóstico**.

## Aprende construyendo

### Tema 1: Por qué `localhost` falla entre contenedores: red `bridge` por defecto vs red de usuario · Aplicación · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar por qué `localhost` dentro de un contenedor apunta al **propio contenedor**, no a tu computadora ni a otros contenedores vecinos;
- crear una red `bridge` definida por el usuario (`docker network create`) con **DNS embebido automático**;
- comparar la red `bridge` por defecto (sin resolución por nombre) frente a redes propias.

> **Antes de seguir:** Cada contenedor recibe su propia tarjeta de red virtual aislada (su propio *network namespace*). Por eso `127.0.0.1` dentro del contenedor `api` busca servicios únicamente dentro de `api`.

> **Problema real:** Levantas `mi-postgres` en un contenedor y `mi-api` en otro; configuras `DB_HOST=localhost` o `DB_HOST=127.0.0.1` y tu API falla con `ECONNREFUSED 127.0.0.1:5432`, aunque PostgreSQL está vivo y escuchando felizmente en el contenedor vecino.

> **Modelo mental:** Cada contenedor vive en su propia habitación con teléfono propio. Marcar `127.0.0.1` es llamarse al interfono de tu propia habitación. Si metes ambos contenedores dentro de una **red virtual creada por ti** (`docker network create red-app`), Docker instala una centralita DNS automática (`127.0.0.11`) donde marcar **`--name` (`mi-postgres`)** conecta directo sin saber ninguna IP.

#### Cómo funciona

```mermaid
flowchart LR
  API["Contenedor api (--network red-app)"] -->|"Consulta DNS interno: db"| DNS["Docker Embedded DNS (127.0.0.11)"]
  DNS -->|"Resuelve IP privada (ej. 172.18.0.3)"| API
  API -->|"TCP db:5432 directo dentro de red-app"| DB["Contenedor db (--network red-app)"]
```

1. **Red `bridge` por defecto:** Si no pasas `--network`, todos caen en una red heredada donde **no** funciona el DNS por nombre (solo IPs efímeras).
2. **Red definida por el usuario (`docker network create red-app`):** Activa DNS automático por nombre de contenedor (`--name`) y permite conectar/desconectar contenedores en vivo.
3. **Resolución automática:** Desde `api`, conectar a `postgres:5432` siempre apunta a la IP vigente del contenedor llamado `postgres`, incluso si lo recreas y su IP cambia.

#### Glosario del tema
- **User-defined bridge network:** Red virtual creada con `docker network create` que proporciona aislamiento entre proyectos y resolución DNS automática por nombre de contenedor.
- **Docker Embedded DNS (`127.0.0.11`):** Servidor DNS interno inyectado automáticamente en contenedores unidos a redes propias para traducir nombres de servicio/contenedor a su IP virtual.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pila contenerizada de Tienda Aurora** · Carpeta `~/labs/docker/m3` · Archivo/entorno terminal en `~/labs/docker/m3` · Estado previo: arrancas limpio en `~/labs/docker/m3` tras completar la preparación inicial del capítulo · Ejecución: `docker network create lab-net`.

Crea una red dedicada `lab-net`, levanta un servicio `web-interna` y comprueba desde un segundo contenedor cómo resuelve por nombre sin exponer puertos al host:

```bash
docker network create lab-net
docker run -d --rm --name web-interna --network lab-net nginx:alpine
docker run --rm --network lab-net alpine:3.20 sh -c 'apk add -q --no-cache curl && curl -sI http://web-interna | head -n 3'
docker stop web-interna && docker network rm lab-net
```

> **Salida esperada:** El segundo contenedor (`alpine`) resuelve el nombre lógico `http://web-interna` dentro de `lab-net` e imprime `HTTP/1.1 200 OK`, ¡a pesar de no haber usado `-p`!

> **Trampa común:** Hardcodear la IP interna (`172.18.0.2`) inspeccionada con `docker inspect` dentro de la configuración de tu app. Apenas reinicies o recrees el contenedor en otro orden, recibirá `172.18.0.4` y toda la conexión se romperá. Usa siempre el nombre DNS lógico.

> **Si algo falla:**
> - **`could not resolve host: web-interna`:** Uno de los dos contenedores quedó fuera de `lab-net` (en la red por defecto `bridge`). Verifica con `docker network inspect lab-net`.

> **Dudas frecuentes:**
> - *¿Desde mi contenedor puedo alcanzar un servicio que corre directo en mi Mac/Windows (fuera de Docker), como un Ollama o Postgres local?* Sí, en Docker Desktop usa el hostname especial `host.docker.internal` (y en Linux añade `--add-host=host.docker.internal:host-gateway`).

#### Ejercicio verificable 1
Si tu API y tu base de datos corren en dos contenedores dentro de la red `mi-red` y la base tiene `--name postgres-dev`, ¿qué `DB_HOST` debe usar la API para conectarse sin depender de IPs cambiantes?

**Respuesta esperada:** postgres-dev
</details>

### Tema 2: Modos `host`, `none`, publicación segura (`127.0.0.1`) e `internal: true` · Integración · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir los modos de red `bridge`, `host`, `none` y redes privadas **`--internal`**;
- evitar exponer puertos de desarrollo o bases de datos a internet publicando solo en `127.0.0.1:puerto:puerto`;
- aislar capas internas para que el proxy vea a la API y la API vea a PostgreSQL sin salida directa hacia internet.

> **Antes de seguir:** Publicar `-p 5432:5432` equivale en realidad a `-p 0.0.0.0:5432:5432`: abre el puerto en **todas** las tarjetas de red del servidor, incluyendo su IP pública de internet!

> **Problema real:** Un desarrollador publica `-p 6379:6379` para probar Redis en un VPS de pruebas protegido con `ufw deny 6379`; días después descubre el Redis comprometido porque Docker inyecta reglas de `iptables` en la cadena `DOCKER` antes que `ufw`, exponiendo Redis públicamente.

> **Modelo mental:** En producción aplica **segmentación en capas**:
> 1. Lo único que escucha puertos hacia afuera (idealmente tras HTTPS/reverse proxy o en `127.0.0.1`) es el borde (`proxy` / `api`).
> 2. La base de datos y la caché viven en una red **`--internal`** (sin gateway hacia internet y sin ningún `-p` publicado al host).
> 3. Si un contenedor auxiliar jamás necesita red (por ejemplo procesar PDFs locales no confiables), ponle `--network none`.

#### Cómo funciona

```mermaid
flowchart LR
  Client["Navegador / NGINX Host"] -->|"127.0.0.1:8080:80"| Proxy["API / Proxy (red_borde + red_datos)"]
  Proxy -->|"DNS: db:5432"| DB["PostgreSQL (solo red_datos --internal)"]
  Batch["Contenedor sandbox --network none"] -.->|"Sin interfaz eth0"| Zero["0 tráfico de red posible"]
```

1. **Publicación restringida (`127.0.0.1:8080:80`):** Solo tu propia máquina (o un NGINX/Caddy corriendo en el host) alcanza ese puerto.
2. **Red `--internal`:** No crea puerta de salida (`default gateway`) hacia internet; si un atacante compromete un contenedor allí dentro, ni siquiera puede exfiltrar datos ni descargar binarios externos.
3. **`--network none`:** Desactiva por completo el stack de red salvo loopback local `lo` para trabajos aislados de máximo riesgo.

#### Glosario del tema
- **Red `--internal`:** Red virtual Docker que bloquea toda salida hacia internet o el resto de subredes externas manteniendo comunicación interna entre miembros.
- **Network binding (`127.0.0.1` vs `0.0.0.0`):** Elección de interfaz al mapear un puerto con `-p`; `127.0.0.1` acepta tráfico únicamente desde la máquina anfitriona.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pila contenerizada de Tienda Aurora** · Carpeta `~/labs/docker/m3` · Archivo/entorno terminal en `~/labs/docker/m3` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/docker/m3` · Ejecución: `docker network create --internal red-aislada`.

Comprueba una red `--internal` verificando que resuelve comunicación entre contenedores vecinos pero bloquea pings externos hacia internet:

```bash
docker network create --internal red-aislada
docker run -d --rm --name db-sim --network red-aislada alpine:3.20 sleep 60
docker run --rm --network red-aislada alpine:3.20 sh -c 'ping -c 1 db-sim && (ping -c 1 -W 2 1.1.1.1 || echo "Salida externa bloqueada OK")'
docker stop db-sim && docker network rm red-aislada
```

> **Salida esperada:** El ping a `db-sim` dentro de la red responde (`1 packets received`), mientras el ping externo a `1.1.1.1` falla imprimiendo `Salida externa bloqueada OK`.

> **Trampa común:** Usar `--network host` indiscriminadamente para evitar configurar `-p`: en Linux elimina el aislamiento de red por completo (peligroso por colisiones de puertos y seguridad) y en Docker Desktop para macOS/Windows apunta a la VM interna en vez de la red real de tu laptop.

> **Si algo falla:**
> - **Contenedor en `red-aislada` no puede descargar paquetes con `apk add`:** Es exactamente el comportamiento esperado de `--internal`; todas las dependencias deben quedar instaladas antes durante `docker build` o usar otra red temporal.

> **Dudas frecuentes:**
> - *¿Puede un mismo contenedor estar conectado a dos redes Docker a la vez?* Sí: se usa `docker network connect <segunda_red> <contenedor>` (o listar ambas bajo `networks:` en Compose), típico para el proxy web puenteando `publica` e `interna`.

#### Ejercicio verificable 2
¿Qué bandera de `docker network create` garantiza que los contenedores en esa red puedan comunicarse entre sí pero **no** tengan salida hacia internet?

**Respuesta esperada:** --internal|internal
</details>

### Tema 3: Diagnóstico real de red y comunicación entre contenedores · Integración · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- inspeccionar IPs asignadas, subredes y contenedores miembros usando `docker network inspect`;
- comprobar resolución DNS, conectividad de puerto TCP (`nc` / `curl`) sin ensuciar la imagen productiva de la app;
- usar contenedores ligeros efímeros con `--network container:<otro>` para depurar imágenes mínimas `distroless`/`alpine` que no traen `curl` ni `bash`.

> **Antes de seguir:** Las buenas imágenes de producción (`distroless`, `scratch`) **no traen** `sh`, `curl`, `ping` ni `nc` por seguridad. ¿Cómo depuras red dentro de ellas? Acoplas un contenedor temporal de diagnóstico al *mismo namespace de red*.

> **Problema real:** Tu contenedor `api` hecho en `distroless` falla conectándose a `postgres:5432`; intentas entrar con `docker exec -it api sh` y falla porque `distroless` no tiene ni shell ni herramientas de red. Quedas ciego sin poder comprobar si falla el DNS, el puerto o la contraseña.

> **Modelo mental:** Con **`docker run --rm -it --network container:api nicolaka/netshoot`** (o `alpine`), enganchas una caja de herramientas temporal compartiendo exactamente la **misma interfaz de red** de `api`. Ves los mismos sockets abiertos, resuelves el mismo DNS y capturas paquetes sin instalar ni un byte en tu imagen de producción.

#### Cómo funciona

```mermaid
flowchart LR
  Api["Contenedor api (distroless, sin shell)"] <-->|"Comparte network namespace (--network container:api)"| Debug["Contenedor efímero alpine/curl"]
  Debug -->|"Comprueba DNS y TCP puerto"| Target["Servicio destino o Internet"]
```

1. **Inventario de red:** `docker network inspect <red>` lista la subred CIDR exacta y qué contenedores están conectados ahora mismo.
2. **Pruebas desde fuera sin tocar la imagen:** En lugar de instalar `curl` en tu imagen final de producción, lánzalo desde un contenedor temporal en la misma red o usando `--network container:<nombre>`.
3. **Verificación de escucha interna:** Muchas apps arrancan por defecto escuchando solo en `127.0.0.1:3000`; dentro de un contenedor eso impide que *otro contenedor o tu navegador vía `-p`* entre! Dentro del contenedor el servidor debe escuchar en **`0.0.0.0:3000`**.

#### Glosario del tema
- **Compartir network namespace (`--network container:<id>`):** Técnica para unir un contenedor efímero de diagnóstico a la misma pila IP, puertos y DNS de otro contenedor en ejecución.
- **Bind `0.0.0.0` vs `127.0.0.1` dentro del contenedor:** Escuchar en `0.0.0.0` permite tráfico entrante desde el mapeo `-p` y otros contenedores de la red Docker; escuchar en `127.0.0.1` bloquea cualquier conexión externa al contenedor.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pila contenerizada de Tienda Aurora** · Carpeta `~/labs/docker/m3` · Archivo/entorno terminal en `~/labs/docker/m3` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/docker/m3` · Ejecución: `docker network create lab-diag`.

Levanta una instancia mínima y diagnostica su red tanto desde `docker network inspect` como acoplando un contenedor efímero a su namespace (`container:`):

```bash
docker network create lab-diag
docker run -d --rm --name srv-objetivo --network lab-diag nginx:alpine
docker network inspect lab-diag --format '{{range .Containers}}{{.Name}} -> {{.IPv4Address}}{{"\n"}}{{end}}'
docker run --rm --network container:srv-objetivo alpine:3.20 sh -c 'wget -qO- http://127.0.0.1:80 | head -n 4'
docker stop srv-objetivo && docker network rm lab-diag
```

> **Salida esperada:** `docker network inspect` imprime el nombre y la IP virtual (`srv-objetivo -> 172.x.x.x/16`), y el contenedor enganchado lee el HTML de bienvenida directamente sobre `127.0.0.1:80` porque comparte la interfaz del objetivo.

> **Trampa común:** Arrancar Vite, Flask o FastAPI dentro de un contenedor Docker usando su configuración por defecto (`127.0.0.1:5173` o `127.0.0.1:8000`) y no entender por qué `curl http://localhost:5173` en tu host da `Empty reply from server` o `Connection reset`: el mapeo `-p` reenvía tráfico hacia la IP virtual `eth0` del contenedor, así que la app dentro debe escuchar explícitamente en **`--host 0.0.0.0`**.

> **Si algo falla:**
> - **Puerto abierto dentro del contenedor pero inaccesible desde otro contenedor:** Confirma con `ss -tulpn` o logs de arranque que la app dentro del contenedor hizo *bind* en `0.0.0.0` (o `::`) y no únicamente en `127.0.0.1`.

> **Dudas frecuentes:**
> - *¿Cómo limpio redes viejas sin contenedores conectados?* `docker network prune` elimina de una vez únicamente las redes creadas por el usuario que no están en uso.

#### Ejercicio verificable 3
Si tu API dentro de Docker está levantada pero `curl` desde otro contenedor de la misma red o desde el host vía `-p 3000:3000` recibe conexión rechazada/reseteada porque la app escucha solo en `127.0.0.1:3000`, ¿a qué dirección debes hacer bind dentro del contenedor?

**Respuesta esperada:** 0.0.0.0
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Demuestra dominio completo de redes Docker:
1. Crea `red-frontend` y `red-backend` (`--internal`), conectando un contenedor `api` a ambas redes y un `db` únicamente a `red-backend`.
2. Verifica desde un contenedor conectado a `red-backend` que resuelve `db` por nombre DNS pero no alcanza internet (`1.1.1.1`).
3. Diagnostica `api` usando `--network container:api` para confirmar su acceso sin modificar su imagen.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Topología de doble red (pública e --internal) con conectividad por nombre DNS probada* en `~/labs/docker/m3`. En el [Módulo 4: Docker Compose y Floci](/curso/docker/4) tomarás exactamente esta base para construir **Docker Compose profesional: pilas completas, healthcheck y perfiles**.
