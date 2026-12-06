# Módulo 8: Seguridad en contenedores: usuario non-root, capabilities, solo lectura y escaneo

> **De dónde venimos:** En el [Módulo 7: Depuración y recursos](/curso/docker/7) dejaste listo en `~/labs/docker/aurora-ops`: *Políticas de límites CPU/RAM y rotación de logs configuradas en compose.recursos.yaml*. Seguimos trabajando dentro de **la misma carpeta `~/labs/docker/aurora-ops`** de **Tienda Aurora Ops (aurora-ops)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Seguridad en contenedores: usuario non-root, capabilities, solo lectura y escaneo**.

## Aprende construyendo

### Tema 1: Correr sin root, eliminar capabilities (--cap-drop=ALL) y --read-only · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- comprobar con `id` que `aurora/api:2.0` corre como usuario `node` (uid 1000, no 0): Primer candado verificado
- ejecutar con `--read-only --cap-drop=all --security-opt=no-new-privileges:true`: Cero escrituras en el sistema de archivos raíz
- si tu app necesita escribir temporales, montar `--tmpfs /tmp:size=32m`: Solo `/tmp` en RAM queda escribible

> **Antes de empezar:** Por defecto un contenedor corre como `root` y recibe varias capacidades privilegiadas del kernel Linux que tu API web jamás necesita.

> **Problema real:** Una vulnerabilidad en una librería permite escribir archivos en `/usr/bin` dentro del contenedor o escalar privilegios.

> **Modelo mental:** Endurecer un contenedor es aplicar 4 candados simples: `USER non-root` + `--read-only` + `--cap-drop=ALL` + `--security-opt=no-new-privileges:true`.

#### Cómo funciona

```mermaid
flowchart LR
  Hard["USER node + --read-only + --cap-drop=ALL + no-new-privileges"] --> Safe["Superficie de ataque mínima"]
```

1. **Comprobar con `id` que `aurora/api:2.0` corre como usuario `node` (UID 1000, no 0):** Primer candado verificado.
2. **Ejecutar con `--read-only --cap-drop=ALL --security-opt=no-new-privileges:true`:** Cero escrituras en el sistema de archivos raíz.
3. **Si tu app necesita escribir temporales, montar `--tmpfs /tmp:size=32m`:** Solo `/tmp` en RAM queda escribible.

#### Glosario del tema
- **Linux Capabilities:** Permisos granulares del kernel divididos desde `root` (ej. `NET_RAW`, `SYS_ADMIN`); con `cap-drop=ALL` los retiras todos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Ops (aurora-ops)** · Carpeta única `~/labs/docker/aurora-ops` · Archivo que creas o editas ahora: `15_contenedor_endurecido.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/docker/aurora-ops`: `app/Dockerfile.multistage` · Comando para probarlo: `bash 15_contenedor_endurecido.sh`.

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `15_contenedor_endurecido.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
docker run --rm --read-only --cap-drop=ALL --security-opt=no-new-privileges:true \
  aurora/api:2.0 sh -c 'id && node -e "console.log(\"Endurecido OK\")"'
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
bash 15_contenedor_endurecido.sh
```

Confirmas `uid=1000(node)` corriendo sin ninguna capability, sin poder escalar privilegios y con sistema de archivos inmutable.

> **Salida esperada:**
> ```text
> uid=1000(node) gid=1000(node)...
> Endurecido OK
> ```

> **Trampa común:** Montar `/var/run/docker.sock` dentro de un contenedor de aplicación: equivale a entregar acceso `root` total sobre el servidor anfitrión.

> **Si algo falla:**
> - **La app falla con `EROFS: read-only file system`:** Descubre qué directorio temporal intenta escribir y añade solo ese directorio como `--tmpfs`.

> **Dudas frecuentes:**
> - *¿Puedo usar puertos `<1024` como `80` sin root?* En contenedores usa siempre puertos altos (`3000`, `8080`) y mapea `-p 80:3000` afuera.

#### Ejercicio verificable 1
¿Qué riesgo crítico implica montar `/var/run/docker.sock` dentro de un contenedor de aplicación web?

