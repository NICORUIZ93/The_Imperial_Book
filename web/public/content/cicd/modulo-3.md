# Módulo 3: Pruebas automatizadas de API y pipelines en Jenkins

> **Tu punto de partida real:** Ya automatizas workflows en la nube con GitHub Actions y GitLab CI. Sin embargo, muchos entornos corporativos on-premise siguen operando con **Jenkins**, y probar que tu API compila no basta si sus endpoints devuelven datos corruptos. Aquí aprendes a escribir pruebas de contrato API con **Postman y Newman CLI**, construir un **Jenkinsfile declarativo** reproducible en Docker y blindar el código de salida con reportes **JUnit**.

> **De dónde venimos:** En el [Módulo 2: Actions y GitLab CI](/curso/cicd/2) cerraste *Arquitectura DRY de workflows reutilizables, DAG en GitLab CI y filtros de monorepo*. Ahora abres `~/labs/cicd/m3` dentro del proyecto **Pipeline de la API** para dar el siguiente paso lógico: **Pruebas automatizadas de API y pipelines en Jenkins**.

## Aprende construyendo

### Tema 1: Pruebas de contrato API con colecciones Postman y Newman CLI · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- exportar una colección Postman (`*.postman_collection.json`) junto a su archivo de entorno (`*.postman_environment.json`) con aserciones JavaScript (`pm.test`, `pm.expect`);
- ejecutar la colección de forma desatendida desde la terminal y CI mediante **Newman CLI**;
- validar no solo el código HTTP (`200`/`201`), sino también la estructura JSON, tipos de datos y tiempos de respuesta.

> **Antes de seguir:** Pulsar "Send" manualmente en la interfaz gráfica de Postman sirve para explorar un endpoint una vez, pero no escala antes de cada despliegue; **Newman** es el motor oficial en línea de comandos que corre exactamente esa misma colección dentro de cualquier pipeline.

> **Problema real:** Un cambio menor en el backend renombra el campo `precioTotal` a `total` manteniendo el código HTTP `200 OK`. Todos los tests unitarios aislados que usaban mocks pasan en verde, el despliegue avanza y la aplicación móvil falla en producción al no encontrar `precioTotal` en el JSON real.

> **Modelo mental:** Una colección Postman ejecutada con **Newman** es un **cliente automatizado de control de calidad**:
> 1. Lanza peticiones HTTP reales contra tu servidor recién arrancado (por ejemplo `http://127.0.0.1:3000`, usando IP explícita para evitar ambigüedades IPv4/IPv6 de `localhost`).
> 2. En la pestaña *Tests* (Scripts `pm.test`), verifica contratos reales: *"¿el status es 201?, ¿el JSON contiene `id` numérico y `estado === 'creado'`?, ¿respondió en menos de 300 ms?"*.
> 3. Si **una sola aserción** falla, Newman sale con **código `1`**, deteniendo inmediatamente el pipeline.

#### Cómo funciona

```mermaid
flowchart LR
  API["API levantada en CI (http://127.0.0.1:3000)"] <-->|"Peticiones HTTP reales"| Newman["newman run coleccion.json -e env.json"]
  Newman -->|"Ejecuta pm.test(...) sobre JSON"| Gate{"¿Todas las aserciones OK?"}
  Gate -->|"Sí"| Zero["Exit 0 + Reporte JUnit XML"]
  Gate -->|"No"| Fail["Exit 1 -> Pipeline FAILURE"]
```

1. **Variables de entorno explícitas (`-e`):** Nunca grabes `http://localhost:3000` fijo dentro de la colección; usa `{{baseUrl}}` alimentado por `env.json` o `--env-var "baseUrl=http://127.0.0.1:3000"`.
2. **Validar cuerpo y esquema, no solo status:** Un `201 Created` con cuerpo vacío o campos faltantes es un bug; afirma tipos y valores esperados con `pm.response.json()`.
3. **Reportes exportables (`-r cli,junit`):** Genera XML estándar JUnit (`--reporter-junit-export reporte.xml`) para que Jenkins o GitHub muestren qué petición exacta falló y por qué.

