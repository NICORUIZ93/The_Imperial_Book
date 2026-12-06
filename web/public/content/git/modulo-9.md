# Módulo 9: Etiquetas (tags), Versionado Semántico (SemVer) y Releases reproducibles

> **De dónde venimos:** En el [Módulo 8: Stash, cherry-pick y bisect](/curso/git/8) dejaste listo en `~/labs/git/aurora-repo`: *Práctica real de stash con nombre, cherry-pick y bisect automatizado en aurora-repo*. Seguimos trabajando dentro de **la misma carpeta `~/labs/git/aurora-repo`** de **Repositorio Tienda Aurora (aurora-repo)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Etiquetas (tags), Versionado Semántico (SemVer) y Releases reproducibles**.

## Aprende construyendo

### Tema 1: Tags anotados (-a) vs ligeros y subida explícita al remoto · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear tag anotado `v1.0.0`: Recuerda que `git push` normal NO sube tags automáticamente
- subir el tag explícitamente con `git push origin v1.0.0`: Evita empujar tags experimentales con `--tags`
- inspeccionar el tag con `git show v1.0.0 --no-patch`: Muestra metadatos completos de lanzamiento

> **Antes de empezar:** Las ramas se mueven hacia adelante con cada commit; un **tag** se queda clavado para siempre en un commit exacto para marcar una versión lanzada (`v1.0.0`).

> **Problema real:** Un equipo intenta reconstruir el código exacto que tenía producción hace 2 meses pero nunca etiquetó sus lanzamientos.

> **Modelo mental:** Usa siempre **tags anotados** (`git tag -a v1.0.0 -m "..."`) para releases porque guardan autor, fecha, mensaje y admiten firma criptográfica.

#### Cómo funciona

```mermaid
flowchart LR
  Com["Commit estable"] --> Tag["git tag -a v1.0.0"] --> Push["git push origin v1.0.0"]
```

1. **Crear tag anotado `v1.0.0`:** Recuerda que `git push` normal NO sube tags automáticamente.
2. **Subir el tag explícitamente con `git push origin v1.0.0`:** Evita empujar tags experimentales con `--tags`.
3. **Inspeccionar el tag con `git show v1.0.0 --no-patch`:** Muestra metadatos completos de lanzamiento.

