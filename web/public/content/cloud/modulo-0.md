# Módulo 0: Introducción y preparación

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** Haber completado la capa previa de fundamentos correspondiente en `learning-paths`.
> - **Resultado verificable:** Construir y verificar soluciones prácticas en **cloud** con pruebas reproducibles.
> - **Qué NO cubre (Fuente Única de Verdad):** No re-enseña Git (`git`), Linux (`linux`), SQL (`sql`), Seguridad JWT/OAuth2 (`seguridad`), Mensajería Kafka/RabbitMQ (`mensajeria`) ni Observabilidad (`observabilidad`): consulta los cursos dueños.

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Introducción y preparación**, comprobando su comportamiento con pruebas reproducibles.

## Antes de comenzar (sin requisitos ocultos)

- Para empezar el Tema 1 no necesitas instalar nada: basta abrir Terminal (macOS/Linux) o PowerShell (Windows).
- A medida que avances necesitarás **Node.js LTS**, **Docker** y **AWS CLI** (cada herramienta se prepara justo en el tema que la usa).
- Usa siempre las credenciales ficticias de laboratorio local indicadas en los ejemplos; nunca pegues llaves reales de producción.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Fundamentos absolutos — qué es una terminal, un comando y un sistema operativo**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Introducción y preparación**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura en la nube se apoya en el modelo de **responsabilidad compartida**, elasticidad bajo demanda, aislamiento de redes (VPC, subredes públicas/privadas) y control de identidad bajo el principio de **mínimo privilegio (IAM)**. Cada decisión técnica impacta directamente en disponibilidad, superficie de ataque y costo operativo. En este módulo aplicas exactamente ese principio al trabajar con **Introducción y preparación**.

**Ficha conceptual (las 5 preguntas clave para Introducción y preparación):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Introducción y preparación** dentro de `cloud`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Introducción y preparación** en proyectos de cloud. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cloud`. |
| **Por qué se aplica aquí** | Porque dominar **Introducción y preparación** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Introducción y preparación**. |


### Tema 1: Fundamentos absolutos — qué es una terminal, un comando y un sistema operativo · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: navegar entre directorios desde la línea de comandos, crear carpetas y escribir archivos de texto verificando tu ubicación actual. Conocimiento previo: ninguno. Abre Terminal en macOS/Linux o PowerShell en Windows. No necesitas saber programar ni instalar Docker.

**Problema real:** En operación cloud, el 90 % de los despliegues, depuraciones en contenedores y consultas a AWS/Azure/GCP ocurren en servidores Linux sin interfaz gráfica; equivocarse de directorio de trabajo provoca errores como subir configuraciones vacías o ejecutar scripts en la ruta incorrecta.

**Modelo mental:** La terminal es un intérprete de texto que ejecuta comandos dentro de un directorio de trabajo actual (`pwd` / `Get-Location`) proporcionado por el sistema operativo; cada comando lee entradas, opera sobre el sistema de archivos y devuelve texto o códigos de salida.

#### Conceptos clave
- **Shell (intérprete de comandos):** Programa (como `zsh`, `bash` o PowerShell) que lee tus instrucciones escritas y las traduce en llamadas al sistema operativo.
- **Directorio de trabajo (`pwd`):** Carpeta exacta en la que está posicionada tu sesión de terminal y desde donde se resuelven las rutas relativas.
- **Redirección de salida (`>`):** Operador que toma el texto generado por un comando y lo guarda en un archivo nuevo o sobrescribe uno existente.

#### Instalación del ambiente desde cero (Windows, macOS y Linux)

No damos por instalada ninguna herramienta en tu equipo. Instala **Docker + Compose (para correr Floci local), AWS CLI v2, jq y curl** según tu sistema operativo:

| Sistema Operativo | Comando oficial de instalación |
|---|---|
| **Windows 11/10** (PowerShell) | `winget install -e --id Docker.DockerDesktop Amazon.AWSCLI jqlang.jq` |
| **macOS** (Terminal + Homebrew) | `brew install awscli jq curl && brew install --cask docker` |
| **Linux** (Ubuntu / Debian) | `sudo apt update && sudo apt install -y docker.io docker-compose-v2 awscli jq curl` |

**Verificación rápida en tu terminal:**
```bash
docker --version && aws --version && jq --version
```

**Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.

**Crea desde cero tu `docker-compose.yml` local para levantar Floci (cero archivos previos asumidos):**
```bash
mkdir -p ~/labs/cloud/aurora-cloud && cd ~/labs/cloud/aurora-cloud
cat << 'EOF' > docker-compose.yml
services:
  floci:
    image: hectorvent/floci:latest
    container_name: floci-local
    ports:
      - "127.0.0.1:4566:4566"
    environment:
      - FLOCI_STORAGE_MODE=memory
    restart: unless-stopped
