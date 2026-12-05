# Módulo 0: Git avanzado y estrategias de branching

> **Requisitos de este curso:** [Fundamentos](/curso/foundations). Lo que esos cursos enseñan aquí se usa sin volver a explicarlo; si algo no te suena, vuelve a su capítulo antes de seguir.


## Aprende construyendo


### Tema 1: Trunk-based development vs GitFlow · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Comparar el flujo de integración continua de trunk-based development frente al modelo de ramas de larga vida de GitFlow.
- Decidir qué estrategia adoptar según la frecuencia de despliegue, las ventanas de release y el uso de feature flags del equipo.
- Simular la integración de una rama de corta vida sobre `main` conservando el contexto del cambio.

> **Problema real:** Un equipo móvil y backend usa GitFlow con ramas `feature/` que duran tres semanas; al intentar fusionarlas en `develop` antes del corte de release, acumulan decenas de conflictos cruzados y bloquean los despliegues durante días (*merge hell*).

> **Modelo mental:** El costo de integrar código crece de forma no lineal con el tiempo que una rama vive separada de la línea principal. Trunk-based reduce ese delta al mínimo integrando a diario detrás de feature flags que desacoplan **despliegue** (subir código a producción) de **lanzamiento** (activarlo al usuario).

#### Glosario del tema
- **Trunk (`main`):** Rama principal única donde todos los desarrolladores integran cambios pequeños con alta frecuencia y que debe mantenerse siempre desplegable.
- **Feature flag:** Interruptor en configuración o código que permite fusionar e incluso desplegar funcionalidad incompleta de forma segura sin exponerla a usuarios finales.
- **Rama `release/`:** Rama temporal de estabilización propia de GitFlow para congelar funcionalidades, aplicar correcciones finales y empaquetar una versión etiquetada.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    subgraph TRUNK["Trunk-based"]
        direction LR
        TM1(("main")) --> TM2(("main")) --> TM3(("main")) --> TM4(("main")) --> TM5(("main")) --> TM6(("main")) --> TM7(("main")) --> TM8(("main"))
    end
    subgraph FLOW["GitFlow"]
        direction LR
        GM1(("main")) --> GM2(("main"))
        GD1(("develop")) --> GD2(("develop")) --> GD3(("develop"))
        GD1 --> GFX1(("feature/x")) --> GFX2(("feature/x")) --> GFX3(("feature/x")) --> GD2
        GD3 --> GR1(("release/1.2")) --> GR2(("release/1.2")) --> GM2
    end
```

Frente a **trunk-based development**, donde cada cambio pequeño converge a diario sobre un único `main` protegido por CI y **feature flags**, **GitFlow** mantiene `main` y `develop` junto a ramas largas `feature/x` y ramas temporales `release/1.2`. El modelo de tronco mantiene mínima la divergencia y elimina el *merge hell* en equipos que despliegan varias veces al día. En cambio, GitFlow ofrece una rama dedicada para congelar, estabilizar y parchear lanzamientos con revisiones de tienda o soporte LTS.

#### REGLA PRÁCTICA
Si el equipo despliega varias veces al día con CI/CD y puede ocultar trabajo incompleto detrás de un feature flag, trunk-based es la opción natural; si el producto se libera en versiones programadas (apps móviles con revisión de tienda, software con soporte LTS), GitFlow da una rama `release/` estable donde congelar y parchear sin bloquear `develop`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p academia-devops/src/modulo1/branching/trunk-demo
cd academia-devops/src/modulo1/branching/trunk-demo
docker run --rm -u "$(id -u):$(id -g)" -v "$(pwd)":/repo -w /repo --entrypoint sh alpine/git -c \
  "git init -q -b main && git config user.email demo@academia.dev && git config user.name demo && \
   echo v1 > app.txt && git add . && git commit -qm inicio && \
   git checkout -qb feature/x && echo 'v2 tras flag' >> app.txt && git commit -qam 'feature x' && \
   git checkout -q main && git merge --no-ff -q feature/x -m 'integra feature x' && \
   git log --oneline --graph --all"
```

> **Trampa común:** Adoptar trunk-based development eliminando ramas largas pero sin invertir en pruebas automatizadas ni feature flags: el resultado es un `main` roto continuamente que frena a todo el equipo.

#### Ejercicio verificable 1
Tu equipo desarrolla una aplicación móvil cuyas actualizaciones tardan 48 horas en revisión de tienda y además mantiene soporte para la versión anterior (`v1.4`). ¿Por qué GitFlow encaja mejor que trunk-based puro en este escenario y qué rama usarías para preparar `v1.5`?

