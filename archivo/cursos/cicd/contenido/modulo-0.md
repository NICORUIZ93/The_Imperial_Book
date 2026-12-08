# Módulo 0: Qué es CI/CD explicado simple y tu primer proyecto verificable

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Qué NO cubre (Fuente Única de Verdad):** No re-enseña Git (`git`), Linux (`linux`), SQL (`sql`), Seguridad JWT/OAuth2 (`seguridad`), Mensajería Kafka/RabbitMQ (`mensajeria`) ni Observabilidad (`observabilidad`): consulta los cursos dueños.

## Aprende construyendo

### Tema 1: Qué es CI/CD (la línea de ensamblaje automática de tu software) · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender la diferencia entre entrega continua (aprobación humana antes de prod) y despliegue continuo (100 % automático): Elige según tu industria y madurez de pruebas
- crear la carpeta viva `~/labs/cicd/aurora-ci` con `package.json`: Todo el curso automatizará este mismo proyecto real
- escribir tu primera función real `app/precio.mjs`: Cero archivos fantasma: cada workflow probará este archivo

**Problema real:** Un equipo integra código solo los viernes y pasa el fin de semana arreglando errores que pudieron detectarse el lunes en 30 segundos.

#### Cómo funciona

```mermaid
flowchart LR
  Git["1. Guardas cambio en Git"] --> CI["2. CI revisa y prueba solo"] --> CD["3. CD empaqueta y despliega"]
```

1. **Entender la diferencia entre Entrega Continua (aprobación humana antes de prod) y Despliegue Continuo (100 % automático):** Elige según tu industria y madurez de pruebas.
2. **Crear la carpeta viva `~/labs/cicd/aurora-ci` con `package.json`:** Todo el curso automatizará este mismo proyecto real.
3. **Escribir tu primera función real `app/precio.mjs`:** Cero archivos fantasma: cada workflow probará este archivo.

#### Conceptos clave
- **CI:** Ejecución automática de validaciones y pruebas en cada push o Pull Request.
- **CD:** Automatización del empaquetado, staging y liberación a producción.

#### Instalación del ambiente desde cero (Windows, macOS y Linux)

No damos por instalada ninguna herramienta en tu equipo. Instala **Git, Docker, Node.js 22 LTS y act (ejecutor local de GitHub Actions opcional)** según tu sistema operativo:

| Sistema Operativo | Comando oficial de instalación |
|---|---|
| **Windows 11/10** (PowerShell) | `winget install -e --id Git.Git Docker.DockerDesktop OpenJS.NodeJS.LTS nektos.act` |
| **macOS** (Terminal + Homebrew) | `brew install git node act && brew install --cask docker` |
| **Linux** (Ubuntu / Debian) | `sudo apt update && sudo apt install -y git docker.io nodejs npm` |

**Verificación rápida en tu terminal:**
```bash
git --version && docker --version && node -v
```

**Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.

