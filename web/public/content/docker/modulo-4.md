# Módulo 4: Redes en Docker: bridge definida por usuario, DNS interno y aislamiento

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Redes en Docker: bridge definida por usuario, DNS interno y aislamiento**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Red bridge personalizada y resolución automática por nombre DNS**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Redes en Docker: bridge definida por usuario, DNS interno y aislamiento**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Un contenedor no es una máquina virtual completa: es un proceso aislado del kernel Linux mediante **namespaces** (visibilidad de procesos, red, archivos) y **cgroups** (límites de CPU y memoria), construido desde un sistema de archivos por **capas inmutables en caché**. Ordenar capas de menor a mayor frecuencia de cambio y usar imágenes mínimas define calidad y seguridad. En este módulo aplicas exactamente ese principio al trabajar con **Redes en Docker: bridge definida por usuario, DNS interno y aislamiento**.

**Ficha conceptual (las 5 preguntas clave para Redes en Docker: bridge definida por usuario, DNS interno y aislamiento):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Redes en Docker: bridge definida por usuario, DNS interno y aislamiento** dentro de `docker`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Redes en Docker: bridge definida por usuario, DNS interno y aislamiento** en proyectos de docker. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `docker`. |
| **Por qué se aplica aquí** | Porque dominar **Redes en Docker: bridge definida por usuario, DNS interno y aislamiento** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Redes en Docker: bridge definida por usuario, DNS interno y aislamiento**. |


### Tema 1: Red bridge personalizada y resolución automática por nombre DNS · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear la red `aurora-net`: `docker network create aurora-net`
- conectar `aurora-api` sin siquiera publicar puerto al host: Solo es alcanzable dentro de `aurora-net`
- consultar `http://aurora-api:3000/health` desde otro contenedor en la misma red: Resolución por nombre en vivo

**Problema real:** Un desarrollador busca la IP `172.17.0.2` con `docker inspect` y la pega en su app; al día siguiente el contenedor reinicia con `172.17.0.3` y todo falla.

**Modelo mental:** Una red personalizada es un grupo privado de walkie-talkies: solo llamas «hola `aurora-api`» y el DNS interno de Docker te conecta directo.

#### Cómo funciona

```mermaid
flowchart LR
  Cli["Contenedor cliente"] -->|"http://aurora-api:3000/health"| DNS["DNS interno aurora-net"] --> API["aurora-api"]
```

1. **Crear la red `aurora-net`:** `docker network create aurora-net`.
2. **Conectar `aurora-api` sin siquiera publicar puerto al host:** Solo es alcanzable dentro de `aurora-net`.
3. **Consultar `http://aurora-api:3000/health` desde otro contenedor en la misma red:** Resolución por nombre en vivo.

#### Conceptos clave
- **User-defined bridge:** Red creada con `docker network create` que habilita resolución DNS automática por nombre de contenedor y aislamiento.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
{"ok":true,"app":"aurora-ops"}
```

> **Trampa común:** Intentar resolver por nombre en la red `bridge` por defecto sin crear una red personalizada.

**Si algo falla:**
- **`wget: bad address aurora-api`:** Comprueba que ambos contenedores tienen `--network aurora-net`.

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

**Problema real:** Un proxy comprometido tiene acceso de red directo a la base de datos interna porque todos los contenedores estaban en la misma red plana.

**Modelo mental:** Crear una red `--internal` es poner la bóveda bancaria en un cuarto sin ventanas al exterior: solo la API autorizada entra por una puerta controlada.

#### Cómo funciona

```mermaid
flowchart LR
  Web["proxy (red publica)"] --> API["api (red publica + red db_internal)"] --> DB["postgres (solo db_internal)"]
```

1. **Entender el flag `--internal` en `docker network create`:** Bloquea enrutamiento hacia internet desde esa red.
2. **Conectar la API a dos redes:** Puente controlado entre borde y datos.
3. **Inspeccionar redes activas con `docker network ls`:** Visibilidad total de la topología.

#### Conceptos clave
- **Red `--internal`:** Red Docker aislada que impide tráfico saliente hacia internet o redes externas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Red=aurora-db-net Internal=true
```

> **Trampa común:** Exponer el puerto `5432:5432` de PostgreSQL en `0.0.0.0` en un servidor público en la nube.

**Si algo falla:**
- **Si necesitas acceder a la BD solo desde tu portátil en desarrollo:** Publica `127.0.0.1:5432:5432` para enlazar solo al loopback local.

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

**Problema real:** Una app devuelve `ECONNREFUSED` y el equipo reinstala todo sin verificar siquiera si el puerto destino está escuchando.

**Modelo mental:** El triaje de red sigue siempre 3 preguntas: 1) ¿Resuelve el DNS? 2) ¿Responde el puerto TCP? 3) ¿Responde la ruta HTTP?

#### Cómo funciona

```mermaid
flowchart LR
  D1["1. nslookup servicio"] --> D2["2. nc -zv servicio puerto"] --> D3["3. wget/curl /health"]
```

1. **Comprobar pertenencia de red con `docker inspect`:** Asegura que ambos contenedores comparten red.
2. **Verificar resolución DNS y puerto con `nslookup` y `nc -zv`:** Separa fallos de DNS de fallos de aplicación.
3. **Diferenciar `ECONNREFUSED` (nada escucha en ese puerto) de timeout (firewall/red bloqueada):** Diagnóstico inmediato.

#### Conceptos clave
- **`ECONNREFUSED`:** El destino respondió activamente que ningún proceso escucha en ese puerto (o escucha solo en `127.0.0.1`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Subred=172.x.0.0/16
```

**Trampa común:** Instalar `curl`, `ping` y `vim` dentro de tu imagen de producción solo para depurar: en lugar de inflar producción, lanza un contenedor temporal `nicolaka/netshoot` en la misma red.

**Si algo falla:**
- **Depurar un contenedor Distroless sin shell:** Usa `docker run --rm --net container:<id> nicolaka/netshoot` para compartir su namespace de red.

#### Ejercicio verificable 3
Cuando un contenedor recibe `ECONNREFUSED` al llamar a `http://aurora-api:3000`, ¿qué dos causas probables debes revisar primero?

**Respuesta esperada:** Que el proceso no esté escuchando en el puerto 3000 o que esté escuchando solo en 127.0.0.1 en vez de 0.0.0.0

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Red bridge personalizada y resolución automática por nombre DNS**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Redes en Docker: bridge definida por usuario, DNS interno y aislamiento** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un `Dockerfile` hace `COPY . .` antes de `RUN npm install` / `mvn dependency:go-offline`, invalidando la caché en cada cambio de código. Reordena las capas.

#### Procedimiento recomendado antes de programar (Redes en Docker: bridge definida por usuario, DNS interno y aislamiento)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Redes en Docker: bridge definida por usuario, DNS interno y aislamiento** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Redes en Docker: bridge definida por usuario, DNS interno y aislamiento** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Redes en Docker: bridge definida por usuario, DNS interno y aislamiento** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Redes en Docker: bridge definida por usuario, DNS interno y aislamiento** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Redes en Docker: bridge definida por usuario, DNS interno y aislamiento** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Redes en Docker: bridge definida por usuario, DNS interno y aislamiento** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 3](/curso/docker/3) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 5](/curso/docker/5).