**Respuesta esperada:** Porque las tiendas impiden desplegar varias veces al día de forma inmediata y requieren congelar código mientras se valida la entrega; usaría una rama `release/1.5` derivada de `develop` para estabilizar bugs de esa versión sin detener el desarrollo continuo en `develop`.

</details>

### Tema 2: Rebase interactivo vs merge · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Compactar y reordenar commits locales desordenados (`WIP`, `fix`) mediante `git rebase -i` antes de abrir un pull request.
- Distinguir cuándo es seguro reescribir historial y por qué hacerlo sobre ramas compartidas rompe el estado local de tus compañeros.

> **Problema real:** Un ingeniero ejecuta `git rebase -i` sobre la rama compartida `release/2.1` después de que tres colegas ya descargaron y construyeron trabajo encima, y luego hace `git push --force`. Al día siguiente sus compañeros ejecutan `git pull`, duplican commits con hashes distintos y generan conflictos masivos.

> **Modelo mental:** En Git un commit es inmutable y su hash SHA-1 depende de su contenido, mensaje y **commit padre**. Al hacer `rebase`, no "editas" commits existentes: creas commits nuevos con padres distintos y hashes nuevos, dejando huérfana la historia anterior que otros ya referencian.

#### Glosario del tema
- **Rebase interactivo (`git rebase -i`):** Modo que abre la lista de commits a reescribir para aplicar acciones como `pick`, `squash`, `fixup`, `reword` o `drop`.
- **Squash:** Operación de rebase que fusiona un commit con su predecesor combinando ambos cambios y permitiendo editar un mensaje único limpio.
- **Historial compartido:** Conjunto de commits que ya fueron publicados en un remoto y descargados por otros colaboradores o pipelines.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    subgraph Antes["Antes"]
        direction LR
        A_main(("main")) --> A_f1(("WIP")) --> A_f2(("fix")) --> A_f3(("fix2"))
    end
    subgraph Despues["Después de squash"]
        direction LR
        D_main(("main")) --> D_f1(("Añade validación"))
    end
```

Sobre una rama local llena de commits intermedios (`WIP`, `fix`, `fix2`), `git rebase -i` abre la secuencia interactiva para marcar los commits secundarios como `squash` o `fixup` y combinarlos sobre el primero. Como en Git todo commit es inmutable, la operación crea un único objeto nuevo (`Añade validación`) con el árbol fusionado y un **hash SHA-1** distinto. Así publicas un PR limpio y fácil de revisar, siempre sin reescribir commits que otros compañeros ya descargaron.

#### REGLA PRÁCTICA
`git rebase -i` solo es seguro en commits que nadie más haya descargado todavía (tu rama local de feature antes del push, o justo después si nadie más la tocó); en cuanto la rama es compartida, usa merge o tendrás que forzar el push y reescribir el historial que otros ya tienen.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p academia-devops/src/modulo1/rebase
cd academia-devops/src/modulo1/rebase
docker run --rm -u "$(id -u):$(id -g)" -v "$(pwd)":/repo -w /repo --entrypoint sh alpine/git -c \
  "git init -q -b main && git config user.email demo@academia.dev && git config user.name demo && \
   echo v1 > archivo.txt && git add . && git commit -qm WIP && \
   echo v2 >> archivo.txt && git commit -qam fix && \
   echo v3 >> archivo.txt && git commit -qam 'fix de verdad' && git log --oneline"
```

```bash
docker run --rm -u "$(id -u):$(id -g)" -v "$(pwd)":/repo -w /repo --entrypoint sh alpine/git -c \
  "GIT_SEQUENCE_EDITOR='sed -i 2,3s/^pick/squash/' GIT_EDITOR=true git rebase -i --root && git log --oneline"
```

> **Trampa común:** Usar `git push --force` en lugar de `git push --force-with-lease` tras limpiar una rama de PR: `--force` sobrescribe a ciegas commits que un revisor o bot de CI haya añadido mientras hacías el rebase.

#### Ejercicio verificable 2
En el laboratorio de rebase anterior ejecutas `sed -i 2,3s/^pick/squash/` sobre los tres commits (`WIP`, `fix`, `fix de verdad`). ¿Por qué el commit resultante tiene un hash SHA-1 distinto al del commit `WIP` original?

**Respuesta esperada:** Porque el commit resultante incorpora el árbol combinado de los tres commits y un nuevo mensaje/metadatos de rebase, y en Git cualquier cambio en el árbol, mensaje o padre produce un hash SHA-1 completamente nuevo.

</details>

### Tema 3: Bisect para encontrar regresiones · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Aislar el commit exacto que introdujo una regresión entre cientos de cambios usando búsqueda binaria con `git bisect`.
- Automatizar la detección con `git bisect run` y un script de prueba que devuelva códigos de salida estándar.

