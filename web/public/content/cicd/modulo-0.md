# Módulo 0: Qué es CI/CD y tu primer pipeline automatizado

> **Tu punto de partida real:** Empiezas desde cero absoluto sin asumir experiencia previa automatizando entregas. Si alguna vez has subido código a Git y luego alguien tuvo que compilarlo o probarlo a mano en su portátil antes de subirlo al servidor, aquí aprendes por qué ese proceso falla, qué significa realmente **CI/CD** y cómo crear tu primer pipeline automatizado que bloquea errores en Pull Requests.

> **De dónde venimos:** Empiezas desde cero absoluto en el proyecto **Pipeline de la API**. Crea tu espacio de trabajo con `mkdir -p ~/labs/cicd/m0 && cd ~/labs/cicd/m0` (herramientas base: GitHub Actions, YAML); cada tema siguiente evoluciona paso a paso sobre este mismo laboratorio.

## Aprende construyendo

### Tema 1: Integración continua, entrega continua y despliegue continuo · Básico · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir exactamente qué significa **Integración Continua (CI)** frente a **Entrega Continua (*Continuous Delivery*)** y **Despliegue Continuo (*Continuous Deployment*)**;
- explicar por qué integrar cambios pequeños a diario evita los temidos "viernes de conflictos de merge";
- identificar qué tareas debe automatizar un pipeline desde el primer commit.

> **Antes de seguir:** "En mi ordenador los tests pasan" no garantiza que el proyecto funcione para el resto del equipo: puede que olvidaras subir un archivo nuevo o que tengas una variable local distinta.

> **Problema real:** Tres desarrolladores trabajan durante tres semanas en ramas separadas sin probar sus cambios juntos ni correr una suite común. El día antes del lanzamiento intentan juntar todo en `main`: pasan 12 horas resolviendo conflictos, nadie sabe qué commit rompió el login y el lanzamiento se pospone.

> **Modelo mental:** Imagina una **fábrica moderna de automóviles**:
> - **Integración Continua (CI)** es la línea de inspección automática cada vez que alguien coloca una pieza nueva (cada commit o Pull Request): pasa por formato, compilación y pruebas en una máquina limpia idéntica para todos.
> - **Entrega Continua (*Continuous Delivery*)** deja el coche empaquetado, probado y listo en la puerta de salida tras pasar cada test, esperando únicamente un botón de aprobación humana para salir a producción.
> - **Despliegue Continuo (*Continuous Deployment*)** elimina el botón manual: si el coche supera el 100 % de las pruebas automatizadas, sale directo hacia los usuarios en producción minutos después del merge.

#### Cómo funciona

```mermaid
flowchart LR
  Commit["Push / Pull Request"] --> CI["CI: Lint + Build + Tests automáticos"]
  CI -->|"Entrega Continua (CD manual gate)"| Gate["Aprobación humana -> Deploy Prod"]
  CI -->|"Despliegue Continuo (CD 100% auto)"| Prod["Producción automática"]
```

1. **Feedback en minutos:** La regla de oro de CI es enterarte en 2–5 minutos si rompiste algo, mientras todavía recuerdas qué línea cambiaste.
2. **Máquina limpia (*clean room*):** El pipeline arranca siempre en un runner recién creado; si olvidaste declarar una librería en `package.json` o `requirements.txt`, falla al instante en CI aunque en tu portátil funcionara.
3. **Del Delivery al Deployment:** Empieza por CI + Entrega Continua (botón de promoción) y evoluciona a Despliegue Continuo cuando tu cobertura de pruebas y monitoreo automático respalden la confianza.

#### Glosario del tema
- **Integración Continua (CI):** Práctica de fusionar cambios de código frecuentemente en el repositorio central, disparando compilaciones y pruebas automáticas en cada cambio.
- **Entrega Continua vs Despliegue Continuo:** En *Delivery*, cada cambio pasa pruebas y queda listo para desplegarse con un clic humano; en *Deployment*, todo cambio que supera el pipeline pasa a producción automáticamente sin intervención manual.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline de la API** · Carpeta `~/labs/cicd/m0` · Archivo/entorno `package.json` · Estado previo: arrancas limpio en `~/labs/cicd/m0` tras completar la preparación inicial del capítulo · Ejecución: `mkdir -p ~/cicd-lab-m0 && cd ~/cicd-lab-m0`.

Comprueba localmente cómo funciona la base matemática de todo paso CI: un script de verificación devuelve código de salida `0` si pasa y distinto de `0` si falla para detener el avance:

```bash
mkdir -p ~/cicd-lab-m0 && cd ~/cicd-lab-m0
cat <<'EOF' > app.py
def suma(a: int, b: int) -> int:
    return a + b

if __name__ == "__main__":
    assert suma(2, 3) == 5, "Error en suma"
    print("Tests OK")
EOF

python3 app.py && echo "CI Exit Code: $?"
```

> **Salida esperada:** Imprime `Tests OK` y `CI Exit Code: 0`, demostrando el contrato universal por el cual cualquier servidor de CI sabe si un paso tuvo éxito (`0`) o debe abortar (`!= 0`).

> **Trampa común:** Envolver comandos de prueba dentro de un script Bash que termina con `echo "Terminado"` sin `set -e` ni verificación previa: el último comando (`echo`) devuelve `0` aunque los tests hayan fallado, haciendo que el pipeline aparezca en verde engañoso.

> **Si algo falla:**
> - **`python3: command not found`:** Puedes probar exactamente el mismo principio con `node -e "if (2+3 !== 5) process.exit(1); console.log('Tests OK')"` o `sh -c "test 2 -eq 2"`.

> **Dudas frecuentes:**
> - *¿Necesito pruebas end-to-end lentas para empezar con CI?* No; empieza por un linter rápido + pruebas unitarias rápidas en cada PR y añade pruebas más pesadas por etapas.

#### Ejercicio verificable 1
En cualquier plataforma de CI/CD, ¿qué código de salida numérico debe devolver un comando o script para indicar que una verificación tuvo éxito y el pipeline puede continuar?

**Respuesta esperada:** 0
</details>

### Tema 2: Anatomía de un workflow YAML: `triggers`, `jobs`, `runners` y `steps` · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- leer sin miedo cualquier archivo `.github/workflows/*.yml` identificando **`on`**, **`jobs`**, **`runs-on`** y **`steps`**;
- explicar la diferencia entre un **`job`** (máquina aislada que corre en paralelo salvo `needs:`) y un **`step`** (paso secuencial en la misma máquina);
- usar **`uses`** (acciones preconstruidas) frente a **`run`** (comandos shell propios).

> **Antes de seguir:** Aunque cada herramienta tiene su dialecto (GitHub Actions, GitLab CI, CircleCI), casi todas comparten la misma estructura jerárquica escrita en **YAML**.

> **Problema real:** Un principiante escribe dos `jobs` separados en un workflow: en el `job1` descarga el código y compila `dist/`, y en el `job2` intenta correr `node dist/index.js` esperando encontrar los archivos ahí. El `job2` falla con `File not found` porque no entendió que cada `job` arranca en una máquina virtual limpia distinta.

> **Modelo mental:**
> - **`on:` (Trigger)** es el timbre que despierta el pipeline (`push` a una rama, apertura de `pull_request`, o reloj `schedule`).
> - **`jobs:`** son **salas de trabajo separadas** que por defecto arrancan **al mismo tiempo en paralelo** sobre máquinas distintas (`runs-on: ubuntu-latest`, el **runner**); no comparten disco ni memoria entre sí salvo que transfieras artefactos o los encadenes con `needs:`.
> - **`steps:`** son los pasos numerados **uno detrás de otro** dentro de la misma sala, compartiendo la misma carpeta de trabajo y variables de entorno.

#### Cómo funciona

```mermaid
flowchart LR
  Trigger["on: pull_request / push"] --> J1["Job 1: lint (Runner ubuntu-latest)"]
  Trigger --> J2["Job 2: test (Runner ubuntu-latest paralelo)"]
  J1 -->|"needs: [lint, test]"| J3["Job 3: package (espera a ambos)"]
```

1. **Paralelismo gratis:** `lint` y `test` en jobs separados corren simultáneamente, reduciendo el tiempo total al del job más lento.
2. **Orden explícito (`needs`):** Cuando un job de empaquetado o despliegue depende de que las pruebas pasen primero, declaras `needs: [lint, test]`.
3. **Acción vs Shell:** `uses: actions/checkout@...` descarga código empaquetado de terceros; `run:` ejecuta comandos Bash/PowerShell directamente sobre el runner.