#### Glosario del tema
- **Newman CLI:** Ejecutor oficial de línea de comandos para colecciones Postman que permite correr pruebas de API automatizadas dentro de pipelines CI/CD.
- **Prueba de contrato HTTP:** Verificación automatizada sobre una API en ejecución que comprueba códigos de estado, cabeceras, latencia y estructura exacta del cuerpo JSON/XML.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline de la API** · Carpeta `~/labs/cicd/m3` · Archivo/entorno `env.json` · Estado previo: arrancas limpio en `~/labs/cicd/m3` tras completar la preparación inicial del capítulo · Ejecución: `mkdir -p ~/cicd-lab-m3/newman-demo && cd ~/cicd-lab-m3/newman-demo`.

Crea una mini-API HTTP local en Node.js (sin dependencias externas), escribe una colección Postman real con dos aserciones (`pm.test` sobre status y JSON) y ejecútala usando Newman en Docker (o local) generando reporte JUnit:

```bash
mkdir -p ~/cicd-lab-m3/newman-demo && cd ~/cicd-lab-m3/newman-demo
cat <<'EOF' > server.mjs
import http from 'node:http';
const server = http.createServer((req, res) => {
  if (req.url === '/api/pedidos' && req.method === 'POST') {
    res.writeHead(201, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ id: 42, estado: 'creado', moneda: 'EUR' }));
    return;
  }
  res.writeHead(404); res.end();
});
server.listen(13000, '127.0.0.1', () => console.log('API lista en 127.0.0.1:13000'));
EOF

cat <<'EOF' > coleccion.json
{
  "info": {
    "name": "Contrato Pedidos",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Crear pedido devuelve 201 y JSON valido",
      "event": [
        {
          "listen": "test",
          "script": {
            "exec": [
              "pm.test('Status HTTP es 201', function () { pm.response.to.have.status(201); });",
              "pm.test('Cuerpo JSON tiene estado creado e id numerico', function () {",
              "  const body = pm.response.json();",
              "  pm.expect(body.id).to.be.a('number');",
              "  pm.expect(body.estado).to.eql('creado');",
              "});"
            ],
            "type": "text/javascript"
          }
        }
      ],
      "request": {
        "method": "POST",
        "url": "{{baseUrl}}/api/pedidos"
      }
    }
  ]
}
EOF

node server.mjs &
API_PID=$!
sleep 1
npx --yes newman run coleccion.json --env-var "baseUrl=http://127.0.0.1:13000" -r cli,junit --reporter-junit-export junit-api.xml
EXIT_NEWMAN=$?
kill $API_PID 2>/dev/null || true
echo "Newman exit code: $EXIT_NEWMAN"
head -n 8 junit-api.xml
```

> **Salida esperada:** Newman ejecuta las 2 aserciones en verde (`0` fallos), devuelve `Newman exit code: 0` y genera `junit-api.xml`. Si cambias `'creado'` por `'fallo'`, el código de salida pasa a `1`.

> **Trampa común:** Canalizar la salida de Newman a otro comando (`newman run ... | tee log.txt`) en un shell sin `set -o pipefail`: el comando final `tee` siempre devuelve `0`, enmascarando el código de error `1` de Newman y dejando pasar builds rotos.

> **Si algo falla:**
> - **Error `ECONNREFUSED ::1:13000` al usar `localhost`:** Algunos sistemas resuelven `localhost` a IPv6 `::1` mientras el servidor escucha solo en IPv4 `127.0.0.1`; usa siempre explícitamente `127.0.0.1` en ambientes de prueba.

> **Dudas frecuentes:**
> - *¿Existe una alternativa abierta orientada a Git frente a la nube de Postman?* Sí: **Bruno** guarda colecciones directamente en archivos `.bru` planos legibles en Git y cuenta con `bru run` siguiendo exactamente el mismo contrato de aserciones y códigos de salida en CI.

#### Ejercicio verificable 1
Si ejecutas `newman run coleccion.json | tee salida.log` en un script Bash estándar sin `set -o pipefail` y falla una aserción de Postman, ¿qué código de salida recibe Jenkins o GitHub Actions al finalizar esa línea?

**Respuesta esperada:** 0
</details>

### Tema 2: Jenkins Declarative Pipeline: `Jenkinsfile`, `stages` y agente Docker · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- levantar una instancia de **Jenkins** local reproducible con Docker para probar pipelines reales;
- distinguir el **Pipeline Declarativo** moderno (`pipeline { agent ... stages { ... } }`) guardado en un `Jenkinsfile` en Git frente a trabajos configurados a mano por clic en la web;
- validar la sintaxis de un `Jenkinsfile` contra el linter oficial de Jenkins antes de ejecutar un build.