EOF
docker compose up -d && curl -s http://localhost:4566/_floci/health
```

[Laboratorio visual interactivo: Flujo Event-Driven en Floci Local (S3 → SQS → Lambda → DynamoDB)](/visuals/temas/cloud/floci-flujo-aws-lab.html)

#### Floci vs `aws/aws-emulator` y Mapa AWS 2026
- **Emulación local sin costos:** **Floci** te ofrece emulación multi-nube local (AWS, Azure y GCP en un solo contenedor Docker); como complemento emergente, AWS publicó el emulador open-source **`aws/aws-emulator`** (escrito en Rust, licencia CC0) enfocado en fidelidad de contratos para servicios puntuales como SQS, S3 y Secrets Manager. Practicar con ambos fortalece tu criterio sin gastar un centavo.
- **Mapa AWS 2026 (14 estaciones y 6 rutas):** organiza tu carrera por bloques (Identidad IAM/Cognito → Red VPC/Route53 → Cómputo EC2/ECS/EKS/Lambda → Datos S3/RDS/DynamoDB → Mensajería SQS/SNS/EventBridge → Observabilidad CloudWatch/IaC) evitando los 3 errores más costosos en cuenta real: dejar la cuenta *root* sin MFA, olvidar un NAT Gateway encendido 24/7 y no configurar *AWS Budgets* con alertas desde el día 1.

![Arquitectura animada Serverless y servicios cloud](content/figures/animados/serverless-aws.svg)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

#### Paso 0 — Prepara tu carpeta viva de laboratorio Cloud (solo la primera vez)

```bash
mkdir -p ~/labs/cloud/aurora-cloud && cd ~/labs/cloud/aurora-cloud
pwd
```

**Verificación:** Confirmaste tu ubicación actual dentro de `~/labs/cloud/aurora-cloud`. Todos los ejercicios y despliegues locales de este curso viven ordenadamente aquí.

> **Trampa común:** Ejecutar `mkdir` o crear archivos sin entrar primero con `cd` ni verificar con `pwd` deja los archivos dispersos en `$HOME` o en `C:\Users\tu-usuario`, rompiendo rutas relativas de scripts posteriores; además, `>` sobrescribe el contenido previo del archivo sin pedir confirmación.

```bash
mkdir ejemplo-terminal
cd ejemplo-terminal
```

```bash
printf 'Hola, ya estoy en mi carpeta
' > saludo.txt
pwd
cat saludo.txt
```

```powershell
"Hola, ya estoy en mi carpeta" | Set-Content saludo.txt
Get-Location
Get-Content saludo.txt
```

```bash
echo 'Mi primer archivo' > nota.txt
cat nota.txt
```

```powershell
'Mi primer archivo' | Set-Content nota.txt
Get-Content nota.txt
```

#### Ejercicio verificable 1
Desde la carpeta `ejemplo-terminal`, crea una subcarpeta llamada `logs`, entra en ella, guarda un archivo `estado.txt` con el texto `ok` y muestra en pantalla la ruta absoluta actual junto con el contenido del archivo.

**Respuesta esperada:** `pwd` (o `Get-Location`) termina en `/ejemplo-terminal/logs` (o `\ejemplo-terminal\logs` en Windows) y `cat estado.txt` (o `Get-Content estado.txt`) imprime exactamente `ok`.

</details>

### Tema 2: Fundamentos de redes — direcciones IP, puertos, HTTP y APIs · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: distinguir entre un servidor apagado (conexión rechazada) y una ruta inexistente (`404 Not Found`) analizando peticiones HTTP locales por IP y puerto. Prerrequisitos: Node.js instalado y una terminal. Comprueba `node --version`; en Windows usa `curl.exe`. Este ejemplo independiente empieza en una carpeta vacía.

**Problema real:** Cuando un microservicio en la nube falla en producción, el equipo suele confundir un puerto cerrado o proceso caído (`ECONNREFUSED`) con un endpoint mal escrito o sin registrar (`HTTP 404`), perdiendo tiempo revisando firewalls cuando el problema está en el enrutador de la aplicación.

**Modelo mental:** Una IP (`127.0.0.1`) identifica la máquina en la red, un puerto (`3000`) identifica el proceso que escucha en esa máquina y HTTP define el contrato de petición (método + ruta) y respuesta (código de estado + cabeceras + cuerpo JSON).

#### Conceptos clave
- **Loopback (`127.0.0.1` / `localhost`):** Dirección IP reservada que apunta a tu propia máquina sin salir a la red física ni a internet.
- **Puerto TCP:** Número de 16 bits (por ejemplo `3000` o `4566`) que permite que múltiples procesos servidores convivan en la misma IP sin colisionar.
- **Código de estado HTTP:** Número de tres dígitos (`200 OK`, `404 Not Found`, `500 Internal Server Error`) que resume si una petición fue atendida con éxito o por qué falló.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Dejar el servidor escuchando únicamente en `127.0.0.1` dentro de un contenedor Docker o confundir `curl` de PowerShell (que es un alias de `Invoke-WebRequest`) con `curl.exe`, lo que cambia las banderas y el formato de salida al inspeccionar cabeceras `-i`.

```bash
mkdir ejemplo-red
cd ejemplo-red
```

```js
import { createServer } from 'node:http';

