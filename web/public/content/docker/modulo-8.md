# Módulo 8: Seguridad en contenedores: usuario non-root, capabilities, solo lectura y escaneo

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Seguridad en contenedores: usuario non-root, capabilities, solo lectura y escaneo**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Correr sin root, eliminar capabilities (--cap-drop=ALL) y --read-only**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Seguridad en contenedores: usuario non-root, capabilities, solo lectura y escaneo**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Un contenedor no es una máquina virtual completa: es un proceso aislado del kernel Linux mediante **namespaces** (visibilidad de procesos, red, archivos) y **cgroups** (límites de CPU y memoria), construido desde un sistema de archivos por **capas inmutables en caché**. Ordenar capas de menor a mayor frecuencia de cambio y usar imágenes mínimas define calidad y seguridad. En este módulo aplicas exactamente ese principio al trabajar con **Seguridad en contenedores: usuario non-root, capabilities, solo lectura y escaneo**.

**Ficha conceptual (las 5 preguntas clave para Seguridad en contenedores: usuario non-root, capabilities, solo lectura y escaneo):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Seguridad en contenedores: usuario non-root, capabilities, solo lectura y escaneo** dentro de `docker`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Seguridad en contenedores: usuario non-root, capabilities, solo lectura y escaneo** en proyectos de docker. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `docker`. |
| **Por qué se aplica aquí** | Porque dominar **Seguridad en contenedores: usuario non-root, capabilities, solo lectura y escaneo** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Seguridad en contenedores: usuario non-root, capabilities, solo lectura y escaneo**. |


### Tema 1: Correr sin root, eliminar capabilities (--cap-drop=ALL) y --read-only · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- comprobar con `id` que `aurora/api:2.0` corre como usuario `node` (uid 1000, no 0): Primer candado verificado
- ejecutar con `--read-only --cap-drop=all --security-opt=no-new-privileges:true`: Cero escrituras en el sistema de archivos raíz
- si tu app necesita escribir temporales, montar `--tmpfs /tmp:size=32m`: Solo `/tmp` en RAM queda escribible

**Problema real:** Una vulnerabilidad en una librería permite escribir archivos en `/usr/bin` dentro del contenedor o escalar privilegios.

**Modelo mental:** Endurecer un contenedor es aplicar 4 candados simples: `USER non-root` + `--read-only` + `--cap-drop=ALL` + `--security-opt=no-new-privileges:true`.

#### Cómo funciona

```mermaid
flowchart LR
  Hard["USER node + --read-only + --cap-drop=ALL + no-new-privileges"] --> Safe["Superficie de ataque mínima"]
```

1. **Comprobar con `id` que `aurora/api:2.0` corre como usuario `node` (UID 1000, no 0):** Primer candado verificado.
2. **Ejecutar con `--read-only --cap-drop=ALL --security-opt=no-new-privileges:true`:** Cero escrituras en el sistema de archivos raíz.
3. **Si tu app necesita escribir temporales, montar `--tmpfs /tmp:size=32m`:** Solo `/tmp` en RAM queda escribible.

#### Conceptos clave
- **Linux Capabilities:** Permisos granulares del kernel divididos desde `root` (ej. `NET_RAW`, `SYS_ADMIN`); con `cap-drop=ALL` los retiras todos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
uid=1000(node) gid=1000(node)...
Endurecido OK
```

> **Trampa común:** Montar `/var/run/docker.sock` dentro de un contenedor de aplicación: equivale a entregar acceso `root` total sobre el servidor anfitrión.

**Si algo falla:**
- **La app falla con `EROFS: read-only file system`:** Descubre qué directorio temporal intenta escribir y añade solo ese directorio como `--tmpfs`.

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

**Problema real:** Se publica una imagen basada en un Debian viejo de hace 3 años con 120 CVEs críticos sin que nadie lo note.

**Modelo mental:** Un escáner como **Trivy** o **Docker Scout** revisa cada paquete del sistema operativo y de tu app contra bases de datos CVE y genera un **SBOM** (lista de ingredientes) en segundos.

#### Cómo funciona

```mermaid
flowchart LR
  Img["aurora/api:2.0"] --> Scan["Trivy / Docker Scout"] -->|"0 CRITICAL"| Push["Publicar en Registry"]
