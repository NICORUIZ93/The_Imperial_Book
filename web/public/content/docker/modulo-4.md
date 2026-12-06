# Módulo 4: Redes en Docker: bridge definida por usuario, DNS interno y aislamiento

> **De dónde venimos:** En el [Módulo 3: Volúmenes y persistencia](/curso/docker/3) dejaste listo en `~/labs/docker/aurora-ops`: *Volumen nombrado aurora-data verificado entre reinicios y borrado de contenedores*. Seguimos trabajando dentro de **la misma carpeta `~/labs/docker/aurora-ops`** de **Tienda Aurora Ops (aurora-ops)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Redes en Docker: bridge definida por usuario, DNS interno y aislamiento**.

## Aprende construyendo

### Tema 1: Red bridge personalizada y resolución automática por nombre DNS · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear la red `aurora-net`: `docker network create aurora-net`
- conectar `aurora-api` sin siquiera publicar puerto al host: Solo es alcanzable dentro de `aurora-net`
- consultar `http://aurora-api:3000/health` desde otro contenedor en la misma red: Resolución por nombre en vivo

> **Antes de empezar:** En la red `bridge` por defecto los contenedores no se resuelven por nombre. En cuanto creas tu propia red (`docker network create aurora-net`), Docker activa su DNS interno.

> **Problema real:** Un desarrollador busca la IP `172.17.0.2` con `docker inspect` y la pega en su app; al día siguiente el contenedor reinicia con `172.17.0.3` y todo falla.

> **Modelo mental:** Una red personalizada es un grupo privado de walkie-talkies: solo llamas «hola `aurora-api`» y el DNS interno de Docker te conecta directo.

#### Cómo funciona

```mermaid
flowchart LR
  Cli["Contenedor cliente"] -->|"http://aurora-api:3000/health"| DNS["DNS interno aurora-net"] --> API["aurora-api"]
```

1. **Crear la red `aurora-net`:** `docker network create aurora-net`.
2. **Conectar `aurora-api` sin siquiera publicar puerto al host:** Solo es alcanzable dentro de `aurora-net`.
3. **Consultar `http://aurora-api:3000/health` desde otro contenedor en la misma red:** Resolución por nombre en vivo.

#### Glosario del tema
- **User-defined bridge:** Red creada con `docker network create` que habilita resolución DNS automática por nombre de contenedor y aislamiento.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Ops (aurora-ops)** · Carpeta única `~/labs/docker/aurora-ops` · Archivo que creas o editas ahora: `09_red_dns.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/docker/aurora-ops`: `app/Dockerfile.multistage` · Comando para probarlo: `bash 09_red_dns.sh`.

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `09_red_dns.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
docker network inspect aurora-net >/dev/null 2>&1 || docker network create aurora-net >/dev/null
docker rm -f aurora-api >/dev/null 2>&1 || true
docker run -d --name aurora-api --network aurora-net aurora/api:2.0 >/dev/null
sleep 1
docker run --rm --network aurora-net alpine:3.20 wget -qO- http://aurora-api:3000/health
docker rm -f aurora-api >/dev/null
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
bash 09_red_dns.sh
```

Sin exponer ningún puerto `-p` hacia tu máquina, el segundo contenedor habló con `http://aurora-api:3000/health` por nombre.

> **Salida esperada:**
> ```text
> {"ok":true,"app":"aurora-ops"}
> ```

> **Trampa común:** Intentar resolver por nombre en la red `bridge` por defecto sin crear una red personalizada.

> **Si algo falla:**
> - **`wget: bad address aurora-api`:** Comprueba que ambos contenedores tienen `--network aurora-net`.

> **Dudas frecuentes:**
> - *¿Cómo funciona el aislamiento entre dos redes?* Dos contenedores en redes distintas (`frontend` y `backend`) no pueden verse salvo que uno (como el API o proxy) esté conectado a ambas.

#### Ejercicio verificable 1
¿Qué ventaja principal tiene crear una red `bridge` personalizada frente a usar la red `bridge` por defecto de Docker?

**Respuesta esperada:** Habilita resolución DNS automática por nombre de contenedor y mejor aislamiento de tráfico

</details>

### Tema 2: Segmentación frontend/backend y redes internas sin acceso a internet · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender el flag `--internal` en `docker network create`: Bloquea enrutamiento hacia internet desde esa red
- conectar la api a dos redes: Puente controlado entre borde y datos
- inspeccionar redes activas con `docker network ls`: Visibilidad total de la topología

> **Antes de empezar:** Tu base de datos nunca necesita salir a internet ni hablar directamente con el proxy público.

> **Problema real:** Un proxy comprometido tiene acceso de red directo a la base de datos interna porque todos los contenedores estaban en la misma red plana.

> **Modelo mental:** Crear una red `--internal` es poner la bóveda bancaria en un cuarto sin ventanas al exterior: solo la API autorizada entra por una puerta controlada.

#### Cómo funciona

```mermaid
flowchart LR
  Web["proxy (red publica)"] --> API["api (red publica + red db_internal)"] --> DB["postgres (solo db_internal)"]
```

1. **Entender el flag `--internal` en `docker network create`:** Bloquea enrutamiento hacia internet desde esa red.
2. **Conectar la API a dos redes:** Puente controlado entre borde y datos.
3. **Inspeccionar redes activas con `docker network ls`:** Visibilidad total de la topología.

