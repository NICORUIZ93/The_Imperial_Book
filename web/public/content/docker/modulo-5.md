# Módulo 5: Docker Compose básico: orquestar API + PostgreSQL con un solo comando

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Docker Compose básico: orquestar API + PostgreSQL con un solo comando**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Tu primer compose.yaml: servicios, puertos, redes y volúmenes declarativos**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Docker Compose básico: orquestar API + PostgreSQL con un solo comando**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Un contenedor no es una máquina virtual completa: es un proceso aislado del kernel Linux mediante **namespaces** (visibilidad de procesos, red, archivos) y **cgroups** (límites de CPU y memoria), construido desde un sistema de archivos por **capas inmutables en caché**. Ordenar capas de menor a mayor frecuencia de cambio y usar imágenes mínimas define calidad y seguridad. En este módulo aplicas exactamente ese principio al trabajar con **Docker Compose básico: orquestar API + PostgreSQL con un solo comando**.

**Ficha conceptual (las 5 preguntas clave para Docker Compose básico: orquestar API + PostgreSQL con un solo comando):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Docker Compose básico: orquestar API + PostgreSQL con un solo comando** dentro de `docker`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Docker Compose básico: orquestar API + PostgreSQL con un solo comando** en proyectos de docker. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `docker`. |
| **Por qué se aplica aquí** | Porque dominar **Docker Compose básico: orquestar API + PostgreSQL con un solo comando** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Docker Compose básico: orquestar API + PostgreSQL con un solo comando**. |


### Tema 1: Tu primer compose.yaml: servicios, puertos, redes y volúmenes declarativos · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar la sintaxis moderna `docker compose` (v2) y archivo `compose.yaml`: No requiere el campo obsoleto `version: "3.8"`
- declarar `api` (construido desde `./app`) y `db` (`postgres:16-alpine`): Conectados automáticamente a la red del proyecto
- validar sintaxis sin arrancar con `docker compose config`: Atrapa errores de YAML antes de levantar nada

**Problema real:** Un compañero nuevo tarda medio día en levantar el entorno local porque las instrucciones estaban dispersas en un chat.

**Modelo mental:** `compose.yaml` es el plano de tu maqueta completa: `docker compose up -d` construye, conecta y arranca todo idéntico en cualquier computadora.

#### Cómo funciona

```mermaid
flowchart LR
  File["compose.yaml"] -->|"docker compose up -d"| Stack["aurora-api (:3000) + postgres (volumen pg_data)"]
```

1. **Usar la sintaxis moderna `docker compose` (v2) y archivo `compose.yaml`:** No requiere el campo obsoleto `version: "3.8"`.
2. **Declarar `api` (construido desde `./app`) y `db` (`postgres:16-alpine`):** Conectados automáticamente a la red del proyecto.
3. **Validar sintaxis sin arrancar con `docker compose config`:** Atrapa errores de YAML antes de levantar nada.

#### Conceptos clave
- **Docker Compose:** Herramienta declarativa para definir y ejecutar aplicaciones multi-contenedor mediante un archivo YAML.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
compose.yaml valido
```

> **Trampa común:** Usar `depends_on: [db]` simple sin `healthcheck`: la API arranca 2 segundos antes de que Postgres acepte conexiones y falla al iniciar.

**Si algo falla:**
- **`docker-compose` (con guion) no encontrado:** En Docker moderno se usa `docker compose` (con espacio).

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

**Problema real:** Desarrolladores reinician todo el stack completo con `down && up` cuando solo cambiaron una línea en `api`.

**Modelo mental:** Puedes reconstruir y reiniciar solo un servicio con `docker compose up -d --build api` dejando PostgreSQL encendido sin interrupción.

#### Cómo funciona

```mermaid
flowchart LR
  Up["compose up -d"] --> Logs["compose logs -f api"] --> Build1["compose up -d --build api"] --> Down["compose down"]
```

1. **Seguir logs en vivo con `docker compose logs -f --tail=50 api`:** Filtra el ruido de otros contenedores.
2. **Ejecutar consultas dentro de `db` con `docker compose exec db psql -U aurora`:** Sin instalar `psql` en tu portátil.
3. **Reconstruir solo `api` cuando cambia código:** `docker compose up -d --build api`.

#### Conceptos clave
- **`docker compose exec`:** Ejecuta un comando interactivo o puntual dentro de un servicio ya en ejecución del stack.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
api
db
```

> **Trampa común:** Ejecutar `docker compose down -v` por costumbre y perder todos los datos locales de tu base de datos.

**Si algo falla:**
- **Los cambios en `server.mjs` no aparecen tras `docker compose up`:** Añade `--build` para reconstruir la imagen cuando cambiaste código.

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

**Problema real:** Alguien edita `compose.yaml` para abrir puertos de depuración y accidentalmente los sube al entorno de staging.

**Modelo mental:** Compose fusiona automáticamente `compose.yaml` + `compose.override.yaml` en local, mientras en CI/producción pasas explícitamente `-f compose.yaml -f compose.prod.yaml`.

#### Cómo funciona

```mermaid
flowchart LR
  Base["compose.yaml (base)"] --> Merge["Fusión automática"]
  Ovr["compose.prod.yaml (producción)"] --> Merge
```

1. **Usar interpolación `${API_PORT:-3000}` en Compose:** Permite personalizar puertos desde `.env` con valor por defecto.
2. **Inspeccionar el resultado final fusionado con `docker compose config`:** Nunca adivines cómo quedó la mezcla de archivos.
3. **Guardar `.env.example` versionado en Git:** Documenta todas las variables disponibles.

#### Conceptos clave
- **Override file:** Archivo Compose complementario que extiende o sobrescribe ajustes del archivo base según el entorno.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Fusion prod valida
```

**Trampa común:** No poner políticas de reinicio (`restart: unless-stopped`) en servidores standalone: si el servidor se reinicia tras una actualización, los contenedores quedan apagados.

**Si algo falla:**
- **¿Por qué `read_only: true` en producción?** Impide que un atacante modifique binarios o escriba malware en el sistema de archivos del contenedor.

#### Ejercicio verificable 3
¿Qué comando muestra el YAML final resultante tras fusionar `compose.yaml`, `compose.prod.yaml` y las variables `.env`?

**Respuesta esperada:** docker compose -f compose.yaml -f compose.prod.yaml config

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Tu primer compose.yaml: servicios, puertos, redes y volúmenes declarativos**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Docker Compose básico: orquestar API + PostgreSQL con un solo comando** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
El contenedor arranca como `root` por defecto; si un atacante explota la app dentro del contenedor, tiene privilegios elevados. ¿Qué instrucción (`USER`) mitiga este riesgo?

#### Procedimiento recomendado antes de programar (Docker Compose básico: orquestar API + PostgreSQL con un solo comando)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Docker Compose básico: orquestar API + PostgreSQL con un solo comando** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Docker Compose básico: orquestar API + PostgreSQL con un solo comando** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Docker Compose básico: orquestar API + PostgreSQL con un solo comando** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Docker Compose básico: orquestar API + PostgreSQL con un solo comando** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Docker Compose básico: orquestar API + PostgreSQL con un solo comando** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Docker Compose básico: orquestar API + PostgreSQL con un solo comando** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 4](/curso/docker/4) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 6](/curso/docker/6).
