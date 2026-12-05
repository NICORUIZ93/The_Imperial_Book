# Módulo 5: Recuperación de desastres y caza de bugs con `bisect`

> **Tu punto de partida real:** Tarde o temprano todos ejecutamos un `reset --hard` equivocado, quedamos en `detached HEAD` o heredamos un bug escondido entre cientos de commits. Aquí aprendes a recuperar trabajo aparentemente perdido con `git reflog` y a localizar regresiones exactas en segundos usando búsqueda binaria (`git bisect`).

> **De dónde venimos:** En el [Módulo 4: Rebase, stash y cherry-pick](/curso/git/4) cerraste *Rama local reescrita en commits atómicos limpios con dominio práctico de stash y cherry-pick*. Ahora abres `~/labs/git/m5` dentro del proyecto **Historial de un equipo** para dar el siguiente paso lógico: **Recuperación de desastres y caza de bugs con bisect**.

## Aprende construyendo

### Tema 1: Salir de `detached HEAD` y rescatar trabajo perdido con `reflog` · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- entender sin miedo qué significa estar en **`detached HEAD`** cuando inspeccionas un commit o tag antiguo;
- salvar commits hechos en `detached HEAD` o recuperar ramas tras un `git reset --hard` accidental;
- leer la bitácora local **`git reflog`** para volver a cualquier punto reciente de los últimos días.

> **Antes de seguir:** En Git, cualquier estado que haya llegado a ser un **commit** (incluso sin nombre de rama, incluso borrado por `reset --hard` o `branch -D`) permanece guardado localmente durante al menos 30 días por defecto en la base de objetos y registrado en `reflog`.

> **Problema real:** Ejecutas `git checkout a1b2c3d` para probar cómo funcionaba el código hace una semana, arreglas algo ahí sin notar el aviso de `detached HEAD`, haces dos commits y luego vuelves con `git switch main`. De repente tus dos commits nuevos no aparecen en `git log` por ninguna parte y crees haber perdido horas de trabajo.

> **Modelo mental:** Normalmente `HEAD` apunta a una etiqueta de rama (`HEAD -> main`), y esa rama apunta al commit. En **`detached HEAD`**, `HEAD` apunta **directamente al commit** sin ninguna rama debajo que avance con él. Mientras tanto, **`git reflog`** es la caja negra del avión: anota cada movimiento que hizo tu `HEAD` local (`commit`, `reset`, `rebase`, `switch`), permitiéndote saltar atrás hacia cualquier instantánea reciente.

#### Cómo funciona

```mermaid
flowchart LR
  D["HEAD suelto (detached HEAD)"] -->|"haces commit X (huérfano)"| Orphan["Commit X sin rama"]
  Orphan -->|"git switch main"| Lost["Inaccesible en git log normal"]
  Lost -->|"git reflog"| Hash["Encuentras hash de X"]
  Hash -->|"git switch -c rescate X"| Saved["¡Salvado en rama nueva!"]
```

1. **Detached HEAD sano:** Si solo estabas mirando código antiguo, vuelves sin riesgo con `git switch main`. Si creaste commits nuevos ahí, basta crear una rama en el sitio (`git switch -c mi-rescate`) antes de irte.
2. **La caja negra (`git reflog`):** Lista cronológicamente dónde estuvo `HEAD` (`HEAD@{0}`, `HEAD@{1}`, `HEAD@{2}`...), incluso después de `reset --hard` o rebases fallidos.
3. **Recuperación limpia:** Copias el hash justo anterior al desastre y creas una rama nueva (`git branch rescate <hash>`) o restauras tu rama actual (`git reset --hard HEAD@{1}`).

#### Glosario del tema
- **`detached HEAD`:** Estado en el que `HEAD` apunta directamente al hash de un commit en lugar de apuntar a una rama con nombre.
- **`git reflog`:** Registro cronológico local de cada actualización de `HEAD` y de las referencias en tu repositorio (no se comparte con el remoto).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Historial de un equipo** · Carpeta `~/labs/git/m5` · Archivo/entorno terminal en `~/labs/git/m5` · Estado previo: arrancas limpio en `~/labs/git/m5` tras completar la preparación inicial del capítulo · Ejecución: `mkdir lab-git-m5 && cd lab-git-m5 && git init`.

Simula el peor accidente cotidiano: crea un commit valioso, bórralo a propósito con `git reset --hard HEAD~1` y rescátalo intacto usando `git reflog`:

```bash
mkdir lab-git-m5 && cd lab-git-m5 && git init
printf "v1\n" > app.txt && git add app.txt && git commit -m "Commit estable v1"
printf "codigo valioso\n" > feature.txt && git add feature.txt && git commit -m "Implementa módulo valioso"
git reset --hard HEAD~1
ls -la
git log --oneline
git reflog -n 5
git reset --hard HEAD@{1}
ls -la
git log --oneline
```

> **Salida esperada:** Tras `git reset --hard HEAD~1`, `feature.txt` desaparece del disco y `git log` solo muestra `Commit estable v1`. `git reflog` muestra `HEAD@{1}: commit: Implementa módulo valioso`. Al ejecutar `git reset --hard HEAD@{1}`, `feature.txt` reaparece intacto junto a su commit original.

> **Trampa común:** Confiar en `reflog` para rescatar trabajo que **nunca pasó por `git commit`** (ni `git stash`): si modificaste un archivo sin guardarlo en un commit y lanzaste `git reset --hard` o `git restore`, ese texto jamás entró al almacén de objetos de Git.

> **Si algo falla:**
> - **Ejecutaste otro comando después del error y `HEAD@{1}` ya cambió:** Lee las líneas de `git reflog`, ubica el hash exacto de 7 caracteres junto al mensaje `commit: Implementa...` y usa ese hash directamente (`git branch rescate <hash>`).
> - **Hiciste commits en `detached HEAD` y volviste a `main`:** Busca el último `commit:` en `git reflog` y crea una rama sobre él con `git switch -c rescate <hash>`.

> **Dudas frecuentes:**
> - *¿Puedo ver el `reflog` de alguien más en el servidor?* No. El `reflog` es estrictamente local a tu computadora y registra únicamente tus propios movimientos en ese clon.

#### Ejercicio verificable 1
Acabas de ejecutar por accidente `git reset --hard HEAD~2` sobre una rama local y necesitas encontrar el hash del commit que apuntabas justo antes del reset. ¿Qué comando consultas?

**Respuesta esperada:** git reflog
</details>

### Tema 2: Encontrar el commit culpable en segundos con `git bisect` · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- reemplazar búsquedas lineales lentas por búsqueda binaria mediante `git bisect`;
- marcar un commit bueno conocido (`good`) y uno roto (`bad`) para partir el historial por la mitad;
- finalizar limpiamente la sesión de investigación con `git bisect reset`.

> **Antes de seguir:** Si una funcionalidad funcionaba hace 1.000 commits y hoy falla, revisar uno por uno llevaría días; la búsqueda binaria de `git bisect` encuentra al culpable exacto en **apenas 10 pasos** ($\log_2(1000) \approx 10$).

> **Problema real:** Regresas de vacaciones, ves que el cálculo de impuestos falla en producción y entre el último release bueno y hoy hay 64 commits mezclados de todo el equipo. Leer 64 diffs a ojo es lento y propenso a falsos sospechosos.

> **Modelo mental:** `git bisect` funciona como el juego de adivinar un número entre 1 y 100 preguntando *"¿es mayor o menor?"*. Le das a Git dos extremos: un punto actual donde **falla (`bad`)** y un punto pasado donde sabes que **funcionaba (`good`)**. Git salta justo al commit del centro; tú pruebas y respondes `good` o `bad`, descartando la mitad entera del historial en cada paso.

#### Cómo funciona

```mermaid
flowchart LR
  G["Commit 1 (good)"] --> M["Git salta al Commit 8 (mitad)"]
  B["Commit 16 (bad)"] --> M
  M -->|"¿Falla?"| Q{"git bisect good / bad"}
  Q -->|"En log2(N) pasos"| Culprit["Commit exacto culpable"]
  Culprit -->|"git bisect reset"| Back["Vuelves limpio a tu rama"]
```

1. **Inicio de sesión:** Ejecutas `git bisect start`, marcas el actual como roto (`git bisect bad`) y un hash o tag antiguo sano (`git bisect good <hash>`).
2. **Descarte exponencial:** Git sitúa tu carpeta en `detached HEAD` en el commit central y te indica cuántos pasos estimados quedan.
3. **Cierre obligatorio:** Cuando Git imprime `<hash> is the first bad commit`, ejecutas `git bisect reset` para regresar tu `HEAD` a la rama donde estabas originalmente.

