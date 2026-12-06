# Módulo 4: Rebase limpio, rebase interactivo y la regla de oro de no reescribir historia pública

> **De dónde venimos:** En el [Módulo 3: Merge y conflictos](/curso/git/3) dejaste listo en `~/labs/git/aurora-repo`: *Fusión de feature/ofertas en main y resolución práctica de un conflicto real en catalogo.txt*. Seguimos trabajando dentro de **la misma carpeta `~/labs/git/aurora-repo`** de **Repositorio Tienda Aurora (aurora-repo)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Rebase limpio, rebase interactivo y la regla de oro de no reescribir historia pública**.

## Aprende construyendo

### Tema 1: Rebase vs Merge: cuándo preferir historia lineal · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear `feature/envios` y avanzar `main` en paralelo: Escenario real de equipo
- ejecutar `git rebase main` estando en `feature/envios`: Reproduce el commit limpio encima de `main`
- integrar en `main` con fast-forward limpio: Historial 100 % lineal

> **Antes de empezar:** Al actualizar tu rama `feature/envios` con lo último de `main`, puedes hacer `merge main` (crea un nudo) o `rebase main` (reproduce tus commits limpios al final de `main`).

> **Problema real:** Un grafo con 40 cruces de «Merge branch main into feature» vuelve ilegible el historial.

> **Modelo mental:** **Rebase** despega tus commits locales de la rama privada y los vuelve a pegar ordenadamente encima del último commit de `main`, como si acabaras de empezar hoy.

#### Cómo funciona

```mermaid
flowchart LR
  M1((M1)) --> M2((M2 · main)) --> F1((F1' · feature rebased))
```

1. **Crear `feature/envios` y avanzar `main` en paralelo:** Escenario real de equipo.
2. **Ejecutar `git rebase main` estando en `feature/envios`:** Reproduce el commit limpio encima de `main`.
3. **Integrar en `main` con Fast-Forward limpio:** Historial 100 % lineal.