#### Glosario del tema
- **Tag anotado:** Objeto Git completo con autor, fecha, mensaje y soporte de firma, recomendado para releases.
- **`git describe --tags`:** Devuelve una etiqueta legible relativa al último tag (ej. `v1.0.0-3-g9a1b2c`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Repositorio Tienda Aurora (aurora-repo)** · Carpeta única `~/labs/git/aurora-repo` · Archivo que creas o editas ahora: `22_crear_tag.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/git/aurora-repo`: `remote:origin` · Comando para probarlo: `bash 22_crear_tag.sh`.

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `22_crear_tag.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
git tag -d v1.0.0 >/dev/null 2>&1 || true
git tag -a v1.0.0 -m "Release v1.0.0 de Tienda Aurora"
git push origin v1.0.0 --force
git show v1.0.0 --no-patch
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
bash 22_crear_tag.sh
```

Etiquetaste oficialmente la versión `v1.0.0` y la sincronizaste con tu remoto `origin`.

> **Salida esperada:**
> ```text
> tag v1.0.0
> Release v1.0.0 de Tienda Aurora
> ```

> **Trampa común:** Mover un tag ya publicado en producción (`v1.0.0`) a otro commit distinto: confunde a gestores de paquetes y cachés de CI (mejor publica `v1.0.1`).

> **Si algo falla:**
> - **El tag no aparece en GitHub tras `git push`:** Sube el tag explícitamente con `git push origin v1.0.0`.

> **Dudas frecuentes:**
> - *¿Qué hace `git push --follow-tags`?* Sube solo tags anotados alcanzables desde los commits que estás empujando.

#### Ejercicio verificable 1
¿Por qué debes preferir tags anotados (`git tag -a`) en lugar de tags ligeros para marcar versiones oficiales?

**Respuesta esperada:** Porque almacenan autor, fecha, mensaje de release y permiten firma criptográfica

</details>

### Tema 2: Versionado Semántico (MAJOR.MINOR.PATCH) sin ambigüedades · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- aplicar semver alineado con conventional commits: `fix:` -> PATCH, `feat:` -> MINOR, `BREAKING CHANGE:` / `feat!:` -> MAJOR
- usar pre-releases (`v2.0.0-rc.1`) antes de romper contratos: Permite a los clientes probar antes del salto
- generar lista de cambios entre tags (`git log v1.0.0..head --oneline`): Base de todo changelog automatizado

> **Antes de empezar:** Un número de versión `2.4.1` no es decorativo: comunica al instante a tus usuarios si actualizar es seguro o si puede romper su código.

> **Problema real:** Una librería rompe la firma de una función pública en una actualización `1.2.3 -> 1.2.4` y tumba a cientos de clientes.

> **Modelo mental:** **MAJOR** (`2.0.0`): cambio incompatible que rompe contratos previos. **MINOR** (`1.5.0`): nueva funcionalidad compatible hacia atrás. **PATCH** (`1.4.2`): solo corrección de errores compatible.

#### Cómo funciona

```mermaid
flowchart LR
  M["MAJOR (rompe compatibilidad)"] --- m["MINOR (feature compatible)"] --- P["PATCH (solo fix)"]
```

1. **Aplicar SemVer alineado con Conventional Commits:** `fix:` -> PATCH, `feat:` -> MINOR, `BREAKING CHANGE:` / `feat!:` -> MAJOR.
2. **Usar pre-releases (`v2.0.0-rc.1`) antes de romper contratos:** Permite a los clientes probar antes del salto.
3. **Generar lista de cambios entre tags (`git log v1.0.0..HEAD --oneline`):** Base de todo changelog automatizado.

#### Glosario del tema
- **SemVer:** Estándar `MAJOR.MINOR.PATCH` que comunica compatibilidad de contratos en cada versión.
- **`BREAKING CHANGE`:** Marca en Conventional Commits que dispara automáticamente incremento de versión MAJOR.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Repositorio Tienda Aurora (aurora-repo)** · Carpeta única `~/labs/git/aurora-repo` · Archivo que creas o editas ahora: `CHANGELOG.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/git/aurora-repo`: `22_crear_tag.sh` · Comando para probarlo: `git add CHANGELOG.md && git commit -m "docs: iniciar CHANGELOG de versiones"`.

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `CHANGELOG.md`:

```markdown
# Changelog
## v1.0.0
- feat: catalogo inicial, ofertas, tarifas de envio y tasa IVA 19%
- docs: guias de Code Review, SSH y rebase interactivo
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
git add CHANGELOG.md && git commit -m "docs: iniciar CHANGELOG de versiones"
```

Unir SemVer + Conventional Commits permite herramientas como `release-please` o `semantic-release` que automatizan tags y changelogs.

> **Salida esperada:**
> ```text
> [main ...] docs: iniciar CHANGELOG de versiones
> ```

> **Trampa común:** Quedarse eternamente en `0.x.y` para producción crítica cuando clientes reales ya dependen de tu API.

> **Si algo falla:**
> - **Nota:** En `0.y.z`, SemVer advierte que cualquier versión menor puede cambiar la API pública; al llegar a estabilidad real publica `1.0.0`.

> **Dudas frecuentes:**
> - *¿Qué significa `^1.4.0` en `package.json`?* Acepta cualquier actualización `MINOR` o `PATCH` (`<2.0.0`), pero nunca salta de `MAJOR`.

#### Ejercicio verificable 2
Según SemVer y Conventional Commits, ¿qué dígito de `1.4.2` incrementa un commit `feat:` compatible hacia atrás y cuál incrementa un `fix:`?

**Respuesta esperada:** feat: incrementa MINOR (1.5.0) y fix: incrementa PATCH (1.4.3)

</details>

### Tema 3: Empaquetar archivos de un release limpio con git archive · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- generar paquete reproducible desde `v1.0.0`: Excluye automáticamente todo lo ignorado y `.git`
- verificar su contenido con `tar -tzf`: Cero fugas de archivos locales
- añadir `*.tar.gz` a `.gitignore` si guardas entregas locales: Evita subir artefactos compilados a Git

> **Antes de empezar:** Cuando necesitas exportar una copia limpia de `v1.0.0` sin la carpeta `.git` ni archivos ignorados, `git archive` lo hace en un comando.

> **Problema real:** Alguien comprime la carpeta del proyecto entera con `zip -r` incluyendo `.git` (500 MB) y `.env` local.

> **Modelo mental:** `git archive` empaqueta estrictamente los archivos rastreados de un tag exacto en `.tar.gz` o `.zip`.

#### Cómo funciona

```mermaid
flowchart LR
  Tag["v1.0.0"] -->|"git archive"| Tar["aurora-v1.0.0.tar.gz (sin .git ni .env)"]
```

1. **Generar paquete reproducible desde `v1.0.0`:** Excluye automáticamente todo lo ignorado y `.git`.
2. **Verificar su contenido con `tar -tzf`:** Cero fugas de archivos locales.
3. **Añadir `*.tar.gz` a `.gitignore` si guardas entregas locales:** Evita subir artefactos compilados a Git.

#### Glosario del tema
- **`git archive`:** Crea un archivo comprimido limpio a partir de cualquier commit, rama o tag sin incluir `.git`.
- **Artefacto reproducible:** Paquete generado desde una etiqueta inmutable verificable por checksum.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Repositorio Tienda Aurora (aurora-repo)** · Carpeta única `~/labs/git/aurora-repo` · Archivo que creas o editas ahora: `23_empaquetar_release.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/git/aurora-repo`: `22_crear_tag.sh` · Comando para probarlo: `bash 23_empaquetar_release.sh`.

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `23_empaquetar_release.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
git archive --format=tar.gz --prefix=aurora-v1.0.0/ v1.0.0 -o /tmp/aurora-v1.0.0.tar.gz
tar -tzf /tmp/aurora-v1.0.0.tar.gz | head -n 6
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
bash 23_empaquetar_release.sh
```

Empaquetaste limpiamente tu release `v1.0.0` en `/tmp` sin ensuciar el repositorio.

> **Salida esperada:**
> ```text
> aurora-v1.0.0/
> aurora-v1.0.0/.gitignore
> ...
> ```

> **Trampa común:** Comprimir la carpeta de trabajo en vez de usar `git archive`: arriesgas incluir `.env` o borradores locales.

> **Si algo falla:**
> - **Excluir carpetas de tests del archive:** Añade `tests/ export-ignore` en un archivo `.gitattributes`.

> **Dudas frecuentes:**
> - *¿Qué otros usos tiene `.gitattributes`?* Normalizar saltos de línea (`* text=auto eol=lf`) entre Windows, macOS y Linux.

#### Ejercicio verificable 3
¿Qué ventaja tiene `git archive v1.0.0` frente a comprimir manualmente la carpeta del repositorio con `zip`?

**Respuesta esperada:** Exporta exclusivamente los archivos rastreados del tag v1.0.0 sin incluir la carpeta .git ni archivos locales ignorados como .env

</details>

> **Hacia dónde vamos:** Ya tienes listo *Tag anotado v1.0.0 creado y sincronizado con origin en aurora-repo* dentro de `~/labs/git/aurora-repo`. En el [Módulo 10: Hooks y Worktrees](/curso/git/10) continuaremos sobre estos mismos archivos para avanzar a **Automatización y productividad avanzada: Hooks, Worktrees y .gitattributes**.
