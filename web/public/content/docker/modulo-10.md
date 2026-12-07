# Módulo 10: Docker en CI/CD: empaquetado automatizado, tags inmutables y pruebas en contenedores

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Docker en CI/CD: empaquetado automatizado, tags inmutables y pruebas en contenedores**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Etiquetado inmutable (git SHA + SemVer) y flujo de promoción sin recompilar**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Docker en CI/CD: empaquetado automatizado, tags inmutables y pruebas en contenedores**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Un contenedor no es una máquina virtual completa: es un proceso aislado del kernel Linux mediante **namespaces** (visibilidad de procesos, red, archivos) y **cgroups** (límites de CPU y memoria), construido desde un sistema de archivos por **capas inmutables en caché**. Ordenar capas de menor a mayor frecuencia de cambio y usar imágenes mínimas define calidad y seguridad. En este módulo aplicas exactamente ese principio al trabajar con **Docker en CI/CD: empaquetado automatizado, tags inmutables y pruebas en contenedores**.

**Ficha conceptual (las 5 preguntas clave para Docker en CI/CD: empaquetado automatizado, tags inmutables y pruebas en contenedores):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Docker en CI/CD: empaquetado automatizado, tags inmutables y pruebas en contenedores** dentro de `docker`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Docker en CI/CD: empaquetado automatizado, tags inmutables y pruebas en contenedores** en proyectos de docker. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `docker`. |
| **Por qué se aplica aquí** | Porque dominar **Docker en CI/CD: empaquetado automatizado, tags inmutables y pruebas en contenedores** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Docker en CI/CD: empaquetado automatizado, tags inmutables y pruebas en contenedores**. |


### Tema 1: Etiquetado inmutable (git SHA + SemVer) y flujo de promoción sin recompilar · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- generar tag inmutable con el sha corto del commit: Trazabilidad 1:1 entre código y binario
- promover el mismo digest a staging y producción: Cero sorpresas por recompilaciones
- automatizar autenticación sin contraseñas largas (`github_token` / oidc): Mayor seguridad en CI

**Problema real:** El equipo recompila la imagen para producción y entra una dependencia menor actualizada esa mañana que rompe el sitio.

**Modelo mental:** Etiquetar por commit (`ghcr.io/aurora/api:sha-90cf765`) + versión (`:2.1.0`) hace que sepas exactamente qué línea de código corre en cada servidor.

#### Cómo funciona

```mermaid
flowchart LR
  Build["1 Build único (:sha-abc)"] --> Test["Smoke Test + Trivy"] --> Stag["Staging (:sha-abc)"] --> Prod["Producción (:sha-abc)"]
```

1. **Generar tag inmutable con el SHA corto del commit:** Trazabilidad 1:1 entre código y binario.
2. **Promover el mismo digest a staging y producción:** Cero sorpresas por recompilaciones.
3. **Automatizar autenticación sin contraseñas largas (`GITHUB_TOKEN` / OIDC):** Mayor seguridad en CI.

#### Conceptos clave
- **Build once, run anywhere:** Principio de construir una única imagen inmutable y promover ese mismo artefacto entre entornos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `20_tag_inmutable.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
TAG="aurora/api:sha-$(date +%Y%m%d)"
docker tag aurora/api:2.1 "$TAG"
docker images "$TAG" --format "{{.Repository}}:{{.Tag}} ({{.ID}})"
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
bash 20_tag_inmutable.sh
```

Nota cómo `docker tag` no duplica megabytes en disco: apunta el nuevo tag al mismo `Image ID` inmutable.

**Salida esperada:**
```text
aurora/api:sha-2026... (<id>)
```

> **Trampa común:** Sobrescribir el tag `:1.0` con código distinto después de haberlo desplegado: rompe auditorías y rollbacks.

**Si algo falla:**
- **¿Puedo añadir etiquetas OCI de metadatos (`org.opencontainers.image.revision`)?** Sí, con `LABEL` o `docker/metadata-action`.

#### Ejercicio verificable 1
¿Por qué el principio «build once, promote everywhere» prohíbe recompilar la imagen Docker al pasar de staging a producción?

**Respuesta esperada:** Para garantizar que el artefacto exacto probado en staging es bit a bit idéntico al que llega a producción

</details>

### Tema 2: Pruebas de humo automatizadas (smoke tests) sobre la imagen compilada · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- levantar el contenedor con el mismo modo endurecido que producción: Prueba también `--read-only` y `USER node`
- verificar respuesta real de `/health`: Asegura que el código arranca y responde JSON válido
- limpiar siempre en un `trap` de bash: Incluso si falla la prueba, no deja contenedores colgados

**Problema real:** Una imagen compila en verde pero al arrancar falla porque faltaba copiar un archivo `.json` en la etapa `runtime`.

**Modelo mental:** Un **smoke test de imagen** arranca tu contenedor recién construido en CI, espera 1 segundo, consulta `/health` y falla el pipeline si no devuelve `200 OK`.

#### Cómo funciona

```mermaid
flowchart LR
  Img["aurora/api:2.1"] --> Run["Arrancar temporal"] --> Curl["GET /health -> ok:true"] --> Clean["docker rm -f"]
```

1. **Levantar el contenedor con el mismo modo endurecido que producción:** Prueba también `--read-only` y `USER node`.
2. **Verificar respuesta real de `/health`:** Asegura que el código arranca y responde JSON válido.
3. **Limpiar siempre en un `trap` de Bash:** Incluso si falla la prueba, no deja contenedores colgados.