#### Glosario del tema
- **`git rebase`:** Reaplica los commits de tu rama actual encima de otra base generando nuevos hashes lineales.
- **Regla de oro del rebase:** Nunca hagas rebase sobre commits que ya existen en una rama compartida por otras personas (como `main`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Repositorio Tienda Aurora (aurora-repo)** · Carpeta única `~/labs/git/aurora-repo` · Archivo que creas o editas ahora: `10_rebase_lineal.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/git/aurora-repo`: `ofertas.txt` · Comando para probarlo: `bash 10_rebase_lineal.sh`.

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `10_rebase_lineal.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
git switch -c feature/envios
echo "Envio estandar: 5.00" > envios.txt
git add envios.txt && git commit -m "feat: agregar tarifa envio estandar"
git switch main
echo "TAZ-002 | 10% combo" >> ofertas.txt
git commit -am "feat: agregar combo taza en ofertas"
git switch feature/envios
git rebase main
git switch main && git merge feature/envios && git branch -d feature/envios
git log --oneline -n 4
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
bash 10_rebase_lineal.sh
```

El commit de `envios.txt` quedó pegado limpiamente encima del último commit de `main` sin merge commit innecesario.

> **Salida esperada:**
> ```text
> Historial lineal con envios.txt encima del combo taza
> ```

> **Trampa común:** Hacer `git rebase` sobre `main` después de haber hecho `git push` y luego forzar con `git push --force`: destruyes el trabajo de tus compañeros.

> **Si algo falla:**
> - **Conflicto durante un rebase:** Edita el archivo, haz `git add <archivo>` y continúa con `git rebase --continue` (o cancela con `git rebase --abort`).

> **Dudas frecuentes:**
> - *¿Si ya hice push de MI rama privada `feature/mi-tarea`, cómo subo tras rebase?* Usa SIEMPRE `git push --force-with-lease` (nunca `--force` a ciegas).

#### Ejercicio verificable 1
¿Por qué debes usar `git push --force-with-lease` en vez de `git push --force` tras rebasar tu propia rama de PR?

**Respuesta esperada:** Porque --force-with-lease verifica que nadie haya subido commits nuevos a esa rama remota antes de sobrescribirla

</details>

### Tema 2: Rebase interactivo (-i): reword, squash, fixup y autosquash · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- conocer las 4 órdenes clave: `pick`, `reword`, `squash`/`fixup`, `drop`: Domina la limpieza de PRs
- usar `git commit --fixup <sha>` + `git rebase -i --autosquash`: Flujo ultrarrápido de desarrolladores senior
- ejecutar siempre tus tests después de reordenar commits: Garantiza que cada commit compila sano

> **Antes de empezar:** Mientras desarrollas es normal hacer 5 commits rápidos («wip», «typo», «arreglar test»). Antes de abrir tu Pull Request, los ordenas en 1 o 2 commits impecables.

> **Problema real:** Un revisor recibe un PR con 18 commits desordenados («wip 1», «wip 2», «ups») imposibles de revisar paso a paso.

> **Modelo mental:** `git rebase -i HEAD~3` te abre la lista de tus últimos 3 commits para renombrar (`reword`), unir (`squash`/`fixup`), reordenar o eliminar (`drop`) antes de compartirlos.

#### Cómo funciona

```mermaid
flowchart LR
  Mess["wip + typo + fix"] -->|"rebase -i (fixup/squash)"| Clean["1 commit limpio: feat: calcular envio"]
```

1. **Conocer las 4 órdenes clave: `pick`, `reword`, `squash`/`fixup`, `drop`:** Domina la limpieza de PRs.
2. **Usar `git commit --fixup <sha>` + `git rebase -i --autosquash`:** Flujo ultrarrápido de desarrolladores senior.
3. **Ejecutar siempre tus tests después de reordenar commits:** Garantiza que cada commit compila sano.

#### Glosario del tema
- **`fixup` vs `squash`:** Ambos fusionan con el commit anterior; `fixup` descarta el mensaje temporal y `squash` te deja combinar mensajes.
- **`--autosquash`:** Reordena automáticamente commits creados con `--fixup` junto a su commit objetivo durante el rebase interactivo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Repositorio Tienda Aurora (aurora-repo)** · Carpeta única `~/labs/git/aurora-repo` · Archivo que creas o editas ahora: `11_guia_rebase_i.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/git/aurora-repo`: `10_rebase_lineal.sh` · Comando para probarlo: `git add 11_guia_rebase_i.md && git commit -m "docs: guia de comandos de rebase interactivo"`.

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `11_guia_rebase_i.md`:

```markdown
# Comandos de git rebase -i
- `pick`: conservar commit tal cual.
- `reword`: cambiar solo el mensaje.
- `squash`: unir con el commit anterior combinando mensajes.
- `fixup`: unir con el commit anterior descartando el mensaje temporal.
- `drop`: eliminar el commit.
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
git add 11_guia_rebase_i.md && git commit -m "docs: guia de comandos de rebase interactivo"
```

Tener esta referencia en tu repo te da control total antes de cada Pull Request.

> **Salida esperada:**
> ```text
> [main ...] docs: guia de comandos de rebase interactivo
> ```

> **Trampa común:** Rebasar interactivamente commits antiguos que ya están en `main`: hazlo solo sobre tus commits locales de la rama de trabajo.

> **Si algo falla:**
> - **Te equivocaste en medio de un rebase interactivo:** Ejecuta `git rebase --abort`, o incluso si ya terminó, recupéralo con `git reflog` (Módulo 5).

> **Dudas frecuentes:**
> - *¿Puedo usar `--exec "npm test"` con rebase?* Sí: `git rebase -i --exec "npm test" main` corre las pruebas en cada commit automáticamente.

#### Ejercicio verificable 2
En `git rebase -i`, ¿qué diferencia hay entre `squash` y `fixup`?

**Respuesta esperada:** Ambos combinan el commit con el anterior, pero fixup descarta automáticamente el mensaje temporal del commit fusionado

</details>

### Tema 3: Actualizar ramas con git pull --rebase y evitar merges basura · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- activar `git config pull.rebase true`: Historial limpio automáticamente
- preferir `git fetch` + inspección antes de integrar cambios grandes: Control total sin sorpresas
- comprobar tu configuración local: Verificación inmediata

> **Antes de empezar:** Cuando dos compañeros trabajan en la misma rama y ejecutas `git pull` normal, Git crea commits vacíos «Merge branch main of origin».

> **Problema real:** El historial de `main` se llena de docenas de commits de merge innecesarios por cada `git pull`.

> **Modelo mental:** Configurar `git config pull.rebase true` hace que `git pull` traiga los cambios remotos y coloque tus commits locales ordenadamente encima sin crear nudos.

#### Cómo funciona

```mermaid
flowchart LR
  Pull["git pull --rebase"] --> Fetch["1. git fetch"] --> Reb["2. git rebase origin/main"]
```

1. **Activar `git config pull.rebase true`:** Historial limpio automáticamente.
2. **Preferir `git fetch` + inspección antes de integrar cambios grandes:** Control total sin sorpresas.
3. **Comprobar tu configuración local:** Verificación inmediata.

#### Glosario del tema
- **`git pull --rebase`:** Descarga cambios remotos y reaplica tus commits locales encima en lugar de crear un merge commit.
- **`git fetch`:** Descarga novedades del remoto sin tocar todavía tu carpeta de trabajo ni tu rama local.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Repositorio Tienda Aurora (aurora-repo)** · Carpeta única `~/labs/git/aurora-repo` · Archivo que creas o editas ahora: `12_pull_rebase.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/git/aurora-repo`: `.git` · Comando para probarlo: `bash 12_pull_rebase.sh`.

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `12_pull_rebase.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
git config pull.rebase true
git config --get pull.rebase
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
bash 12_pull_rebase.sh
```

Tu repositorio ya queda configurado para evitar merges innecesarios al sincronizar.

> **Salida esperada:**
> ```text
> true
> ```

> **Trampa común:** Correr `git pull` con cambios sin guardar en el mismo archivo: guarda primero o usa `--autostash`.

> **Si algo falla:**
> - **Truco adicional:** `git config rebase.autoStash true` guarda y restaura automáticamente tus cambios sin commitear durante un rebase.

> **Dudas frecuentes:**
> - *¿Cuándo es mejor `git merge` que `git rebase`?* Para integrar una rama de feature larga hacia `main` si el equipo quiere conservar exactamente la agrupación histórica del PR.

#### Ejercicio verificable 3
¿Qué ventaja tiene activar `pull.rebase = true` al traer cambios del repositorio remoto?

**Respuesta esperada:** Evita crear merge commits automáticos innecesarios manteniendo tus commits locales en una línea limpia encima de los remotos

</details>

> **Hacia dónde vamos:** Ya tienes listo *Historial lineal practicado sobre una rama de feature con rebase* dentro de `~/labs/git/aurora-repo`. En el [Módulo 5: Deshacer y reflog](/curso/git/5) continuaremos sobre estos mismos archivos para avanzar a **Deshacer errores sin miedo: restore, reset, revert y la red de seguridad reflog**.
