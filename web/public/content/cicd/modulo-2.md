# Módulo 2: Proyecto integrador — pipeline CI/CD completo


## Aprende construyendo


### Tema 1: El pipeline completo — de commit a producción verificada · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Verificar programáticamente con `yq` y `jq` que un pipeline encadena sus etapas (`test -> build -> scan -> deploy`) con gates bloqueantes.
- Confirmar que la imagen desplegada conserva el identificador de commit (`github.sha`) y que las acciones de terceros están fijadas por SHA inmutable.

> **Problema real:** Un cambio en el workflow de despliegue eliminó por error `needs: scan` en el job `deploy` y cambió la acción de escaneo a una etiqueta mutable (`@v0`); durante un incidente posterior se desplegó una imagen con dos CVE críticas que el escáner sí había detectado pero no bloqueó.

> **Modelo mental:** Un pipeline completo funciona como una cadena de montaje con cerraduras: cada etapa valida su contrato (`needs`), publica o referencia un único artefacto etiquetado con el commit, y detiene el avance con código de salida distinto de cero ante cualquier fallo de seguridad o prueba.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    PUSH["git push"] --> TEST["test"]
    TEST --> BUILD["build"]
    BUILD --> SCAN["scan Trivy"]
    SCAN -->|"CRITICAL: falla"| STOP["detener"]
    SCAN -->|"sin críticas"| DEPLOY["deploy con Helm"]
    DEPLOY --> VER["verificar métricas"]
    VER -->|"normal"| OK["fin"]
    VER -->|"anómalo"| RB["rollback"]
```

Cada `git push` activa una cadena secuencial gobernada por `needs`: primero `test` corre `npm ci && npm test`, luego `build` compila y publica la imagen etiquetada con `${{ github.sha }}`, y `scan` la analiza con `aquasecurity/trivy-action` fijada por SHA de commit. Si Trivy detecta una CVE `CRITICAL`, `exit-code: "1"` detiene el pipeline antes de desplegar; si pasa limpio, `helm upgrade --install` actualiza el clúster y la verificación de métricas confirma el cierre o dispara **rollback**, impidiendo liberar vulnerabilidades o regresiones.

#### Glosario del tema
- **Gate bloqueante**: Paso automatizado (`exit-code: "1"`) que impide la ejecución de los jobs posteriores cuando falla una condición de calidad o seguridad.
- **Pinning por SHA**: Fijar una GitHub Action al hash completo de 40 caracteres del commit en lugar de un tag móvil (`@v4`), evitando ataques a la cadena de suministro.
- **Grafo de dependencias (`needs`)**: Declaración explícita del orden de ejecución y bloqueo entre jobs dentro de un workflow.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo && cd ejemplo
```

```yaml
name: pipeline
on: [push]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - run: npm ci && npm test
  build:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: docker/login-action@8aa5831fb8d48d8f76594c7ddde61ae58019f550 # v4.8.0
        with:
          registry: registry.rutaflow.app
          username: ${{ secrets.REGISTRY_USER }}
          password: ${{ secrets.REGISTRY_TOKEN }}
      - run: |
          docker build -t registry.rutaflow.app/api:${{ github.sha }} .
          docker push registry.rutaflow.app/api:${{ github.sha }}
  scan:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - uses: aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25 # v0.36.0
        with:
          image-ref: registry.rutaflow.app/api:${{ github.sha }}
          severity: CRITICAL
          exit-code: "1"
        env:
          TRIVY_USERNAME: ${{ secrets.REGISTRY_USER }}
          TRIVY_PASSWORD: ${{ secrets.REGISTRY_TOKEN }}
  deploy:
    needs: scan
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - run: helm upgrade --install api ./chart --set image.tag=${{ github.sha }}
```

Crea `verificar_pipeline.sh`. `yq` convierte el YAML a JSON y `jq` hace las comprobaciones:

```bash
#!/usr/bin/env bash
# verificar_pipeline.sh — el pipeline encadena sus etapas, bloquea ante CRITICAL y etiqueta con github.sha
set -euo pipefail
flujo=$(docker run --rm -v "$PWD":/workdir mikefarah/yq -o=json .github/workflows/pipeline.yml)
falla() { echo "fallo: $1"; exit 1; }
q() { jq -r "$1" <<<"$flujo"; }
TAG='${{ github.sha }}'
IMAGEN="registry.rutaflow.app/api:$TAG"

for par in test:build build:scan scan:deploy; do
  anterior=${par%%:*}; siguiente=${par#*:}
  [[ $(q ".jobs.$siguiente.needs") == "$anterior" ]] || falla "$siguiente no depende de $anterior"
done

escaneo=$(q '[.jobs.scan.steps[] | select((.uses // "") | startswith("aquasecurity/trivy-action@"))][0].with // empty')
[[ -n "$escaneo" ]] || falla "el job scan no ejecuta Trivy"
[[ $(jq -r '."exit-code" | tostring' <<<"$escaneo") == 1 && $(jq -r .severity <<<"$escaneo") == CRITICAL ]] \
  || falla "el escaneo no bloquea ante una vulnerabilidad CRITICAL"

comandos() { q "[.jobs.$1.steps[].run // empty] | join(\"\n\")"; }
grep -qF "docker build -t $IMAGEN" <<<"$(comandos build)" && grep -qF "docker push $IMAGEN" <<<"$(comandos build)" \
  || falla "build no construye y publica la imagen etiquetada con github.sha"
[[ $(jq -r '."image-ref"' <<<"$escaneo") == "$IMAGEN" ]] || falla "scan no revisa la imagen etiquetada con github.sha"
grep -qF "image.tag=$TAG" <<<"$(comandos deploy)" || falla "deploy no despliega la imagen etiquetada con github.sha"

sin_sha=$(q '[.jobs | to_entries[] | .key as $job | .value.steps[] | select(.uses != null)
              | select(.uses | test("@[0-9a-f]{40}$") | not) | "\($job) usa \(.uses)"][0] // empty')
[[ -z "$sin_sha" ]] || falla "$sin_sha sin fijarla por SHA"

echo "jobs: test -> build -> scan -> deploy"
echo "gate de seguridad: bloqueante (exit-code 1, severity CRITICAL)"
echo "imagen etiquetada con el hash del commit en build, scan y deploy"
echo "acciones fijadas por SHA de commit"
```

```bash
chmod +x verificar_pipeline.sh
./verificar_pipeline.sh
```

```text
jobs: test -> build -> scan -> deploy
gate de seguridad: bloqueante (exit-code 1, severity CRITICAL)
imagen etiquetada con el hash del commit en build, scan y deploy
acciones fijadas por SHA de commit
```

> **Trampa común:** Validar únicamente que `trivy-action` exista en el YAML sin comprobar `exit-code: "1"`; por defecto muchas herramientas de escaneo reportan vulnerabilidades como advertencia y devuelven código `0`, dejando pasar imágenes vulnerables a producción.

#### Ejercicio verificable 1
En `verificar_pipeline.sh`, ¿qué comprueba exactamente la expresión `select(.uses | test("@[0-9a-f]{40}$") | not)` y por qué falla el script si encuentra una coincidencia?

**Respuesta esperada:** Busca cualquier paso que use una acción externa sin fijar un hash de commit SHA-1 completo de 40 caracteres hexadecimales (por ejemplo `@v4` en lugar de `@3d3c42e5...`), porque los tags mutables pueden reescribirse aguas arriba e inyectar código malicioso en el runner.

</details>

### Tema 2: Uniendo cada módulo del track en un solo flujo · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Reconstruir la cadena completa `commit -> imagen -> escaneo -> despliegue` a partir de eventos JSONL correlacionados.
- Detectar automáticamente rupturas de trazabilidad (commits mezclados, etiquetas `:latest` o despliegues sin escaneo aprobado).

> **Problema real:** Tras un fallo en producción a las 03:00, el equipo sabía que había un error en la API, pero la imagen desplegada usaba `:latest` y no había `correlation_id` ni registro de qué commit o escaneo la generó; tardaron dos horas en identificar qué código estaba corriendo realmente.

> **Modelo mental:** La trazabilidad end-to-end une cada evento del ciclo de entrega mediante un `correlation_id` común, un `commit` único y un `digest` inmutable (`@sha256:...`), permitiendo auditar desde cualquier instancia en producción qué código y qué pruebas la respaldan.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    C["commit 4f2c1ab"] --> I["imagen @sha256:9a1"]
    I --> S["scan aprobado"]
    S --> D["deploy del mismo digest"]
    C -. "correlation_id c-77" .- S
    D -. "correlation_id c-77" .- C