#### Conceptos clave
- **Smoke test de imagen:** Verificación rápida post-build que arranca la imagen real y confirma su salud antes de publicarla.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `21_smoke_test_imagen.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
CID=$(docker run -d --read-only --cap-drop=ALL -p 127.0.0.1:3999:3000 aurora/api:2.1)
trap 'docker rm -f "$CID" >/dev/null 2>&1 || true' EXIT
sleep 1
docker exec "$CID" node -e "fetch('http://127.0.0.1:3000/health').then(r=>r.text()).then(t=>{console.log(t); if(!t.includes('true')) process.exit(1);})"
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
bash 21_smoke_test_imagen.sh
```

El `trap ... EXIT` garantiza que el contenedor de prueba se borre siempre al terminar, haya pasado o fallado el test.

**Salida esperada:**
```text
{"ok":true,"app":"aurora-ops"}
```

> **Trampa común:** No usar `trap` para limpiar el contenedor temporal si la prueba falla, dejando puertos ocupados en el runner.

**Si algo falla:**
- **Si tu app tarda más en iniciar (ej. Spring Boot):** Usa un pequeño bucle `for i in 1..15` esperando `/health` antes de fallar.

#### Ejercicio verificable 2
¿Qué garantiza `trap "docker rm -f $CID" EXIT` dentro de un script de smoke test en CI?

**Respuesta esperada:** Que el contenedor temporal se elimine siempre al salir del script, incluso si la prueba falla a la mitad

</details>

### Tema 3: Pipeline completo de imagen Docker en GitHub Actions · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- construir y correr `21_smoke_test_imagen.sh` en cada pr: Detecta roturas de Dockerfile antes de mezclar
- publicar a ghcr solo en `main` o tags `v*`: No ensucia el registro con ramas de prueba
- usar permisos mínimos (`packages: write`): Principio de mínimo privilegio en CI

**Problema real:** Publicar imágenes manualmente desde un portátil genera inconsistencias de arquitectura y cero trazabilidad.

**Modelo mental:** Un workflow CI de Docker convierte cada PR en una verificación automática y cada tag `v*` en una publicación auditable a GHCR.

#### Cómo funciona

```mermaid
flowchart LR
  PR["PR / Push"] --> B["Build BuildKit"] --> S["Smoke test"] --> Reg["Push a GHCR (solo main/tags)"]
```

1. **Construir y correr `21_smoke_test_imagen.sh` en cada PR:** Detecta roturas de Dockerfile antes de mezclar.
2. **Publicar a GHCR solo en `main` o tags `v*`:** No ensucia el registro con ramas de prueba.
3. **Usar permisos mínimos (`packages: write`):** Principio de mínimo privilegio en CI.

#### Conceptos clave
- **GHCR:** GitHub Container Registry (`ghcr.io`), registro de contenedores integrado nativamente con GitHub Actions.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p .github/workflows
```

**Paso 2 — Escribe `.github/workflows/docker-ci.yml`** dentro de `~/labs/docker/aurora-ops`:

```yaml
name: Aurora Ops Docker CI
on: [push, pull_request]
jobs:
  docker:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: docker/setup-buildx-action@v3
      - run: docker build -f app/Dockerfile.buildkit -t aurora/api:2.1 ./app
      - run: bash 21_smoke_test_imagen.sh
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
test -f .github/workflows/docker-ci.yml && echo "Workflow Docker CI listo"
```

El pipeline reutiliza exactamente tu `Dockerfile.buildkit` y tu `21_smoke_test_imagen.sh` sin duplicar lógica.

**Salida esperada:**
```text
Workflow Docker CI listo
```

**Trampa común:** Dar `permissions: write-all` al workflow cuando solo necesita leer código y publicar paquetes en `main`.

**Si algo falla:**
- **Fallo de permisos al subir a GHCR:** Añade `packages: write` en el bloque `permissions:` del job de publicación.

#### Ejercicio verificable 3
¿Por qué el smoke test debe ejecutarse ANTES del paso `push` al registro en el pipeline de CI?

**Respuesta esperada:** Para impedir que una imagen rota o mal empaquetada se publique en el registro de producción

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Etiquetado inmutable (git SHA + SemVer) y flujo de promoción sin recompilar**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Docker en CI/CD: empaquetado automatizado, tags inmutables y pruebas en contenedores** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un `Dockerfile` hace `COPY . .` antes de `RUN npm install` / `mvn dependency:go-offline`, invalidando la caché en cada cambio de código. Reordena las capas.

#### Procedimiento recomendado antes de programar (Docker en CI/CD: empaquetado automatizado, tags inmutables y pruebas en contenedores)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Docker en CI/CD: empaquetado automatizado, tags inmutables y pruebas en contenedores** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Docker en CI/CD: empaquetado automatizado, tags inmutables y pruebas en contenedores** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Docker en CI/CD: empaquetado automatizado, tags inmutables y pruebas en contenedores** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Docker en CI/CD: empaquetado automatizado, tags inmutables y pruebas en contenedores** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Docker en CI/CD: empaquetado automatizado, tags inmutables y pruebas en contenedores** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Docker en CI/CD: empaquetado automatizado, tags inmutables y pruebas en contenedores** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 9](/curso/docker/9) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 11](/curso/docker/11).