> **Antes de seguir:** Configurar trabajos de Jenkins rellenando formularios en la interfaz web impide revisar cambios en Pull Requests y se pierde si falla el servidor; la regla profesional es **Pipeline as Code** con un archivo `Jenkinsfile` en la raíz del repositorio.

> **Problema real:** Un equipo mantiene trabajos *Freestyle* en Jenkins configurados con veinte clics en la interfaz gráfica. Al actualizar un parámetro, un build se rompe y nadie tiene historial de quién cambió qué casilla ayer. Peor aún, corren comandos `npm` y `python` directamente en el nodo maestro de Jenkins creando conflictos de versiones entre proyectos.

> **Modelo mental:** Un **`Jenkinsfile` declarativo** es el plano completo de construcción que viaja junto al código fuente en Git:
> - **`agent`** indica dónde corre (idealmente un contenedor efímero limpio como `agent { docker { image 'node:22-alpine' } }`, no el servidor principal de Jenkins).
> - **`stages`** agrupa cada fase visible en el tablero (`Lint`, `Test`, `API Contract`, `Package`).
> - **`post`** define qué limpiar o reportar al final (`always`, `failure`, `success`) sin importar en qué stage abortó.

#### Cómo funciona

```mermaid
flowchart LR
  Git["Repo con Jenkinsfile"] -->|"Webhook / Poll"| JMaster["Jenkins Controller"]
  JMaster -->|"Lanza contenedor limpio"| Agent["agent docker (node:22-alpine)"]
  Agent --> S1["stage Build/Lint"] --> S2["stage Test + Newman"] --> Post["post always: junit + cleanWs()"]
```

1. **Aislamiento por contenedor (`agent docker`):** Cada proyecto trae exactamente su propia versión de Node, Python o Maven sin contaminar al resto.
2. **Validación previa (*Declarative Linter*):** Jenkins expone el endpoint `/pipeline-model-converter/validate` (y comando CLI `declarative-linter`) para comprobar errores de sintaxis en el `Jenkinsfile` en segundos.
3. **Bloque `post { always { ... } }`:** Garantiza publicar reportes JUnit y limpiar el directorio de trabajo (`cleanWs()`) incluso cuando una etapa intermedia falla.

#### Glosario del tema
- **`Jenkinsfile`:** Archivo de texto versionado en Git que define el pipeline de Jenkins mediante sintaxis Groovy declarativa (`pipeline {}`) o *scripted*.
- **Declarative Pipeline:** Sintaxis estructurada y validable de Jenkins (`agent`, `stages`, `steps`, `post`) diseñada para legibilidad y control estricto de errores frente a scripts libres.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline de la API** · Carpeta `~/labs/cicd/m3` · Archivo/entorno `junit-api.xml` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/cicd/m3` · Ejecución: `mkdir -p ~/cicd-lab-m3/jenkins-demo && cd ~/cicd-lab-m3/jenkins-demo`.

Escribe un `Jenkinsfile` declarativo completo que usa agente Docker, ejecuta `set -euo pipefail`, corre Newman y archiva resultados JUnit en `post { always }`, y comprueba cómo puedes validarlo contra un contenedor Jenkins real:

```bash
mkdir -p ~/cicd-lab-m3/jenkins-demo && cd ~/cicd-lab-m3/jenkins-demo
cat <<'EOF' > Jenkinsfile
pipeline {
  agent {
    docker {
      image 'node:22-alpine'
    }
  }

  options {
    timestamps()
    timeout(time: 10, unit: 'MINUTES')
  }

  stages {
    stage('Validacion y Lint') {
      steps {
        sh 'node --check server.mjs'
      }
    }

    stage('Pruebas de Contrato API') {
      steps {
        sh '''
          set -euo pipefail
          node server.mjs &
          API_PID=$!
          trap "kill $API_PID 2>/dev/null || true" EXIT
          sleep 1
          npx --yes newman run coleccion.json \
            --env-var "baseUrl=http://127.0.0.1:13000" \
            -r cli,junit \
            --reporter-junit-export junit-api.xml
        '''
      }
    }
  }

  post {
    always {
      junit allowEmptyResults: true, testResults: 'junit-api.xml'
    }
    failure {
      echo 'Pipeline bloqueado: revisar reporte JUnit y consola.'
    }
  }
}
EOF

