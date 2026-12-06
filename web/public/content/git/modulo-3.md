# Módulo 3: Fusionar cambios (merge) y resolver conflictos sin miedo

> **De dónde venimos:** En el [Módulo 2: Ramas en Git](/curso/git/2) dejaste listo en `~/labs/git/aurora-repo`: *Rama feature/ofertas creada y probada de forma independiente sin tocar main*. Seguimos trabajando dentro de **la misma carpeta `~/labs/git/aurora-repo`** de **Repositorio Tienda Aurora (aurora-repo)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Fusionar cambios (merge) y resolver conflictos sin miedo**.

## Aprende construyendo

### Tema 1: Fast-Forward vs Merge Commit (--no-ff) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- fusionar `feature/ofertas` dentro de `main`: Trae `ofertas.txt` a `main`
- eliminar la rama ya integrada con `git branch -d feature/ofertas`: Mantiene limpio el repo
- conocer `git merge --no-ff` cuando quieras preservar un commit explícito de agrupación: Útil en algunos flujos de auditoría

> **Antes de empezar:** Cuando `main` no se movió mientras trabajabas en `feature/ofertas`, Git simplemente desliza el puntero `main` hacia adelante (*Fast-Forward*).

> **Problema real:** Dos personas no entienden por qué a veces `git merge` crea un commit de fusión y otras veces no.

> **Modelo mental:** Fast-Forward es avanzar el marcador sobre una carretera recta; un Merge Commit (3-way merge) une dos carriles distintos que avanzaron a la vez.

#### Cómo funciona

```mermaid
flowchart LR
  M["main"] -->|"git merge feature/ofertas"| FF["Fast-Forward: main apunta al commit de ofertas"]
```

1. **Fusionar `feature/ofertas` dentro de `main`:** Trae `ofertas.txt` a `main`.
2. **Eliminar la rama ya integrada con `git branch -d feature/ofertas`:** Mantiene limpio el repo.
3. **Conocer `git merge --no-ff` cuando quieras preservar un commit explícito de agrupación:** Útil en algunos flujos de auditoría.

#### Glosario del tema
- **Fast-Forward:** Fusión sin commit extra cuando la rama destino no tiene commits nuevos desde que nació la rama fuente.
- **3-way Merge:** Fusión que combina dos ramas divergentes usando su ancestro común y genera un nuevo merge commit.


