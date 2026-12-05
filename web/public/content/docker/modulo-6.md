# Módulo 6: Seguridad en contenedores: sin `root`, capabilities, solo lectura y CVEs

> **Tu punto de partida real:** Ya construyes imágenes pequeñas y rápidas. Ahora las blindarás con controles reales de producción: eliminar `root` en runtime (`USER`), desactivar escritura en el sistema de archivos raíz (`--read-only`), suprimir capacidades Linux (`--cap-drop=ALL`), fijar cuotas anti-DoS y auditar vulnerabilidades conocidas (CVEs) generando un **SBOM** con Trivy.

> **De dónde venimos:** En el [Módulo 5: Multi-Stage y BuildKit](/curso/docker/5) cerraste *Dockerfile multi-stage optimizado con BuildKit cache/secret mounts y análisis comparativo de peso*. Ahora abres `~/labs/docker/m6` dentro del proyecto **Pila contenerizada de Tienda Aurora** para dar el siguiente paso lógico: **Seguridad en contenedores: sin root, capabilities, solo lectura y CVEs**.

## Aprende construyendo

### Tema 1: Mínimo privilegio en runtime: `USER` sin root, `--cap-drop=ALL` y `--read-only` · Experto · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- crear y activar un usuario no privilegiado (`UID >= 1000`) en tu `Dockerfile`;
- eliminar todas las capacidades privilegiadas del kernel Linux (`--cap-drop=ALL`) y bloquear escaladas (`no-new-privileges`);
- arrancar contenedores con sistema de archivos raíz inmutable (`--read-only`) montando RAM temporal (`--tmpfs`) únicamente en rutas que requieren escritura temporal.

> **Antes de seguir:** Si no escribes `USER ...` en tu `Dockerfile` ni pasas `--user`, tu servidor web dentro del contenedor corre como `root` (`UID 0`) con capacidad para modificar cualquier binario instalado en el contenedor si sufre una vulnerabilidad.

> **Problema real:** Un atacante explota una falla en una librería de subida o plantillas de tu API dentro del contenedor: al estar corriendo como `root` y tener el disco grabable, descarga un script malicioso a `/tmp`, sobrescribe `/usr/local/bin` y abre un túnel persistente hacia tu red privada.

> **Modelo mental:** Endurecer un contenedor aplica **cuatro candados concéntricos** (*defensa en profundidad*):
> 1. **`USER nonroot`:** Si comprometen el proceso, solo tiene permisos limitados dentro del contenedor.
> 2. **`--cap-drop=ALL`:** Retira al proceso todos los poderes especiales del kernel Linux (como abrir sockets crudos, montar discos o cambiar ownership).
> 3. **`--read-only` + `--tmpfs /tmp:noexec`:** Hace imposible escribir binarios ejecutables nuevos en el sistema de archivos del contenedor.
> 4. **`no-new-privileges`:** Bloquea que binarios con bit *setuid* escalen permisos.

#### Cómo funciona

```mermaid
flowchart LR
  App["Proceso app en ejecución"] --> Uid["Candado 1: USER 10001 (sin root)"]
  Uid --> Cap["Candado 2: --cap-drop=ALL + no-new-privileges"]
  Cap --> FS["Candado 3: --read-only + tmpfs /tmp:rw,noexec,nosuid"]
```

1. **Puertos sin root (`>= 1024`):** Como usuario no-root, escucha en el puerto `8080` o `3000` (los puertos `< 1024` requieren privilegios especiales) y mapea `-p 80:8080` externamente si hace falta.
2. **`--read-only` práctico:** Si NGINX o Node necesita archivos PID o caché efímera en `/tmp` o `/var/cache/nginx`, dale exactamente esos puntos con `--tmpfs ...:rw,noexec,nosuid,size=64m`.

#### Glosario del tema
- **Linux Capabilities:** Privilegios granulares en que Linux divide el poder absoluto de `root` (`NET_RAW`, `SYS_ADMIN`, etc.); eliminar todas con `ALL` reduce drásticamente el radio de ataque.
- **Rootfs de solo lectura (`--read-only`):** Modo de ejecución donde toda la imagen base montada en `/` es inmutable en tiempo de ejecución excepto los volúmenes o `tmpfs` declarados explícitamente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pila contenerizada de Tienda Aurora** · Carpeta `~/labs/docker/m6` · Archivo/entorno `compose.yaml` · Estado previo: arrancas limpio en `~/labs/docker/m6` tras completar la preparación inicial del capítulo · Ejecución: `docker run --rm \`.

Verifica cómo falla cualquier intento de modificar `/etc` o ejecutar desde `/tmp` en un contenedor endurecido real:

```bash
docker run --rm \
  --user 10001:10001 \
  --read-only \
  --tmpfs /tmp:rw,noexec,nosuid,size=32m \
  --cap-drop=ALL \
  --security-opt=no-new-privileges:true \
  alpine:3.20 sh -c 'id && (touch /etc/hack 2>&1 || echo "Rootfs bloqueado OK")'
