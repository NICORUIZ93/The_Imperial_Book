# Módulo 2: Ramas (branches): trabajar en paralelo sin romper main

> **De dónde venimos:** En el [Módulo 1: Historial y diff](/curso/git/1) dejaste listo en `~/labs/git/aurora-repo`: *Dominio completo de inspección de cambios e historial en aurora-repo*. Seguimos trabajando dentro de **la misma carpeta `~/labs/git/aurora-repo`** de **Repositorio Tienda Aurora (aurora-repo)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Ramas (branches): trabajar en paralelo sin romper main**.

## Aprende construyendo

### Tema 1: Qué es una rama por dentro (solo una etiqueta ligera hacia un commit) · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear y cambiar de rama en un paso con `git switch -c feature/ofertas`: Sintaxis moderna más clara que el antiguo `checkout`
- crear `ofertas.txt` y hacer commit en la rama: Verifica que `main` no tiene ese archivo todavía
- volver a `main` con `git switch main`: Comprueba cómo tu carpeta vuelve exactamente al estado de `main`

> **Antes de empezar:** Mucha gente le tiene miedo a las ramas creyendo que Git copia toda la carpeta del proyecto. En realidad, una rama es un archivo de 41 bytes que apunta a un commit.

> **Problema real:** Trabajar directo sobre `main` mientras desarrollas una funcionalidad incompleta bloquea despliegues urgentes.

> **En palabras sencillas:** Una **rama** es una etiqueta adhesiva pegada sobre un commit: al crear `feature/ofertas` y avanzar commits en ella, `main` se queda tranquila y estable atrás hasta que tú decidas unirla.

#### Cómo funciona

```mermaid
flowchart LR
  C1((C1)) --> C2((C2 · main))
  C2 --> C3((C3 · feature/ofertas))
```

1. **Crear y cambiar de rama en un paso con `git switch -c feature/ofertas`:** Sintaxis moderna más clara que el antiguo `checkout`.
2. **Crear `ofertas.txt` y hacer commit en la rama:** Verifica que `main` no tiene ese archivo todavía.
3. **Volver a `main` con `git switch main`:** Comprueba cómo tu carpeta vuelve exactamente al estado de `main`.

#### Glosario del tema
- **Rama (Branch):** Puntero móvil hacia un commit concreto que avanza automáticamente con cada commit nuevo.
- **`git switch -c <rama>`:** Comando moderno para crear una rama nueva y cambiarte a ella inmediatamente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Repositorio Tienda Aurora (aurora-repo)** · Carpeta única `~/labs/git/aurora-repo` · Archivo que creas o editas ahora: `04_crear_rama.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/git/aurora-repo`: `README.md` · Comando para probarlo: `bash 04_crear_rama.sh`.

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `04_crear_rama.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
git switch -c feature/ofertas
echo "CAF-001 | 15% descuento" > ofertas.txt
git add ofertas.txt
git commit -m "feat: agregar archivo de ofertas"
git switch main
git branch -v
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
bash 04_crear_rama.sh
```

Ahora tienes `main` intacta y `feature/ofertas` un commit adelante con `ofertas.txt`.

> **Salida esperada:**
> ```text
> * main ... docs: agregar README...
>   feature/ofertas ... feat: agregar archivo de ofertas
> ```

> **Trampa común:** Intentar cambiar de rama con cambios sin guardar que chocan con la rama destino.

> **Si algo falla:**
> - **Ya existe la rama `feature/ofertas`:** Cambia a ella sin `-c` (`git switch feature/ofertas`) o bórrala si ya se integró (`git branch -d`).

> **Dudas frecuentes:**
> - *¿`git switch` reemplaza a `git checkout`?* Sí: Git separó `checkout` en `git switch` (cambiar ramas) y `git restore` (restaurar archivos) para evitar confusiones.

#### Ejercicio verificable 1
En el fondo, ¿qué es una rama en Git?

**Respuesta esperada:** Un puntero ligero y móvil que referencia el hash de un commit específico

</details>

### Tema 2: Cómo almacena Git blobs, trees y commits (modelo mental interno) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- inspeccionar el contenido interno del último commit con `git cat-file -p head`: Ves el `tree`, `parent`, `author` y mensaje reales
- comprobar que `head` apunta a `refs/heads/main`: Entiendes qué significa *detached HEAD*
- comprender por qué nada se pierde fácilmente en git: Los objetos siguen en `.git/objects` hasta la recolección de basura

> **Antes de empezar:** Entender que Git guarda instantáneas (no listas de parches) explica por qué crear ramas y cambiar entre ellas es instantáneo.

> **Problema real:** Alguien piensa que borrar una rama borra los commits inmediatamente y entra en pánico.

> **En palabras sencillas:** Git es una base de datos de 3 objetos inmutables: **blob** (contenido de un archivo), **tree** (una carpeta con nombres y blobs) y **commit** (un tree + padre + autor + mensaje).

#### Cómo funciona

```mermaid
flowchart TD
  Com["Commit"] --> Tree["Tree (carpeta raíz)"]
  Tree --> B1["Blob: catalogo.txt"]
  Tree --> B2["Blob: README.md"]
```

1. **Inspeccionar el contenido interno del último commit con `git cat-file -p HEAD`:** Ves el `tree`, `parent`, `author` y mensaje reales.
2. **Comprobar que `HEAD` apunta a `refs/heads/main`:** Entiendes qué significa *detached HEAD*.
3. **Comprender por qué nada se pierde fácilmente en Git:** Los objetos siguen en `.git/objects` hasta la recolección de basura.