> **Problema real:** Tras desplegar el corte semanal con 180 commits, una consulta de facturación comienza a devolver totales erróneos; revisar manualmente decenas de PRs toma horas mientras el fallo sigue afectando clientes.

> **Modelo mental:** En un rango lineal de $N$ commits donde `good` funciona y `bad` falla, `git bisect` parte el espacio de búsqueda por la mitad en cada iteración ($\log_2 N$ pasos): con 1.000 commits encuentra el culpable en como máximo 10 evaluaciones.

#### Glosario del tema
- **Regresión:** Fallo introducido en código que antes funcionaba correctamente, acotado entre un commit sano (`good`) y uno defectuoso (`bad`).
- **`git bisect run`:** Subcomando que ejecuta un script en cada punto medio: código `0` marca el commit como `good`, distinto de `0` (excepto `125`) lo marca como `bad`.
- **Código `125` en bisect:** Convención especial que indica a `git bisect` omitir el commit actual (por ejemplo, si no compila) y probar uno adyacente.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    G["good: v1.0"] --> M["punto medio"] --> B["bad: HEAD (bug presente)"]
```

Indicando un commit sano (`good`, como `v1.0`) y otro con la regresión (`bad`, normalmente `HEAD`) mediante `git bisect start HEAD v1.0`, Git salta justo al **punto medio** del historial. En cada paso evalúas el fallo a mano o automáticamente con `git bisect run ./test-bug.sh`, donde `exit 0` marca `good`, distinto de `0` marca `bad` y `125` omite commits que no compilan. Al descartar la mitad del rango por iteración, aíslas el commit culpable en `log₂(N)` pruebas en lugar de revisar cientos de PRs.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p academia-devops/src/modulo1/bisect
cd academia-devops/src/modulo1/bisect
docker run --rm -u "$(id -u):$(id -g)" -v "$(pwd)":/repo -w /repo --entrypoint sh alpine/git -c '
  git init -q -b main && git config user.email demo@academia.dev && git config user.name demo
  echo "int suma(int a, int b) { return a + b; }" > Operacion.java && git add . && git commit -qm v1
  echo "int resta(int a, int b) { return a - b; }" >> Operacion.java && git commit -qam v2
  echo "int total(int a, int b) { return a - b; } // BUG: debería sumar" >> Operacion.java && git commit -qam v3-bug
  echo "int multiplica(int a, int b) { return a * b; }" >> Operacion.java && git commit -qam v4
  echo "int divide(int a, int b) { return a / b; }" >> Operacion.java && git commit -qam v5
  git log --oneline'
```

```bash
docker run --rm -u "$(id -u):$(id -g)" -v "$(pwd)":/repo -w /repo --entrypoint sh alpine/git -c '
  echo "#!/bin/sh
  grep -q BUG Operacion.java && exit 1 || exit 0" > /repo/test-bug.sh && chmod +x /repo/test-bug.sh
  git bisect start HEAD HEAD~4
  git bisect run ./test-bug.sh'
```

> **Trampa común:** Olvidar ejecutar `git bisect reset` al terminar la investigación o modificar archivos rastreados sin limpiar antes de pasar al siguiente paso; dejas el repositorio en estado `HEAD` desacoplado (*detached HEAD*) y puedes perder orientación sobre tu rama.

#### Ejercicio verificable 3
Si tienes un historial con 128 commits entre la versión sana y `HEAD`, ¿cuántas ejecuciones aproximadas necesitará `git bisect run` para localizar el commit culpable, y qué código de salida debe devolver `test-bug.sh` cuando el commit SÍ contiene el bug?

**Respuesta esperada:** Aproximadamente 7 ejecuciones ($\log_2 128 = 7$); el script debe devolver un código distinto de cero (por ejemplo `exit 1`) cuando el bug está presente para que Git marque ese commit como `bad`.

</details>

### Tema 4: Hooks de Git y commits firmados · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Configurar un hook `pre-commit` que intercepte secretos o código inválido antes de crear el commit local.
- Explicar los límites de seguridad de los hooks locales frente a controles obligatorios en CI y el valor de los commits firmados criptográficamente.

> **Problema real:** Un desarrollador sube accidentalmente una clave de acceso de AWS en `config.txt` porque olvidó validar el diff, o un atacante hace commit suplantando el `user.name` y `user.email` de un mantenedor en un repositorio sin verificación de firma.

> **Modelo mental:** `.git/hooks/` vive en tu copia local y nunca se versiona ni se impone automáticamente al clonar; los hooks dan retroalimentación rápida al autor, pero la garantía real del equipo vive en las reglas de rama protegida y firma criptográfica verificadas en el servidor/CI.

