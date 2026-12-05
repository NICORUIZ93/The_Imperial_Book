# Módulo 1: Pipelines rápidos: caché, matrices y artefactos de build

> **Tu punto de partida real:** Ya tienes un pipeline CI básico funcionando, pero si en cada commit descarga de cero 400 MB de `node_modules` o `pip`, tarda diez minutos y los desarrolladores pierden concentración. Aquí aceleras tus pipelines con **caché determinista por hash**, ejecutas pruebas paralelas con **matrices**, y transfieres compilaciones entre jobs mediante **artefactos** siguiendo el patrón de promoción única.

> **De dónde venimos:** En el [Módulo 0: CI/CD desde cero](/curso/cicd/0) cerraste *Workflow CI inicial en GitHub Actions con lint, tests y protección obligatoria de rama*. Ahora abres `~/labs/cicd/m1` dentro del proyecto **Pipeline de la API** para dar el siguiente paso lógico: **Pipelines rápidos: caché, matrices y artefactos de build**.

## Aprende construyendo

### Tema 1: Estrategias de caché de dependencias sin invalidaciones rotas · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- configurar la caché de dependencias en CI usando claves basadas en el hash del lockfile (`hashFiles('**/package-lock.json')`);
- explicar cómo funciona `restore-keys` como caché de respaldo parcial cuando cambia una dependencia;
- evitar las dos trampas clásicas de caché: caches corruptas por claves fijas y caches que desperdician cuota cacheando basura temporal.

> **Antes de seguir:** Cada runner de CI empieza con disco vacío; sin caché, descargar cientos de paquetes desde internet en cada pequeño cambio de texto consume el 70 % del tiempo total del pipeline.

> **Problema real:** Alguien configura `actions/cache` poniendo una clave fija `key: node-mods` sin incluir el hash del lockfile. Meses después actualizan una librería crítica de seguridad en `package-lock.json`, pero la caché sigue restaurando `node_modules` antiguos porque la clave `node-mods` ya existía y nunca se invalidó.

> **Modelo mental:** La caché de CI es como un **casillero con etiqueta de huella dactilar**:
> - La clave exacta **`key: ${{ runner.os }}-npm-${{ hashFiles('**/package-lock.json') }}`** calcula una huella única del archivo de bloqueo. Si no tocaste dependencias, la huella coincide 100 % (*cache hit*) y restaura la carpeta en 2 segundos.
> - Si añadiste una librería nueva, la huella cambia (*cache miss*), pero **`restore-keys: ${{ runner.os }}-npm-`** recupera el casillero más reciente de esa familia para descargar únicamente el paquete nuevo y guardar al final un nuevo casillero actualizado.

#### Cómo funciona

```mermaid
flowchart LR
  Lock["hashFiles('**/package-lock.json')"] --> Hit{"¿Existe clave exacta?"}
  Hit -->|"Sí (Cache Hit)"| Fast["Restaura al instante (~3s)"]
  Hit -->|"No (Cache Miss)"| Fallback["Busca restore-keys parcial -> instala delta -> guarda nueva clave"]
```

1. **Qué cachear realmente:** En Node cachea la caché global de npm (`~/.npm`, soportado nativo con `cache: 'npm'` en `setup-node`), **no** siempre `node_modules` directo salvo proyectos sin `npm ci`; en Python/Java/Go cachea el almacén de paquetes (`~/.cache/pip`, `~/.m2`, `~/go/pkg/mod`).
2. **Solo lectura en PRs vs escritura en `main`:** Por aislamiento de seguridad en GitHub Actions, cada rama lee cachés de su propia rama y de `main`, pero los PRs no contaminan la caché de `main`.
3. **Cuidado con el tamaño:** La caché en GitHub Actions tiene tope total por repositorio (típicamente 10 GB); limpia cachés de artefactos intermedios pesados si no aceleran el build.

#### Glosario del tema
- **`hashFiles(...)`:** Función de expresión de GitHub Actions que genera un hash SHA-256 determinista a partir de uno o varios archivos (como lockfiles) para invalidar la caché solo cuando cambian las dependencias.
- **`restore-keys`:** Lista ordenada de prefijos de búsqueda usados cuando no existe coincidencia exacta para `key`, permitiendo descargar una caché anterior cercana.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline de la API** · Carpeta `~/labs/cicd/m1` · Archivo/entorno `package-lock.json` · Estado previo: arrancas limpio en `~/labs/cicd/m1` tras completar la preparación inicial del capítulo · Ejecución: `mkdir -p ~/cicd-lab-m1/.github/workflows && cd ~/cicd-lab-m1`.

Configura un workflow comparando el uso integrado de caché en `actions/setup-node` (o `actions/cache` explícito con `hashFiles` + `restore-keys`):

