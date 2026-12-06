# Módulo 10: Docker en CI/CD: empaquetado automatizado, tags inmutables y pruebas en contenedores

> **De dónde venimos:** En el [Módulo 9: BuildKit y multi-arch](/curso/docker/9) dejaste listo en `~/labs/docker/aurora-ops`: *Dockerfile con BuildKit cache/secret mounts y configuración Buildx multi-arquitectura*. Seguimos trabajando dentro de **la misma carpeta `~/labs/docker/aurora-ops`** de **Tienda Aurora Ops (aurora-ops)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Docker en CI/CD: empaquetado automatizado, tags inmutables y pruebas en contenedores**.

## Aprende construyendo

### Tema 1: Etiquetado inmutable (git SHA + SemVer) y flujo de promoción sin recompilar · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- generar tag inmutable con el sha corto del commit: Trazabilidad 1:1 entre código y binario
- promover el mismo digest a staging y producción: Cero sorpresas por recompilaciones
- automatizar autenticación sin contraseñas largas (`github_token` / oidc): Mayor seguridad en CI

> **Antes de empezar:** Una regla de oro de DevOps: **construye una sola vez, despliega la misma imagen en dev, staging y producción**.

> **Problema real:** El equipo recompila la imagen para producción y entra una dependencia menor actualizada esa mañana que rompe el sitio.

> **Modelo mental:** Etiquetar por commit (`ghcr.io/aurora/api:sha-90cf765`) + versión (`:2.1.0`) hace que sepas exactamente qué línea de código corre en cada servidor.

#### Cómo funciona

```mermaid
flowchart LR
  Build["1 Build único (:sha-abc)"] --> Test["Smoke Test + Trivy"] --> Stag["Staging (:sha-abc)"] --> Prod["Producción (:sha-abc)"]
```

1. **Generar tag inmutable con el SHA corto del commit:** Trazabilidad 1:1 entre código y binario.
2. **Promover el mismo digest a staging y producción:** Cero sorpresas por recompilaciones.
3. **Automatizar autenticación sin contraseñas largas (`GITHUB_TOKEN` / OIDC):** Mayor seguridad en CI.

#### Glosario del tema
- **Build once, run anywhere:** Principio de construir una única imagen inmutable y promover ese mismo artefacto entre entornos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Ops (aurora-ops)** · Carpeta única `~/labs/docker/aurora-ops` · Archivo que creas o editas ahora: `20_tag_inmutable.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/docker/aurora-ops`: `app/Dockerfile.buildkit` · Comando para probarlo: `bash 20_tag_inmutable.sh`.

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

> **Salida esperada:**
> ```text
> aurora/api:sha-2026... (<id>)
> ```

> **Trampa común:** Sobrescribir el tag `:1.0` con código distinto después de haberlo desplegado: rompe auditorías y rollbacks.

> **Si algo falla:**
> - **¿Puedo añadir etiquetas OCI de metadatos (`org.opencontainers.image.revision`)?** Sí, con `LABEL` o `docker/metadata-action`.

> **Dudas frecuentes:**
> - *¿Cómo hago rollback si la versión nueva falla?* Despliegas de nuevo el tag SHA anterior que ya está intacto en el registro.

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

> **Antes de empezar:** Que `docker build` termine sin error no prueba que tu contenedor arranque sano ni responda `/health`.

> **Problema real:** Una imagen compila en verde pero al arrancar falla porque faltaba copiar un archivo `.json` en la etapa `runtime`.

> **Modelo mental:** Un **smoke test de imagen** arranca tu contenedor recién construido en CI, espera 1 segundo, consulta `/health` y falla el pipeline si no devuelve `200 OK`.

#### Cómo funciona

```mermaid
flowchart LR
  Img["aurora/api:2.1"] --> Run["Arrancar temporal"] --> Curl["GET /health -> ok:true"] --> Clean["docker rm -f"]
```