#### Glosario del tema
- **Hook `pre-commit`:** Script ejecutable en `.git/hooks/pre-commit` que Git invoca tras preparar el staging y antes de crear el commit; si sale con código distinto de `0`, aborta el commit.
- **Commit firmado (`git commit -S`):** Commit que adjunta una firma GPG o SSH verificable contra la clave pública del autor, impidiendo la suplantación trivial de `user.name`/`user.email`.
- **`--no-verify`:** Bandera de `git commit` que salta los hooks locales del lado cliente, demostrando por qué nunca reemplazan a los checks de CI.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    L["hook local (opcional)"] --> LC{"¿pasa?"}
    LC -->|"sí"| LO["commit creado"]
    LC -->|"no"| LX["commit cancelado"]
    C["CI del equipo (obligatoria)"] --> CC{"¿pasa?"}
    CC -->|"sí"| CO["PR fusionable"]
    CC -->|"no"| CX["PR bloqueada"]
```

Cada intento de `git commit` ejecuta primero `.git/hooks/pre-commit`, que revisa `git diff --cached` y cancela el commit si sale con código distinto de `0` al detectar una palabra clave como `SECRETO`. Sin embargo, ese freno local es opcional porque `.git/hooks/` no se comparte al clonar y cualquiera puede saltarlo con `--no-verify`. Por eso la **CI obligatoria** en ramas protegidas —junto a commits firmados con `git commit -S`— es quien realmente impide fusionar secretos o identidades suplantadas en `main`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p academia-devops/src/modulo1/hooks
cd academia-devops/src/modulo1/hooks
docker run --rm -u "$(id -u):$(id -g)" -v "$(pwd)":/repo -w /repo --entrypoint sh alpine/git -c '
  git init -q -b main && git config user.email demo@academia.dev && git config user.name demo
  mkdir -p .git/hooks
  printf "#!/bin/sh\nif git diff --cached | grep -q SECRETO; then echo \"bloqueado: SECRETO detectado\"; exit 1; fi\n" > .git/hooks/pre-commit
  chmod +x .git/hooks/pre-commit
  echo "config normal" > config.txt && git add . && git commit -qm ok && git log --oneline'
```

```bash
docker run --rm -u "$(id -u):$(id -g)" -v "$(pwd)":/repo -w /repo --entrypoint sh alpine/git -c '
  echo "DB_PASSWORD=SECRETO123" >> config.txt
  git add . && git commit -qm "intento con secreto"; echo "codigo de salida: $?"'
```

> **Trampa común:** Inspeccionar los archivos del directorio de trabajo (`grep SECRETO config.txt`) dentro de un `pre-commit` en lugar de usar `git diff --cached`: si alguien edita sin hacer `git add`, o hace staging parcial con `git add -p`, el hook evaluará lo que no se va a commitear.

#### Ejercicio verificable 4
Un compañero clona el repositorio donde configuraste `.git/hooks/pre-commit` y logra hacer commit de `SECRETO123` sin que el hook lo detenga. ¿Por qué ocurrió esto y cómo aseguras que nadie pueda saltarse esa comprobación antes de llegar a `main`?

**Respuesta esperada:** Porque `.git/hooks/` no se rastrea ni se transfiere al clonar, y además puede omitirse con `git commit --no-verify`; para impedirlo de forma obligatoria hay que ejecutar el escáner de secretos en la CI y exigir su aprobación con protección de rama en `main`.

</details>

### Tema 5: Monorepos vs polyrepos · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Evaluar las ventajas y costos operativos de organizar múltiples servicios o librerías en un monorepo frente a un polyrepo.
- Demostrar cómo un único commit en un monorepo actualiza de forma atómica una librería compartida y todos sus consumidores.

> **Problema real:** Una organización con 12 microservicios en polyrepos cambia la firma de una función compartida en un paquete común: debe publicar versión nueva, abrir 12 pull requests en paralelo y coordinar el orden de despliegue para no romper producción a mitad de camino.

> **Modelo mental:** Un monorepo optimiza la **atomicidad del cambio** (un commit actualiza proveedor y consumidores a la vez) a costa de requerir herramientas de CI selectivas por ruta (*affected targets*); un polyrepo optimiza el **aislamiento organizacional** (permisos, pipelines y ciclos de vida independientes) a costa de versionar explícitamente los contratos entre repositorios.

