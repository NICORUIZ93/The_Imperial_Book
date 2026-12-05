# Módulo 0: Introducción y preparación


## Antes de comenzar: prepara solo lo que necesitas

Ve instalando herramientas cuando el tema las necesite. Para el Tema 1 basta con abrir Terminal en macOS/Linux o PowerShell en Windows. Antes del Tema 2 necesitarás [Node.js](https://nodejs.org/en/download/); antes del Tema 4, Docker. AWS CLI, `jq` y el JDK 21 se preparan en los laboratorios que los usan.

El curso funciona con servicios locales y no requiere una cuenta cloud ni tarjeta. Usa solo las credenciales de prueba que indican los ejemplos; nunca pegues claves de una cuenta real.

## Mapa de la ruta

«Cloud Local — AWS, Azure y GCP» tiene 35 módulos en 4 etapas. Cada etapa se apoya en la anterior; usa la tabla para saltar a un módulo concreto.

```mermaid
flowchart LR
    E0["Fundamentos<br/>módulos 0–1 y 10"]
    E1["Aplicación<br/>módulos 2–4 y 11–12"]
    E2["Integración<br/>módulos 5–7, 13–16 y 21–23"]
    E3["Experto<br/>módulos 8–9, 17–20 y 24–34"]
    E0 --> E1
    E1 --> E2
    E2 --> E3
```

| Módulo | Etapa | Qué aprendes |
|---|---|---|
| 0 | Fundamentos | [Introducción y preparación](/curso/cloud/0) |
| 1 | Fundamentos | [Docker de cero a experto](/curso/docker/0) |
| 2 | Aplicación | [Almacenamiento en la nube con S3](/curso/cloud/5) |
| 3 | Aplicación | [Mensajería asíncrona con SQS](/curso/cloud/7) |
| 4 | Aplicación | [Bases de datos NoSQL con DynamoDB](/curso/cloud/6) |
| 5 | Integración | [Serverless con Lambda](/curso/cloud/10) |
| 6 | Integración | [APIs con API Gateway](/curso/cloud/11) |
| 7 | Integración | [Identidad y acceso con IAM](/curso/cloud/4) |
| 8 | Experto | [Azure y GCP con Floci](/curso/cloud/29) |
| 9 | Experto | [Proyecto final: Sistema de Gestión de Tareas](/curso/cloud/34) |
| 10 | Fundamentos | [Secretos y configuración: Secrets Manager, Key Vault y Secret Manager](/curso/cloud/3) |
| 11 | Aplicación | [Mensajería Pub/Sub: SNS, EventBridge y Azure Event Hubs](/curso/cloud/8) |
| 12 | Aplicación | [Observabilidad con CloudWatch: logs, métricas y alarmas](/curso/cloud/9) |
| 13 | Integración | [Bases de datos relacionales con RDS (PostgreSQL real)](/curso/cloud/12) |
| 14 | Integración | [Contenedores: ECR, ECS y comparación con Cloud Run](/curso/cloud/16) |
| 15 | Integración | [Infraestructura como código con CloudFormation](/curso/cloud/17) |
| 16 | Integración | [Orquestación de flujos con Step Functions](/curso/cloud/18) |
| 17 | Experto | [Streaming: Kinesis, MSK (Kafka) y Pub/Sub avanzado](/curso/cloud/20) |
| 18 | Experto | [Autenticación de usuarios con Cognito](/curso/cloud/19) |
| 19 | Experto | [Analítica de datos con Athena y Glue](/curso/cloud/23) |
| 20 | Experto | [IA y servicios especializados: Bedrock, Textract y Transcribe](/curso/cloud/25) |
| 21 | Integración | [Cómputo elástico con EC2 y Auto Scaling](/curso/cloud/13) |
| 22 | Integración | [Balanceo de carga, CDN y DNS — ELB, CloudFront, Route53 y ACM](/curso/cloud/14) |
| 23 | Integración | [Caché en memoria con ElastiCache](/curso/cloud/15) |
| 24 | Experto | [CI/CD nativo de AWS con CodeBuild y CodeDeploy](/curso/cloud/26) |
| 25 | Experto | [Gobierno, configuración y continuidad — AWS Config, AppConfig y Backup](/curso/cloud/27) |
| 26 | Experto | [Streaming e integración avanzada — Firehose y EventBridge Pipes](/curso/cloud/21) |
| 27 | Experto | [APIs GraphQL con AppSync y correo transaccional con SES](/curso/cloud/22) |
| 28 | Experto | [Bases de datos de grafos y búsqueda — Neptune y OpenSearch](/curso/cloud/24) |
| 29 | Experto | [FinOps y gobierno de cuenta — Cost Explorer, Pricing, BCM Data Exports, Resource Groups Tagging y STS](/curso/cloud/30) |
| 30 | Experto | [Transferencia de archivos gestionada con Transfer Family](/curso/cloud/28) |
| 31 | Experto | [Proyecto integrador: API multi-nube con AWS, Azure y GCP](/curso/cloud/35) |
| 32 | Experto | [Arquitectura cloud resiliente: redes, landing zones y recuperación](/curso/cloud/31) |
| 33 | Experto | [Cloud Master: plataforma, seguridad, datos y FinOps](/curso/cloud/33) |
| 34 | Experto | [Floci oficial completo: plataforma, servicios y laboratorios](/curso/cloud/2) |

> **De dónde venimos:** Empiezas desde cero absoluto en el proyecto **Cloud local multi-nube**. Crea tu espacio de trabajo con `mkdir -p ~/labs/cloud/m0 && cd ~/labs/cloud/m0` (herramientas base: AWS CLI); cada tema siguiente evoluciona paso a paso sobre este mismo laboratorio.

## Aprende construyendo


### Tema 1: Fundamentos absolutos — qué es una terminal, un comando y un sistema operativo · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: navegar entre directorios desde la línea de comandos, crear carpetas y escribir archivos de texto verificando tu ubicación actual. Conocimiento previo: ninguno. Abre Terminal en macOS/Linux o PowerShell en Windows. No necesitas saber programar ni instalar Docker.

> **Problema real:** En operación cloud, el 90 % de los despliegues, depuraciones en contenedores y consultas a AWS/Azure/GCP ocurren en servidores Linux sin interfaz gráfica; equivocarse de directorio de trabajo provoca errores como subir configuraciones vacías o ejecutar scripts en la ruta incorrecta.

> **Modelo mental:** La terminal es un intérprete de texto que ejecuta comandos dentro de un directorio de trabajo actual (`pwd` / `Get-Location`) proporcionado por el sistema operativo; cada comando lee entradas, opera sobre el sistema de archivos y devuelve texto o códigos de salida.

#### Glosario del tema
- **Shell (intérprete de comandos):** Programa (como `zsh`, `bash` o PowerShell) que lee tus instrucciones escritas y las traduce en llamadas al sistema operativo.
- **Directorio de trabajo (`pwd`):** Carpeta exacta en la que está posicionada tu sesión de terminal y desde donde se resuelven las rutas relativas.
- **Redirección de salida (`>`):** Operador que toma el texto generado por un comando y lo guarda en un archivo nuevo o sobrescribe uno existente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cloud local multi-nube** · Carpeta `~/labs/cloud/m0` · Archivo/entorno terminal en `~/labs/cloud/m0` · Estado previo: arrancas limpio en `~/labs/cloud/m0` tras completar la preparación inicial del capítulo · Ejecución: `mkdir ejemplo-terminal`.

> **Trampa común:** Ejecutar `mkdir` o crear archivos sin entrar primero con `cd` ni verificar con `pwd` deja los archivos dispersos en `$HOME` o en `C:\Users\tu-usuario`, rompiendo rutas relativas de scripts posteriores; además, `>` sobrescribe el contenido previo del archivo sin pedir confirmación.

```bash
mkdir ejemplo-terminal
cd ejemplo-terminal
```

```bash
printf 'Hola, ya estoy en mi carpeta\n' > saludo.txt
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

> **Problema real:** Cuando un microservicio en la nube falla en producción, el equipo suele confundir un puerto cerrado o proceso caído (`ECONNREFUSED`) con un endpoint mal escrito o sin registrar (`HTTP 404`), perdiendo tiempo revisando firewalls cuando el problema está en el enrutador de la aplicación.

> **Modelo mental:** Una IP (`127.0.0.1`) identifica la máquina en la red, un puerto (`3000`) identifica el proceso que escucha en esa máquina y HTTP define el contrato de petición (método + ruta) y respuesta (código de estado + cabeceras + cuerpo JSON).

#### Glosario del tema
- **Loopback (`127.0.0.1` / `localhost`):** Dirección IP reservada que apunta a tu propia máquina sin salir a la red física ni a internet.
- **Puerto TCP:** Número de 16 bits (por ejemplo `3000` o `4566`) que permite que múltiples procesos servidores convivan en la misma IP sin colisionar.
- **Código de estado HTTP:** Número de tres dígitos (`200 OK`, `404 Not Found`, `500 Internal Server Error`) que resume si una petición fue atendida con éxito o por qué falló.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cloud local multi-nube** · Carpeta `~/labs/cloud/m0` · Archivo/entorno `server.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/cloud/m0` · Ejecución: `mkdir ejemplo-red`.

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

> **Problema real:** En plataformas cloud con decenas de servicios (IAM, S3, SQS, DynamoDB, Lambda), los ingenieros que solo copian comandos sin documentar errores ni criterios de verificación olvidan qué configuración arregló un fallo de permisos o red semanas después.

> **Modelo mental:** La arquitectura de la nube se aprende por capas progresivas (fundamentos de sistema y red, servicios de aplicación desacoplados, integración por eventos y operación experta), consolidando cada módulo sobre evidencia reproducible en texto plano.

#### Glosario del tema
- **Bitácora técnica (Runbook de aprendizaje):** Registro conciso con contexto, comando ejecutado, salida observada y error corregido que permite reproducir pruebas sin depender de la memoria.
- **Arquitectura por capas:** Progresión de diseño donde los servicios de almacenamiento, colas y bases de datos se conectan primero por separado antes de orquestarlos con funciones y APIs.
- **Evidencia verificable:** Salida concreta de consola o archivo resultante que demuestra objetivamente que una prueba funcionó.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cloud local multi-nube** · Carpeta `~/labs/cloud/m0` · Archivo/entorno `mi-ruta/bitacora.md` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/cloud/m0` · Ejecución: `mkdir mi-ruta`.

> **Trampa común:** Guardar comandos sueltos sin anotar las variables de entorno activas ni el error exacto que se corrigió; cuando repites el ejercicio días después en otra terminal sin esas variables, el comando falla y no sabes por qué antes funcionaba.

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
Al finalizar este tema podrás: explicar el propósito de Floci como emulador cloud local frente a LocalStack, iniciar su contenedor y comprobar su endpoint de salud vía HTTP y JavaScript. Necesitas Docker Desktop abierto y una terminal. En la carpeta principal del proyecto ejecuta `docker --version`.

> **Problema real:** Desarrollar y probar integraciones contra AWS real implica latencia de red, riesgo de facturación accidental por recursos olvidados y bloqueo entre desarrolladores que comparten una misma cuenta sandbox.

> **Modelo mental:** Floci actúa como un plano de control y datos compatible con las APIs oficiales de AWS, Azure y GCP corriendo dentro de Docker en tu máquina; tus SDKs y CLIs hablan el mismo protocolo HTTP, solo cambia el `endpoint` de destino.

#### Glosario del tema
- **Emulador cloud local:** Servicio que implementa localmente las APIs HTTP de un proveedor nube para desarrollar y ejecutar pruebas sin costos ni conexión a internet.
- **Endpoint de salud (`/_floci/health`):** Ruta HTTP de diagnóstico que confirma si el motor del emulador ya arrancó y está listo para recibir peticiones de SDK o CLI.
- **Contenedor (`aws-local`):** Instancia aislada definida en `docker-compose.yml` que empaqueta Floci con sus puertos y estado sin ensuciar tu sistema operativo anfitrión.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cloud local multi-nube** · Carpeta `~/labs/cloud/m0` · Archivo/entorno `docker-compose.yml` · Estado previo: continúas sobre el trabajo verificado en el **Tema 3** dentro de `~/labs/cloud/m0` · Ejecución: `docker compose up -d aws-local`.

> **Trampa común:** Lanzar comandos `aws` o scripts Node.js inmediatamente después de `docker compose up -d` antes de que el contenedor termine de inicializar su servidor HTTP, o olvidar que Docker Desktop debe estar ejecutándose en segundo plano.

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
Al finalizar este tema podrás: identificar los servicios multi-nube emulados por Floci (AWS, Azure y GCP) y mapear qué proveedor y puerto atiende cada servicio en el Compose del proyecto. No necesitas instalar tres herramientas: el Compose del proyecto ya describe los tres servicios.

> **Problema real:** En arquitecturas multi-nube o equipos con múltiples emuladores levantados simultáneamente, enviar peticiones de Azure Blob o Cloud Storage al puerto de AWS S3 (`4566`) produce errores de firma o formato difíciles de diagnosticar si no tienes claro el mapa de puertos.

> **Modelo mental:** Cada proveedor cloud expone una familia distinta de protocolos y puertos mapeados en `docker-compose.yml`: AWS en `4566`, Azure en `4577` y Google Cloud en `4588`, compartiendo una misma estrategia de desarrollo local.

#### Glosario del tema
- **Multi-nube (Multi-cloud):** Estrategia o entorno donde una organización combina servicios de más de un proveedor (AWS, Azure, GCP) según necesidades técnicas o regulatorias.
- **Mapeo de puertos en Compose:** Declaración que conecta un puerto interno del contenedor con un puerto accesible en `localhost` (por ejemplo `4566`, `4577`, `4588`).
- **Almacenamiento de objetos equivalente:** Servicios equivalentes entre proveedores para guardar blobs o archivos por clave: S3 en AWS, Blob Storage en Azure y Cloud Storage en GCP.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cloud local multi-nube** · Carpeta `~/labs/cloud/m0` · Archivo/entorno `docker-compose.yml` · Estado previo: continúas sobre el trabajo verificado en el **Tema 4** dentro de `~/labs/cloud/m0` · Ejecución: `docker compose config --services`.

> **Trampa común:** Asumir que el puerto `4566` responde automáticamente con la API de Azure Blob Storage o Google Cloud Storage; cada cliente o CLI debe apuntar al puerto específico asignado a su proveedor en el archivo Compose.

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
Al finalizar este tema podrás: distinguir qué comportamientos valida fielmente un emulador local (contratos de API, rutas, serialización) y qué aspectos requieren validación en la nube real (IAM estricto, latencia de red, límites y facturación). Necesitas la carpeta principal del proyecto y puedes hacer el ejercicio aunque Docker no esté instalado.

> **Problema real:** Confiar ciegamente en que "funcionó en local" lleva a fallos en producción cuando una política IAM deniega un `PutObject`, un cold start supera el timeout del cliente o un volumen de datos real dispara costos inesperados de transferencia.

> **Modelo mental:** Un emulador local es un simulador de contratos funcionales (rápido, gratuito y determinista), pero no replica la física de red distribuida, la evaluación exhaustiva de permisos ni los medidores de facturación del proveedor real.

#### Glosario del tema
- **Paridad funcional vs paridad operativa:** Grado en que un emulador reproduce la forma de las peticiones/respuestas de la API frente a cómo reproduce límites, latencia y seguridad de producción.
- **Contrato de API:** Estructura exacta de parámetros, cabeceras, códigos HTTP y payloads JSON/XML que espera un servicio cloud.
- **Límite de servicio (Quota):** Tope máximo impuesto por el proveedor real (por ejemplo solicitudes por segundo, tamaño de payload o roles permitidos) que normalmente no aplica en local.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cloud local multi-nube** · Carpeta `~/labs/cloud/m0` · Archivo/entorno `mi-ruta/bitacora.md` · Estado previo: continúas sobre el trabajo verificado en el **Tema 5** dentro de `~/labs/cloud/m0` · Ejecución: `curl -i http://localhost:4566/_floci/health`.

> **Trampa común:** Dar por probada la seguridad IAM o los tiempos de respuesta bajo carga porque el flujo pasó contra `localhost:4566`; en local muchas validaciones de permisos o cuotas son permisivas por defecto.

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

> **Problema real:** Saltarse la fase teórica para copiar comandos o terminar un laboratorio sin validar criterios de éxito genera una falsa sensación de dominio que se rompe al primer cambio de requisitos o incidente real.

> **Modelo mental:** Cada módulo sigue un bucle cerrado de ingeniería: comprender el modelo mental del servicio (Capa 1), construir e instrumentar en local con verificación inmediata (Capa 2) y consolidar evidencia reproducible en control de versiones.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    A["Teoría\n(entender)"] --> B["Laboratorio\n(paso a paso + verificación)"]
    B --> C["Ejercicios\n(sin ayuda, autoevaluado)"]
    C --> D["Resumen\n(checklist final)"]
```

1. **Teoría primero:** Comprendes el modelo mental del servicio cloud y sus garantías antes de escribir comandos, para saber qué resultado esperar y por qué.
2. **Laboratorio guiado con verificación:** Ejecutas cada operación contra tu entorno Floci local y compruebas la salida real; ver el cambio en el servicio fija el concepto mucho mejor que solo leerlo.
3. **Ejercicios sin ayuda y resumen:** Resuelves los retos de forma autónoma y cierras con el checklist final, convirtiendo la exposición pasiva en habilidad reproducible.

#### Glosario del tema
- **Ciclo teoría-práctica-evaluación:** Método iterativo donde cada concepto se estudia primero, se implementa en laboratorio después y se comprueba mediante una salida verificable.
- **Control de versiones (`git`):** Sistema que guarda instantáneas inmutables de tus archivos y bitácoras para rastrear cambios y revertir errores.
- **Identidad de llamada (`sts get-caller-identity`):** Operación de solo lectura que confirma qué credenciales y cuenta están activas antes de ejecutar comandos destructivos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cloud local multi-nube** · Carpeta `~/labs/cloud/m0` · Archivo/entorno `src/study-log.md` · Estado previo: continúas sobre el trabajo verificado en el **Tema 6** dentro de `~/labs/cloud/m0` · Ejecución: `mkdir -p academia-cloud/src && cd academia-cloud`.

> **Trampa común:** Ejecutar comandos `aws` sin pasar `--endpoint-url http://localhost:4566` (ni tener `AWS_ENDPOINT_URL` exportado), lo que intenta conectarse a AWS real y falla con `InvalidClientTokenId` o toca recursos equivocados si hay un perfil real configurado.

```bash
mkdir -p academia-cloud/src && cd academia-cloud
git init -q
printf '# Bitácora\n\n## Módulo 0\n- Teoría: leí los temas 1-7\n- Laboratorio: pendiente\n- Evaluación: pendiente\n' > src/study-log.md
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
Al finalizar este tema podrás: distinguir los modelos de servicio IaaS, PaaS y SaaS y consultar regiones y zonas de disponibilidad para fundamentar decisiones de latencia, costo y residencia de datos. Prerrequisitos: ten a mano la AWS CLI configurada contra el emulador local del curso (levántalo con `docker compose up -d aws-local` desde la carpeta principal del proyecto y exporta `AWS_ENDPOINT_URL=http://localhost:4566` junto con las credenciales `test` del laboratorio de este módulo) o una cuenta real en modo solo lectura.

> **Problema real:** Desplegar una aplicación en una sola Zona de Disponibilidad o elegir `us-east-1` por costumbre cuando tus usuarios y regulaciones exigen `sa-east-1` provoca caídas totales ante el fallo de un centro de datos o multas por residencia de datos.

> **Modelo mental:** IaaS, PaaS y SaaS mueven la frontera de responsabilidad entre tú y el proveedor (desde administrar el sistema operativo hasta solo consumir el software), mientras que una Región agrupa geográficamente múltiples Zonas de Disponibilidad aisladas físicamente entre sí para tolerar fallos.

#### LA IDEA EN UNA FRASE
**Ten a mano la AWS CLI configurada contra el emulador local del curso (levántalo con docker compose up -d aws-local desde la carpeta principal del proyecto y exporta AWS_ENDPOINT_URL=http://localhost:4566 junto con las credenciales test del laboratorio de este módulo) o una cuenta real en modo solo lectura.**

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

#### Glosario del tema
- **IaaS / PaaS / SaaS:** Modelos que definen cuánta infraestructura gestionas: servidores virtuales (IaaS), plataforma de ejecución sin parchear el SO (PaaS) o aplicación lista para usar (SaaS).
- **Región:** Ubicación geográfica independiente (como `us-east-1` o `sa-east-1`) que aísla datos, precios y disponibilidad de servicios.
- **Zona de Disponibilidad (AZ):** Uno o más centros de datos físicamente separados dentro de una misma región, con energía y red independientes pero conectados por enlaces de baja latencia.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cloud local multi-nube** · Carpeta `~/labs/cloud/m0` · Archivo/entorno `terminal AWS CLI / Floci (localhost:4566)` · Estado previo: continúas sobre el trabajo verificado en el **Tema 7** dentro de `~/labs/cloud/m0` · Ejecución: `export AWS_ACCESS_KEY_ID=test AWS_SECRET_ACCESS_KEY=test AWS_DEFAULT_REGION=us-east-1`.

> **Trampa común:** Crear recursos en una región distinta a la configurada en `AWS_DEFAULT_REGION` y luego creer que "desaparecieron" porque las consultas posteriores apuntan a otra región, o no considerar que los precios y servicios disponibles varían de una región a otra.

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

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Docker, AWS CLI, Python y Node.js instalados y verificados; variables de entorno configuradas* en `~/labs/cloud/m0`. En el [Módulo 1: Laboratorio Floci](/curso/cloud/1) tomarás exactamente esta base para construir **Laboratorio DevOps con Floci: ejercicios verificables**.