#### Glosario del tema
- **`git bisect`:** Herramienta integrada de Git que aplica búsqueda binaria sobre el rango entre un commit bueno y uno malo para aislar el primer commit que introdujo una regresión.
- **`git bisect reset`:** Comando final que cierra la sesión de búsqueda binaria y devuelve el repositorio a la rama original.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Historial de un equipo** · Carpeta `~/labs/git/m5` · Archivo/entorno terminal en `~/labs/git/m5` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/git/m5` · Ejecución: `git switch -c demo-bisect`.

Genera un historial de 8 commits donde el commit #5 rompe silenciosamente un archivo y usa `git bisect` para localizarlo en 3 pasos:

```bash
git switch -c demo-bisect
for i in 1 2 3 4 5 6 7 8; do
  if [ "$i" -ge 5 ]; then echo "BUG" > estado.txt; else echo "OK" > estado.txt; fi
  git add estado.txt && git commit -m "Paso $i"
done
GOOD_HASH=$(git log --reverse --format="%H" | head -n 1)
git bisect start
git bisect bad HEAD
git bisect good "$GOOD_HASH"
# Repite revisar estado.txt y marcar good/bad según corresponda:
grep -q "OK" estado.txt && git bisect good || git bisect bad
grep -q "OK" estado.txt && git bisect good || git bisect bad
grep -q "OK" estado.txt && git bisect good || git bisect bad
git bisect reset
```

> **Salida esperada:** En apenas 3 pasos sobre 8 commits, Git imprime exactamente `<hash> is the first bad commit` apuntando al commit `"Paso 5"`, y `git bisect reset` te devuelve limpio a `demo-bisect`.

> **Trampa común:** Olvidar ejecutar `git bisect reset` después de hallar el bug, quedarte en `detached HEAD` en medio del historial y empezar a programar la solución ahí mismo.

> **Si algo falla:**
> - **Un commit intermedio no compila por otra razón y no puedes saber si tiene este bug o no:** Marca ese commit como `git bisect skip` y Git elegirá un vecino cercano para continuar la búsqueda binaria.
> - **Te equivocaste marcando `good` en lugar de `bad`:** Consulta `git bisect log` o reinicia rápido con `git bisect reset`.

> **Dudas frecuentes:**
> - *¿Funciona `git bisect` si el historial tiene ramas y merges?* Sí; Git recorre el grafo DAG real seleccionando puntos medios topológicos, no solo una lista lineal.

#### Ejercicio verificable 2
Si buscas una regresión en un rango de 1.024 commits entre un tag bueno y `HEAD`, ¿cuántas pruebas aproximadas necesita `git bisect` para encontrar el primer commit culpable?

**Respuesta esperada:** 10|diez
</details>

### Tema 3: Automatizar `bisect run` con scripts de prueba y `blame` limpio · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- delegar toda la búsqueda binaria a un comando automático usando `git bisect run <script>`;
- interpretar los códigos de salida estándar de Unix (`0`, `1-127`, `125`) que espera `bisect run`;
- consultar la autoría real de cada línea con `git blame` ignorando commits masivos de formateo mediante `.git-blame-ignore-revs`.

> **Antes de seguir:** Si puedes escribir un test o comando de una línea que devuelva éxito cuando el código está sano y error cuando falla, nunca vuelvas a correr `bisect` a mano: Git puede probar 500 revisiones mientras tomas café.

> **Problema real:** Tienes que revisar 120 commits entre dos versiones para encontrar cuándo bajó el rendimiento o falló un test unitario; probar manualmente 7 pasos compilando y corriendo pruebas cada vez resulta tedioso y lento. Además, cuando usas `git blame` sobre un archivo, el 90% de las líneas muestran al compañero que corrió Prettier el año pasado en vez del autor lógico original.

> **Modelo mental:** **`git bisect run`** conecta el motor de búsqueda binaria de Git directamente con tu suite de tests: si el script sale con código **`0`**, Git anota `good`; si sale distinto de cero (por ejemplo `1`), anota `bad`; y si el proyecto ni compila en ese punto, devuelves código especial **`125`** para que haga `skip`. Por su parte, **`.git-blame-ignore-revs`** es una lista de gafas filtrantes que le dice a `git blame` qué commits cosméticos debe volver transparentes.

#### Cómo funciona

```mermaid
flowchart LR
  Run["git bisect run ./test.sh"] -->|"Exit 0"| Good["Marca commit good"]
  Run -->|"Exit 1..127 (excepto 125)"| Bad["Marca commit bad"]
  Run -->|"Exit 125"| Skip["Salta commit (no compilable)"]
  Good --> Next["Siguiente punto medio"]
  Bad --> Next