#### Glosario del tema
- **Cambio atómico:** Commit único que modifica simultáneamente una dependencia interna y todos los paquetes que la consumen, manteniendo todo el código consistente en cada punto del historial.
- **Monorepo:** Estrategia de alojamiento donde múltiples proyectos o servicios coexisten en un solo repositorio Git.
- **CODEOWNERS:** Archivo de metadatos que asigna responsables obligatorios de revisión por directorio dentro de un repositorio grande.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    subgraph Monorepo
        M1["/paquete-a /paquete-b (un commit toca ambos)"]
    end
    subgraph Polyrepo
        P1["repo-a (propio CI)"]
        P2["repo-b (propio CI)"]
    end
```

Organizar `/paquete-a`, `/paquete-b` y `tooling-compartido` en un **monorepo** permite cambiar una función común y todos sus consumidores dentro de un solo commit atómico validado en la misma corrida de pruebas. En un **polyrepo**, en cambio, `repo-a` y `repo-b` conservan pipelines de CI, permisos y calendarios de release completamente aislados. Eliges monorepo para eliminar desincronizaciones de versiones internas (añadiendo filtros por ruta en CI) y polyrepo cuando prima la independencia organizacional.

#### REGLA PRÁCTICA
Si varios paquetes cambian juntos con frecuencia y necesitas que un mismo commit los actualice de forma atómica (como `paquete-a`/`paquete-b` compartiendo `tooling-compartido`), un monorepo evita el infierno de versiones cruzadas; si cada equipo necesita su propio pipeline de CI, su propio ritmo de release y fronteras de acceso claras, un polyrepo protege esos límites de ownership mejor que cualquier convención dentro de un único repo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p academia-devops/src/modulo1/monorepo-demo
cd academia-devops/src/modulo1/monorepo-demo
docker run --rm -u "$(id -u):$(id -g)" -v "$(pwd)":/repo -w /repo --entrypoint sh alpine/git -c '
  git init -q -b main && git config user.email demo@academia.dev && git config user.name demo
  mkdir -p paquete-a paquete-b tooling-compartido
  echo "function formatear(x) { return x.toFixed(2); }" > tooling-compartido/formato.js
  echo "const { formatear } = require(\"../tooling-compartido/formato\"); console.log(formatear(3));" > paquete-a/index.js
  echo "const { formatear } = require(\"../tooling-compartido/formato\"); console.log(formatear(7));" > paquete-b/index.js
  git add . && git commit -qm "monorepo inicial con tooling compartido" && git log --oneline --stat'
```

> **Trampa común:** Migrar varios proyectos a un monorepo sin configurar filtros de ruta en el pipeline de CI: cualquier cambio en un `README.md` de `paquete-a` termina compilando y testeando los 20 servicios del repositorio en cada commit.

#### Ejercicio verificable 5
En el laboratorio creaste `tooling-compartido/formato.js` consumido por `paquete-a` y `paquete-b`. Si cambias el nombre de la función `formatear` a `formatearMoneda` y quieres evitar que `paquete-b` falle al integrarse, ¿qué ventaja ofrece esta estructura frente a tener tres repositorios separados?

**Respuesta esperada:** Permite actualizar `tooling-compartido/formato.js`, `paquete-a/index.js` y `paquete-b/index.js` en un solo commit atómico validado por la misma ejecución de pruebas, sin publicar versiones intermedias ni coordinar tres PRs distintos.

</details>

### Tema 6: git cherry-pick, git stash, git reset vs git revert · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Seleccionar con precisión entre `git cherry-pick`, `git stash`, `git reset` y `git revert` según el estado de publicación de la rama y el alcance del cambio.
- Revertir un commit defectuoso ya publicado en `main` sin reescribir ni romper la historia compartida.

> **Problema real:** Un cambio recién fusionado a `main` rompe el login en producción; un ingeniero nervioso ejecuta `git reset --hard HEAD~1` y fuerza el push en `main`, provocando que todos los pipelines activos y clones locales entren en divergencia.

> **Modelo mental:** `reset` mueve el puntero de la rama hacia atrás en el grafo (reescribe historia); `revert` calcula el parche inverso de un commit específico y crea un nuevo commit hacia adelante (preserva historia). `cherry-pick` copia un parche puntual entre ramas, y `stash` guarda cambios sin commitear en una pila temporal local.

#### Glosario del tema
- **`git revert`:** Comando que crea un commit nuevo cuyo contenido deshace exactamente los cambios introducidos por un commit previo sin borrarlo del historial.
- **`git reset --hard`:** Comando destructivo que mueve el puntero de rama, limpia el staging y sobrescribe el directorio de trabajo al estado del commit destino.
- **`git cherry-pick`:** Operación que aplica el diff de un commit concreto de otra rama creando un nuevo commit en la rama actual.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    subgraph Reset["git reset --hard &lt;anterior&gt;"]
        direction LR
        R1(("main")) --> R2(("●")) --> R3(("●")) --> R4(("●"))
    end
    subgraph Revert["git revert &lt;a-deshacer&gt;"]
        direction LR
        V1(("main")) --> V2(("●")) --> V3(("●")) --> V4(("●")) --> V5(("revierte"))
    end