```

> **Salida esperada:** Imprime `uid=10001 gid=10001` seguido de `touch: /etc/hack: Read-only file system` y `Rootfs bloqueado OK`.

> **Trampa común:** Poner `USER appuser` en el `Dockerfile` pero intentar abrir el puerto `80` dentro del contenedor o olvidar dar propiedad `chown -R appuser /app/logs`, haciendo que el contenedor aborte instantáneamente con `Permission denied` en producción.

> **Si algo falla:**
> - **Tu app falla con `--read-only` al escribir temporales o sockets:** Añade `--tmpfs /tmp:rw,noexec,nosuid` (y si tu app escribe en otra carpeta específica como `/app/cache`, declárala explícitamente como `tmpfs` o volumen).

> **Dudas frecuentes:**
> - *¿Puedo declarar estas opciones directamente en `compose.yaml` sin recordar las banderas largas?* Sí: Compose soporta `read_only: true`, `cap_drop: [ALL]`, `security_opt: [no-new-privileges:true]` y `user: "10001:10001"` bajo cada servicio.

#### Ejercicio verificable 1
En un contenedor ejecutado con `--read-only` y `--tmpfs /tmp:rw,noexec,nosuid`, ¿por qué incluso un atacante que logre crear un archivo en `/tmp` no podría lanzarlo como programa binario?

**Respuesta esperada:** Por noexec|porque /tmp está montado con noexec
</details>

### Tema 2: Cuotas de recursos (`memory`, `cpus`, `pids-limit`) contra agotamiento · Experto · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- proteger el servidor completo frente a fugas de memoria y *fork bombs* usando `--memory`, `--cpus` y `--pids-limit`;
- diagnosticar cuándo un contenedor murió por falta de RAM observando `OOMKilled` y exit code `137`;
- aplicar cuotas reproducibles en `compose.yaml` (`deploy.resources.limits`).

> **Antes de seguir:** Por defecto un contenedor Docker recién arrancado **no tiene límite alguno**: puede devorar el 100 % de la RAM, todos los núcleos CPU y agotar la tabla de procesos del servidor entero.

> **Problema real:** Un servicio secundario con una fuga de memoria (o un bucle recursivo creando subprocesos) comparte el mismo servidor con tu API principal y tu PostgreSQL; sin límites declarados, el sistema operativo entra en pánico de memoria (*OOM*) y el *OOM Killer* del kernel termina matando a PostgreSQL por sorpresa en vez del servicio culpable.

> **Modelo mental:** Poner límites (`--memory=256m`, `--cpus=1.0`, `--pids-limit=100`) es construir **mamparos estancos en un barco**: si un compartimento se inunda por una fuga, ese contenedor concreto queda contenido y detenido limpio sin hundir los compartimentos vecinos del resto del servidor.

#### Cómo funciona

```mermaid
flowchart LR
  Run["Contenedor con --memory=128m --pids-limit=50"] --> Guard{"Kernel cgroups v2 vigila"}
  Guard -->|"Supera 128 MB de RAM"| OOM["OOMKilled=true (Exit 137) -> solo cae ese contenedor"]
  Guard -->|"Intenta crear >50 procesos"| ForkBlock["EAGAIN Resource unavailable -> host intacto"]