const server = createServer((request, response) => {
  const existe = request.method === 'GET' && request.url === '/salud';
  response.writeHead(existe ? 200 : 404, {
    'Content-Type': 'application/json'
  });
  const body = existe
    ? { estado: 'listo' }
    : { error: 'Prueba la ruta /salud' };
  response.end(JSON.stringify(body));
});

server.listen(3000, '127.0.0.1', () => {
  console.log('Listo en http://127.0.0.1:3000');
});
```

```bash
node server.mjs
```

```bash
curl -i http://127.0.0.1:3000/salud
curl -i http://127.0.0.1:3000/otra
```

```js
const existe = request.method === 'GET' &&
  (request.url === '/salud' || request.url === '/version');
const body = existe
  ? request.url === '/version' ? { version: '1' } : { estado: 'listo' }
  : { error: 'Prueba /salud o /version' };
```

#### Ejercicio verificable 2
Con `server.mjs` actualizado para responder `/version`, ejecuta `curl -i http://127.0.0.1:3000/version`, luego detén el proceso Node.js con `Ctrl+C` y vuelve a ejecutar `curl -i http://127.0.0.1:3000/salud` para comparar ambos comportamientos.

**Respuesta esperada:** Con el servidor encendido, `/version` devuelve `HTTP/1.1 200 OK`, `Content-Type: application/json` y cuerpo `{"version":"1"}`; con el servidor apagado, `curl` falla inmediatamente con `Connection refused` (sin código HTTP).

</details>

### Tema 3: Qué vas a aprender y cómo está estructurado el curso · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: organizar tu aprendizaje cloud en una bitácora técnica estructurada para registrar comandos, resultados, errores resueltos y próximos pasos. Conocimiento previo: ninguno. No necesitas memorizar los servicios antes de comenzar.

**Problema real:** En plataformas cloud con decenas de servicios (IAM, S3, SQS, DynamoDB, Lambda), los ingenieros que solo copian comandos sin documentar errores ni criterios de verificación olvidan qué configuración arregló un fallo de permisos o red semanas después.

**Modelo mental:** La arquitectura de la nube se aprende por capas progresivas (fundamentos de sistema y red, servicios de aplicación desacoplados, integración por eventos y operación experta), consolidando cada módulo sobre evidencia reproducible en texto plano.

#### Conceptos clave
- **Bitácora técnica (Runbook de aprendizaje):** Registro conciso con contexto, comando ejecutado, salida observada y error corregido que permite reproducir pruebas sin depender de la memoria.
- **Arquitectura por capas:** Progresión de diseño donde los servicios de almacenamiento, colas y bases de datos se conectan primero por separado antes de orquestarlos con funciones y APIs.
- **Evidencia verificable:** Salida concreta de consola o archivo resultante que demuestra objetivamente que una prueba funcionó.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Guardar comandos sueltos sin anotar las variables de entorno activas ni el error exacto que se corrigió; cuando repites el ejercicio días después en otra terminal sin esas variables, el comando falla y no sabes por qué antes funcionaba.