```bash
mkdir -p ~/cicd-lab-m1/.github/workflows && cd ~/cicd-lab-m1
cat <<'EOF' > .github/workflows/cache-demo.yml
name: CI con Cache Inteligente
on: [push, pull_request]

permissions:
  contents: read

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: "22"
          cache: "npm"

      - name: Cache explicito adicional (ej. herramientas o build)
        uses: actions/cache@v4
        with:
          path: ~/.cache/mi-herramienta
          key: ${{ runner.os }}-tool-${{ hashFiles('**/package-lock.json') }}
          restore-keys: |
            ${{ runner.os }}-tool-

      - run: npm ci
      - run: npm test
EOF

grep -nE "cache:|key:|restore-keys:" .github/workflows/cache-demo.yml
```

> **Salida esperada:** El workflow configura automáticamente caché de `~/.npm` mediante `cache: "npm"` (que internamente calcula el hash de `package-lock.json`) y muestra cómo declarar una caché manual segura con `hashFiles` + `restore-keys`.

> **Trampa común:** Cachear rutas relativas sin verificar dónde escribe realmente la herramienta (por ejemplo cachear `./.venv` en Python pero correr `pip install` global fuera del entorno virtual): la caché siempre reportará guardados 0 bytes o nunca ahorrará tiempo.

> **Si algo falla:**
> - **Error `Some specified paths were not resolved, unable to cache dependencies`:** En `setup-node` con `cache: "npm"`, el repositorio todavía no tiene un `package-lock.json` generado (`npm install --package-lock-only` lo crea).

> **Dudas frecuentes:**
> - *¿Cuánto tiempo suele ahorrar una caché bien configurada?* En proyectos reales con dependencias medianas o pesadas (Angular, Java Maven, Rust Cargo), pasar de descarga fría a *cache hit* suele recortar entre 40 % y 80 % del tiempo de arranque del job.

#### Ejercicio verificable 1
¿Qué función integrada de GitHub Actions debes incluir dentro de `key:` en `actions/cache` para garantizar que la caché se invalide automáticamente en el instante en que alguien modifique `package-lock.json` o `requirements.txt`?

**Respuesta esperada:** hashFiles
</details>

### Tema 2: Matrices de ejecución paralela por versión y sistema operativo · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- multiplicar pruebas entre múltiples versiones de runtime (`20`, `22`) o sistemas operativos usando **`strategy.matrix`**;
- controlar el comportamiento ante fallos parciales con **`fail-fast`** y reducir casos innecesarios con `exclude` / `include`;
- evitar la explosión combinatoria que quema minutos gratuitos de CI innecesariamente.

> **Antes de seguir:** Si mantienes una librería o servicio que debe funcionar tanto en Node 20 como en Node 22 (o en Linux y macOS), copiar el mismo job cuatro veces duplica el mantenimiento del YAML.

> **Problema real:** Tu librería funciona perfecta en Node 22 en tu portátil, así que solo pruebas Node 22 en CI. Al publicarla, decenas de usuarios en servidores LTS con Node 20 fallan porque usaste una API reciente que no existía en 20. Cuando intentas añadir otra versión copiando el job entero, cualquier cambio posterior obliga a editar cuatro bloques iguales.

> **Modelo mental:** **`strategy.matrix`** es como una **tabla de combinaciones automática**: tú defines un único bloque `job` usando variables `${{ matrix.node }}` y `${{ matrix.os }}`, y el motor de CI genera automáticamente en paralelo todas las celdas de la tabla (`ubuntu + node 20`, `ubuntu + node 22`, `macos + node 22`), ahorrando tiempo y manteniendo una sola definición limpia.

#### Cómo funciona

```mermaid
flowchart LR
  M["strategy.matrix: node=[20, 22], os=[ubuntu, macos]"] --> C1["ubuntu + node 20"]
  M --> C2["ubuntu + node 22"]
  M --> C3["macos + node 20"]
  M --> C4["macos + node 22"]
```

1. **Paralelismo nativo:** Las combinaciones arrancan simultáneamente; aunque pruebes 4 versiones, el tiempo de reloj sigue siendo el de 1 ejecución.
2. **`fail-fast: false`:** Por defecto `fail-fast` es `true`, lo que cancela todas las demás versiones en cuanto falla la primera; cambiarlo a `false` te permite ver de una vez si falló únicamente en Node 20 o en todas las versiones.
3. **`max-parallel` e `include`/`exclude`:** Úsalos para limitar concurrencia contra bases de datos compartidas o descartar combinaciones irrelevantes.

