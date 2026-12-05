# Módulo 3: QA Automation — Postman, Newman y Jenkins

## Aprende construyendo

Cada Tema parte de una carpeta vacía y se verifica con comandos reales, no solo describiendo la interfaz gráfica de las herramientas.


### Tema 1: Postman y Newman — tu primera colección contra una API real · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Escribir una colección Postman (formato Collection v2.1) con peticiones y aserciones sobre una API local real.
- Ejecutar la colección de forma automatizada y sin interfaz gráfica desde la terminal usando `newman run`.

> **Problema real:** Un equipo probaba sus endpoints manualmente haciendo clic en la interfaz de Postman antes de cada release; cuando alguien olvidó correr una carpeta completa tras un refactor de rutas, la app móvil rompió en producción con `404` en `/health`.

> **Modelo mental:** Postman diseña el contrato ejecutable en JSON (`collection.json` + `environment.json`), y Newman lo convierte en un comando determinista de terminal con código de salida `0` o `1` listo para integrarse en cualquier servidor de CI.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    C["collection.json\n(peticiones)"] --> N["newman run"]
    E["environment.json\n(baseUrl)"] --> N
    N --> S["Servidor real"]
    S --> N
    N --> R["Resultado: CLI + código de salida"]
```

1. `npx newman run collection.json -e environment.json` combina las peticiones y aserciones `pm.test` de la colección con variables de entorno como `{{baseUrl}}`.
2. Newman envía las solicitudes HTTP reales (por ejemplo `GET /health`) contra el servidor en ejecución (`server.js`) y comprueba el código `200` y el JSON de respuesta.
3. El CLI imprime el resumen y termina con código `0` si todo pasa o distinto de cero ante un fallo o variable sin resolver, bloqueando despliegues rotos en CI sin depender de pruebas manuales.

#### Glosario del tema
- **Collection v2.1**: Esquema JSON estándar en el que Postman serializa carpetas, peticiones HTTP, variables y scripts de prueba.
- **Environment (`environment.json`)**: Archivo de variables dependientes del entorno (como `baseUrl`) para ejecutar la misma colección en local, staging o QA.
- **Newman**: Ejecutor oficial en CLI de colecciones Postman diseñado para automatización en pipelines sin interfaz gráfica.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p academia-devops/src/modulo16/postman-newman
cd academia-devops/src/modulo16/postman-newman
```

Crea el archivo `server.js`:

```js
const http = require('node:http');
http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/health') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok' }));
    return;
  }
  res.writeHead(404); res.end();
}).listen(4000, () => console.log('servidor de pruebas en :4000'));
```

```bash
node server.js &
sleep 1
```

Crea el archivo `environment.json`:

```json
{
  "name": "local",
  "values": [
    { "key": "baseUrl", "value": "http://127.0.0.1:4000", "enabled": true }
  ]
}
```

Crea el archivo `collection.json`:

```json
{
  "info": { "name": "RutaFlow API", "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json" },
  "item": [
    {
      "name": "Salud del servicio",
      "request": { "method": "GET", "url": "{{baseUrl}}/health" },
      "event": [{
        "listen": "test",
        "script": { "exec": [
          "pm.test('responde 200', () => pm.response.to.have.status(200));",
          "pm.test('status es ok', () => pm.expect(pm.response.json().status).to.eql('ok'));"
        ] }
      }]
    }
  ]
}
```

```bash
npx newman run collection.json -e environment.json
```

> **Trampa común:** Guardar `http://localhost:4000` directamente en la URL de la colección en lugar de `{{baseUrl}}`, impidiendo reutilizar las mismas pruebas contra un entorno de staging o un puerto dinámico en CI.

#### Ejercicio verificable 1
Si ejecutas `npx newman run collection.json` olvidando el flag `-e environment.json` cuando la petición apunta a `{{baseUrl}}/health`, ¿qué ocurre?

**Respuesta esperada:** La variable `{{baseUrl}}` queda sin resolver, la petición HTTP falla por URL inválida (o error de conexión) y Newman termina con código de salida distinto de cero reportando el fallo en la iteración.

</details>

### Tema 2: Scripts y assertions — pruebas automatizadas sobre datos reales · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Escribir aserciones en Postman/Newman que validen tanto el código de estado HTTP como los campos y valores del cuerpo JSON.
- Detectar errores sutiles en scripts de test que provocan falsos positivos (tests que pasan sin haber validado el contrato real).