```bash
mkdir mi-ruta
cd mi-ruta
```

```markdown
# Mi bitácora

Tema: terminal
Archivo: ejemplo-terminal/saludo.txt
Comando: cat saludo.txt (o Get-Content saludo.txt)
Resultado: Hola, ya estoy en mi carpeta
Error que corregí: escribí mal el nombre
Siguiente paso: probar una petición HTTP
```

```bash
cd mi-ruta
cat bitacora.md
```

#### Ejercicio verificable 3
Agrega una nueva entrada al final de `mi-ruta/bitacora.md` registrando el puerto del servidor HTTP probado en el Tema 2 (`3000`) y verifica el contenido completo del archivo desde la terminal.

**Respuesta esperada:** `cat bitacora.md` (o `Get-Content bitacora.md`) muestra las líneas originales más la nueva entrada con el puerto `3000` sin haber sobrescrito las notas previas.

</details>

### Tema 4: Qué es Floci — definición, propósito y comparativa con LocalStack · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: explicar el propósito de Floci como emulador cloud local frente a LocalStack, iniciar su contenedor y comprobar su endpoint de salud vía HTTP y JavaScript. Necesitas Docker Desktop abierto y una terminal. En tu carpeta de laboratorio ejecuta `docker --version`.

**Problema real:** Desarrollar y probar integraciones contra AWS real implica latencia de red, riesgo de facturación accidental por recursos olvidados y bloqueo entre desarrolladores que comparten una misma cuenta sandbox.

**Modelo mental:** Floci actúa como un plano de control y datos compatible con las APIs oficiales de AWS, Azure y GCP corriendo dentro de Docker en tu máquina; tus SDKs y CLIs hablan el mismo protocolo HTTP, solo cambia el `endpoint` de destino.

#### Conceptos clave
- **Emulador cloud local:** Servicio que implementa localmente las APIs HTTP de un proveedor nube para desarrollar y ejecutar pruebas sin costos ni conexión a internet.
- **Endpoint de salud (`/_floci/health`):** Ruta HTTP de diagnóstico que confirma si el motor del emulador ya arrancó y está listo para recibir peticiones de SDK o CLI.
- **Contenedor (`aws-local`):** Instancia aislada definida en `docker-compose.yml` que empaqueta Floci con sus puertos y estado sin ensuciar tu sistema operativo anfitrión.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Lanzar comandos `aws` o scripts Node.js inmediatamente después de `docker compose up -d` antes de que el contenedor termine de inicializar su servidor HTTP, o olvidar que Docker Desktop debe estar ejecutándose en segundo plano.

```bash
docker compose up -d aws-local
docker compose ps aws-local
curl -i http://localhost:4566/_floci/health
```

```js
const respuesta = await fetch("http://localhost:4566/_floci/health");

console.log(`Floci respondió: ${respuesta.status}`);
```

```bash
docker compose stop aws-local
curl -i http://localhost:4566/_floci/health
```

#### Ejercicio verificable 4
Vuelve a iniciar `aws-local` con `docker compose up -d aws-local`, consulta `http://localhost:4566/_floci/health` con `curl -i` y ejecuta el snippet de JavaScript (`fetch`) para confirmar que ambos devuelven estado exitoso.

**Respuesta esperada:** `curl -i http://localhost:4566/_floci/health` responde `HTTP/1.1 200 OK` (con cuerpo JSON de estado del emulador) y el script imprime `Floci respondió: 200`.

</details>

### Tema 5: Servicios que emula Floci — AWS, Azure y GCP · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: identificar los servicios multi-nube emulados por Floci (AWS, Azure y GCP) y mapear qué proveedor y puerto atiende cada servicio en el Compose del proyecto. No necesitas instalar tres herramientas: el archivo `docker-compose.yml` que creas en el Módulo 0 describe los tres servicios.

**Problema real:** En arquitecturas multi-nube o equipos con múltiples emuladores levantados simultáneamente, enviar peticiones de Azure Blob o Cloud Storage al puerto de AWS S3 (`4566`) produce errores de firma o formato difíciles de diagnosticar si no tienes claro el mapa de puertos.