grep -nE "pipeline|agent|stage\(|set -euo pipefail|junit" Jenkinsfile
```

> **Salida esperada:** El `Jenkinsfile` define el agente aislado `node:22-alpine`, un timeout global de 10 minutos, limpieza automática del proceso servidor mediante `trap ... EXIT` en Bash, fallo estricto con `set -euo pipefail` y recolección garantizada de `junit-api.xml` en `post { always }`.

> **Trampa común:** Poner `junit 'junit-api.xml'` justo debajo de `sh 'newman run ...'` dentro del mismo `steps {}`: si Newman falla (código `1`), Jenkins salta directamente al bloque `post` y **nunca ejecuta la línea siguiente dentro de `steps`**, perdiéndose el reporte de qué falló. Los reportes siempre van dentro de `post { always }`.

> **Si algo falla:**
> - **El bloque `sh` de Jenkins no encuentra `pipefail`:** Por defecto `sh` en Jenkins usa `/bin/sh` (`dash` en Debian/Alpine), que no soporta `set -o pipefail`. Si necesitas `pipefail`, usa `#!/usr/bin/env bash` en la primera línea del `sh '''` en una imagen con Bash o maneja los códigos de salida con POSIX limpio (`set -eu`).

> **Dudas frecuentes:**
> - *¿Cómo levanto rápido Jenkins para probar esto localmente?* Con `docker run -d --name jenkins-lab -p 127.0.0.1:8080:8080 jenkins/jenkins:lts` (y puedes validar tu `Jenkinsfile` contra `http://127.0.0.1:8080/pipeline-model-converter/validate` vía `curl -F "jenkinsfile=<Jenkinsfile"`).

#### Ejercicio verificable 2
En un `Jenkinsfile` declarativo, ¿en qué bloque debes colocar el paso `junit 'reporte.xml'` para asegurar que Jenkins recolecte el informe de pruebas incluso cuando el paso `sh 'newman run ...'` falla con código `1`?

**Respuesta esperada:** post { always }
</details>

### Tema 3: Reportes JUnit, códigos de salida y quality gates que bloquean fallos · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir el resultado técnico del comando (`exit code`) de las métricas agregadas en un reporte **JUnit XML** o **SonarQube/cobertura**;
- implementar un **Quality Gate** real que marque un build como `FAILURE` ante regresiones de pruebas o caída de cobertura;
- explicar por qué un pipeline debe fallar rápido ante errores deterministas y registrar evidencia auditable.

> **Antes de seguir:** Que aparezca un bonito gráfico rojo o amarillo de cobertura no sirve si el job de CI devuelve igualmente estado `SUCCESS` y permite desplegar código roto hacia staging.

> **Problema real:** Configuras un reporte de pruebas con `|| true` para que "no rompa el build" y generas un HTML bonito que nadie abre. El build siempre sale en verde mientras 4 de cada 20 pruebas de API llevan semanas fallando silenciosamente.

> **Modelo mental:** Un **Quality Gate** es una **barrera de peaje automática**:
> - Evalúa umbrales binarios concretos: `0` tests fallidos, `>= 80 %` de cobertura en código nuevo, `0` vulnerabilidades críticas con parche disponible.
> - Si cualquiera falla, no muestra solo una advertencia amarilla: **baja la barrera física** devolviendo estado `FAILURE` (`exit != 0`) para impedir que el artefacto avance al paso de empaquetado o despliegue.

#### Cómo funciona

```mermaid
flowchart LR
  Tests["Suite Unitaria + Newman"] -->|"Genera JUnit XML + Exit Code"| QG{"Quality Gate"}
  QG -->|"0 fallos y cobertura >= umbral"| Pass["SUCCESS -> Promueve Artefacto"]
  QG -->|"Falla test o cae cobertura"| Block["FAILURE -> Bloquea Release"]
```

1. **Nunca silencies errores con `|| true` en gates críticos:** Si una herramienta de prueba falla, el pipeline debe enterarse y marcar `FAILURE`.
2. **Umbrales sobre código nuevo:** Exigir 90 % de cobertura global el primer día en un proyecto antiguo bloquea al equipo; exige `>= 80 %` en las líneas **nuevas o modificadas** del PR (*Clean as You Code*).
3. **Evidencia trazable:** Conserva el XML JUnit y logs asociados al número de build para investigar al instante cualquier regresión histórica.

