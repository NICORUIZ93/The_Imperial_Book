# Módulo 1: Inspeccionar cambios e historial: status, diff, log y show

> **De dónde venimos:** En el [Módulo 0: Primeros pasos Git](/curso/git/0) dejaste listo en `~/labs/git/aurora-repo`: *Repositorio Git vivo ~/labs/git/aurora-repo con identidad configurada y tu primer archivo guardado*. Seguimos trabajando dentro de **la misma carpeta `~/labs/git/aurora-repo`** de **Repositorio Tienda Aurora (aurora-repo)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Inspeccionar cambios e historial: status, diff, log y show**.

## Aprende construyendo

### Tema 1: Leer cambios línea por línea con git diff y git diff --staged · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- agregar un tercer producto a `catalogo.txt`: Modificamos un archivo ya rastreado
- ver la diferencia antes y después de `git add`: Comprueba `git diff` vs `git diff --staged`
- confirmar el commit limpio: Tu historial suma un segundo cambio verificable

> **Antes de empezar:** Antes de sellar un commit conviene revisar exactamente qué líneas agregaste (`+`) o quitaste (`-`).

> **Problema real:** Un desarrollador hace commit de un `console.log` de depuración olvidado porque nunca revisó su `git diff`.

> **En palabras sencillas:** `git diff` compara tu escritorio contra la caja; `git diff --staged` muestra lo que ya está dentro de la caja listo para el commit.

#### Cómo funciona

```mermaid
flowchart LR
  WD["Escritorio"] -->|"git diff"| ST["Staging"] -->|"git diff --staged"| HEAD["Último commit (HEAD)"]
```

1. **Agregar un tercer producto a `catalogo.txt`:** Modificamos un archivo ya rastreado.
2. **Ver la diferencia antes y después de `git add`:** Comprueba `git diff` vs `git diff --staged`.
3. **Confirmar el commit limpio:** Tu historial suma un segundo cambio verificable.

#### Glosario del tema
- **`git diff`:** Muestra diferencias línea por línea entre tu directorio de trabajo y el área de staging.
- **`HEAD`:** Puntero que indica en qué commit o rama estás parado ahora mismo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Repositorio Tienda Aurora (aurora-repo)** · Carpeta única `~/labs/git/aurora-repo` · Archivo que creas o editas ahora: `02_actualizar_catalogo.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/git/aurora-repo`: `catalogo.txt` · Comando para probarlo: `bash 02_actualizar_catalogo.sh`.

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `02_actualizar_catalogo.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
echo "TEC-003 | Teclado Mecanico | 89.90" >> catalogo.txt
git diff catalogo.txt
git add catalogo.txt
git diff --staged catalogo.txt
git commit -m "feat: agregar teclado mecanico al catalogo"
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
bash 02_actualizar_catalogo.sh
```

Observa el símbolo `+` delante de `TEC-003` tanto en `git diff` como en `git diff --staged`.

> **Salida esperada:**
> ```text
> +TEC-003 | Teclado Mecanico | 89.90
> [main ...] feat: agregar teclado mecanico al catalogo
> ```

> **Trampa común:** Correr `git diff` después de `git add` y asustarte porque no muestra nada: ya está en staging, debes usar `git diff --staged`.

> **Si algo falla:**
> - **El paginador se queda esperando `:`:** Pulsa la tecla `q` para salir de la vista de `diff` o `log`.

> **Dudas frecuentes:**
> - *¿Puedo añadir solo algunas líneas de un archivo?* Sí, con `git add -p` (modo interactivo por bloques).

#### Ejercicio verificable 1
¿Qué comando muestra las diferencias de los cambios que YA agregaste con `git add`?

**Respuesta esperada:** git diff --staged

</details>

### Tema 2: Explorar la historia con git log --oneline --graph y git show · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- listar el árbol compacto con `--oneline --graph`: Ves toda la evolución de `aurora-repo` de un vistazo
- inspeccionar el último commit con `git show head`: Muestra autor, mensaje y diff completo
- buscar commits por texto o archivo (`git log -s "teclado"`): Encuentra al instante cuándo se introdujo una línea

> **Antes de empezar:** El historial de Git es una mina de oro: te muestra qué cambió, quién lo hizo, cuándo y por qué.

> **Problema real:** Usar `git log` sin opciones llena la pantalla de texto largo difícil de escanear.

> **En palabras sencillas:** `git log --oneline --graph --decorate --all` dibuja un mapa limpio de una línea por commit con todas tus ramas.

#### Cómo funciona

```mermaid
flowchart LR
  Log["git log --oneline --graph"] --> Hash["SHA corto (ej. a1b2c3d)"] --> Show["git show a1b2c3d"]
```

1. **Listar el árbol compacto con `--oneline --graph`:** Ves toda la evolución de `aurora-repo` de un vistazo.
2. **Inspeccionar el último commit con `git show HEAD`:** Muestra autor, mensaje y diff completo.
3. **Buscar commits por texto o archivo (`git log -S "Teclado"`):** Encuentra al instante cuándo se introdujo una línea.