**Modelo mental:** Cada proveedor cloud expone una familia distinta de protocolos y puertos mapeados en `docker-compose.yml`: AWS en `4566`, Azure en `4577` y Google Cloud en `4588`, compartiendo una misma estrategia de desarrollo local.

#### Conceptos clave
- **Multi-nube (Multi-cloud):** Estrategia o entorno donde una organización combina servicios de más de un proveedor (AWS, Azure, GCP) según necesidades técnicas o regulatorias.
- **Mapeo de puertos en Compose:** Declaración que conecta un puerto interno del contenedor con un puerto accesible en `localhost` (por ejemplo `4566`, `4577`, `4588`).
- **Almacenamiento de objetos equivalente:** Servicios equivalentes entre proveedores para guardar blobs o archivos por clave: S3 en AWS, Blob Storage en Azure y Cloud Storage en GCP.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Asumir que el puerto `4566` responde automáticamente con la API de Azure Blob Storage o Google Cloud Storage; cada cliente o CLI debe apuntar al puerto específico asignado a su proveedor en el archivo Compose.

```bash
docker compose config --services
```

```text
AWS: S3 — puerto 4566
Azure: Blob Storage — puerto 4577
Google Cloud: Cloud Storage — puerto 4588
```

#### Ejercicio verificable 5
Ejecuta `docker compose config --services` y verifica también los puertos publicados de cada servicio con `docker compose config | grep -E "4566|4577|4588"` para confirmar la correspondencia exacta entre servicio y puerto.

**Respuesta esperada:** La salida lista los servicios definidos en el Compose y muestra los puertos `4566` (AWS), `4577` (Azure) y `4588` (GCP) mapeados sin colisiones.

</details>

### Tema 6: Ventajas y limitaciones de practicar con un emulador local · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: distinguir qué comportamientos valida fielmente un emulador local (contratos de API, rutas, serialización) y qué aspectos requieren validación en la nube real (IAM estricto, latencia de red, límites y facturación). Necesitas tu carpeta de laboratorio y puedes hacer el ejercicio aunque Docker no esté instalado.

**Problema real:** Confiar ciegamente en que "funcionó en local" lleva a fallos en producción cuando una política IAM deniega un `PutObject`, un cold start supera el timeout del cliente o un volumen de datos real dispara costos inesperados de transferencia.

**Modelo mental:** Un emulador local es un simulador de contratos funcionales (rápido, gratuito y determinista), pero no replica la física de red distribuida, la evaluación exhaustiva de permisos ni los medidores de facturación del proveedor real.

#### Conceptos clave
- **Paridad funcional vs paridad operativa:** Grado en que un emulador reproduce la forma de las peticiones/respuestas de la API frente a cómo reproduce límites, latencia y seguridad de producción.
- **Contrato de API:** Estructura exacta de parámetros, cabeceras, códigos HTTP y payloads JSON/XML que espera un servicio cloud.
- **Límite de servicio (Quota):** Tope máximo impuesto por el proveedor real (por ejemplo solicitudes por segundo, tamaño de payload o roles permitidos) que normalmente no aplica en local.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Dar por probada la seguridad IAM o los tiempos de respuesta bajo carga porque el flujo pasó contra `localhost:4566`; en local muchas validaciones de permisos o cuotas son permisivas por defecto.

```bash
curl -i http://localhost:4566/_floci/health
```

#### Ejercicio verificable 6
Ejecuta `curl -i http://localhost:4566/_floci/health` y redacta en `mi-ruta/bitacora.md` una tabla de 2 filas indicando un aspecto que este chequeo local sí confirma y un aspecto (como políticas IAM estrictas o latencia entre regiones) que solo puede validarse en la nube real.

**Respuesta esperada:** El endpoint responde `HTTP/1.1 200 OK` confirmando disponibilidad del emulador local, y `bitacora.md` contiene la distinción clara entre contrato de API local y comportamiento operativo en producción.

</details>

### Tema 7: Metodología de estudio — teoría, laboratorio y evaluación en cada módulo · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: aplicar en cada módulo el ciclo teoría-laboratorio-evaluación registrando avances versionados en Git y verificando la identidad configurada contra el emulador local. Conceptos clave: ciclo teoría-práctica-evaluación, entregable verificable, autoevaluación con criterios de éxito. Prerrequisitos: una terminal con Git y AWS CLI disponibles.