> **Problema real:** Una prueba de API solo verificaba `pm.response.to.have.status(200)` o contenía una aserción asíncrona mal escrita fuera de `pm.test`; el servidor empezó a devolver `estado: "error"` dentro de un JSON con código `200`/`201`, y la suite siguió marcando verde durante días.

> **Modelo mental:** El código de estado HTTP solo confirma que el transporte respondió; una aserción de contrato debe inspeccionar el esquema y valores exactos del JSON de respuesta dentro de `pm.test(...)` síncrono para que cualquier desviación aborte el build.

#### Glosario del tema
- **Assertion (`pm.test` / `pm.expect`)**: Comprobación declarativa ejecutada tras recibir la respuesta HTTP que falla explícitamente si el dato real difiere del esperado.
- **Falso positivo**: Caso de prueba que termina en verde pese a existir un bug en el sistema bajo prueba (por ejemplo, asertar solo el status code o ignorar excepciones).
- **Payload de respuesta**: Cuerpo JSON devuelto por la API cuya estructura y semántica forman parte del contrato con el cliente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Crea el archivo `server.js`:

```js
const http = require('node:http');
http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/health') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok' })); return;
  }
  if (req.method === 'POST' && req.url === '/envios') {
    let body = '';
    req.on('data', c => body += c);
    req.on('end', () => {
      const entrada = JSON.parse(body);
      res.writeHead(201, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ id: 'env-1', guia: entrada.guia, estado: 'creado' }));
    });
    return;
  }
  res.writeHead(404); res.end();
}).listen(4000, () => console.log('servidor de pruebas en :4000'));
```

```bash
node server.js &
sleep 1
```

```bash
node -e '
const fs = require("fs");
const d = JSON.parse(fs.readFileSync("collection.json", "utf8"));
d.item.push({
  name: "Crear envio",
  request: {
    method: "POST",
    header: [{ key: "content-type", value: "application/json" }],
    url: "{{baseUrl}}/envios",
    body: { mode: "raw", raw: JSON.stringify({ guia: "RF-4471" }) }
  },
  event: [{
    listen: "test",
    script: { exec: [
      "pm.test(\"responde 201\", () => pm.response.to.have.status(201));",
      "const cuerpo = pm.response.json();",
      "pm.test(\"la guia coincide con la enviada\", () => pm.expect(cuerpo.guia).to.eql(\"RF-4471\"));",
      "pm.test(\"el estado inicial es creado\", () => pm.expect(cuerpo.estado).to.eql(\"creado\"));"
    ] }
  }]
});
fs.writeFileSync("collection.json", JSON.stringify(d, null, 2));
'
npx newman run collection.json -e environment.json
```

> **Trampa común:** Usar `pm.expect(cuerpo.estado).to.equal` sin invocarlo con `("creado")`, o escribir `const cuerpo = pm.response.json()` fuera de `pm.test` cuando el servidor devuelve HTML/vacío: la excepción puede ser ignorada o el test ni siquiera registrar el fallo esperado de la propiedad.

#### Ejercicio verificable 2
En la petición `POST /envios`, ¿por qué no basta con validar `pm.response.to.have.status(201)` si el endpoint devolviera `{ "id": "env-1", "guia": null, "estado": "pendiente" }`?

**Respuesta esperada:** Porque un `201` solo indica que el servidor creó un recurso, no que persistió ni devolvió la guía enviada (`RF-4471`) ni el estado inicial correcto (`creado`); sin inspeccionar `cuerpo.guia` y `cuerpo.estado`, la regresión pasaría desapercibida.

</details>

### Tema 3: Newman en profundidad — reportes y el contrato del código de salida · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Generar reportes HTML navegables con `newman-reporter-html` para diagnosticar fallos de QA.
- Preservar el código de salida real de Newman en scripts shell de CI sin perderlo detrás de un pipe (`|`).

> **Problema real:** Un script de CI ejecutaba `npx newman run collection.json | tee reporte.log`; cuando 14 pruebas de contrato fallaron, `tee` devolvió código `0` al pipeline, el step quedó en verde y el bug se promovió a producción.

> **Modelo mental:** En Unix/Bash sin `pipefail`, el código de salida `$?` de una tubería (`cmd1 | cmd2`) pertenece al último comando (`tail`, `tee`), no a `newman`; si necesitas capturar salida y conservar el fallo real, redirige a archivo o activa `set -o pipefail`.