```

1. **Contrato de códigos de salida:** Cualquier comando (`npm test`, `./gradlew test`, `pytest`, `grep`) sirve dentro de `git bisect run` siempre que devuelva `0` si pasa y `1` si falla.
2. **Script fuera del rastreo:** Asegúrate de que el script de prueba que usas no sea modificado o borrado al viajar atrás en el historial (guárdalo fuera del repo o sin rastrear).
3. **`blame` ignorando ruido:** Registras el hash completo de commits de refactor masivo de estilo en `.git-blame-ignore-revs` y ejecutas `git config blame.ignoreRevsFile .git-blame-ignore-revs` para ver quién escribió realmente la lógica detrás del formato.

#### Glosario del tema
- **`git bisect run`:** Modo automatizado que ejecuta un comando o script en cada paso de la búsqueda binaria clasificando cada commit según su código de salida.
- **`.git-blame-ignore-revs`:** Archivo versionado con hashes completos de commits de formateo o migración mecánica que `git blame` (y GitHub) omiten al atribuir autoría de líneas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Historial de un equipo** · Carpeta `~/labs/git/m5` · Archivo/entorno `check.sh` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/git/m5` · Ejecución: `GOOD_HASH=$(git log --reverse --format="%H" | head -n 1)`.

Automatiza completamente la caza del commit culpable `"Paso 5"` del ejercicio anterior con un único comando `git bisect run`, y configura luego un `.git-blame-ignore-revs` de prueba:

```bash
GOOD_HASH=$(git log --reverse --format="%H" | head -n 1)
git bisect start HEAD "$GOOD_HASH"
git bisect run grep -q "^OK$" estado.txt
git bisect reset
```

Ahora comprueba el funcionamiento de `.git-blame-ignore-revs`:

```bash
git blame estado.txt
NOISE_HASH=$(git rev-parse HEAD)
printf "# Commits de formato\n%s\n" "$NOISE_HASH" > .git-blame-ignore-revs
git blame --ignore-revs-file .git-blame-ignore-revs estado.txt
```

> **Salida esperada:** `git bisect run` recorre los pasos automáticamente en milisegundos sin intervención humana e imprime `<hash> is the first bad commit` para `"Paso 5"`. En la segunda parte, `git blame --ignore-revs-file` salta el hash listado atribuyendo la línea al commit anterior que la modificó.

> **Trampa común:** Guardar el script temporal `check.sh` dentro del repo rastreado y ejecutar `git bisect run ./check.sh`: al viajar a un commit antiguo donde `check.sh` no existía, el comando fallará como `bad` por archivo inexistente (`exit 127`). Colócalo en `/tmp/check.sh` o déjalo sin rastrear (`untracked`).

> **Si algo falla:**
> - **`bisect run` falla en un commit donde el código ni siquiera compilaba:** Envuelve tu comando en un pequeño script que devuelva `exit 125` si falla la compilación (`npm run build || exit 125`), así `bisect` salta ese punto en lugar de marcarlo falsamente como culpable del bug.
> - **`git blame --ignore-revs-file` se queja de hash corto:** Usa siempre los 40 caracteres completos de `git rev-parse <hash>`.

> **Dudas frecuentes:**
> - *¿Puedo usar `git bisect start HEAD <good>` en una sola línea?* Sí: el primer argumento tras `start` es el commit `bad` y los siguientes son los commits `good`.

#### Ejercicio verificable 3
Dentro de un script usado por `git bisect run`, ¿qué código de salida especial debes devolver para indicarle a Git que salte un commit (por ejemplo, porque no compila) sin marcarlo ni como bueno ni como malo?

**Respuesta esperada:** 125
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra tu entrenamiento de recuperación e investigación:
1. Provoca una pérdida simulada con `git reset --hard HEAD~1` sobre un commit nuevo y recupéralo íntegro localizando su hash en `git reflog`.
2. Crea un historial de 16 commits donde el noveno introduce una cadena `"ERROR"` en un archivo y encuentra el culpable sin tocar nada manualmente mediante `git bisect run`.
3. Ejecuta `git bisect reset` al terminar y verifica con `git status` que tu rama vuelve a estar sana y limpia.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Bitácora de rescate mediante reflog y script automatizado de detección con git bisect run* en `~/labs/git/m5`. En el [Módulo 6: Worktrees y escala](/curso/git/6) tomarás exactamente esta base para construir **Flujos a escala: worktrees, sparse-checkout y monorepos**.