#### Glosario del tema
- **Red `--internal`:** Red Docker aislada que impide tráfico saliente hacia internet o redes externas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Ops (aurora-ops)** · Carpeta única `~/labs/docker/aurora-ops` · Archivo que creas o editas ahora: `10_red_interna.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/docker/aurora-ops`: `09_red_dns.sh` · Comando para probarlo: `bash 10_red_interna.sh`.

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `10_red_interna.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
docker network inspect aurora-db-net >/dev/null 2>&1 || docker network create --internal aurora-db-net >/dev/null
docker network inspect aurora-db-net --format "Red={{.Name}} Internal={{.Internal}}"
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
bash 10_red_interna.sh
```

Confirmas `Internal=true`: cualquier base de datos conectada aquí queda aislada del exterior.

> **Salida esperada:**
> ```text
> Red=aurora-db-net Internal=true
> ```

> **Trampa común:** Exponer el puerto `5432:5432` de PostgreSQL en `0.0.0.0` en un servidor público en la nube.

> **Si algo falla:**
> - **Si necesitas acceder a la BD solo desde tu portátil en desarrollo:** Publica `127.0.0.1:5432:5432` para enlazar solo al loopback local.

> **Dudas frecuentes:**
> - *¿Qué es `--network host`?* Comparte la red del anfitrión sin aislamiento (útil solo en Linux para casos muy específicos de red; rompe portabilidad).

#### Ejercicio verificable 2
¿Por qué en un servidor de desarrollo es más seguro publicar `-p 127.0.0.1:5432:5432` que `-p 5432:5432`?

**Respuesta esperada:** Porque enlaza el puerto únicamente a tu propia máquina local (loopback) y evita exponer la base de datos a otras computadoras de la red

</details>

### Tema 3: Diagnóstico de red entre contenedores (ping, nc, DNS y puertos) · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- comprobar pertenencia de red con `docker inspect`: Asegura que ambos contenedores comparten red
- verificar resolución dns y puerto con `nslookup` y `nc -zv`: Separa fallos de DNS de fallos de aplicación
- diferenciar `econnrefused` (nada escucha en ese puerto) de timeout (firewall/red bloqueada): Diagnóstico inmediato

> **Antes de empezar:** Cuando dos servicios no logran hablar en Docker, tener una rutina de 3 pasos te ahorra horas de adivinanzas.

> **Problema real:** Una app devuelve `ECONNREFUSED` y el equipo reinstala todo sin verificar siquiera si el puerto destino está escuchando.

> **Modelo mental:** El triaje de red sigue siempre 3 preguntas: 1) ¿Resuelve el DNS? 2) ¿Responde el puerto TCP? 3) ¿Responde la ruta HTTP?

#### Cómo funciona

```mermaid
flowchart LR
  D1["1. nslookup servicio"] --> D2["2. nc -zv servicio puerto"] --> D3["3. wget/curl /health"]
```

1. **Comprobar pertenencia de red con `docker inspect`:** Asegura que ambos contenedores comparten red.
2. **Verificar resolución DNS y puerto con `nslookup` y `nc -zv`:** Separa fallos de DNS de fallos de aplicación.
3. **Diferenciar `ECONNREFUSED` (nada escucha en ese puerto) de timeout (firewall/red bloqueada):** Diagnóstico inmediato.

#### Glosario del tema
- **`ECONNREFUSED`:** El destino respondió activamente que ningún proceso escucha en ese puerto (o escucha solo en `127.0.0.1`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Ops (aurora-ops)** · Carpeta única `~/labs/docker/aurora-ops` · Archivo que creas o editas ahora: `11_diagnostico_red.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/docker/aurora-ops`: `09_red_dns.sh` · Comando para probarlo: `bash 11_diagnostico_red.sh`.

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `11_diagnostico_red.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
docker network inspect aurora-net --format "Subred={{(index .IPAM.Config 0).Subnet}}"
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
bash 11_diagnostico_red.sh
```

Inspeccionas la subred real asignada por Docker a `aurora-net` en un segundo.

> **Salida esperada:**
> ```text
> Subred=172.x.0.0/16
> ```

> **Trampa común:** Instalar `curl`, `ping` y `vim` dentro de tu imagen de producción solo para depurar: en lugar de inflar producción, lanza un contenedor temporal `nicolaka/netshoot` en la misma red.

> **Si algo falla:**
> - **Depurar un contenedor Distroless sin shell:** Usa `docker run --rm --net container:<id> nicolaka/netshoot` para compartir su namespace de red.

> **Dudas frecuentes:**
> - *¿Cómo evito choque de subredes con una VPN corporativa?* Configurando `subnet` explícito en tu red o en `daemon.json`.

#### Ejercicio verificable 3
Cuando un contenedor recibe `ECONNREFUSED` al llamar a `http://aurora-api:3000`, ¿qué dos causas probables debes revisar primero?

**Respuesta esperada:** Que el proceso no esté escuchando en el puerto 3000 o que esté escuchando solo en 127.0.0.1 en vez de 0.0.0.0

</details>

> **Hacia dónde vamos:** Ya tienes listo *Red privada aurora-net comunicando contenedores por nombre lógico sin exponer puertos internos* dentro de `~/labs/docker/aurora-ops`. En el [Módulo 5: Docker Compose básico](/curso/docker/5) continuaremos sobre estos mismos archivos para avanzar a **Docker Compose básico: orquestar API + PostgreSQL con un solo comando**.