**Respuesta esperada:** Otorga control total sobre el daemon Docker del anfitrión, equivalente a privilegios de root en la máquina host

</details>

### Tema 2: Escaneo de vulnerabilidades (CVE) y SBOM antes de publicar · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- mantener imágenes base actualizadas y minimalistas (`alpine` / `distroless`): Menos paquetes instalados = menos CVEs
- fijar puerta de calidad en ci (`--severity critical --exit-code 1`): Impide subir imágenes vulnerables
- generar sbom en formato spdx o cyclonedx: Permite auditar en segundos ante un nuevo Zero-Day

> **Antes de empezar:** Tu código puede estar limpio, pero una librería de sistema antigua en la imagen base puede tener una vulnerabilidad crítica (CVE) conocida.

> **Problema real:** Se publica una imagen basada en un Debian viejo de hace 3 años con 120 CVEs críticos sin que nadie lo note.

> **Modelo mental:** Un escáner como **Trivy** o **Docker Scout** revisa cada paquete del sistema operativo y de tu app contra bases de datos CVE y genera un **SBOM** (lista de ingredientes) en segundos.

#### Cómo funciona

```mermaid
flowchart LR
  Img["aurora/api:2.0"] --> Scan["Trivy / Docker Scout"] -->|"0 CRITICAL"| Push["Publicar en Registry"]
```

1. **Mantener imágenes base actualizadas y minimalistas (`alpine` / `distroless`):** Menos paquetes instalados = menos CVEs.
2. **Fijar puerta de calidad en CI (`--severity CRITICAL --exit-code 1`):** Impide subir imágenes vulnerables.
3. **Generar SBOM en formato SPDX o CycloneDX:** Permite auditar en segundos ante un nuevo Zero-Day.

#### Glosario del tema
- **CVE:** Identificador estándar público de una vulnerabilidad de seguridad conocida.
- **SBOM:** Lista completa verificable de todos los componentes de software presentes dentro de una imagen.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Ops (aurora-ops)** · Carpeta única `~/labs/docker/aurora-ops` · Archivo que creas o editas ahora: `16_checklist_seguridad.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/docker/aurora-ops`: `15_contenedor_endurecido.sh` · Comando para probarlo: `test -f 16_checklist_seguridad.md && echo "Puerta de seguridad documentada"`.

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `16_checklist_seguridad.md`:

```markdown
# Puerta de seguridad de imágenes — aurora-ops
1. Imagen base oficial mínima con versión fija (`node:22-alpine`).
2. Usuario no-root (`USER node`) y `--cap-drop=ALL`.
3. Cero secretos en `Dockerfile` o `ENV`; usar `/run/secrets/`.
4. Escaneo en CI: `trivy image --severity HIGH,CRITICAL --exit-code 1 aurora/api:2.0`.
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
test -f 16_checklist_seguridad.md && echo "Puerta de seguridad documentada"
```

Convertir el escaneo en un paso automático de CI asegura que ninguna imagen insegura llegue al registro.

> **Salida esperada:**
> ```text
> Puerta de seguridad documentada
> ```

> **Trampa común:** Reconstruir la imagen solo una vez al año: aunque no cambies tu código, reconstruye periódicamente para recibir parches de seguridad de Alpine/Node.

> **Si algo falla:**
> - **Muchos falsos positivos en imágenes enormes:** Cambia de `node:22` (Debian completo, ~1 GB) a `node:22-alpine` (~130 MB) o Distroless.

> **Dudas frecuentes:**
> - *¿Cómo firmo criptográficamente mis imágenes?* Con `cosign` (Sigstore) integrado en GitHub Actions y verificación en Kubernetes.

#### Ejercicio verificable 2
¿Por qué usar imágenes base mínimas (como Alpine o Distroless) reduce drásticamente el número de vulnerabilidades CVE?

**Respuesta esperada:** Porque eliminan cientos de utilidades y librerías del sistema operativo innecesarias que de otro modo amplían la superficie de ataque

</details>