[Laboratorio visual interactivo: Practica Merge vs Rebase en el grafo DAG](/visuals/temas/git/grafo-ramas-rebase.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Repositorio Tienda Aurora (aurora-repo)** · Carpeta única `~/labs/git/aurora-repo` · Archivo que creas o editas ahora: `07_merge_ff.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/git/aurora-repo`: `04_crear_rama.sh` · Comando para probarlo: `bash 07_merge_ff.sh`.

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `07_merge_ff.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
git switch main
git merge feature/ofertas
git branch -d feature/ofertas
ls -1 ofertas.txt
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
bash 07_merge_ff.sh
```

`ofertas.txt` ya forma parte de `main` y la rama temporal quedó eliminada limpiamente.

> **Salida esperada:**
> ```text
> Fast-forward
> Deleted branch feature/ofertas
> ofertas.txt
> ```

> **Trampa común:** Hacer `git merge` parado en la rama equivocada: siempre cámbiate primero a la rama que **recibe** los cambios (`main`).

> **Si algo falla:**
> - **Abortar un merge a medias:** Ejecuta `git merge --abort` para volver al estado limpio anterior.

> **Dudas frecuentes:**
> - *¿Qué es Squash Merge en GitHub?* Junta todos los commits pequeños de un PR en un solo commit limpio sobre `main`.

#### Ejercicio verificable 1
¿En qué situación realiza Git un *Fast-Forward merge* sin crear un nuevo commit de fusión?

**Respuesta esperada:** Cuando la rama destino no recibió ningún commit nuevo desde que se creó la rama que estás fusionando

</details>

### Tema 2: Provocar y resolver un conflicto real paso a paso sin pánico · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear un conflicto controlado en `ofertas.txt` entre `main` y `fix/precio-oferta`: Practicarlo a propósito quita el miedo para siempre
- resolver dejando el valor correcto y sin marcas `<<<`: Verifica con `git diff --check` que no quedaron marcadores olvidados
- completar la fusión con `git add` y `git commit`: Conflicto resuelto como profesional

> **Antes de empezar:** Un conflicto NO es un error grave: es simplemente Git diciéndote «dos personas editaron exactamente la misma línea; elige tú cuál queda (o combina ambas)».

> **Problema real:** Principiantes ven `<<<<<<< HEAD` y borran todo el repositorio para volver a clonar.

> **Modelo mental:** Las marcas `<<<<<<< HEAD` (tu rama actual), `=======` (separador) y `>>>>>>> otra-rama` (la rama entrante) son solo corchetes de texto normal: los editas, borras las marcas, haces `git add` y `git commit`.

#### Cómo funciona

```mermaid
flowchart LR
  C["Conflicto en línea 1"] --> Edit["Elegir texto final + borrar <<< === >>>"] --> Add["git add + git commit"]
```

1. **Crear un conflicto controlado en `ofertas.txt` entre `main` y `fix/precio-oferta`:** Practicarlo a propósito quita el miedo para siempre.
2. **Resolver dejando el valor correcto y sin marcas `<<<`:** Verifica con `git diff --check` que no quedaron marcadores olvidados.
3. **Completar la fusión con `git add` y `git commit`:** Conflicto resuelto como profesional.

#### Glosario del tema
- **Marcadores de conflicto:** Líneas `<<<<<<<`, `=======` y `>>>>>>>` que Git inserta para señalar las dos versiones en disputa.
- **`git merge --abort`:** Cancela una fusión en curso y devuelve tu rama al estado exacto previo al conflicto.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Repositorio Tienda Aurora (aurora-repo)** · Carpeta única `~/labs/git/aurora-repo` · Archivo que creas o editas ahora: `08_resolver_conflicto.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/git/aurora-repo`: `ofertas.txt` · Comando para probarlo: `bash 08_resolver_conflicto.sh`.

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `08_resolver_conflicto.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
git switch -c fix/precio-oferta
echo "CAF-001 | 20% descuento VIP" > ofertas.txt
git commit -am "fix: ajustar descuento VIP a 20%"
git switch main
echo "CAF-001 | 18% descuento fin de semana" > ofertas.txt
git commit -am "feat: promo fin de semana 18%"
git merge fix/precio-oferta || true
echo "CAF-001 | 20% VIP / 18% fin de semana" > ofertas.txt
git add ofertas.txt
git commit -m "merge: combinar promo fin de semana y descuento VIP"
git branch -d fix/precio-oferta
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
bash 08_resolver_conflicto.sh
```

Provocaste un conflicto real, combinaste ambas reglas de negocio, limpiaste marcadores y cerraste la fusión.

> **Salida esperada:**
> ```text
> [main ...] merge: combinar promo fin de semana y descuento VIP
> ```

> **Trampa común:** Hacer `git add` dejando una línea `>>>>>>>` olvidada dentro del archivo, rompiendo el compilador.

> **Si algo falla:**
> - **Revisar que no quedó ningún marcador:** Ejecuta `git diff --check` antes del `commit`.

> **Dudas frecuentes:**
> - *¿Puedo usar VS Code para resolver conflictos?* Sí, muestra botones de un clic («Aceptar actual», «Aceptar entrante», «Aceptar ambos»).

#### Ejercicio verificable 2
Después de editar el archivo y borrar las marcas `<<<<<<<`, `=======` y `>>>>>>>`, ¿qué dos comandos finalizan la resolución del conflicto de un merge?

**Respuesta esperada:** git add <archivo> y git commit

</details>

### Tema 3: Recordar resoluciones repetidas con git rerere · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- activar `git config rerere.enabled true`: Funcionalidad nativa sin plugins
- revisar siempre el diff antes de commitear: Nunca confíes a ciegas sin mirar
- mantener ramas cortas como mejor prevención real de conflictos: La mejor resolución es evitar conflictos largos

> **Antes de empezar:** Si resuelves el mismo conflicto repetidamente en ramas largas, Git puede recordar cómo lo resolviste la primera vez.

> **Problema real:** Un equipo resuelve manualmente el mismo conflicto 6 veces durante pruebas de integración.

> **Modelo mental:** `rerere` (*Reuse Recorded Resolution*) es la memoria fotográfica de Git: aprende tu resolución y la reaplica automáticamente si vuelve a aparecer.

#### Cómo funciona

```mermaid
flowchart LR
  R1["1ra vez: resuelves conflicto"] --> DB["Git guarda solución (rerere)"] --> R2["2da vez: aplica automáticamente"]
```

1. **Activar `git config rerere.enabled true`:** Funcionalidad nativa sin plugins.
2. **Revisar siempre el diff antes de commitear:** Nunca confíes a ciegas sin mirar.
3. **Mantener ramas cortas como mejor prevención real de conflictos:** La mejor resolución es evitar conflictos largos.

#### Glosario del tema
- **`git rerere`:** Función integrada que registra y reutiliza resoluciones de conflictos recurrentes.
- **`conflictStyle = zdiff3`:** Configuración recomendada que además muestra el código original común (`|||||||`) para entender mejor qué cambió cada lado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Repositorio Tienda Aurora (aurora-repo)** · Carpeta única `~/labs/git/aurora-repo` · Archivo que creas o editas ahora: `09_config_pro.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/git/aurora-repo`: `.git` · Comando para probarlo: `bash 09_config_pro.sh`.

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `09_config_pro.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
git config rerere.enabled true
git config merge.conflictStyle zdiff3
git config --list --local | grep -E "rerere|conflictStyle"
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
bash 09_config_pro.sh
```

Activar `merge.conflictStyle zdiff3` es uno de los mejores trucos senior de Git: te muestra la versión base original en medio de cada conflicto.

> **Salida esperada:**
> ```text
> rerere.enabled=true
> merge.conflictstyle=zdiff3
> ```

> **Trampa común:** Confiar en una resolución automática sin ejecutar tus pruebas unitarias después.

> **Si algo falla:**
> - **Git antiguo no soporta `zdiff3`:** Usa `diff3` en versiones menores a Git 2.35.

> **Dudas frecuentes:**
> - *¿Afecta esto a mis compañeros?* No: es una configuración personal que solo mejora cómo ves tú los conflictos.

#### Ejercicio verificable 3
¿Qué información adicional muestra `merge.conflictStyle = zdiff3` al aparecer un conflicto?

**Respuesta esperada:** Muestra el contenido original del ancestro común entre ambas ramas para entender qué cambió cada lado

</details>

> **Hacia dónde vamos:** Ya tienes listo *Fusión de feature/ofertas en main y resolución práctica de un conflicto real en catalogo.txt* dentro de `~/labs/git/aurora-repo`. En el [Módulo 4: Rebase limpio](/curso/git/4) continuaremos sobre estos mismos archivos para avanzar a **Rebase limpio, rebase interactivo y la regla de oro de no reescribir historia pública**.