#### Glosario del tema
- **`strategy.matrix`:** Configuración de workflow que genera múltiples ejecuciones paralelas de un mismo job variando parámetros como versión de lenguaje, sistema operativo o servicio.
- **`fail-fast`:** Bandera booleana (`true` por defecto) que aborta inmediatamente el resto de trabajos de una matriz en cuanto uno de ellos falla.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline de la API** · Carpeta `~/labs/cicd/m1` · Archivo/entorno terminal en `~/labs/cicd/m1` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/cicd/m1` · Ejecución: `cd ~/cicd-lab-m1`.

Define una matriz que pruebe en paralelo Node 20 y Node 22 sobre Linux más un caso extra incluido en macOS, con `fail-fast: false` para diagnóstico completo:

```bash
cd ~/cicd-lab-m1
cat <<'EOF' > .github/workflows/matrix-demo.yml
name: Matriz de Compatibilidad
on: [pull_request]

permissions:
  contents: read

jobs:
  compatibilidad:
    runs-on: ${{ matrix.os }}
    strategy:
      fail-fast: false
      matrix:
        os: [ubuntu-latest]
        node: ["20", "22"]
        include:
          - os: macos-latest
            node: "22"
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: ${{ matrix.node }}
      - run: node -v
      - run: npm test
EOF

grep -nE "fail-fast:|matrix:|include:|node-version:" .github/workflows/matrix-demo.yml
```

> **Salida esperada:** Esta matriz dispara exactamente **3 jobs en paralelo** (`ubuntu + 20`, `ubuntu + 22`, `macos + 22`), y si falla `20` no cancela a mitad los otros dos gracias a `fail-fast: false`.

> **Trampa común:** Multiplicar tres dimensiones de 4 opciones cada una (`4 os × 4 node × 3 python = 48 jobs`) en cada commit de PR: consumes en una tarde la cuota mensual de runners (especialmente runners macOS, que consumen 10x minutos). Reserva matrices completas para `push` a `main` o ejecuciones nocturnas, y usa solo el conjunto mínimo en Pull Requests.

> **Si algo falla:**
> - **El nombre de la caché colisiona entre celdas de la matriz:** Incluye siempre `${{ runner.os }}` y `${{ matrix.node }}` dentro de la clave `key:` de `actions/cache` si difieren por versión.

> **Dudas frecuentes:**
> - *¿Puedo generar una matriz dinámicamente en tiempo de ejecución?* Sí: un primer job calcula un JSON con los paquetes modificados (`["api", "web"]`) y lo expone en `outputs`, y el segundo job usa `matrix: ${{ fromJson(needs.detectar.outputs.servicios) }}`.

#### Ejercicio verificable 2
Si una matriz de pruebas falla en la versión antigua Node 20 y quieres que CI NO cancele el job de Node 22 para comprobar si el error ocurre solo en 20 o en ambas, ¿qué parámetro debes ajustar en `strategy`?

**Respuesta esperada:** fail-fast: false
</details>

### Tema 3: Artefactos entre jobs, reportes de cobertura y promoción única · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- pasar compilaciones, binarios o reportes HTML desde un job hacia el siguiente usando `upload-artifact` y `download-artifact`;
- aplicar el principio de **promoción única del artefacto (*build once, deploy many*)** evitando recompilar código en cada entorno;
- configurar políticas de retención (`retention-days`) para no desperdiciar almacenamiento en CI.

> **Antes de seguir:** Como cada `job` corre en un runner distinto con disco limpio, si `job-build` compila tu paquete o reporte y quieres subirlo o probarlo en `job-deploy`, necesitas transportarlo explícitamente como un **artefacto**.

> **Problema real:** Un pipeline compila `npm run build` en el entorno `staging` (donde todo pasa), y al promover a `prod` vuelve a ejecutar `npm run build` media hora después. Entre medias una dependencia menor sin fijar se actualiza en el registro público: el código desplegado en producción **no es idéntico byte por byte** al que pasó las pruebas en `staging`.

> **Modelo mental:** Un **artefacto de CI** es una **caja precintada** que sale de la línea de montaje (`job build`) y viaja intacta por las siguientes estaciones (`test-e2e`, `staging`, `prod`).
> - Nunca vuelves a fabricar una caja distinta para el cliente final; promueves **exactamente la misma caja** (mismo paquete compilado o misma imagen `@sha256:...`) cambiando únicamente sus variables de entorno al arrancar.

#### Cómo funciona

```mermaid
flowchart LR
  Build["Job 1: build (compila dist/ + coverage/)"] -->|"upload-artifact (retention: 7d)"| Store["Almacén temporal de artefactos"]
  Store -->|"download-artifact"| Stage["Job 2: deploy-staging (mismo paquete)"]
  Store -->|"download-artifact tras aprobación"| Prod["Job 3: deploy-prod (mismo paquete exacto)"]