#### Glosario del tema
- **Runner:** Máquina virtual o contenedor efímero donde se ejecutan los `steps` de un `job` y que se destruye al finalizar.
- **`needs:`:** Palabra clave en YAML de CI que establece dependencias ordenadas entre `jobs`, impidiendo que un job arranque hasta que sus requisitos terminen en verde.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline de la API** · Carpeta `~/labs/cicd/m0` · Archivo/entorno `.github/workflows/ci.yml` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/cicd/m0` · Ejecución: `mkdir -p ~/cicd-lab-m0/repo-ci/.github/workflows && cd ~/cicd-lab-m0/repo-ci`.

Crea la estructura estándar `.github/workflows/ci.yml` con dos jobs en paralelo (`calidad` y `pruebas`) y un tercer job (`resumen`) que espera a ambos con `needs:`:

```bash
mkdir -p ~/cicd-lab-m0/repo-ci/.github/workflows && cd ~/cicd-lab-m0/repo-ci
cat <<'EOF' > .github/workflows/ci.yml
name: CI Basico

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

permissions:
  contents: read

jobs:
  calidad:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Verificar sintaxis basica
        run: echo "Lint correcto"

  pruebas:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Ejecutar suite unitaria
        run: echo "Tests unitarios OK"

  empaquetar:
    needs: [calidad, pruebas]
    runs-on: ubuntu-latest
    steps:
      - run: echo "Solo corro si calidad y pruebas pasaron en verde"
EOF

grep -nE "^(name|on|jobs):|runs-on:|needs:" .github/workflows/ci.yml
```

> **Salida esperada:** `grep` muestra la jerarquía completa limpia con `calidad` y `pruebas` corriendo en paralelo y `empaquetar` bloqueado detrás de `needs: [calidad, pruebas]`. Además fijamos `permissions: contents: read` por mínimo privilegio desde el primer día.

> **Trampa común:** Olvidar el paso `actions/checkout` dentro de un nuevo `job` y correr `npm test` o `python3 app.py` en una carpeta completamente vacía. Cada `job` empieza con el disco vacío; si necesita el repositorio, debe hacer `checkout` primero.

> **Si algo falla:**
> - **Error de sintaxis YAML en GitHub Actions (`mapping values are not allowed in this context`):** Revisa que uses siempre espacios (2 por nivel, nunca tabuladores) y que los dos puntos `:` lleven un espacio detrás.

> **Dudas frecuentes:**
> - *¿Puedo probar workflows de GitHub Actions en mi propio portátil antes de hacer `git push`?* Sí, existen herramientas locales como `act` (que corre los steps dentro de contenedores Docker) o simplemente correr exactamente los mismos comandos `run:` en tu terminal.

#### Ejercicio verificable 2
Si declaras un workflow con dos `jobs` (`lint` y `build`) sin añadir `needs:` en ninguno de ellos, ¿en qué orden se ejecutan al dispararse el pipeline?

**Respuesta esperada:** En paralelo al mismo tiempo en runners distintos
</details>

### Tema 3: Tu primer pipeline con lint, pruebas y bloqueo de Pull Requests · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- escribir un pipeline CI real para una aplicación Node.js o Python con pasos de instalación limpia (`npm ci`), linter y pruebas;
- configurar reglas de **protección de rama (*Branch Protection Rules*)** exigiendo *Status Checks* en verde antes de hacer merge;
- verificar que un fallo intencional bloquea la integración de código roto.

> **Antes de seguir:** Un pipeline que corre pruebas pero deja que cualquiera pulse igualmente el botón verde de *Merge pull request* en rojo es solo decorativo; el valor real llega cuando GitHub/GitLab **impide técnicamente el merge** hasta que CI pase.

> **Problema real:** Configuras GitHub Actions para correr tests en los PRs, pero un viernes con prisa alguien ve una cruz roja en los checks, la ignora y pulsa *Merge* de todas formas. El código roto entra en `main` y bloquea a los otros diez desarrolladores del equipo.

> **Modelo mental:** El pipeline CI y la **Protección de Rama** forman una cerradura de dos llaves:
> 1. **El pipeline** emite el veredicto (`check` verde o rojo) ejecutando instalación determinista (`npm ci` en lugar de `npm install`, o `pip install -r`) + linter + tests.
> 2. **Branch Protection (`Require status checks to pass before merging`)** en la configuración de `main` convierte ese veredicto en ley: mientras el check esté rojo o pendiente, el botón de merge permanece bloqueado.

#### Cómo funciona

```mermaid
flowchart LR
  Dev["Abre Pull Request hacia main"] --> Run["CI corre npm ci + lint + test"]
  Run -->|"Código salida != 0"| Red["Check Rojo -> Botón Merge BLOQUEADO"]
  Run -->|"Código salida 0"| Green["Check Verde -> Merge habilitado"]