```

1. **Mantener imágenes base actualizadas y minimalistas (`alpine` / `distroless`):** Menos paquetes instalados = menos CVEs.
2. **Fijar puerta de calidad en CI (`--severity CRITICAL --exit-code 1`):** Impide subir imágenes vulnerables.
3. **Generar SBOM en formato SPDX o CycloneDX:** Permite auditar en segundos ante un nuevo Zero-Day.

#### Conceptos clave
- **CVE:** Identificador estándar público de una vulnerabilidad de seguridad conocida.
- **SBOM:** Lista completa verificable de todos los componentes de software presentes dentro de una imagen.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Puerta de seguridad documentada
```

> **Trampa común:** Reconstruir la imagen solo una vez al año: aunque no cambies tu código, reconstruye periódicamente para recibir parches de seguridad de Alpine/Node.

**Si algo falla:**
- **Muchos falsos positivos en imágenes enormes:** Cambia de `node:22` (Debian completo, ~1 GB) a `node:22-alpine` (~130 MB) o Distroless.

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

**Problema real:** Alguien asume que un contenedor tiene su propio kernel independiente y se sorprende cuando un parámetro de kernel del host afecta a todos los contenedores.

**Modelo mental:** Un contenedor es un proceso Linux normal dentro de 6 cajas de espejos (**Namespaces**): su propia lista de procesos (`pid`), su propia red (`net`), sus propios montajes (`mnt`), usuarios (`user`), hostname (`uts`) e IPC.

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

#### Conceptos clave
- **Namespaces de Linux:** Mecanismo del kernel que aísla vistas de procesos, red, montajes y usuarios para cada contenedor.
- **OverlayFS:** Sistema de archivos por capas que apila capas de solo lectura de la imagen debajo de una fina capa escribible por contenedor.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Kernel=6.x | StorageDriver=overlay2 | CgroupVersion=2
```

**Trampa común:** Tratar un contenedor mal configurado (`--privileged`) como si fuera una máquina virtual aislada para ejecutar código no confiable de terceros.

**Si algo falla:**
- **Para cargas multi-tenant hostiles:** Se añaden sandboxes de aislamiento fuerte como gVisor (`runsc`) o Kata Containers (microVMs).

#### Ejercicio verificable 3
¿Qué tres mecanismos del kernel de Linux combinan Docker y containerd para ejecutar contenedores?

**Respuesta esperada:** Namespaces (aislamiento), cgroups (límites de recursos) y un sistema de archivos por capas como OverlayFS

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Correr sin root, eliminar capabilities (--cap-drop=ALL) y --read-only**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Seguridad en contenedores: usuario non-root, capabilities, solo lectura y escaneo** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
El contenedor arranca como `root` por defecto; si un atacante explota la app dentro del contenedor, tiene privilegios elevados. ¿Qué instrucción (`USER`) mitiga este riesgo?

#### Procedimiento recomendado antes de programar (Seguridad en contenedores: usuario non-root, capabilities, solo lectura y escaneo)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Seguridad en contenedores: usuario non-root, capabilities, solo lectura y escaneo** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Seguridad en contenedores: usuario non-root, capabilities, solo lectura y escaneo** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Seguridad en contenedores: usuario non-root, capabilities, solo lectura y escaneo** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Seguridad en contenedores: usuario non-root, capabilities, solo lectura y escaneo** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Seguridad en contenedores: usuario non-root, capabilities, solo lectura y escaneo** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Seguridad en contenedores: usuario non-root, capabilities, solo lectura y escaneo** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 7](/curso/docker/7) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 9](/curso/docker/9).