```

1. **Protección de RAM (`--memory` + `--memory-swap`):** Si omites `--memory-swap`, Docker permite por defecto el doble en swap ocultando fugas hasta degradar el disco; igualar `--memory-swap=256m` a `--memory=256m` fija un tope estricto sin swap extra.
2. **Protección anti-fork (`--pids-limit=100`):** Detiene en seco scripts rotos que lanzan cientos de subprocesos o hilos sin límite.
3. **Detección post-mortem (`Exit 137`):** `137 = 128 + 9 (SIGKILL)`; verifica `docker inspect --format '{{.State.OOMKilled}}'` para confirmar si fue RAM.

#### Glosario del tema
- **`--pids-limit`:** Cota máxima de procesos e hilos simultáneos que un contenedor puede abrir mediante `cgroups`, previniendo ataques *fork bomb*.
- **`OOMKilled`:** Indicador booleano en el estado del contenedor que confirma que el kernel lo mató por exceder su límite `--memory`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pila contenerizada de Tienda Aurora** · Carpeta `~/labs/docker/m6` · Archivo/entorno `compose.yaml` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/docker/m6` · Ejecución: `docker inspect --format 'ExitCode={{.State.ExitCode}} OOMKilled={{.State.OOMKilled}}' cap-test`.

Ejecuta un contenedor acotado con cuotas explícitas y comprueba cómo se inspecciona su estado `OOMKilled`:

```bash
docker run --name cap-test --memory=64m --memory-swap=64m --cpus="0.5" --pids-limit=32 alpine:3.20 echo "cuotas aplicadas"
docker inspect --format 'ExitCode={{.State.ExitCode}} OOMKilled={{.State.OOMKilled}}' cap-test
docker rm cap-test
```

> **Salida esperada:** Imprime `cuotas aplicadas` seguido de `ExitCode=0 OOMKilled=false`.

> **Trampa común:** Asignar un límite de CPU absurdamente diminuto (`--cpus="0.05"`) a una app Java/Node en el arranque: la máquina virtual JIT necesita ráfagas cortas al iniciar, provocando arranques lentísimos de 40 segundos por estrangulamiento (*CPU throttling*) aunque el servidor esté ocioso.

> **Si algo falla:**
> - **Tu contenedor termina silenciosamente con código `137`:** Inspecciona `OOMKilled` con el formato mostrado arriba; si marca `true`, sube `--memory` o busca qué objeto/buffer en tu código retiene RAM sin liberarse.

> **Dudas frecuentes:**
> - *En `compose.yaml` moderno sin Swarm, ¿`deploy.resources.limits` funciona con `docker compose up`?* Sí: `docker compose` (v2+) respeta `deploy.resources.limits.cpus` y `deploy.resources.limits.memory` y `pids_limit: 100` al arrancar contenedores locales.

#### Ejercicio verificable 2
Si un contenedor cae inesperadamente con código de salida `137`, ¿qué campo dentro de `.State` en `docker inspect` debes consultar para confirmar si superó el límite de RAM?

**Respuesta esperada:** OOMKilled|.State.OOMKilled
</details>

### Tema 3: Escaneo de vulnerabilidades (CVEs) y generación de SBOM con Trivy · Experto · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- generar un **SBOM** (*Software Bill of Materials*) en formato CycloneDX/SPDX antes de publicar una imagen;
- escanear paquetes del SO y librerías del proyecto (`package-lock.json`, `pom.xml`, `go.sum`) con **Trivy** ejecutado también vía Docker;
- configurar una puerta de calidad en CI (`--exit-code 1`) centrada en vulnerabilidades críticas con parche disponible (`--ignore-unfixed`).

> **Antes de seguir:** Publicar una imagen que arranca bien no significa que sea segura; puede traer OpenSSL, curl o una librería npm con decenas de vulnerabilidades críticas ya corregidas en versiones más recientes.

> **Problema real:** Un equipo tarda 3 semanas en auditar manualmente qué contenedores llevan una versión vulnerable tras publicarse un CVE crítico como OpenSSL o xz; además, su pipeline de CI aprueba imágenes con 18 CVEs `CRITICAL` parcheables simplemente porque los tests unitarios pasan en verde.

> **Modelo mental:** Antes de entregar cualquier alimento empaquetado imprimes la **tabla de ingredientes (SBOM)** y pasas un **inspector sanitario (Trivy)** que compara cada ingrediente contra la base pública de alertas sanitarias (`CVE`). Y usas `--ignore-unfixed` para concentrarte primero en vulnerabilidades donde **sí existe parche actualizable**.

#### Cómo funciona

```mermaid
flowchart LR
  Img["Imagen construida mi-app:1.0"] --> Trivy["Trivy scan (via docker run aquasec/trivy)"]
  Trivy -->|"--format cyclonedx"| SBOM["Inventario SBOM (.json auditable)"]
  Trivy -->|"--severity CRITICAL,HIGH --ignore-unfixed --exit-code 1"| Gate{"¿CVEs corregibles?"}
  Gate -->|"0 hallazgos"| Ok["Aprobado para push / deploy"]
  Gate -->|"Hallazgos"| Block["Bloquea pipeline hasta actualizar base/deps"]
```

