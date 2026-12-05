# Módulo 2: Recuperación de desastres: reflog, reset, restore y bisect

> Aprende a rescatar trabajo tras un `reset --hard`, diferenciar `reset` de `revert` y `restore`, y localizar regresiones exactas con `git bisect`.

## Aprende construyendo

### Tema 1: `git reset` vs `git revert` vs `git restore` y rescate con `reflog` · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir qué altera cada modo de `git reset` (`--soft`, `--mixed`, `--hard`);
- usar `git revert` para deshacer commits ya compartidos sin romper el historial del equipo;
- recuperar un commit aparentemente perdido consultando `git reflog`.

> **Problema real:** borras tus últimos tres commits locales con `git reset --hard HEAD~3` por error al intentar limpiar la rama y sientes que perdiste dos horas de trabajo.

> **Modelo mental:** mientras un commit no sea recolectado por `git gc` (lo cual tarda semanas por defecto), sigue en la base de objetos `.git/objects`; `reflog` es la caja negra del avión que registra a dónde apuntó `HEAD` en cada paso.

#### Cómo funciona

```mermaid
flowchart LR
  C3["Commit C3 (perdido tras reset --hard)"] -.->|"Sigue 30+ días en .git/objects"| Reflog["git reflog registra SHA de C3"]
  Reflog -->|"git branch rescate SHA"| C3
```

Aunque `git reset --hard` retroceda tu rama y haga desaparecer `C3` de `git log`, Git conserva los objetos huérfanos en `.git/objects` durante más de 30 días por defecto. Cada movimiento previo de `HEAD` queda anotado en la bitácora local `git reflog` (como `HEAD@{1}`), donde recuperas el SHA exacto de `C3`. Ejecutar `git branch rescate <SHA>` reancla ese commit sin tocar `main`, rescatando cualquier trabajo que ya hubiera pasado por `git commit` en tu máquina.

#### Glosario del tema
- **Reflog:** registro local cronológico de movimientos de `HEAD` y de las referencias de ramas en tu repositorio local.
- **`git revert`:** crea un commit nuevo que aplica el cambio inverso de otro commit sin borrar historia existente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Reproduce una pérdida accidental con `reset --hard` y rescata el commit usando `git reflog`:

```bash
mkdir -p lab-reflog && cd lab-reflog
git init -q -b main && git config user.name "Dev" && git config user.email "dev@ejemplo.dev"
echo v1 > app.txt && git add . && git commit -qm "v1"
echo v2 > app.txt && git commit -qam "v2 trabajo valioso"
git reset --hard HEAD~1
cat app.txt # solo queda v1

git reflog -n 5
# Recupera creando una rama o reseteando al SHA anterior (HEAD@{1}):
git checkout -b rescate HEAD@{1}
cat app.txt # v2 recuperado íntegramente
```

> **Trampa común:** usar `git reset --hard` sobre commits con cambios sin confirmar (`working tree` sucio). Lo que nunca estuvo en `git add`/commit NO entra en `reflog`; por eso conviene hacer commits WIP frecuentes en ramas locales antes de limpiar.

#### Ejercicio verificable 1
¿Qué comando crea un commit nuevo que revierte el efecto de un commit específico sin reescribir la historia compartida?

**Respuesta esperada:** git revert
</details>

### Tema 2: Búsqueda binaria automatizada de bugs con `git bisect` · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- encontrar en `O(log n)` saltos el commit exacto que rompió una prueba;
- automatizar completamente la detección mediante `git bisect run`;
- cerrar limpiamente la sesión regresando a tu rama con `git bisect reset`.

> **Problema real:** la suite de pruebas pasaba el lunes y el viernes falla; entre medio hay 64 commits de cinco desarrolladores distintos y leerlos uno por uno tomaría horas.

> **Modelo mental:** `git bisect` parte el historial por la mitad igual que buscas una palabra abriendo un diccionario por el centro: con 64 commits bastan 6 comprobaciones para señalar el culpable exacto.

#### Cómo funciona

```mermaid
flowchart TD
  Good["Commit bueno conocido (v1.0)"] --> Mid["Mitad del rango: probar commit"]
  Bad["Commit roto actual (HEAD)"] --> Mid
  Mid -->|"exit 0 (pasa)"| Upper["Descarta mitad izquierda, busca hacia HEAD"]
  Mid -->|"exit != 0 (falla)"| Lower["Descarta mitad derecha, busca hacia bueno"]
```

1. Arrancar con `git bisect start HEAD v1.0` delimita el intervalo entre un commit sano y el fallo actual, saltando directo al commit central para ejecutar el script de `git bisect run`.
2. Si el comando devuelve `exit 0`, Git descarta toda la mitad izquierda y busca hacia `HEAD`; si devuelve un código distinto de `0` (salvo `125`), descarta la mitad derecha y retrocede hacia el commit bueno.
3. En `O(log n)` pasos (máximo 10 pruebas para 1 024 commits) señala el culpable exacto, tras lo cual `git bisect reset` te devuelve a tu rama evitando quedar en `detached HEAD`.

#### Glosario del tema
- **`git bisect run <cmd>`:** ejecuta un script en cada commit candidato; código de salida `0` marca el commit como bueno y cualquier otro código distinto de `0` (excepto `125`) lo marca como malo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Genera un historial de 8 commits donde uno introduce un fallo en el archivo `calc.sh` y deja que `git bisect run` lo identifique solo:

```bash
mkdir -p lab-bisect && cd lab-bisect
git init -q -b main && git config user.name "Dev" && git config user.email "dev@ejemplo.dev"
printf '#!/bin/sh\necho 42\n' > calc.sh && chmod +x calc.sh
git add calc.sh && git commit -qm "c0 bueno"
for i in 1 2 3; do echo "# doc $i" >> README.md && git add . && git commit -qm "doc $i"; done
printf '#!/bin/sh\necho 99\n' > calc.sh && git commit -qam "c4 bug silencioso"
for i in 5 6 7; do echo "# doc $i" >> README.md && git add . && git commit -qm "doc $i"; done

git bisect start HEAD HEAD~7
git bisect run sh -c 'test "$(./calc.sh)" = "42"'
git bisect reset
```

> **Trampa común:** olvidar ejecutar `git bisect reset` al terminar, lo que deja el repositorio atrapado en estado `detached HEAD` sobre el commit culpable.

#### Ejercicio verificable 2
Con 1024 commits entre el último punto bueno y el fallo actual, ¿cuántos pasos necesita como máximo `git bisect` para hallar el commit exacto?

**Respuesta esperada:** 10
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Ejecuta el script de `git bisect run` anterior y confirma que Git imprime `is the first bad commit` señalando exactamente a `c4 bug silencioso` antes de volver con `git bisect reset`.