```

1. **Construye una vez (`Build Once`):** Genera el artefacto verificable en un único job determinista y adjúntalo junto a reportes de cobertura (`coverage/`) para auditoría humana.
2. **Retención acotada (`retention-days`):** En artefactos de prueba diarios pon `retention-days: 5` o `7` para no guardar gigabytes de builds olvidados durante 90 días por defecto.
3. **Diferencia frente a Caché:** La **caché** sirve para acelerar dependencias reutilizables entre ejecuciones distintas (`npm`/`pip`); un **artefacto** sirve para conservar salidas concretas de *esta* ejecución (binarios, reportes, planes) o pasarlas a otro job del mismo workflow.

#### Glosario del tema
- **Artefacto de CI (`upload-artifact`):** Archivo o carpeta producida durante un job que se empaqueta y almacena temporalmente para ser descargada por jobs posteriores (`needs:`) o inspeccionada por desarrolladores.
- **Promoción única (*Build Once, Deploy Many*):** Principio de entrega continua donde el código se compila exactamente una vez en un artefacto inmutable que recorre todos los entornos hasta producción.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline de la API** · Carpeta `~/labs/cicd/m1` · Archivo/entorno terminal en `~/labs/cicd/m1` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/cicd/m1` · Ejecución: `cd ~/cicd-lab-m1`.

Escribe un workflow con tres jobs encadenados: `compilar` sube el paquete `dist/` y reporte con retención de 5 días; `verificar_paquete` lo descarga en otro runner distinto con `download-artifact` y valida su integridad antes de simular el despliegue:

```bash
cd ~/cicd-lab-m1
cat <<'EOF' > .github/workflows/artefactos-demo.yml
name: Promocion de Artefacto Unico
on: [push]

permissions:
  contents: read

jobs:
  compilar:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Compilar artefacto reproducible
        run: |
          mkdir -p dist coverage
          echo "build_sha=${GITHUB_SHA}" > dist/manifest.txt
          echo "Cobertura: 92%" > coverage/resumen.txt
      - uses: actions/upload-artifact@v4
        with:
          name: paquete-app
          path: dist/
          retention-days: 5
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: reporte-cobertura
          path: coverage/
          retention-days: 7

  desplegar_staging:
    needs: [compilar]
    runs-on: ubuntu-latest
    steps:
      - uses: actions/download-artifact@v4
        with:
          name: paquete-app
          path: ./descargado
      - name: Verificar mismo artefacto sin recompilar
        run: cat ./descargado/manifest.txt
EOF

grep -nE "upload-artifact|download-artifact|retention-days|if: always" .github/workflows/artefactos-demo.yml
```

> **Salida esperada:** El job `compilar` guarda el artefacto `paquete-app` (retención 5 días) y sube `reporte-cobertura` incluso si fallara un test gracias a `if: always()`; `desplegar_staging` descarga exactamente ese mismo `paquete-app` en un runner distinto sin recompilar nada.

> **Trampa común:** Olvidar poner `if: always()` en el step que sube reportes de cobertura o capturas de fallo (`playwright-report/`): cuando un test falla, GitHub Actions aborta el job en ese step y **nunca** ejecuta el `upload-artifact` siguiente, dejándote sin el reporte justo cuando más necesitabas ver por qué falló.

> **Si algo falla:**
> - **`Error: Unable to find any artifacts for the associated workflow` en `download-artifact`:** Revisa que el `name:` en `download-artifact` coincida letra por letra con el `name:` de `upload-artifact` y que hayas declarado `needs: [compilar]` en el job consumidor.

> **Dudas frecuentes:**
> - *¿Por qué un archivo dentro de `upload-artifact` a veces llega con permisos de ejecución perdidos en Linux?* `upload-artifact` comprime en `.zip` estándar; si subes binarios ejecutables, recuerda hacer `chmod +x` tras descargarlo o empaquetarlo en `.tar`.

#### Ejercicio verificable 3
Si quieres asegurarte de que tu workflow suba el reporte HTML de fallos o capturas de error incluso cuando el paso anterior `npm test` falle, ¿qué condición debes añadir al step `upload-artifact`?

**Respuesta esperada:** if: always()
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra el módulo verificando las tres técnicas de velocidad y fiabilidad en CI:
1. Comprueba el uso de `hashFiles` + `restore-keys` en caché para invalidación segura de dependencias.
2. Verifica una matriz paralela con `fail-fast: false` que no oculte fallos en otras versiones.
3. Comprueba un flujo `upload-artifact` -> `needs:` -> `download-artifact` con `if: always()` en reportes y `retention-days` acotado.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Pipeline optimizado con caché por hash de lockfile, matriz paralela y artefacto único* en `~/labs/cicd/m1`. En el [Módulo 2: Actions y GitLab CI](/curso/cicd/2) tomarás exactamente esta base para construir **GitHub Actions y GitLab CI en profundidad**.
