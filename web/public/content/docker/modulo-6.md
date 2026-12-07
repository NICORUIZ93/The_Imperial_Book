# Módulo 6: Compose avanzado: healthchecks, profiles, secretos y desarrollo ágil

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Compose avanzado: healthchecks, profiles, secretos y desarrollo ágil**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **HEALTHCHECK propio en tu aplicación y reinicios seguros**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Compose avanzado: healthchecks, profiles, secretos y desarrollo ágil**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Un contenedor no es una máquina virtual completa: es un proceso aislado del kernel Linux mediante **namespaces** (visibilidad de procesos, red, archivos) y **cgroups** (límites de CPU y memoria), construido desde un sistema de archivos por **capas inmutables en caché**. Ordenar capas de menor a mayor frecuencia de cambio y usar imágenes mínimas define calidad y seguridad. En este módulo aplicas exactamente ese principio al trabajar con **Compose avanzado: healthchecks, profiles, secretos y desarrollo ágil**.

**Ficha conceptual (las 5 preguntas clave para Compose avanzado: healthchecks, profiles, secretos y desarrollo ágil):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Compose avanzado: healthchecks, profiles, secretos y desarrollo ágil** dentro de `docker`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Compose avanzado: healthchecks, profiles, secretos y desarrollo ágil** en proyectos de docker. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `docker`. |
| **Por qué se aplica aquí** | Porque dominar **Compose avanzado: healthchecks, profiles, secretos y desarrollo ágil** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Compose avanzado: healthchecks, profiles, secretos y desarrollo ágil**. |


### Tema 1: HEALTHCHECK propio en tu aplicación y reinicios seguros · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir un chequeo ligero sin dependencias externas (usando node/wget): Rápido y sin consumir mucha CPU
- configurar `start_period` para apps lentas al arrancar (como java/spring): Evita falsos positivos durante el arranque
- observar el estado `(healthy)` en `docker compose ps`: Estado real de salud visible al instante

**Problema real:** El balanceador sigue enviando tráfico a un contenedor congelado porque Docker solo veía que el PID 1 no había terminado.

**Modelo mental:** `healthcheck` es tomarle el pulso a tu API cada 10 segundos llamando a `/health`: si falla 3 veces seguidas, Docker lo marca `unhealthy`.

#### Cómo funciona

```mermaid
flowchart LR
  HC["Cada 10s: GET /health"] -->|"200 OK"| H["healthy"]
  HC -->|"3 fallos"| U["unhealthy"]
```

1. **Escribir un chequeo ligero sin dependencias externas (usando Node/wget):** Rápido y sin consumir mucha CPU.
2. **Configurar `start_period` para apps lentas al arrancar (como Java/Spring):** Evita falsos positivos durante el arranque.
3. **Observar el estado `(healthy)` en `docker compose ps`:** Estado real de salud visible al instante.

#### Conceptos clave
- **`start_period`:** Tiempo de gracia inicial tras arrancar el contenedor durante el cual los fallos de healthcheck no cuentan como fallo definitivo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `compose.avanzado.yaml`:

```yaml
services:
  api:
    build:
      context: ./app
      dockerfile: Dockerfile.multistage
    healthcheck:
      test: ["CMD", "node", "-e", "fetch('http://127.0.0.1:3000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
      interval: 10s
      timeout: 3s
      retries: 3
      start_period: 5s
  adminer:
    image: adminer:4
    profiles: ["tools"]
    ports: ["127.0.0.1:8085:8080"]
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
docker compose -f compose.avanzado.yaml config --quiet && echo "Healthcheck y profiles validos"
```

Usar `fetch` nativo de Node 22 dentro del `healthcheck` evita tener que instalar `curl` en la imagen mínima.

**Salida esperada:**
```text
Healthcheck y profiles validos
```

> **Trampa común:** Hacer un healthcheck que consulte a 4 APIs externas de internet: un fallo externo marcará tu propia API como caída.

**Si algo falla:**
- **`adminer` no arranca con `up` normal:** Es intencional gracias a `profiles: ["tools"]`; arráncalo solo cuando lo necesites con `--profile tools`.

#### Ejercicio verificable 1
¿Para qué sirve asignar `profiles: ["tools"]` a un servicio auxiliar como Adminer o Mailhog en Compose?

**Respuesta esperada:** Para que no arranque por defecto con docker compose up y se active únicamente cuando lo pides con --profile tools

</details>

### Tema 2: Secretos montados como archivos en Compose (sin variables planas) · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear carpeta `secrets/` excluida de git: Nunca subas archivos de secretos reales al repositorio
- declarar `secrets:` en compose: Docker monta el archivo dentro de `/run/secrets/`
- soportar `*_file` (como hace la imagen oficial de postgresql con `postgres_password_file`): Estándar de la industria en contenedores

**Problema real:** Un reporte automático de diagnóstico imprime `process.env` y expone todas las contraseñas en un ticket de soporte.

**Modelo mental:** Un secreto montado en `/run/secrets/db_password` es una carta en caja fuerte: tu código la lee del archivo solo cuando la necesita y nunca viaja en `docker inspect`.

#### Cómo funciona

```mermaid
flowchart LR
  Sec["./secrets/db_pass.txt (gitignored)"] -->|"secrets:"| Run["/run/secrets/db_password en el contenedor"]
```

