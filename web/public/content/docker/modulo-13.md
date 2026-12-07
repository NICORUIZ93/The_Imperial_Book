# Módulo 13: Proyecto final master Docker: pila Tienda Aurora completa, endurecida y verificada

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Proyecto final master Docker: pila Tienda Aurora completa, endurecida y verificada**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Ensamblaje final: compose.master.yaml con redes segmentadas, límites y healthchecks**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Proyecto final master Docker: pila Tienda Aurora completa, endurecida y verificada**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Un contenedor no es una máquina virtual completa: es un proceso aislado del kernel Linux mediante **namespaces** (visibilidad de procesos, red, archivos) y **cgroups** (límites de CPU y memoria), construido desde un sistema de archivos por **capas inmutables en caché**. Ordenar capas de menor a mayor frecuencia de cambio y usar imágenes mínimas define calidad y seguridad. En este módulo aplicas exactamente ese principio al trabajar con **Proyecto final master Docker: pila Tienda Aurora completa, endurecida y verificada**.

**Ficha conceptual (las 5 preguntas clave para Proyecto final master Docker: pila Tienda Aurora completa, endurecida y verificada):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Proyecto final master Docker: pila Tienda Aurora completa, endurecida y verificada** dentro de `docker`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Proyecto final master Docker: pila Tienda Aurora completa, endurecida y verificada** en proyectos de docker. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `docker`. |
| **Por qué se aplica aquí** | Porque dominar **Proyecto final master Docker: pila Tienda Aurora completa, endurecida y verificada** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Proyecto final master Docker: pila Tienda Aurora completa, endurecida y verificada**. |


### Tema 1: Ensamblaje final: compose.master.yaml con redes segmentadas, límites y healthchecks · Avanzado · 60 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- segmentar `red_publica` y `red_datos` (`internal: true`): PostgreSQL queda 100 % aislado del exterior
- endurecer `api` con `read_only: true`, `cap_drop: [all]` y `no-new-privileges`: Mínima superficie de ataque
- validar el archivo maestro con `docker compose -f compose.master.yaml config`: Cero errores de sintaxis

**Problema real:** Muchos repositorios tienen buenos fragmentos sueltos pero nunca un archivo maestro coherente y validado de extremo a extremo.

**Modelo mental:** `compose.master.yaml` aplica las 5 capas de producción juntas: red segmentada, usuario non-root + `read_only` + `cap_drop`, límites CPU/RAM, healthchecks y persistencia.

#### Cómo funciona

```mermaid
flowchart LR
  Ext["Cliente :8080"] --> Px["proxy (red_publica)"]
  Px --> API["api endurecida (red_publica + red_datos)"]
  API --> DB["db postgres (solo red_datos + volumen)"]
```

1. **Segmentar `red_publica` y `red_datos` (`internal: true`):** PostgreSQL queda 100 % aislado del exterior.
2. **Endurecer `api` con `read_only: true`, `cap_drop: [ALL]` y `no-new-privileges`:** Mínima superficie de ataque.
3. **Validar el archivo maestro con `docker compose -f compose.master.yaml config`:** Cero errores de sintaxis.

#### Conceptos clave
- **Arquitectura de defensa en profundidad:** Combinación de varias capas de seguridad independientes (red privada, non-root, read-only, límites y escaneo).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `compose.master.yaml`:

```yaml
services:
  proxy:
    image: nginx:1.27-alpine
    ports: ["127.0.0.1:8080:80"]
    volumes: ["./nginx/default.conf:/etc/nginx/conf.d/default.conf:ro"]
    networks: [red_publica]
    depends_on: [api]
  api:
    build:
      context: ./app
      dockerfile: Dockerfile.buildkit
    read_only: true
    cap_drop: ["ALL"]
    security_opt: ["no-new-privileges:true"]
    networks: [red_publica, red_datos]
    depends_on:
      db:
        condition: service_healthy
    deploy:
      resources:
        limits: { cpus: "0.50", memory: 256M }
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: aurora
      POSTGRES_PASSWORD_FILE: /run/secrets/db_password
      POSTGRES_DB: aurora
    secrets: [db_password]
    volumes: [pg_master:/var/lib/postgresql/data]
    networks: [red_datos]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U aurora -d aurora"]
      interval: 5s
      timeout: 3s
      retries: 10
networks:
  red_publica:
  red_datos:
    internal: true
volumes:
  pg_master:
secrets:
  db_password:
    file: ./secrets/db_password.txt
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
docker compose -f compose.master.yaml config --quiet && echo "compose.master.yaml 100% valido"
```