1. **Levantar el contenedor con el mismo modo endurecido que producción:** Prueba también `--read-only` y `USER node`.
2. **Verificar respuesta real de `/health`:** Asegura que el código arranca y responde JSON válido.
3. **Limpiar siempre en un `trap` de Bash:** Incluso si falla la prueba, no deja contenedores colgados.

#### Glosario del tema
- **Smoke test de imagen:** Verificación rápida post-build que arranca la imagen real y confirma su salud antes de publicarla.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Ops (aurora-ops)** · Carpeta única `~/labs/docker/aurora-ops` · Archivo que creas o editas ahora: `21_smoke_test_imagen.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/docker/aurora-ops`: `app/Dockerfile.buildkit` · Comando para probarlo: `bash 21_smoke_test_imagen.sh`.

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

> **Salida esperada:**
> ```text
> {"ok":true,"app":"aurora-ops"}
> ```

> **Trampa común:** No usar `trap` para limpiar el contenedor temporal si la prueba falla, dejando puertos ocupados en el runner.

> **Si algo falla:**
> - **Si tu app tarda más en iniciar (ej. Spring Boot):** Usa un pequeño bucle `for i in 1..15` esperando `/health` antes de fallar.

> **Dudas frecuentes:**
> - *¿Esto complementa las pruebas unitarias?* Sí: pruebas unitarias validan lógica; smoke test valida el empaquetado Docker completo.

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

> **Antes de empezar:** Unimos build, smoke test y preparación de publicación en un workflow reproducible listo para tu repositorio.

> **Problema real:** Publicar imágenes manualmente desde un portátil genera inconsistencias de arquitectura y cero trazabilidad.

> **Modelo mental:** Un workflow CI de Docker convierte cada PR en una verificación automática y cada tag `v*` en una publicación auditable a GHCR.

#### Cómo funciona

```mermaid
flowchart LR
  PR["PR / Push"] --> B["Build BuildKit"] --> S["Smoke test"] --> Reg["Push a GHCR (solo main/tags)"]
```

1. **Construir y correr `21_smoke_test_imagen.sh` en cada PR:** Detecta roturas de Dockerfile antes de mezclar.
2. **Publicar a GHCR solo en `main` o tags `v*`:** No ensucia el registro con ramas de prueba.
3. **Usar permisos mínimos (`packages: write`):** Principio de mínimo privilegio en CI.

#### Glosario del tema
- **GHCR:** GitHub Container Registry (`ghcr.io`), registro de contenedores integrado nativamente con GitHub Actions.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Ops (aurora-ops)** · Carpeta única `~/labs/docker/aurora-ops` · Archivo que creas o editas ahora: `.github/workflows/docker-ci.yml` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/docker/aurora-ops`: `21_smoke_test_imagen.sh` · Comando para probarlo: `test -f .github/workflows/docker-ci.yml && echo "Workflow Docker CI listo"`.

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

> **Salida esperada:**
> ```text
> Workflow Docker CI listo
> ```

> **Trampa común:** Dar `permissions: write-all` al workflow cuando solo necesita leer código y publicar paquetes en `main`.

> **Si algo falla:**
> - **Fallo de permisos al subir a GHCR:** Añade `packages: write` en el bloque `permissions:` del job de publicación.

> **Dudas frecuentes:**
> - *¿Puedo añadir Trivy justo antes del push?* Sí: usa `aquasecurity/trivy-action` bloqueando `CRITICAL`.

#### Ejercicio verificable 3
¿Por qué el smoke test debe ejecutarse ANTES del paso `push` al registro en el pipeline de CI?

**Respuesta esperada:** Para impedir que una imagen rota o mal empaquetada se publique en el registro de producción

</details>

> **Hacia dónde vamos:** Ya tienes listo *Pipeline CI completo .github/workflows/docker-ci.yml verificando imagen y smoke test* dentro de `~/labs/docker/aurora-ops`. En el [Módulo 11: Proxy inverso y TLS](/curso/docker/11) continuaremos sobre estos mismos archivos para avanzar a **Proxy inverso, TLS local y alta disponibilidad con Nginx en contenedores**.