**Problema real:** Saltarse la fase teórica para copiar comandos o terminar un laboratorio sin validar criterios de éxito genera una falsa sensación de dominio que se rompe al primer cambio de requisitos o incidente real.

**Modelo mental:** Cada módulo sigue un bucle cerrado de ingeniería: comprender el modelo mental del servicio (Capa 1), construir e instrumentar en local con verificación inmediata (Capa 2) y consolidar evidencia reproducible en control de versiones.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    A["Teoría
(entender)"] --> B["Laboratorio
(paso a paso + verificación)"]
    B --> C["Ejercicios
(sin ayuda, autoevaluado)"]
    C --> D["Resumen
(checklist final)"]
```

1. **Teoría primero:** Comprendes el modelo mental del servicio cloud y sus garantías antes de escribir comandos, para saber qué resultado esperar y por qué.
2. **Laboratorio guiado con verificación:** Ejecutas cada operación contra tu entorno Floci local y compruebas la salida real; ver el cambio en el servicio fija el concepto mucho mejor que solo leerlo.
3. **Ejercicios sin ayuda y resumen:** Resuelves los retos de forma autónoma y cierras con el checklist final, convirtiendo la exposición pasiva en habilidad reproducible.

#### Conceptos clave
- **Ciclo teoría-práctica-evaluación:** Método iterativo donde cada concepto se estudia primero, se implementa en laboratorio después y se comprueba mediante una salida verificable.
- **Control de versiones (`git`):** Sistema que guarda instantáneas inmutables de tus archivos y bitácoras para rastrear cambios y revertir errores.
- **Identidad de llamada (`sts get-caller-identity`):** Operación de solo lectura que confirma qué credenciales y cuenta están activas antes de ejecutar comandos destructivos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Ejecutar comandos `aws` sin pasar `--endpoint-url http://localhost:4566` (ni tener `AWS_ENDPOINT_URL` exportado), lo que intenta conectarse a AWS real y falla con `InvalidClientTokenId` o toca recursos equivocados si hay un perfil real configurado.

```bash
mkdir -p academia-cloud/src && cd academia-cloud
git init -q
printf '# Bitácora

## Módulo 0
- Teoría: leí los temas 1-7
- Laboratorio: pendiente
- Evaluación: pendiente
' > src/study-log.md
git add src/study-log.md && git commit -qm "bitácora: inicia módulo 0"
git log --oneline -1
```

```bash
aws --endpoint-url http://localhost:4566 sts get-caller-identity
```

#### Ejercicio verificable 7
Actualiza `src/study-log.md` marcando `- Laboratorio: completado`, haz un segundo commit con `git commit -am "bitácora: completa laboratorio módulo 0"` y ejecuta `aws --endpoint-url http://localhost:4566 sts get-caller-identity` con credenciales `test`.

**Respuesta esperada:** `git log --oneline -2` muestra dos commits en la bitácora y `sts get-caller-identity` devuelve un JSON con `Account`, `UserId` y `Arn` de prueba sin errores de conexión.

</details>

### Tema 8: Modelos de servicio (IaaS, PaaS, SaaS), regiones y zonas de disponibilidad · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: distinguir los modelos de servicio IaaS, PaaS y SaaS y consultar regiones y zonas de disponibilidad para fundamentar decisiones de latencia, costo y residencia de datos. Prerrequisitos: ten a mano la AWS CLI configurada contra el emulador local del curso (levántalo con `docker compose up -d aws-local` desde tu carpeta de laboratorio y exporta `AWS_ENDPOINT_URL=http://localhost:4566` junto con las credenciales `test` del laboratorio de este módulo) o una cuenta real en modo solo lectura.

**Problema real:** Desplegar una aplicación en una sola Zona de Disponibilidad o elegir `us-east-1` por costumbre cuando tus usuarios y regulaciones exigen `sa-east-1` provoca caídas totales ante el fallo de un centro de datos o multas por residencia de datos.

**Modelo mental:** IaaS, PaaS y SaaS mueven la frontera de responsabilidad entre tú y el proveedor (desde administrar el sistema operativo hasta solo consumir el software), mientras que una Región agrupa geográficamente múltiples Zonas de Disponibilidad aisladas físicamente entre sí para tolerar fallos.

#### LA IDEA EN UNA FRASE
**Ten a mano la AWS CLI configurada contra el emulador local del curso (levántalo con docker compose up -d aws-local desde tu carpeta de laboratorio y exporta AWS_ENDPOINT_URL=http://localhost:4566 junto con las credenciales test del laboratorio de este módulo) o una cuenta real en modo solo lectura.**

#### CÓMO FUNCIONA
```mermaid
flowchart TB
    R["Región sa-east-1"] --> A["AZ a: app + base primaria"]
    R --> B["AZ b: app + réplica"]
    R --> C["AZ c: app"]
    U["usuarios en Colombia"] -->|"latencia baja"| R
```

1. **Selección de región por proximidad:** Los usuarios en Colombia llegan a la región `sa-east-1` con menor latencia de red porque los paquetes recorren menos distancia física que hasta otro continente.
2. **Aislamiento de fallos entre AZ:** Dentro de esa región, la aplicación se replica en las zonas de disponibilidad `a`, `b` y `c`, mientras la base primaria vive en `AZ a` y su réplica sincronizada en `AZ b`.
3. **Causa y efecto ante una caída:** Si `AZ a` sufre un corte eléctrico o de red, el tráfico sigue atendiéndose en `AZ b` y `AZ c` y la réplica puede promoverse a primaria sin tumbar el servicio completo.

#### Conceptos clave
- **IaaS / PaaS / SaaS:** Modelos que definen cuánta infraestructura gestionas: servidores virtuales (IaaS), plataforma de ejecución sin parchear el SO (PaaS) o aplicación lista para usar (SaaS).
- **Región:** Ubicación geográfica independiente (como `us-east-1` o `sa-east-1`) que aísla datos, precios y disponibilidad de servicios.
- **Zona de Disponibilidad (AZ):** Uno o más centros de datos físicamente separados dentro de una misma región, con energía y red independientes pero conectados por enlaces de baja latencia.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Crear recursos en una región distinta a la configurada en `AWS_DEFAULT_REGION` y luego creer que "desaparecieron" porque las consultas posteriores apuntan a otra región, o no considerar que los precios y servicios disponibles varían de una región a otra.

```markdown
# Decisión de región para RutaFlow
| Criterio | us-east-1 | sa-east-1 |
|---|---|---|
| Latencia medida desde Bogotá (ms) | (medir) | (medir) |
| ¿Tiene todos los servicios que usamos? | sí | revisar |
| Costo relativo de cómputo | menor | mayor |
| Requisito legal de residencia | revisar con legal | revisar con legal |
Decisión: ... · Zonas: al menos 2 AZ para la API y la base.
```

```bash
export AWS_ENDPOINT_URL=http://localhost:4566   # omítelo si usas tu perfil de AWS en modo lectura
export AWS_ACCESS_KEY_ID=test AWS_SECRET_ACCESS_KEY=test AWS_DEFAULT_REGION=us-east-1
aws ec2 describe-regions --query "Regions[].RegionName" --output text
aws ec2 describe-availability-zones --region us-east-1 --query "AvailabilityZones[].ZoneName" --output text
```

```text
describe-regions devuelve una lista como: us-east-1 us-east-2 us-west-2 sa-east-1 eu-west-1 ...
describe-availability-zones devuelve varias zonas: us-east-1a us-east-1b us-east-1c ...
```

#### Ejercicio verificable 8
Con las variables `AWS_ENDPOINT_URL`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` y `AWS_DEFAULT_REGION` exportadas, ejecuta `aws ec2 describe-availability-zones --region sa-east-1 --query "AvailabilityZones[].ZoneName" --output text` y completa la matriz de decisión de región para RutaFlow eligiendo al menos 2 AZs.

**Respuesta esperada:** La CLI devuelve los nombres de zonas de disponibilidad (por ejemplo `sa-east-1a sa-east-1b sa-east-1c`) y tu documento de decisión justifica la región elegida con mínimo 2 AZs para alta disponibilidad.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Fundamentos absolutos — qué es una terminal, un comando y un sistema operativo**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Introducción y preparación** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un bucket de almacenamiento o base de datos se crea con acceso público (`0.0.0.0/0`) durante pruebas y nunca se restringe a la subred privada.

#### Procedimiento recomendado antes de programar (Introducción y preparación)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Introducción y preparación** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Introducción y preparación** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Introducción y preparación** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Introducción y preparación** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Introducción y preparación** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Introducción y preparación** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa el Tema 1 de este módulo para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 1](/curso/cloud/1).