Observa que `compose.master.yaml` usa EXCLUSIVAMENTE archivos que creaste paso a paso (`./app/Dockerfile.buildkit`, `./nginx/default.conf`, `./secrets/db_password.txt`).

**Salida esperada:**
```text
compose.master.yaml 100% valido
```

> **Trampa común:** Poner `ports: ["5432:5432"]` en `db` en el archivo maestro anulando todo el aislamiento de `red_datos`.

**Si algo falla:**
- **Recuerda:** Nunca subas `secrets/db_password.txt` a Git; deja un ejemplo `secrets/db_password.txt.example`.

#### Ejercicio verificable 1
En `compose.master.yaml`, ¿por qué el servicio `api` pertenece tanto a `red_publica` como a `red_datos` mientras `db` pertenece solo a `red_datos`?

**Respuesta esperada:** Para que api pueda recibir tráfico del proxy y consultar a PostgreSQL, mientras la base de datos permanece completamente aislada de la red pública e internet

</details>

### Tema 2: Verificación end-to-end automatizada del stack maestro · Avanzado · 60 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- levantar con `--wait` (espera a que todos los healthchecks pasen): Bandera oro de Compose v2
- probar tráfico real entrando por el proxy nginx en `:8080`: Confirma cadena completa `Cliente -> Nginx -> API`
- apagar limpiamente en `trap exit`: Deja cero recursos colgados en tu máquina

**Problema real:** Un proyecto final que nunca se probó levantado desde cero puede fallar en el primer `up`.

**Modelo mental:** Una verificación end-to-end automática demuestra de verdad que red, proxy, API, healthcheck y PostgreSQL cooperan sin intervención manual.

#### Cómo funciona

```mermaid
flowchart LR
  Up["compose up -d --build"] --> Check["GET :8080/health -> ok:true"] --> Down["compose down limpio"]
```

1. **Levantar con `--wait` (espera a que todos los healthchecks pasen):** Bandera oro de Compose v2.
2. **Probar tráfico real entrando por el proxy Nginx en `:8080`:** Confirma cadena completa `Cliente -> Nginx -> API`.
3. **Apagar limpiamente en `trap EXIT`:** Deja cero recursos colgados en tu máquina.

#### Conceptos clave
- **`docker compose up --wait`:** Bloquea hasta que todos los servicios con healthcheck reporten estado `healthy`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `26_verificar_master.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
trap 'docker compose -f compose.master.yaml down >/dev/null 2>&1 || true' EXIT
docker compose -f compose.master.yaml up -d --build --wait
curl -sf http://127.0.0.1:8080/health
echo ""
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
bash 26_verificar_master.sh
```

El tráfico entra por Nginx (`:8080`), atraviesa la red privada hasta `api` endurecida con PostgreSQL sano detrás y devuelve `{"ok":true,"app":"aurora-ops"}`.

**Salida esperada:**
```text
{"ok":true,"app":"aurora-ops"}
```

> **Trampa común:** Usar `sleep 10` ciego en scripts de prueba en lugar de `docker compose up --wait` con healthchecks reales.

**Si algo falla:**
- **`curl` falla justo tras arrancar:** Comprueba los logs con `docker compose -f compose.master.yaml logs` antes del `down`.

#### Ejercicio verificable 2
¿Qué ventaja ofrece `docker compose up -d --wait` frente a poner un `sleep 10` manual en tus scripts de CI?