#### Glosario del tema
- **Exit code (`$?`)**: Entero devuelto al sistema operativo al terminar un proceso (`0` indica éxito; distinto de `0` indica fallo).
- **Pipe masking**: Enmascaramiento del código de salida fallido de un comando cuando su stdout se entuba hacia un filtro como `tail`, `grep` o `tee` sin `pipefail`.
- **Reporter (`--reporters cli,html`)**: Adaptador de Newman que formatea los resultados de ejecución simultáneamente para consola y artefacto HTML.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```bash
cd academia-devops/src/modulo16/postman-newman
npm install --no-save newman-reporter-html
npx newman run collection.json -e environment.json --reporters cli,html --reporter-html-export reporte.html
ls -la reporte.html
```

```bash
node -e '
const fs = require("fs");
const d = JSON.parse(fs.readFileSync("collection.json", "utf8"));
const exec = d.item[1].event[0].script.exec;
exec[exec.length - 1] = exec.at(-1).replace("eql(\"creado\")", "eql(\"entregado\")");
fs.writeFileSync("collection-fallo.json", JSON.stringify(d, null, 2));
'
npx newman run collection-fallo.json -e environment.json | tail -5
echo "codigo de salida visto por el script: $?"
```

```bash
npx newman run collection-fallo.json -e environment.json > /tmp/newman-salida.txt 2>&1
echo "codigo de salida real de newman: $?"
```

> **Trampa común:** Ejecutar `npx newman run ... | tail -5` en un shell donde `set -o pipefail` no está activo: aunque Newman falle con código `1`, `tail` termina con `0` y el pipeline de CI cree que todas las pruebas pasaron.

#### Ejercicio verificable 3
Si ejecutas `npx newman run collection-fallo.json -e environment.json | tail -5` en una shell estándar sin `pipefail`, ¿qué valor imprime `echo $?` inmediatamente después y por qué es peligroso en CI?

**Respuesta esperada:** Imprime `0` (el código de salida de `tail -5`), ocultando el código `1` de Newman; en un pipeline de CI eso hace que una suite fallida se reporte como aprobada.

</details>

### Tema 4: Jenkins — instalación, jobs y el linter real de pipelines declarativos · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Desplegar una instancia de Jenkins en Docker e instalar el plugin de Pipeline mediante su API REST protegida con CSRF crumb.
- Validar la sintaxis de un `Jenkinsfile` declarativo contra el linter oficial `/pipeline-model-converter/validate` antes de crear jobs.

> **Problema real:** Un desarrollador editó un `Jenkinsfile` complejo directo en una rama y lo subió sin validar; Jenkins tardó 6 minutos en levantar un agente en la nube solo para rechazar todo el build al segundo 1 por una llave faltante en el bloque `stages`.

> **Modelo mental:** Jenkins es un núcleo extensible por plugins que expone tanto su gestión como el compilador real de pipelines vía API HTTP; validar el `Jenkinsfile` contra `/pipeline-model-converter/validate` da retroalimentación sintáctica en milisegundos antes de encolar builds.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    D["docker run jenkins/jenkins"] --> J["Jenkins sin plugins"]
    J --> P["Instalar Pipeline via REST API"]
    P --> L["/pipeline-model-converter/validate"]
    L -->|sintaxis valida| OK["Jenkinsfile listo para un job"]
    L -->|error de sintaxis| ERR["Mensaje de linea y columna exactas"]
```

1. Levantar `jenkins/jenkins:lts-jdk21` con `runSetupWizard=false` arranca un núcleo sin plugins, incapaz aún de interpretar pipelines declarativos.
2. Con la cookie de sesión y el token `Jenkins-Crumb` obtenidos de `/crumbIssuer/api/json`, un `POST` a `/pluginManager/installNecessaryPlugins` instala `workflow-aggregator` y habilita el motor tras reiniciar.
3. Enviar el `Jenkinsfile` vía `curl -F` a `/pipeline-model-converter/validate` comprueba la gramática al instante y reporta línea y columna exactas ante errores, evitando esperar minutos de build para fallar por sintaxis.

#### Glosario del tema
- **Jenkinsfile**: Archivo de texto versionado en el repositorio que define las etapas (`stages`) y pasos (`steps`) de un pipeline de Jenkins.
- **Jenkins-Crumb**: Token anti-CSRF requerido por Jenkins en peticiones `POST` autenticadas o de configuración a su API REST.
- **Declarative Pipeline Linter**: Endpoint `/pipeline-model-converter/validate` integrado en el plugin de Pipeline que valida gramática sin ejecutar el build.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p academia-devops/src/modulo16/jenkins
cd academia-devops/src/modulo16/jenkins
docker run -d --name academia-jenkins -p 8080:8080 \
  -e JAVA_OPTS="-Djenkins.install.runSetupWizard=false" \
  jenkins/jenkins:lts-jdk21
sleep 20
curl -s http://localhost:8080/api/json | jq -r '"useSecurity: \(.useSecurity)"'
```