#### Glosario del tema
- **JUnit XML:** Formato de intercambio estándar adoptado por casi todos los runners (pytest, Jest, Node test, Newman, Maven) para reportar casos pasados, fallidos y tiempos a Jenkins, GitHub y GitLab.
- **Quality Gate:** Punto de control automatizado en un pipeline que aprueba o rechaza la promoción de un artefacto según criterios medibles de calidad y seguridad.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline de la API** · Carpeta `~/labs/cicd/m3` · Archivo/entorno `junit-api.xml` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/cicd/m3` · Ejecución: `cd ~/cicd-lab-m3/newman-demo`.

Escribe un pequeño script verificador de umbral JUnit XML en Python/Node estándar (sin dependencias externas) que actúa como Quality Gate leyendo `junit-api.xml` y fallando si encuentra `failures > 0` o `errors > 0`:

```bash
cd ~/cicd-lab-m3/newman-demo
cat <<'EOF' > gate-junit.mjs
import fs from 'node:fs';

const xml = fs.readFileSync('junit-api.xml', 'utf8');
const tests = Number(/tests="(\d+)"/.exec(xml)?.[1] ?? 0);
const failures = Number(/failures="(\d+)"/.exec(xml)?.[1] ?? 0);
const errors = Number(/errors="(\d+)"/.exec(xml)?.[1] ?? 0);

console.log(`Quality Gate JUnit -> tests=${tests}, failures=${failures}, errors=${errors}`);
if (tests === 0 || failures > 0 || errors > 0) {
  console.error('QUALITY GATE FALLIDO: hay pruebas rotas o vacias.');
  process.exit(1);
}
console.log('QUALITY GATE APROBADO');
EOF

node gate-junit.mjs
```

> **Salida esperada:** Imprime `Quality Gate JUnit -> tests=1, failures=0, errors=0` seguido de `QUALITY GATE APROBADO`. Si `tests === 0` (alguien borró los tests o apuntó mal la ruta), también bloquea el build con `exit 1` evitando falsos positivos.

> **Trampa común:** Permitir que un reporte vacío (`0` pruebas ejecutadas porque un patrón glob no coincidió con ningún archivo) pase el pipeline en verde (`allowEmptyResults: true` sin validación mínima): siempre verifica que `tests > 0`.

> **Si algo falla:**
> - **Jenkins marca `UNSTABLE` (amarillo) en vez de `FAILURE` (rojo) cuando falla el paso `junit`:** El plugin `junit` por defecto puede dejar el estado en `UNSTABLE` si no se detuvo antes en el step `sh`; asegúrate de que el comando de test (`newman`/`npm test`) devuelva salida distinta de cero sin `|| true` para que Jenkins aborte en `FAILURE` rojo de inmediato.

> **Dudas frecuentes:**
> - *¿En GitHub Actions también puedo visualizar reportes JUnit XML directamente en el PR?* Sí, con acciones como `dorny/test-reporter` o escribiendo un resumen markdown limpio hacia `$GITHUB_STEP_SUMMARY`.

#### Ejercicio verificable 3
¿Por qué un Quality Gate estricto sobre un reporte JUnit debe rechazar también el caso `tests === 0` además de `failures > 0`?

**Respuesta esperada:** Porque si una mala ruta o filtro hace que no se ejecute ninguna prueba, el pipeline pasaría en verde falso sin haber probado nada
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra el módulo de QA y Jenkins verificando:
1. Tu colección Newman ejecuta aserciones sobre estado HTTP y cuerpo JSON contra `127.0.0.1` generando `junit-api.xml`.
2. Tu `Jenkinsfile` declarativo utiliza agente Docker aislado, `timeout`, limpieza de procesos con `trap` y recolección en `post { always }`.
3. Tu Quality Gate falla explícitamente si `tests === 0` o `failures > 0` sin ocultar códigos de salida con `|| true` ni tuberías sin `pipefail`.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Colección Newman integrada dentro de un Jenkinsfile declarativo con quality gate JUnit* en `~/labs/cicd/m3`. En el [Módulo 4: Build OCI en CI](/curso/cicd/4) tomarás exactamente esta base para construir **Empaquetado OCI reproducible y registro de imágenes en CI**.