```

Partiendo del `commit` inicial (`4f2c1ab`), cada etapa del pipeline registra una línea en `eventos.jsonl` enlazada por el mismo `correlation_id` (`c-77`): `build` publica la imagen inmutable `@sha256:9a1`, `scan` guarda `resultado: "aprobado"` y `deploy` despliega exactamente ese digest. Al ejecutar `trazabilidad.sh`, `jq` valida que no existan commits mezclados, etiquetas `:latest` ni despliegues sin escaneo aprobado, resolviendo la falta de auditoría durante incidentes para saber qué código exacto corre en producción.

#### Glosario del tema
- **`correlation_id`**: Identificador compartido por todos los eventos de una misma corrida del pipeline para agruparlos y reconstruir su historia.
- **JSON Lines (`.jsonl`)**: Formato de registro donde cada línea es un objeto JSON independiente, ideal para auditoría secuencial y procesamiento en streaming.
- **Inmutabilidad de artefacto**: Propiedad garantizada al referenciar la imagen por `@sha256:...` en `build` y `deploy`, prohibiendo tags mutables como `:latest`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo && cd ejemplo
```

```json
{"etapa":"commit","commit":"4f2c1ab","correlation_id":"c-77"}
{"etapa":"build","commit":"4f2c1ab","imagen":"registry.rutaflow.app/api@sha256:9a1","correlation_id":"c-77"}
{"etapa":"scan","commit":"4f2c1ab","resultado":"aprobado","correlation_id":"c-77"}
{"etapa":"deploy","commit":"4f2c1ab","imagen":"registry.rutaflow.app/api@sha256:9a1","correlation_id":"c-77"}
```

Crea `trazabilidad.sh`:

```bash
#!/usr/bin/env bash
# trazabilidad.sh — reconstruye commit -> imagen -> escaneo -> despliegue desde eventos.jsonl
set -euo pipefail
falla() { echo "fallo: $1"; exit 1; }
q() { jq -rs "$@" eventos.jsonl; }   # -s junta todas las líneas en un solo arreglo

[[ $(q '[.[].correlation_id] | unique | length') == 1 ]] || falla "la cadena no comparte correlation_id"
commit=$(q '.[0].commit')
[[ $(q --arg c "$commit" 'all(.commit == $c)') == true ]] || falla "hay etapas de otro commit"
imagenes=$(q '[.[].imagen // empty] | unique')
[[ $(jq 'length' <<<"$imagenes") == 1 && $(jq 'any(contains(":latest"))' <<<"$imagenes") == false ]] \
  || falla "la imagen no es trazable por digest"
[[ $(q 'map(select(.etapa == "scan"))[0].resultado') == aprobado ]] || falla "se desplegó sin un escaneo aprobado"

echo "commit: $commit"
echo "imagen: $(jq -r '.[0]' <<<"$imagenes")"
echo "etapas: $(q 'map(.etapa) | join(" -> ")')"
echo "cadena completa: true"
```

```bash
chmod +x trazabilidad.sh
./trazabilidad.sh
```

```text
commit: 4f2c1ab
imagen: registry.rutaflow.app/api@sha256:9a1
etapas: commit -> build -> scan -> deploy
cadena completa: true
```

> **Trampa común:** Comprobar únicamente que exista un evento `deploy` con el mismo `correlation_id` sin validar que el `imagen` de `deploy` coincida byte a byte con el `imagen` generado en `build` y que exista un evento `scan` con `resultado == "aprobado"`.

#### Ejercicio verificable 2
En `trazabilidad.sh`, si el evento `build` genera `api@sha256:9a1` pero el evento `deploy` reporta `api:latest`, ¿qué condición de validación falla y qué mensaje imprime?

**Respuesta esperada:** Falla la condición `[[ $(jq 'length' <<<"$imagenes") == 1 && $(jq 'any(contains(":latest"))' <<<"$imagenes") == false ]]`, deteniendo el script con `fallo: la imagen no es trazable por digest`.

</details>

### Tema 3: Cierre del track — checklist final y reflexión · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Justificar decisiones arquitectónicas y operativas de un pipeline CI/CD anclándolas en artefactos concretos (manifiestos, métricas, comandos).
- Verificar con un evaluador automatizado que tus justificaciones técnicas evitan respuestas genéricas sin evidencia operativa.