```

Para deshacer un fallo, `git reset --hard <anterior>` retrocede el puntero de la rama y reescribe el árbol local descartando los commits posteriores, algo seguro en privado pero destructivo si se fuerza sobre `main`. En contraste, `git revert <a-deshacer>` aplica el parche inverso creando un **nuevo commit hacia adelante** (`revierte`) que anula el error sin romper el historial compartido del equipo. Como complemento, `git cherry-pick` copia un commit puntual entre ramas y `git stash` aparta cambios sin commitear.

#### REGLA PRÁCTICA
La pregunta que decide es "¿la rama ya es compartida?": en tu propia rama local usa `reset` para reescribir libremente; en una rama que otros ya descargaron (como `main`), usa `revert`, que agrega un commit nuevo que deshace el anterior sin borrar historia que alguien más tiene. `cherry-pick` trae UN commit puntual de otra rama sin fusionar todo lo demás; `stash` guarda cambios sin terminar para volver a ellos después, sin crear un commit.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p academia-devops/src/modulo1/reset-revert
cd academia-devops/src/modulo1/reset-revert
docker run --rm -u "$(id -u):$(id -g)" -v "$(pwd)":/repo -w /repo --entrypoint sh alpine/git -c '
  git init -q -b main && git config user.email demo@academia.dev && git config user.name demo
  echo v1 > dato.txt && git add . && git commit -qm v1
  echo v2 >> dato.txt && git commit -qam v2
  echo v3-error >> dato.txt && git commit -qam "v3 con error"
  git revert --no-edit HEAD && cat dato.txt && git log --oneline'
```

> **Trampa común:** Si necesitas volver a incorporar una rama de feature cuyo commit de merge fue revertido con `git revert -m 1`, simplemente volver a hacer merge no reintroducirá los cambios porque el historial ya contiene los commits originales: debes revertir el commit de revert o hacer cherry-pick.

#### Ejercicio verificable 6
En el laboratorio ejecutaste `git revert --no-edit HEAD` después del commit `"v3 con error"`. ¿Cuántos commits muestra `git log --oneline` al finalizar y qué contiene `dato.txt`?

**Respuesta esperada:** Muestra 4 commits (`v1`, `v2`, `v3 con error` y `Revert "v3 con error"`), y `dato.txt` contiene únicamente `v1` y `v2`.

</details>

### Tema 7: git reflog, git worktree y git submodule · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Rescatar commits que dejaron de ser alcanzables tras un `git reset --hard` o un rebase fallido consultando `git reflog`.
- Trabajar en dos ramas simultáneamente en directorios separados con `git worktree` sin usar `stash` ni duplicar clones.
- Comprender cómo `git submodule` fija un commit específico de un repositorio externo dentro del repositorio padre.

> **Problema real:** Un desarrollador ejecuta `git reset --hard HEAD~2` por error antes de hacer push de un cambio crítico de todo el día y cree haber perdido su código para siempre, o intenta revisar un hotfix urgente mientras tiene cambios a medias en el mismo directorio.

> **Modelo mental:** Git no borra de inmediato los objetos commit tras un `reset` o `rebase`; simplemente deja de apuntar a ellos desde una rama. Mientras el recolector de basura (`git gc`) no expire los objetos huérfanos, el registro local de movimientos de `HEAD` (`reflog`) conserva su hash exacto.

#### Glosario del tema
- **`git reflog`:** Registro exclusivamente local de cada desplazamiento de `HEAD` y de las referencias de ramas en tu máquina, útil para recuperar commits huérfanos.
- **`git worktree`:** Funcionalidad que enlaza múltiples directorios de trabajo al mismo repositorio `.git`, cada uno posicionado en una rama diferente.
- **`git submodule`:** Referencia en el árbol del repositorio que apunta a un commit SHA-1 exacto de otro repositorio Git externo.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    R["git reflog"]
    R --> E1["a1b2c3d HEAD@{0}: reset: moving to HEAD~3"]
    R --> E2["e4f5g6h HEAD@{1}: commit: Añade validación"]
    R --> E3["i7j8k9l HEAD@{2}: checkout: moving from main"]
    E2 --> F["git reset --hard e4f5g6h"]