[Laboratorio visual interactivo: Cómo el caché de capas acelera tus builds en CI/CD](/visuals/temas/docker/capas-cache-volumenes.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p ~/labs/cicd/aurora-ci/app ~/labs/cicd/aurora-ci/.github/workflows ~/labs/cicd/aurora-ci/scripts ~/labs/cicd/aurora-ci/docs && cd ~/labs/cicd/aurora-ci && echo '{"name":"aurora-ci","type":"module","scripts":{"test":"node --test app/*.test.mjs","lint":"node --check app/precio.mjs"}}' > package.json
```

**Paso 2 — Escribe `app/precio.mjs`** dentro de `~/labs/cicd/aurora-ci`:

```js
export function calcularTotal(precioCentavos, cantidad, descuentoPct = 0) {
  if (precioCentavos < 0 || cantidad < 1 || descuentoPct < 0 || descuentoPct > 50) {
    throw new Error('Parametros invalidos');
  }
  const bruto = precioCentavos * cantidad;
  return bruto - Math.floor((bruto * descuentoPct) / 100);
}
```

Ejecuta en tu terminal dentro de `~/labs/cicd/aurora-ci`:

```bash
node --check app/precio.mjs
```

Esta función pura de Tienda Aurora será el corazón que tus pipelines probarán, auditarán y empaquetarán.

**Salida esperada:**
```text
Sin errores de sintaxis
```

> **Trampa común:** Crear workflows YAML sobre un repositorio sin pruebas ni scripts reales.

**Si algo falla:**
- **`node: command not found`:** Instala Node.js 22 LTS desde nodejs.org.

#### Ejercicio verificable 1
¿Qué diferencia clave existe entre Entrega Continua y Despliegue Continuo?

**Respuesta esperada:** Entrega Continua requiere aprobación humana antes de pasar a producción; Despliegue Continuo libera automáticamente tras pasar todas las pruebas

</details>

### Tema 2: Escribir tu primera prueba automática en app/precio.test.mjs · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- probar un cálculo válido y un caso de error esperado (`assert.throws`): Cubre camino feliz y bordes
- ejecutar con `npm test` (el mismo comando que usará github actions): Paridad total entre local y CI
- comprobar que un error devuelve código de salida distinto de `0`: Así sabe el runner de CI que debe detener el pipeline

**Problema real:** Tener un CI que siempre sale verde porque en realidad no ejecuta ninguna aserción real.

#### Cómo funciona

```mermaid
flowchart LR
  Code["app/precio.mjs"] --> Test["app/precio.test.mjs"] --> Exit["Exit 0 = CI Verde | Exit 1 = CI Rojo"]
```

1. **Probar un cálculo válido y un caso de error esperado (`assert.throws`):** Cubre camino feliz y bordes.
2. **Ejecutar con `npm test` (el mismo comando que usará GitHub Actions):** Paridad total entre local y CI.
3. **Comprobar que un error devuelve código de salida distinto de `0`:** Así sabe el runner de CI que debe detener el pipeline.

#### Conceptos clave
- **Código de salida:** `0` indica éxito al runner CI; cualquier valor distinto de `0` marca el paso como fallido.
- **Paridad local-CI:** Correr exactamente los mismos scripts en tu portátil y en el servidor CI.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/cicd/aurora-ci` y crea o actualiza `app/precio.test.mjs`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { calcularTotal } from './precio.mjs';

test('aplica descuento del 10%', () => {
  assert.equal(calcularTotal(1500, 2, 10), 2700);
});

test('rechaza descuento mayor al 50%', () => {
  assert.throws(() => calcularTotal(1500, 1, 80));
});
```

Ejecuta en tu terminal dentro de `~/labs/cicd/aurora-ci`:

```bash
npm test
```

Con `npm test` verificas al instante ambas reglas de negocio desde tu terminal.

**Salida esperada:**
```text
tests 2 | pass 2 | fail 0
```

> **Trampa común:** Escribir pruebas que dependen de internet o de archivos en tu escritorio personal.

**Si algo falla:**
- **Error `ERR_MODULE_NOT_FOUND`:** Asegúrate de ejecutar `npm test` desde `~/labs/cicd/aurora-ci`.

#### Ejercicio verificable 2
¿Cómo sabe un servidor de CI (GitHub Actions, GitLab CI) si un paso falló o pasó?

**Respuesta esperada:** Por el código de salida del proceso: 0 significa éxito y distinto de 0 significa fallo

</details>

### Tema 3: Tu primer workflow .github/workflows/ci.yml paso a paso · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- declarar `permissions: contents: read` desde el día 1: Principio de mínimo privilegio
- fijar `timeout-minutes: 10`: Impide jobs colgados quemando cuota
- usar `concurrency` con `cancel-in-progress: true` en prs: Cancela ejecuciones obsoletas al instante

**Problema real:** Un compañero olvida ejecutar `npm test` en su máquina y sube un bug a `main`.

#### Cómo funciona

```mermaid
flowchart LR
  PR["on: [push, pull_request]"] --> VM["ubuntu-latest"] --> Run["checkout -> setup-node -> npm test"]
```

1. **Declarar `permissions: contents: read` desde el día 1:** Principio de mínimo privilegio.
2. **Fijar `timeout-minutes: 10`:** Impide jobs colgados quemando cuota.
3. **Usar `concurrency` con `cancel-in-progress: true` en PRs:** Cancela ejecuciones obsoletas al instante.

#### Conceptos clave
- **Workflow YAML:** Definición declarativa de eventos, jobs y pasos en `.github/workflows/`.
- **Runner:** Máquina virtual efímera que nace limpia para cada job y se destruye al terminar.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/cicd/aurora-ci` y crea o actualiza `.github/workflows/ci.yml`:

```yaml
name: Aurora CI
on:
  push:
    branches: [main]
  pull_request:
permissions:
  contents: read
concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true
jobs:
  verificar:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm run lint
      - run: npm test
```

Ejecuta en tu terminal dentro de `~/labs/cicd/aurora-ci`:

```bash
test -f .github/workflows/ci.yml && npm run lint && npm test
```

Ya tienes un workflow real, limpio, rápido y seguro que ejecuta los mismos scripts que corres en local.

**Salida esperada:**
```text
tests 2 | pass 2 | fail 0
```

**Trampa común:** Dejar el timeout por defecto (6 horas) y permisos `write-all` en un workflow de pruebas.

**Si algo falla:**
- **Nota:** Si tienes dependencias en `package-lock.json`, añade `cache: npm` en `setup-node` y `run: npm ci`.

#### Ejercicio verificable 3
¿Qué ventaja tiene activar `concurrency.cancel-in-progress: true` en un workflow disparado por `pull_request`?

**Respuesta esperada:** Cancela ejecuciones previas obsoletas del mismo PR apenas subes un commit nuevo, ahorrando tiempo y cuota

</details>

#### Detecta el error
El pipeline ejecuta el despliegue a producción incluso cuando la etapa de tests unitarios falla o se omite con `continue-on-error: true`.