> **Problema real:** Durante una auditoría técnica posterior a un incidente, un equipo afirmó seguir "buenas prácticas de GitOps y alta disponibilidad", pero al revisar sus manifiestos no tenían probes, guardaban tokens estáticos en el runner y no existía umbral documentado de rollback.

> **Modelo mental:** En ingeniería de plataformas una decisión solo existe si está respaldada por un artefacto verificable: qué recurso (`Deployment` vs `StatefulSet`), qué límite numérico (error > 1 % durante 5 minutos) y qué componente concreto ejecuta la operación.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    Q["pregunta de dominio"] --> A["respuesta"]
    A --> ART["artefacto: archivo, comando o métrica"]
    ART -->|"existe y coincide"| OK["respuesta anclada"]
    ART -->|"no existe"| GEN["respuesta genérica"]
```

Ante cada pregunta de dominio en `checklist.md`, tu justificación arquitectónica se contrasta con un artefacto operativo concreto: un recurso (`Deployment` frente a `StatefulSet`), un componente (`operador` GitOps frente al `runner`) o un umbral medible (`rollback` con error > 1 % durante 5 min). El script `evaluar_checklist.sh` con `awk` rechaza respuestas cortas o frases vacías sin evidencia y solo aprueba decisiones **ancladas**, evitando auditorías basadas en buenas prácticas genéricas imposibles de verificar.

#### Glosario del tema
- **Decisión anclada**: Justificación técnica que especifica el artefacto, parámetro o métrica verificable en lugar de repetir definiciones abstractas.
- **GitOps**: Modelo operativo donde el estado deseado vive en Git y un controlador dentro del clúster sincroniza los cambios sin exponer credenciales externas al runner.
- **Runbook / Checklist de salida**: Conjunto de comprobaciones objetivas previas a considerar un sistema listo para producción.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo && cd ejemplo
```

```markdown
## 1. Deployment frente a StatefulSet
Usamos Deployment porque la API no necesita identidad estable ni almacenamiento propio; el estado vive en Postgres, no en el Pod.

## 2. GitOps y credenciales
El operador dentro del clúster lee del repositorio y no guarda credenciales de despliegue externas, a diferencia del runner de CD.

## 3. Canary y rollback
Desplegamos el 10 % con Helm y revertimos con rollback si la tasa de error supera el 1 % durante 5 minutos.
```

Crea `evaluar_checklist.sh`. `awk` recorre el archivo sección por sección:

```bash
#!/usr/bin/env bash
# evaluar_checklist.sh — cada respuesta del checklist debe nombrar una decisión técnica concreta
set -euo pipefail
awk '
  /^## / { if (titulo) evaluar(); titulo = substr($0, 4); respuesta = ""; n++; next }
  { respuesta = respuesta " " $0 }
  END { if (titulo) evaluar(); if (fallos) { print "fallo:" fallos; exit 1 }
        print "preguntas respondidas: " n; print "respuestas ancladas a una decisión: true" }
  function evaluar(   palabras, r) {
    r = tolower(respuesta)
    palabras = split(respuesta, _, /[[:space:]]+/) - 1
    if (palabras < 12) fallos = fallos " " titulo ": respuesta demasiado corta;"
    if (r ~ /es usar git como fuente de verdad|es una buena práctica/) fallos = fallos " " titulo ": respuesta genérica sin artefacto;"
    if (r !~ /deployment|statefulset|helm|postgres|operador|runner|canary|rollback/)
      fallos = fallos " " titulo ": sin decisión técnica nombrada;"
  }
' checklist.md
```

```bash
chmod +x evaluar_checklist.sh
./evaluar_checklist.sh
```

```text
preguntas respondidas: 3
respuestas ancladas a una decisión: true
```

> **Trampa común:** Redactar justificaciones vagas de arquitectura ("usamos GitOps porque es buena práctica") sin indicar dónde viven las credenciales, qué recurso almacena el estado o qué umbral concreto dispara el rollback.

#### Ejercicio verificable 3
Según `evaluar_checklist.sh`, ¿por qué rechazaría el evaluador la respuesta `"GitOps es usar Git como fuente de verdad para desplegar"` en la sección `## 2. GitOps y credenciales`?

**Respuesta esperada:** Porque tiene menos de 12 palabras, coincide con la frase genérica prohibida `es usar git como fuente de verdad` y no nombra ninguna decisión técnica o artefacto concreto (`operador`, `runner`, etc.).

</details>