```

1. Después de un `git reset --hard HEAD~3` accidental, el commit desaparece de `git log`, pero su objeto sigue vivo en `.git/objects` hasta que `git gc` lo expire.
2. Consultar `git reflog` muestra la bitácora local de movimientos de `HEAD` (`HEAD@{0}`, `HEAD@{1}`, `HEAD@{2}`), dejando a la vista el hash `e4f5g6h` de `Añade validación`.
3. Aplicar `git reset --hard e4f5g6h` reconecta la rama con ese commit huérfano y rescata todo cambio que ya hubiese sido confirmado con `git commit` en esa máquina.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p academia-devops/src/modulo1/reflog
cd academia-devops/src/modulo1/reflog
docker run --rm -u "$(id -u):$(id -g)" -v "$(pwd)":/repo -w /repo --entrypoint sh alpine/git -c '
  git init -q -b main && git config user.email demo@academia.dev && git config user.name demo
  echo v1 > dato.txt && git add . && git commit -qm v1
  echo v2 > dato.txt && git commit -qam "commit importante"
  git reset --hard HEAD~1
  echo "--- tras el reset, dato.txt: ---" && cat dato.txt
  echo "--- reflog: ---" && git reflog
  HASH=$(git reflog | grep "commit importante" | head -1 | cut -d" " -f1)
  git reset --hard "$HASH"
  echo "--- recuperado: ---" && cat dato.txt'
```

> **Trampa común:** Confiar en `git reflog` para recuperar cambios no commiteados (archivos modificados sin `git add`/`git commit` borrados con `git reset --hard`) o buscar en `reflog` desde otro ordenador: el reflog es estrictamente local y solo registra commits y movimientos de referencias.

#### Ejercicio verificable 7
Tras ejecutar `git reset --hard HEAD~1` en el laboratorio, el commit `"commit importante"` desaparece de `git log`. ¿Por qué el comando `git reset --hard "$HASH"` sí logra restaurarlo y qué condición debe cumplirse para que no falle?

**Respuesta esperada:** Porque el objeto commit sigue existiendo en `.git/objects` y su hash quedó anotado en `git reflog`; la condición es que el cambio haya sido confirmado previamente con `git commit` en esa máquina local y aún no haya sido purgado por `git gc`.

</details>

### Tema 8: Referencia rápida de Git: los tres árboles y los comandos por intención · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Explicar cómo fluyen los archivos entre los tres árboles de Git: directorio de trabajo, área de preparación (*staging*) y repositorio (`HEAD`).
- Seleccionar el comando exacto según tu intención operativa sin memorizar listas desordenadas de flags.
- Identificar qué comandos destruyen cambios no commiteados de manera irreversible.

> **Problema real:** Un desarrollador que solo memoriza comandos sin entender los tres árboles ejecuta `git restore archivo.txt` pensando que solo lo sacará del staging (`git restore --staged`), perdiendo horas de edición local que nunca llegaron a un commit.

> **Modelo mental:** Git gestiona tus archivos como transferencias entre tres instantáneas: lo que editas en disco (*working tree*), lo que empaquetas en el índice (*staging/index*) y lo que ya es inmutable en el grafo de commits (`HEAD`). Todo comando mueve diffs entre dos de estos tres lugares.

#### Glosario del tema
- **Directorio de trabajo (*working tree*):** Carpeta visible con los archivos que editas directamente en disco.
- **Área de preparación (*staging / index*):** Instantánea intermedia donde acumulas exactamente los cambios que formarán parte del próximo commit.
- **`HEAD`:** Puntero al commit actual (o a la rama activa) dentro del historial del repositorio.

#### Motivación

Las chuletas de Git que circulan en redes suelen listar 80 comandos sin decir para qué sirve cada uno, y a menudo con errores: «git bratus», «git cherry-pirk», `git rebase --shert`. Este tema ordena los comandos por **lo que quieres conseguir** y los explica con el modelo que hay debajo: los tres árboles.

#### CÓMO FUNCIONA

Git maneja tus archivos en tres lugares, y casi todos los comandos mueven cambios entre ellos:

```mermaid
flowchart LR
  W["Directorio de trabajo<br/>(tus archivos)"] -- "git add" --> S["Área de preparación<br/>(staging / index)"]
  S -- "git commit" --> R["Repositorio<br/>(HEAD, historial)"]
  S -- "git restore --staged" --> W
  R -- "git restore / git switch" --> W
```

- **Directorio de trabajo:** los archivos que editas.
- **Área de preparación (*staging*):** lo que entrará en el próximo commit.
- **Repositorio:** los commits confirmados; `HEAD` apunta al actual.

#### Reglas y casos límite