**Respuesta esperada:** Espera exactamente hasta que los healthchecks reporten estado healthy en lugar de esperar un tiempo arbitrario que puede quedarse corto o desperdiciar segundos

</details>

### Tema 3: Auditoría final de portafolio y documentación reproducible · Avanzado · 60 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- verificar que tu carpeta contiene todos los artefactos clave: Dockerfile multi-stage, `.dockerignore`, Nginx, Compose endurecido, backups y CI
- crear `readme.md` con comandos reproducibles: Incluye advertencia de crear `secrets/db_password.txt` localmente
- dejar limpio tu entorno docker: Cero contenedores colgados

**Problema real:** Un gran proyecto técnico sin `README.md` claro no comunica el nivel de ingeniería que tiene detrás.

**Modelo mental:** Un `README.md` de nivel master explica en 10 líneas qué servicios existen, qué controles de seguridad se aplicaron y cómo reproducirlo en un comando.

#### Cómo funciona

```mermaid
flowchart LR
  Repo["aurora-ops limpio"] --> Doc["README.md + compose.master.yaml + CI"] --> Port["Listo para producción y portafolio"]
```

1. **Verificar que tu carpeta contiene todos los artefactos clave:** Dockerfile multi-stage, `.dockerignore`, Nginx, Compose endurecido, backups y CI.
2. **Crear `README.md` con comandos reproducibles:** Incluye advertencia de crear `secrets/db_password.txt` localmente.
3. **Dejar limpio tu entorno Docker:** Cero contenedores colgados.

#### Conceptos clave
- **Documentación ejecutable:** README cuyos comandos exactos se pueden copiar, pegar y verificar de principio a fin.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `README.md`:

```markdown
# Tienda Aurora Ops — Docker de Cero a Master
1. Crear secreto local: `mkdir -p secrets && echo "clave-local" > secrets/db_password.txt`.
2. Ejecutar verificación integral: `bash 26_verificar_master.sh`.
3. Incluye: multi-stage BuildKit, `USER node`, `read_only`, `cap_drop: ALL`, redes segmentadas, secretos montados y CI.
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
test -f README.md && echo "Proyecto final Docker completo"
```

Completaste Docker de cero absoluto a producción endurecida en una sola carpeta viva verificable.

**Salida esperada:**
```text
Proyecto final Docker completo
```

**Trampa común:** Dejar contraseñas reales en el repositorio al subir tu proyecto de portafolio.

**Si algo falla:**
- **Siguientes cursos recomendados:** Continúa con [Kubernetes](/curso/kubernetes/0), [CI/CD](/curso/cicd/0) o [Observabilidad](/curso/observabilidad/0).

#### Ejercicio verificable 3
¿Qué tres controles de seguridad en `compose.master.yaml` demuestran madurez profesional en Docker?

**Respuesta esperada:** Usuario non-root con read_only y cap_drop ALL, aislamiento de base de datos en red internal y secretos montados fuera de la imagen

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Ensamblaje final: compose.master.yaml con redes segmentadas, límites y healthchecks**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Proyecto final master Docker: pila Tienda Aurora completa, endurecida y verificada** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un `Dockerfile` hace `COPY . .` antes de `RUN npm install` / `mvn dependency:go-offline`, invalidando la caché en cada cambio de código. Reordena las capas.

#### Procedimiento recomendado antes de programar (Proyecto final master Docker: pila Tienda Aurora completa, endurecida y verificada)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Proyecto final master Docker: pila Tienda Aurora completa, endurecida y verificada** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Proyecto final master Docker: pila Tienda Aurora completa, endurecida y verificada** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Proyecto final master Docker: pila Tienda Aurora completa, endurecida y verificada** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Proyecto final master Docker: pila Tienda Aurora completa, endurecida y verificada** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Proyecto final master Docker: pila Tienda Aurora completa, endurecida y verificada** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Proyecto final master Docker: pila Tienda Aurora completa, endurecida y verificada** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 12](/curso/docker/12) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Completaste todos los módulos de **docker**.