1. **Cero instalación local si no quieres:** Corres `aquasec/trivy` dentro del propio Docker montando `/var/run/docker.sock` únicamente para escanear imágenes locales.
2. **SBOM obligatorio:** Con `--format cyclonedx` generas en segundos el árbol completo de dependencias del sistema y lenguaje.
3. **Política accionable:** Filtra `--severity CRITICAL,HIGH --ignore-unfixed` para evitar falsos bloqueos por vulnerabilidades que ningún proveedor ha parcheado aún, enfocándote en lo que sí puedes actualizar hoy.

#### Glosario del tema
- **CVE (*Common Vulnerabilities and Exposures*):** Identificador público estándar de una vulnerabilidad de seguridad documentada junto a su severidad (`CRITICAL`, `HIGH`, `MEDIUM`, `LOW`).
- **SBOM (*Software Bill of Materials*):** Documento legible por máquina (CycloneDX o SPDX) que lista todos los componentes, versiones y licencias presentes dentro de una imagen.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pila contenerizada de Tienda Aurora** · Carpeta `~/labs/docker/m6` · Archivo/entorno `package-lock.json` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/docker/m6` · Ejecución: `docker pull -q alpine:3.20`.

Ejecuta Trivy en un contenedor efímero (sin instalar nada en tu máquina) sobre `alpine:3.20` para generar tanto su reporte de CVEs como su SBOM CycloneDX:

```bash
docker pull -q alpine:3.20
docker run --rm aquasec/trivy:latest image --severity CRITICAL,HIGH --ignore-unfixed alpine:3.20
docker run --rm aquasec/trivy:latest image --format cyclonedx --output - alpine:3.20 | head -n 20
```

> **Salida esperada:** El primer comando imprime una tabla limpia mostrando paquetes analizados y `Total: 0 (HIGH: 0, CRITICAL: 0)` (o el detalle exacto si hubiera algún CVE nuevo); el segundo imprime los primeros metadatos JSON del inventario `CycloneDX`.

> **Trampa común:** Escanear la imagen base un lunes, guardarla como buena y no volver a escanear jamás aunque pasen 6 meses. Las imágenes no cambian, pero **cada semana aparecen nuevos CVEs** sobre versiones congeladas: programa escaneos semanales o reconstruye en CI contra la base actualizada.

> **Si algo falla:**
> - **Trivy no encuentra una imagen local recién construida:** Si corriste `trivy` dentro de otro contenedor sin montarle el socket (`-v /var/run/docker.sock:/var/run/docker.sock`), solo ve registros remotos. O pasa el tar (`docker save img > img.tar` + `trivy image --input /img.tar`) o monta el socket con `:ro`.

> **Dudas frecuentes:**
> - *¿Docker trae ya algún escáner incluido?* `docker scout quickview` en Docker Desktop también realiza análisis rápido; `Trivy` destaca por ser 100 % open-source, rápido y estándar en pipelines GitHub Actions / GitLab CI.

#### Ejercicio verificable 3
Al ejecutar Trivy en CI/CD para bloquear únicamente las vulnerabilidades graves que **ya cuentan con versión corregida publicada**, ¿qué bandera se combina con `--exit-code 1`?

**Respuesta esperada:** --ignore-unfixed
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra el bloque de seguridad endureciendo un servicio completo:
1. Escribe un `compose.secure.yaml` con `user: "10001:10001"`, `read_only: true`, `tmpfs: [/tmp:rw,noexec,nosuid]`, `cap_drop: [ALL]`, `pids_limit: 64` y límite de memoria `128m`.
2. Comprueba que un intento de escritura fuera de `/tmp` falla por sistema de solo lectura.
3. Genera un SBOM CycloneDX y escanea la imagen con Trivy verificando 0 vulnerabilidades `CRITICAL` parcheables.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Servicio Compose endurecido sin root ni capacidades extras acompañado de reporte SBOM limpio* en `~/labs/docker/m6`. En el [Módulo 7: Buildx, PID 1 y Producción](/curso/docker/7) tomarás exactamente esta base para construir **Producción avanzada: buildx multi-arch, firma, señales PID 1 y operación**.