```bash
curl -s "http://localhost:8080/pluginManager/api/json?depth=1" | jq -r '"plugins instalados: \(.plugins // [] | length)"'

curl -s -c cookies.txt "http://localhost:8080/crumbIssuer/api/json" -o crumb.json
CRUMB=$(jq -r .crumb crumb.json)
curl -s -b cookies.txt -H "Jenkins-Crumb: $CRUMB" \
  -d '<jenkins><install plugin="workflow-aggregator@latest" /></jenkins>' \
  -H "Content-Type: text/xml" \
  http://localhost:8080/pluginManager/installNecessaryPlugins
```

```bash
sleep 30
docker restart academia-jenkins
sleep 25
```

Crea el archivo `Jenkinsfile`:

```text
pipeline {
    agent any
    stages {
        stage('Build') {
            steps { echo 'construyendo' }
        }
        stage('Test') {
            steps { sh 'echo probando' }
        }
    }
}
```

```bash
curl -s -c cookies2.txt "http://localhost:8080/crumbIssuer/api/json" -o crumb2.json
CRUMB2=$(jq -r .crumb crumb2.json)
curl -s -b cookies2.txt -H "Jenkins-Crumb: $CRUMB2" -F "jenkinsfile=<Jenkinsfile" http://localhost:8080/pipeline-model-converter/validate
```

> **Trampa común:** Enviar peticiones `POST` al API de Jenkins sin guardar la cookie de sesión (`-c cookies.txt`) junto al header `Jenkins-Crumb`: Jenkins rechaza el crumb con `403 No valid crumb was included in the request` porque el token está ligado a la sesión HTTP.

#### Ejercicio verificable 4
¿Por qué la imagen oficial `jenkins/jenkins:lts-jdk21` arrancada con `runSetupWizard=false` inicialmente devuelve `0` plugins instalados y rechaza validar un `Jenkinsfile` hasta instalar `workflow-aggregator`?

**Respuesta esperada:** Porque el núcleo base de Jenkins no incluye soporte de pipelines declarativos ni pasos `sh`/`stage`; esa capacidad la aporta el conjunto de plugins de Pipeline (`workflow-aggregator`) una vez instalado y tras reiniciar Jenkins.

</details>

### Tema 5: Integración completa — Newman dentro de un pipeline Jenkins · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Crear un job de Pipeline en Jenkins vía API REST a partir de `job-config.xml` y disparar su ejecución automatizada.
- Comprobar a través de la API JSON del build cómo un código de salida distinto de cero en un step `sh` marca todo el pipeline como `FAILURE`.

> **Problema real:** Un pipeline ejecutaba pruebas en un step `sh` capturando errores con `|| true` para generar un archivo de reporte posterior; como resultado, Jenkins mostraba el build en estado `SUCCESS` aunque la mitad de los endpoints hubieran fallado.

> **Modelo mental:** Un step `sh` en Jenkins propaga directamente el código de salida del proceso hijo: si el último comando sale con `0`, la etapa avanza; si sale con cualquier valor distinto de `0`, Jenkins detiene las etapas siguientes y marca el resultado del build como `FAILURE`.

#### LA IDEA EN UNA FRASE
**Al finalizar vas a crear un job de Jenkins real a partir de un Jenkinsfile, dispararlo, y confirmar — leyendo el resultado real desde la API de Jenkins — que un step que falla marca automáticamente todo el build como FAILURE, el mismo mecanismo que usará una etapa que ejecute Newman.**

#### Glosario del tema
- **`flow-definition` XML**: Formato de configuración interna de Jenkins que encapsula el script del pipeline (`CpsFlowDefinition`) para crear jobs vía API.
- **Build result (`SUCCESS` / `FAILURE`)**: Estado terminal del build consultable en `/job/<nombre>/<numero>/api/json`.
- **Propagación de fallo en `sh`**: Comportamiento por defecto de Jenkins Pipeline de abortar el stage al primer comando con exit code distinto de `0`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```bash
cd academia-devops/src/modulo16/jenkins
```

Crea el archivo `job-config.xml`:

```xml
<?xml version='1.1' encoding='UTF-8'?>
<flow-definition>
  <description>Pipeline QA del proyecto</description>
  <keepDependencies>false</keepDependencies>
  <definition class="org.jenkinsci.plugins.workflow.cps.CpsFlowDefinition">
    <script>pipeline {
    agent any
    stages {
        stage('QA') {
            steps { sh 'echo "simulando: npx newman run collection.json -e environment.json" &amp;&amp; exit 0' }
        }
    }
}</script>
    <sandbox>true</sandbox>
  </definition>
  <triggers/>
  <disabled>false</disabled>
</flow-definition>
```

```bash
curl -s -c cookies3.txt "http://localhost:8080/crumbIssuer/api/json" -o crumb3.json
CRUMB3=$(jq -r .crumb crumb3.json)
curl -s -b cookies3.txt -H "Jenkins-Crumb: $CRUMB3" -H "Content-Type: application/xml" \
  --data-binary @job-config.xml "http://localhost:8080/createItem?name=qa-pipeline"
curl -s -b cookies3.txt -H "Jenkins-Crumb: $CRUMB3" -X POST "http://localhost:8080/job/qa-pipeline/build"
sleep 8
curl -s -b cookies3.txt "http://localhost:8080/job/qa-pipeline/1/api/json" | jq -r '"resultado: \(.result)"'
```

> **Trampa común:** Encadenar en el mismo `sh` un comando de pruebas fallido seguido de `echo "fin"` con `;` en lugar de `&&`; el `echo` devuelve `0` al terminar y oculta el código de error real de Newman ante Jenkins.

#### Ejercicio verificable 5
Si en el `job-config.xml` cambias `exit 0` por `exit 1` en el step `sh` de la etapa `QA` y lanzas el build #2, ¿qué devuelve `/job/qa-pipeline/2/api/json` en el campo `.result`?

**Respuesta esperada:** Devuelve `"FAILURE"`, porque el step `sh` termina con código de salida distinto de cero y Jenkins propaga ese fallo como resultado final del build.

</details>

### Tema 6: Bruno y Postman, evaluar con el mismo contrato · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Comparar clientes de API (como Bruno y Postman) por criterios objetivos y reproducibles sobre un mismo contrato HTTP.
- Evaluar almacenamiento en repositorio Git, ejecución offline en CLI y consistencia de aserciones frente a un endpoint real local.

> **Problema real:** Un equipo eligió un cliente de API basándose en capturas de marketing sin comprobar su ejecutor en terminal ni cómo guardaba secretos; al intentar versionar la suite en Git descubrieron archivos binarios gigantes y credenciales sincronizadas en la nube por defecto.

> **Modelo mental:** La herramienta visual es solo la superficie; lo que importa en ingeniería QA es un formato legible en Git (`diff` limpio), separación estricta de secretos de entorno y ejecución determinista en terminal contra servidores locales o de CI.

#### Glosario del tema
- **Bruno (`.bru`)**: Cliente de API open-source que almacena peticiones y pruebas directamente como archivos de texto plano en el sistema de archivos local para versionarlos en Git.
- **Contrato HTTP verificable**: Especificación observable de método, ruta, cabeceras, cuerpo y código de estado que cualquier cliente o ejecutor CLI debe validar igual.
- **Ejecución headless**: Corrida de pruebas desde línea de comandos sin abrir interfaz gráfica, requisito indispensable para automatización en CI.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```bash
mkdir -p practica-clientes
npx --yes http-server practica-clientes -p 8091 -a 127.0.0.1
```

```json
{"id":"sensor-1","temperatura":21.5,"unidad":"C"}
```

```bash
curl --fail http://127.0.0.1:8091/sensor.json
```

> **Trampa común:** Guardar tokens reales o contraseñas dentro del archivo de entorno versionado en Git en vez de usar archivos `.env` ignorados o variables inyectadas en tiempo de ejecución por el runner de CI.

#### Ejercicio verificable 6
Si evalúas Bruno y Postman contra `http://127.0.0.1:8091/sensor.json`, ¿qué tres evidencias técnicas debes verificar más allá de que ambos muestren el JSON `200 OK` en pantalla?

**Respuesta esperada:** (1) Que el formato de colección permita revisar cambios claros con `git diff`, (2) que las aserciones de `id`, `temperatura` y `unidad` puedan correr en terminal sin interfaz gráfica devolviendo código de salida distinto de cero al fallar, y (3) que las variables sensibles no queden en texto plano dentro del repositorio.

</details>