```

1. **Instalación reproducible (`npm ci`):** Usa `npm ci` (o `pip install --require-hashes` / `poetry install --no-interaction`) en CI porque respeta el lockfile exacto y falla si `package.json` y `package-lock.json` están desincronizados.
2. **Falla rápido (*Fail Fast*):** Pon las comprobaciones más veloces (formato y linter, 5 segundos) antes de compilar o correr pruebas pesadas.
3. **Protección de rama sin excepciones:** Exige al menos 1 revisión aprobada + status checks obligatorios + rama actualizada (`Require branches to be up to date before merging`) en `main`.

#### Glosario del tema
- **Status Check obligatorio:** Comprobación configurada en las reglas de protección de rama (`main`) que debe finalizar con estado exitoso antes de permitir el merge de un Pull Request.
- **`npm ci` (*Clean Install*):** Comando de Node.js pensado para CI que borra `node_modules` previo e instala estrictamente las versiones selladas en `package-lock.json`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline de la API** · Carpeta `~/labs/cicd/m0` · Archivo/entorno `package.json` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/cicd/m0` · Ejecución: `mkdir -p ~/cicd-lab-m0/pr-gate/.github/workflows && cd ~/cicd-lab-m0/pr-gate`.

Crea un proyecto Node.js mínimo con un test real y su workflow `.github/workflows/pr-gate.yml`, comprueba localmente la secuencia exacta de CI y verifica cómo un test roto devuelve salida `1`:

```bash
mkdir -p ~/cicd-lab-m0/pr-gate/.github/workflows && cd ~/cicd-lab-m0/pr-gate
cat <<'EOF' > package.json
{
  "name": "demo-ci-gate",
  "version": "1.0.0",
  "scripts": {
    "lint": "node --check index.js",
    "test": "node --test"
  }
}
EOF

cat <<'EOF' > index.js
export function calcularIva(monto) {
  if (monto < 0) throw new Error('Monto negativo');
  return Math.round(monto * 0.21 * 100) / 100;
}
EOF

cat <<'EOF' > index.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { calcularIva } from './index.js';

test('calcula 21% de IVA correctamente', () => {
  assert.equal(calcularIva(100), 21);
});
EOF

cat <<'EOF' > .github/workflows/pr-gate.yml
name: PR Quality Gate
on:
  pull_request:
    branches: [main]
  push:
    branches: [main]

permissions:
  contents: read

jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "22"
      - run: npm run lint
      - run: npm test
EOF

node --check index.js && node --test
```

> **Salida esperada:** `node --test` ejecuta `index.test.js` e imprime `pass 1, fail 0`. Si cambias temporalmente `assert.equal(calcularIva(100), 99)`, el proceso termina con código `1`, exactamente lo que bloquea el PR en GitHub cuando activas *Require status checks to pass* sobre `verify`.

> **Trampa común:** Usar `npm install` dentro de CI: `npm install` puede actualizar dependencias menores silenciosamente e incluso modificar `package-lock.json` en caliente ocultando discrepancias; en CI usa `npm ci` siempre que tengas `package-lock.json`.

> **Si algo falla:**
> - **El status check aparece como opcional o nunca bloquea el PR:** Entra en *Settings -> Branches -> Branch protection rules* (o *Rulesets*) de tu repositorio y añade el nombre exacto del job (`verify`) a la lista de checks requeridos.

> **Dudas frecuentes:**
> - *¿Qué ocurre si un archivo de prueba no tiene extensión `.test.js`?* El runner nativo `node --test` descubre por defecto `*.test.js` o archivos dentro de `test/`; con Jest/Vitest sigue las mismas convenciones de patrón.

#### Ejercicio verificable 3
En un proyecto Node.js con `package-lock.json`, ¿qué comando de instalación debes preferir en CI en lugar de `npm install` para garantizar versiones idénticas y fallar si el lockfile está desfasado?

**Respuesta esperada:** npm ci
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra este primer módulo validando las bases de CI/CD:
1. Comprueba con `node --check` y `node --test` (o `python3`) que tus scripts devuelven `0` al pasar y `!= 0` al fallar.
2. Verifica la estructura de `.github/workflows/pr-gate.yml` con `permissions: contents: read`, `needs:` y jobs separados.
3. Documenta en el README de tu proyecto qué check obligatorio debe activarse en la protección de `main`.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Workflow CI inicial en GitHub Actions con lint, tests y protección obligatoria de rama* en `~/labs/cicd/m0`. En el [Módulo 1: Caché y artefactos](/curso/cicd/1) tomarás exactamente esta base para construir **Pipelines rápidos: caché, matrices y artefactos de build**.