1. **Crear carpeta `secrets/` excluida de Git:** Nunca subas archivos de secretos reales al repositorio.
2. **Declarar `secrets:` en Compose:** Docker monta el archivo dentro de `/run/secrets/`.
3. **Soportar `*_FILE` (como hace la imagen oficial de PostgreSQL con `POSTGRES_PASSWORD_FILE`):** Estándar de la industria en contenedores.

#### Conceptos clave
- **`/run/secrets/`:** Ruta estándar en contenedores donde Docker monta secretos en memoria/solo lectura.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `compose.secrets.yaml`:

```yaml
services:
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: aurora
      POSTGRES_PASSWORD_FILE: /run/secrets/db_password
    secrets:
      - db_password
secrets:
  db_password:
    file: ./secrets/db_password.txt
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
mkdir -p secrets && echo "clave-demo-local" > secrets/db_password.txt && docker compose -f compose.secrets.yaml config --quiet && echo "Secretos configurados"
```

La imagen oficial de PostgreSQL detecta automáticamente `POSTGRES_PASSWORD_FILE` y lee la clave del archivo seguro.

**Salida esperada:**
```text
Secretos configurados
```

> **Trampa común:** Olvidar añadir `secrets/` a `.gitignore` y subir `db_password.txt` a GitHub.

**Si algo falla:**
- **Salto de línea extra al final del secreto:** Al leer el archivo en Node/Java aplica siempre `.trim()`.

#### Ejercicio verificable 2
¿Qué variable soporta la imagen oficial de PostgreSQL para leer la contraseña desde un archivo montado en lugar de una variable de entorno plana?

**Respuesta esperada:** POSTGRES_PASSWORD_FILE

</details>

### Tema 3: Compose Watch y desarrollo fluido sin reconstrucciones manuales · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- declarar `develop: watch:` en el servicio `api`: Sin volúmenes frágiles de `node_modules`
- usar `sync+restart` para archivos de servidor node/python: Reinicia el proceso automáticamente
- usar `rebuild` para manifiestos de dependencias: Reconstruye solo cuando hace falta

**Problema real:** Desarrolladores se quejan de que usar Docker en local es lento porque reconstruyen a mano tras cada edición.

**Modelo mental:** `develop.watch` en Compose observa tus archivos y decide automáticamente: si cambió código hace `sync`, si cambió `package.json` hace `rebuild`.

#### Cómo funciona

```mermaid
flowchart LR
  Edit["Guardas server.mjs"] -->|"action: sync+restart"| Cont["Contenedor actualizado en 1s"]
  Pkg["Guardas package.json"] -->|"action: rebuild"| Cont
```

1. **Declarar `develop: watch:` en el servicio `api`:** Sin volúmenes frágiles de `node_modules`.
2. **Usar `sync+restart` para archivos de servidor Node/Python:** Reinicia el proceso automáticamente.
3. **Usar `rebuild` para manifiestos de dependencias:** Reconstruye solo cuando hace falta.

#### Conceptos clave
- **`docker compose watch`:** Modo de desarrollo integrado en Compose v2.22+ que sincroniza o reconstruye servicios al guardar cambios.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `compose.dev.yaml`:

```yaml
services:
  api:
    build: ./app
    develop:
      watch:
        - action: sync+restart
          path: ./app/server.mjs
          target: /app/server.mjs
        - action: rebuild
          path: ./app/package.json
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
docker compose -f compose.dev.yaml config --quiet && echo "Compose watch valido"
```

Con `docker compose -f compose.dev.yaml watch` obtienes recarga fluida conservando el mismo entorno Linux de producción.

**Salida esperada:**
```text
Compose watch valido
```

**Trampa común:** Usar `compose.dev.yaml` en servidores de producción: mantenlo separado del manifiesto productivo.

**Si algo falla:**
- **Compose indica que `watch` no existe:** Actualiza Docker Desktop / `docker-compose-plugin` a v2.22 o superior.

#### Ejercicio verificable 3
En `develop.watch` de Docker Compose, ¿qué acción conviene usar cuando cambia `package.json` frente a cuando cambia un archivo fuente?

**Respuesta esperada:** rebuild para package.json y sync (o sync+restart) para el código fuente

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **HEALTHCHECK propio en tu aplicación y reinicios seguros**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Compose avanzado: healthchecks, profiles, secretos y desarrollo ágil** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un `Dockerfile` usa `FROM node:latest` y dos meses después el build falla sin haber tocado el código. ¿Por qué fijar la versión exacta y el digest evita builds irreproducibles?

#### Procedimiento recomendado antes de programar (Compose avanzado: healthchecks, profiles, secretos y desarrollo ágil)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Compose avanzado: healthchecks, profiles, secretos y desarrollo ágil** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Compose avanzado: healthchecks, profiles, secretos y desarrollo ágil** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Compose avanzado: healthchecks, profiles, secretos y desarrollo ágil** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Compose avanzado: healthchecks, profiles, secretos y desarrollo ágil** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Compose avanzado: healthchecks, profiles, secretos y desarrollo ágil** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Compose avanzado: healthchecks, profiles, secretos y desarrollo ágil** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 5](/curso/docker/5) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 7](/curso/docker/7).
