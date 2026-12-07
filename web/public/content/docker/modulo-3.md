# Módulo 3: Persistencia de datos: volúmenes nombrados, bind mounts y tmpfs

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Persistencia de datos: volúmenes nombrados, bind mounts y tmpfs**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Por qué el disco del contenedor es efímero y cómo crear un volumen nombrado**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Persistencia de datos: volúmenes nombrados, bind mounts y tmpfs**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Un contenedor no es una máquina virtual completa: es un proceso aislado del kernel Linux mediante **namespaces** (visibilidad de procesos, red, archivos) y **cgroups** (límites de CPU y memoria), construido desde un sistema de archivos por **capas inmutables en caché**. Ordenar capas de menor a mayor frecuencia de cambio y usar imágenes mínimas define calidad y seguridad. En este módulo aplicas exactamente ese principio al trabajar con **Persistencia de datos: volúmenes nombrados, bind mounts y tmpfs**.

**Ficha conceptual (las 5 preguntas clave para Persistencia de datos: volúmenes nombrados, bind mounts y tmpfs):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Persistencia de datos: volúmenes nombrados, bind mounts y tmpfs** dentro de `docker`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Persistencia de datos: volúmenes nombrados, bind mounts y tmpfs** en proyectos de docker. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `docker`. |
| **Por qué se aplica aquí** | Porque dominar **Persistencia de datos: volúmenes nombrados, bind mounts y tmpfs** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Persistencia de datos: volúmenes nombrados, bind mounts y tmpfs**. |


### Tema 1: Por qué el disco del contenedor es efímero y cómo crear un volumen nombrado · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear el volumen `aurora-data`: `docker volume create aurora-data`
- escribir un archivo desde un contenedor efímero `--rm`: Luego el contenedor se borra
- leer el mismo archivo desde un segundo contenedor nuevo: Demuestras persistencia real

**Problema real:** Un equipo despliega PostgreSQL en Docker sin volumen y al actualizar la imagen pierde toda la base de datos de clientes.

**Modelo mental:** El disco interno del contenedor es una pizarra borrable; un **volumen nombrado** es un disco duro externo enchufado por USB que sobrevive aunque cambies el contenedor entero.

#### Cómo funciona

```mermaid
flowchart LR
  C1["Contenedor v1"] -->|"monta /data"| Vol["Volumen aurora-data (persistente)"]
  C2["Contenedor v2"] -->|"monta /data"| Vol
```

1. **Crear el volumen `aurora-data`:** `docker volume create aurora-data`.
2. **Escribir un archivo desde un contenedor efímero `--rm`:** Luego el contenedor se borra.
3. **Leer el mismo archivo desde un segundo contenedor nuevo:** Demuestras persistencia real.

#### Conceptos clave
- **Volumen nombrado:** Almacenamiento gestionado por Docker fuera del ciclo de vida del contenedor, ideal para bases de datos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `06_volumen_persistente.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
docker volume create aurora-data >/dev/null
docker run --rm -v aurora-data:/data alpine:3.20 sh -c 'echo "Pedido #1 guardado" > /data/registro.txt'
docker run --rm -v aurora-data:/data alpine:3.20 cat /data/registro.txt
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
bash 06_volumen_persistente.sh
```

El primer contenedor escribió el archivo y desapareció; el segundo contenedor nuevo encontró intacto `Pedido #1 guardado`.

**Salida esperada:**
```text
Pedido #1 guardado
```

> **Trampa común:** Ejecutar `docker volume prune` o `docker compose down -v` en producción: la bandera `-v` destruye los volúmenes y borra tu base de datos.

**Si algo falla:**
- **Permisos al montar volumen con usuario `non-root`:** Ajusta el dueño de la carpeta en el entrypoint o usa el UID correcto.

#### Ejercicio verificable 1
¿Qué ocurre con los datos guardados en un volumen nombrado cuando eliminas el contenedor con `docker rm`?

**Respuesta esperada:** Permanecen intactos en el volumen para que un contenedor nuevo pueda volver a montarlos

</details>

### Tema 2: Bind mounts para desarrollo en vivo y bandera :ro (solo lectura) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- montar `./app` en modo solo lectura (`:ro`): Protege tus archivos locales de escrituras accidentales
- distinguir bind mount (desarrollo/configs) vs volumen nombrado (bases de datos/producción): Cada tipo tiene su propósito claro
- verificar lectura directa del código local: Confirma que el contenedor ve `server.mjs` sin reconstruir

**Problema real:** Un contenedor en desarrollo modifica accidentalmente archivos de configuración del anfitrión porque el bind mount tenía permiso de escritura.

**Modelo mental:** Un **bind mount** comparte una carpeta exacta de tu computadora con el contenedor; añadir `:ro` (*read-only*) le pone un cristal protector para que el contenedor solo pueda leerla.

#### Cómo funciona

```mermaid
flowchart LR
  Host["./app (tu editor)"] -->|"-v $(pwd)/app:/app:ro"| C["Contenedor solo lectura"]
```