#### Glosario del tema
- **`git show <commit>`:** Muestra los metadatos y cambios exactos de un commit concreto.
- **`git log -S "texto"`:** Búsqueda *pickaxe* que localiza qué commit añadió o eliminó una cadena exacta.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Repositorio Tienda Aurora (aurora-repo)** · Carpeta única `~/labs/git/aurora-repo` · Archivo que creas o editas ahora: `03_explorar_log.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/git/aurora-repo`: `02_actualizar_catalogo.sh` · Comando para probarlo: `bash 03_explorar_log.sh`.

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `03_explorar_log.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
git log --oneline --graph --decorate -n 5
git show --stat HEAD
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
bash 03_explorar_log.sh
```

Verás tus commits ordenados del más reciente al más antiguo y el resumen `--stat` del último cambio.

> **Salida esperada:**
> ```text
> * <sha> (HEAD -> main) feat: agregar teclado mecanico al catalogo
> ...
> ```

> **Trampa común:** Olvidar poner `-n 5` o `q` en repositorios gigantes con miles de commits.

> **Si algo falla:**
> - **Crear alias rápido:** `git config --global alias.lg "log --oneline --graph --decorate --all"` te permite escribir solo `git lg`.

> **Dudas frecuentes:**
> - *¿Cómo veo quién escribió cada línea de un archivo?* Con `git blame catalogo.txt` (útil para encontrar contexto, nunca para culpar).

#### Ejercicio verificable 2
¿Qué opción de `git log` busca qué commit añadió o eliminó una palabra específica en el código?

**Respuesta esperada:** -S (git log -S "texto")

</details>

### Tema 3: Enmendar el último commit y mensajes claros con Conventional Commits · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir prefijos claros (`feat:`, `fix:`, `docs:`, `chore:`): Cualquier persona entiende el impacto del cambio en 2 segundos
- practicar `git commit --amend --no-edit` sobre un archivo nuevo local: Ajusta el último commit sin crear basura
- nunca hacer `--amend` sobre commits ya publicados en `main` compartido: Reescribe el hash del commit

> **Antes de empezar:** Acabas de hacer un commit local y te diste cuenta de una falta de ortografía en el mensaje o que olvidaste añadir un archivo pequeño.

> **Problema real:** Un historial lleno de commits `fix`, `ahora si`, `prueba 3` vuelve imposible generar changelogs o entender qué rompió algo.

> **En palabras sencillas:** `git commit --amend` abre la última foto local (solo si aún NO la subiste a un repo compartido) para corregir el mensaje o añadir un archivo olvidado; y **Conventional Commits** (`feat:`, `fix:`, `docs:`, `refactor:`) estandariza el prefijo.

#### Cómo funciona

```mermaid
flowchart LR
  Msg["feat: nueva funcion | fix: correccion | docs: guia"] --> Clean["Historial legible + changelog automático"]
```

1. **Escribir prefijos claros (`feat:`, `fix:`, `docs:`, `chore:`):** Cualquier persona entiende el impacto del cambio en 2 segundos.
2. **Practicar `git commit --amend --no-edit` sobre un archivo nuevo local:** Ajusta el último commit sin crear basura.
3. **Nunca hacer `--amend` sobre commits ya publicados en `main` compartido:** Reescribe el hash del commit.

#### Glosario del tema
- **Conventional Commits:** Convención de mensajes `tipo(alcance): resumen` para historiales claros y releases automáticos.
- **`git commit --amend`:** Reemplaza el último commit local por uno nuevo con cambios o mensaje corregidos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Repositorio Tienda Aurora (aurora-repo)** · Carpeta única `~/labs/git/aurora-repo` · Archivo que creas o editas ahora: `README.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/git/aurora-repo`: `.git` · Comando para probarlo: `git add README.md && git commit -m "docs: agregar README inicial del repositorio"`.

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `README.md`:

```markdown
# Tienda Aurora Repo
Repositorio de practica de Git de cero a master.
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
git add README.md && git commit -m "docs: agregar README inicial del repositorio"
```

Un mensaje con prefijo `docs:` comunica de inmediato que solo cambió documentación sin afectar código.

> **Salida esperada:**
> ```text
> [main ...] docs: agregar README inicial del repositorio
> ```

> **Trampa común:** Usar `git commit --amend` en commits que ya subiste a `main` compartido con tu equipo: genera historiales divergentes.

> **Si algo falla:**
> - **Se abrió el editor Vim al correr `git commit` sin `-m`:** Pulsa `Esc`, escribe `:wq` y `Enter` para guardar y salir (o `:q!` para cancelar).

> **Dudas frecuentes:**
> - *¿Puedo cambiar el editor por defecto de Git?* Sí: `git config --global core.editor "code --wait"`.

#### Ejercicio verificable 3
¿Cuándo está prohibido usar `git commit --amend`?

**Respuesta esperada:** Cuando ese commit ya fue subido (push) a una rama compartida con otros miembros del equipo

</details>

> **Hacia dónde vamos:** Ya tienes listo *Dominio completo de inspección de cambios e historial en aurora-repo* dentro de `~/labs/git/aurora-repo`. En el [Módulo 2: Ramas en Git](/curso/git/2) continuaremos sobre estos mismos archivos para avanzar a **Ramas (branches): trabajar en paralelo sin romper main**.