#### Glosario del tema
- **Detached HEAD:** Estado donde `HEAD` apunta directamente a un commit en vez de a una rama; si commiteas ahí, crea una rama antes de salir (`git switch -c rescate`).
- **`git cat-file -p`:** Comando de inspección interna que muestra el contenido real de cualquier objeto Git.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Repositorio Tienda Aurora (aurora-repo)** · Carpeta única `~/labs/git/aurora-repo` · Archivo que creas o editas ahora: `05_inspeccionar_objetos.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/git/aurora-repo`: `04_crear_rama.sh` · Comando para probarlo: `bash 05_inspeccionar_objetos.sh`.

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `05_inspeccionar_objetos.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
cat .git/HEAD
git cat-file -p HEAD
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
bash 05_inspeccionar_objetos.sh
```

Confirmas con tus propios ojos que `.git/HEAD` es simplemente una línea de texto: `ref: refs/heads/main`.

> **Salida esperada:**
> ```text
> ref: refs/heads/main
> tree ...
> parent ...
> ```

> **Trampa común:** Hacer commits en estado *detached HEAD* y luego volver a `main` sin crear una rama: esos commits quedan huérfanos.

> **Si algo falla:**
> - **Caíste en detached HEAD:** Si hiciste trabajo valioso ahí, corre `git switch -c mi-rescate` antes de volver a `main`.

> **Dudas frecuentes:**
> - *¿Por qué los hashes SHA de Git son tan seguros?* Si cambias una sola coma en un archivo o en un commit pasado, su hash cambia completamente.

#### Ejercicio verificable 2
¿Qué contiene literalmente el archivo `.git/HEAD` cuando estás trabajando normalmente en la rama `main`?

**Respuesta esperada:** ref: refs/heads/main

</details>

### Tema 3: Convenciones de nombres de ramas y limpieza tras integrar · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar prefijos claros (`feature/`, `fix/`, `hotfix/`, `docs/`): Fácil de filtrar y automatizar en CI
- distinguir `git branch -d` (seguro: solo si ya se fusionó) de `-d` (forzado): Protege tu trabajo no fusionado
- listar ramas fusionadas con `git branch --merged`: Limpieza segura en segundos

> **Antes de empezar:** Mantener ramas claras (`feature/...`, `fix/...`, `chore/...`) y borrar las que ya integraste evita cementerios de 80 ramas obsoletas.

> **Problema real:** Un repositorio tiene ramas llamadas `test`, `juan2`, `nueva-copia` y nadie sabe cuáles ya están en producción.

> **En palabras sencillas:** Una buena rama vive poco (horas o pocos días), tiene propósito en su nombre y se elimina en cuanto entra a `main`.

#### Cómo funciona

```mermaid
flowchart LR
  B["feature/cupones (corta vida)"] -->|"Integrada en main"| Del["git branch -d feature/cupones"]
```

1. **Usar prefijos claros (`feature/`, `fix/`, `hotfix/`, `docs/`):** Fácil de filtrar y automatizar en CI.
2. **Distinguir `git branch -d` (seguro: solo si ya se fusionó) de `-D` (forzado):** Protege tu trabajo no fusionado.
3. **Listar ramas fusionadas con `git branch --merged`:** Limpieza segura en segundos.

#### Glosario del tema
- **`git branch -d` vs `-D`:** `-d` rechaza borrar una rama con commits no integrados; `-D` fuerza el borrado.
- **Rama de vida corta:** Rama creada para un cambio concreto que se integra a `main` en 1–2 días para minimizar conflictos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Repositorio Tienda Aurora (aurora-repo)** · Carpeta única `~/labs/git/aurora-repo` · Archivo que creas o editas ahora: `06_listar_ramas.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/git/aurora-repo`: `04_crear_rama.sh` · Comando para probarlo: `bash 06_listar_ramas.sh`.

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `06_listar_ramas.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
git branch -vv
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
bash 06_listar_ramas.sh
```

Ves todas las ramas locales, su último commit y si tienen rama remota asociada.

> **Salida esperada:**
> ```text
> * main ...
>   feature/ofertas ...
> ```

> **Trampa común:** Mantener una rama abierta 3 semanas sin sincronizarla con `main`: acumula conflictos enormes.

> **Si algo falla:**
> - **Error `is not fully merged` al borrar:** Git te está protegiendo; integra la rama primero o usa `-D` solo si quieres descartarla.

> **Dudas frecuentes:**
> - *¿Puedo renombrar una rama local?* Sí: `git branch -m nombre-viejo nombre-nuevo`.

#### Ejercicio verificable 3
¿Por qué `git branch -d` es más seguro que `git branch -D` al limpiar ramas antiguas?

**Respuesta esperada:** Porque -d impide borrar accidentalmente una rama que contiene commits que todavía no fueron integrados

</details>

> **Hacia dónde vamos:** Ya tienes listo *Rama feature/ofertas creada y probada de forma independiente sin tocar main* dentro de `~/labs/git/aurora-repo`. En el [Módulo 3: Merge y conflictos](/curso/git/3) continuaremos sobre estos mismos archivos para avanzar a **Fusionar cambios (merge) y resolver conflictos sin miedo**.