### Tema 3: Aislamiento por Namespaces: cómo Linux crea la ilusión de una máquina propia · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- conocer las 3 piezas del kernel detrás de docker: Namespaces + cgroups + OverlayFS
- entender por qué contenedores linux en macos/windows corren en una micro-vm linux ligera: Porque requieren un kernel Linux real
- inspeccionar el pid real en host vs contenedor: El proceso es PID 1 adentro y un PID normal afuera

> **Antes de empezar:** Para dominar Docker como maestro conviene entender que no hay magia: Docker combina **Namespaces** (qué puede ver el proceso) + **cgroups** (cuánto puede gastar) + **OverlayFS** (capas de archivos).

> **Problema real:** Alguien asume que un contenedor tiene su propio kernel independiente y se sorprende cuando un parámetro de kernel del host afecta a todos los contenedores.

> **Modelo mental:** Un contenedor es un proceso Linux normal dentro de 6 cajas de espejos (**Namespaces**): su propia lista de procesos (`pid`), su propia red (`net`), sus propios montajes (`mnt`), usuarios (`user`), hostname (`uts`) e IPC.

#### Cómo funciona

```mermaid
flowchart LR
  Proc["Proceso Linux normal"] --> NS["Namespaces (aislamiento visual)"]
  Proc --> CG["cgroups (límites CPU/RAM)"]
  Proc --> FS["OverlayFS (capas imagen + capa RW)"]
```

1. **Conocer las 3 piezas del kernel detrás de Docker:** Namespaces + cgroups + OverlayFS.
2. **Entender por qué contenedores Linux en macOS/Windows corren en una micro-VM Linux ligera:** Porque requieren un kernel Linux real.
3. **Inspeccionar el PID real en host vs contenedor:** El proceso es PID 1 adentro y un PID normal afuera.

#### Glosario del tema
- **Namespaces de Linux:** Mecanismo del kernel que aísla vistas de procesos, red, montajes y usuarios para cada contenedor.
- **OverlayFS:** Sistema de archivos por capas que apila capas de solo lectura de la imagen debajo de una fina capa escribible por contenedor.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Ops (aurora-ops)** · Carpeta única `~/labs/docker/aurora-ops` · Archivo que creas o editas ahora: `17_inspeccion_runtime.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/docker/aurora-ops`: `01_verificar.sh` · Comando para probarlo: `bash 17_inspeccion_runtime.sh`.

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `17_inspeccion_runtime.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
docker info --format "Kernel={{.KernelVersion}} | StorageDriver={{.Driver}} | CgroupVersion={{.CgroupVersion}}"
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
bash 17_inspeccion_runtime.sh
```

Ves directamente el kernel Linux, el driver de almacenamiento por capas (`overlay2`) y la versión de cgroups (`2`) que sostienen tus contenedores.

> **Salida esperada:**
> ```text
> Kernel=6.x | StorageDriver=overlay2 | CgroupVersion=2
> ```

> **Trampa común:** Tratar un contenedor mal configurado (`--privileged`) como si fuera una máquina virtual aislada para ejecutar código no confiable de terceros.

> **Si algo falla:**
> - **Para cargas multi-tenant hostiles:** Se añaden sandboxes de aislamiento fuerte como gVisor (`runsc`) o Kata Containers (microVMs).

> **Dudas frecuentes:**
> - *¿Qué es OCI?* La *Open Container Initiative*, el estándar abierto que permite que una imagen construida con Docker corra idéntica en Podman, containerd o Kubernetes.

#### Ejercicio verificable 3
¿Qué tres mecanismos del kernel de Linux combinan Docker y containerd para ejecutar contenedores?

**Respuesta esperada:** Namespaces (aislamiento), cgroups (límites de recursos) y un sistema de archivos por capas como OverlayFS

</details>

> **Hacia dónde vamos:** Ya tienes listo *Contenedor endurecido con non-root, --read-only y --cap-drop=ALL verificado en aurora-ops* dentro de `~/labs/docker/aurora-ops`. En el [Módulo 9: BuildKit y multi-arch](/curso/docker/9) continuaremos sobre estos mismos archivos para avanzar a **BuildKit avanzado, caché remota y compilación multi-arquitectura (amd64/arm64)**.