1. **Montar `./app` en modo solo lectura (`:ro`):** Protege tus archivos locales de escrituras accidentales.
2. **Distinguir bind mount (desarrollo/configs) vs volumen nombrado (bases de datos/producción):** Cada tipo tiene su propósito claro.
3. **Verificar lectura directa del código local:** Confirma que el contenedor ve `server.mjs` sin reconstruir.

#### Conceptos clave
- **Bind mount:** Montaje directo de una ruta específica del sistema anfitrión dentro del contenedor.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `07_bind_mount.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
docker run --rm -v "$(pwd)/app:/app:ro" alpine:3.20 ls -1 /app
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
bash 07_bind_mount.sh
```

El contenedor lee directamente los archivos de `./app` en modo solo lectura (`:ro`).

**Salida esperada:**
```text
Dockerfile
Dockerfile.multistage
package.json
server.mjs
```

> **Trampa común:** Montar `.:/app` en desarrollo pisando el `node_modules` compilado dentro de la imagen (solución: añadir volumen anónimo `-v /app/node_modules`).

**Si algo falla:**
- **En Windows PowerShell:** Sustituye `$(pwd)` por `${PWD}`.

#### Ejercicio verificable 2
¿Qué garantiza añadir `:ro` al final de un montaje `-v ./config:/etc/app:ro`?

**Respuesta esperada:** Que el contenedor solo tiene permiso de lectura sobre esos archivos y no puede modificarlos ni borrarlos

</details>

### Tema 3: Backup y restauración reproducible de un volumen Docker · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear carpeta `backups/`: Mantiene tus respaldos organizados dentro de `~/labs/docker/aurora-ops`
- respaldar `aurora-data` con un contenedor auxiliar `alpine`: Funciona igual en macOS, Linux y Windows
- listar el contenido del `.tar.gz` para comprobarlo: Verifica que `registro.txt` está dentro del archivo

**Problema real:** Se migra de servidor y nadie sabe dónde guarda Docker físicamente los archivos del volumen.

**Modelo mental:** Lanzas un contenedor temporal `alpine` que monta el volumen `aurora-data` y tu carpeta local `./backups`, comprime `/data` en un `.tar.gz` y sale limpio.

#### Cómo funciona

```mermaid
flowchart LR
  Vol["Volumen aurora-data"] -->|"tar -czf"| File["backups/aurora-data.tar.gz"]
```

1. **Crear carpeta `backups/`:** Mantiene tus respaldos organizados dentro de `~/labs/docker/aurora-ops`.
2. **Respaldar `aurora-data` con un contenedor auxiliar `alpine`:** Funciona igual en macOS, Linux y Windows.
3. **Listar el contenido del `.tar.gz` para comprobarlo:** Verifica que `registro.txt` está dentro del archivo.

#### Conceptos clave
- **Contenedor auxiliar de backup:** Contenedor efímero `--rm` que monta un volumen en solo lectura para empaquetarlo sin depender de rutas internas del daemon.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `08_backup_volumen.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
mkdir -p backups
docker run --rm -v aurora-data:/data:ro -v "$(pwd)/backups:/backup" alpine:3.20 tar -czf /backup/aurora-data.tar.gz -C /data .
tar -tzf backups/aurora-data.tar.gz
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
bash 08_backup_volumen.sh
```

Comprimiste el volumen montado en modo solo lectura y verificaste su contenido real con `tar -tzf`.

**Salida esperada:**
```text
./
./registro.txt
```

**Trampa común:** Respaldar un volumen de PostgreSQL en vivo solo con `tar` mientras hay escrituras: para bases SQL usa `pg_dump` dentro del contenedor de Postgres para consistencia transaccional.

**Si algo falla:**
- **Restaurar en otro servidor:** Crea el volumen destino y corre `tar -xzf /backup/aurora-data.tar.gz -C /data`.

#### Ejercicio verificable 3
Para una base de datos PostgreSQL activa en un volumen Docker, ¿por qué conviene usar `pg_dump` antes que copiar archivos crudos con `tar`?

**Respuesta esperada:** Porque pg_dump genera un respaldo transaccionalmente consistente sin riesgo de copiar archivos de disco a medio escribir

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Por qué el disco del contenedor es efímero y cómo crear un volumen nombrado**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Persistencia de datos: volúmenes nombrados, bind mounts y tmpfs** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un `Dockerfile` usa `FROM node:latest` y dos meses después el build falla sin haber tocado el código. ¿Por qué fijar la versión exacta y el digest evita builds irreproducibles?

#### Procedimiento recomendado antes de programar (Persistencia de datos: volúmenes nombrados, bind mounts y tmpfs)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Persistencia de datos: volúmenes nombrados, bind mounts y tmpfs** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Persistencia de datos: volúmenes nombrados, bind mounts y tmpfs** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Persistencia de datos: volúmenes nombrados, bind mounts y tmpfs** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Persistencia de datos: volúmenes nombrados, bind mounts y tmpfs** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Persistencia de datos: volúmenes nombrados, bind mounts y tmpfs** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Persistencia de datos: volúmenes nombrados, bind mounts y tmpfs** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 2](/curso/docker/2) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 4](/curso/docker/4).