- **Antes de `reset --hard`, `clean -fd` o `restore`, mira `git status`.** Son los tres comandos que borran trabajo sin confirmación.
- **`--force-with-lease` y no `--force`.** Si alguien subió commits a la rama mientras tanto, `--force-with-lease` se niega a sobrescribirlos.
- **`revert` para lo publicado, `reset` para lo local.** Reescribir commits que otros ya descargaron les rompe sus copias.
- **Fusión *fast-forward* o de tres vías.** Si tu rama no se movió desde que creaste la otra, `merge` solo avanza el puntero (*fast-forward*). Si ambas avanzaron, crea un commit de fusión (*three-way*).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

| Quiero… | Comando |
|---|---|
| Identificarme (una vez por máquina) | `git config --global user.name "Tu Nombre"` · `git config --global user.email "tu@correo.com"` |
| Empezar o copiar un repositorio | `git init` · `git clone <url> [carpeta]` |
| Ver qué cambió | `git status` · `git diff` (sin preparar) · `git diff --staged` (preparado) |
| Preparar y confirmar | `git add <archivo>` o `git add .` · `git commit -m "mensaje"` · `git commit -am "mensaje"` (solo archivos ya rastreados) |
| Sacar algo del staging | `git restore --staged <archivo>` |
| Descartar cambios locales de un archivo | `git restore <archivo>` (**se pierden**) |
| Renombrar o borrar rastreando el cambio | `git mv <viejo> <nuevo>` · `git rm <archivo>` |
| Trabajar en una rama | `git switch -c <rama>` (crear) · `git switch <rama>` · `git branch` (listar) · `git branch -d <rama>` |
| Integrar una rama | `git merge <rama>` · `git merge --no-ff <rama>` (siempre crea commit de fusión) · `git rebase <rama>` (Tema 2) |
| Sincronizar con el remoto | `git remote -v` · `git fetch` · `git pull` · `git push -u origin <rama>` (la primera vez) · `git push --force-with-lease` (tras un rebase) |
| Leer el historial | `git log --oneline --graph --all` · `git show <commit>` · `git blame <archivo>` · `git shortlog -sn` (commits por autor) |
| Guardar cambios a medias | `git stash` · `git stash list` · `git stash pop` (aplica y borra) · `git stash apply` (aplica y conserva) (Tema 6) |
| Deshacer un commit ya publicado | `git revert <commit>`: crea un commit inverso sin reescribir el historial |
| Deshacer commits locales | `git reset --soft <commit>` (conserva staging) · `--mixed` (conserva archivos) · `--hard` (**borra todo**) (Tema 6) |
| Corregir el último commit | `git commit --amend` · `git commit --amend --no-edit` |
| Traer un commit concreto | `git cherry-pick <commit>` |
| Encontrar qué commit rompió algo | `git bisect start` · `git bisect bad` · `git bisect good <commit>` · `git bisect reset` (Tema 3) |
| Recuperar algo «perdido» | `git reflog` (Tema 7) |
| Limpiar archivos no rastreados | `git clean -n` (simula) · `git clean -fd` (**borra**) |
| Marcar versiones | `git tag v1.2.0` · `git push origin v1.2.0` |
| Empaquetar el código de una rama | `git archive --format=zip -o codigo.zip main` |

Comprueba el flujo entre los tres árboles en un repositorio temporal:

```bash
mkdir -p academia-devops/src/modulo1/tres-arboles && cd academia-devops/src/modulo1/tres-arboles
docker run --rm -u "$(id -u):$(id -g)" -v "$(pwd)":/repo -w /repo --entrypoint sh alpine/git -c '
  git init -q -b main && git config user.email demo@academia.dev && git config user.name demo
  echo v1 > a.txt && git add a.txt && git commit -qm inicial
  echo v2 >> a.txt && git add a.txt
  echo "--- diff staged ---" && git diff --staged --stat
  git restore --staged a.txt
  echo "--- status tras restore --staged ---" && git status -s'
```

> **Trampa común:** Usar `git commit -am "mensaje"` esperando incluir un archivo nuevo recién creado; la bandera `-a` solo prepara modificaciones de archivos ya rastreados y deja fuera los *untracked*.

#### Ejercicio verificable 8
1. Modificas `a.txt`, haces `git add a.txt` y te arrepientes. ¿Qué comando lo saca del staging sin perder la edición?
2. ¿Qué diferencia hay entre `git stash pop` y `git stash apply` si hay un conflicto al aplicar?

**Respuesta esperada:** 1) `git restore --staged a.txt` mueve el cambio fuera del índice conservando tu modificación en el directorio de trabajo. 2) `git stash apply` conserva siempre la entrada en la pila; `git stash pop` intenta aplicar y borrar la entrada, pero si ocurre un conflicto al aplicar, Git tampoco borra el stash para no perder tu trabajo.

</details>

