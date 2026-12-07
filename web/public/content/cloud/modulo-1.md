# Módulo 1: Laboratorio DevOps con Floci: ejercicios verificables

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Laboratorio DevOps con Floci: ejercicios verificables**, comprobando su comportamiento con pruebas reproducibles.

Los módulos 19 a 21 explicaron cómo dividir un sistema, publicar hechos y operar servicios. Este módulo los lleva a un laboratorio local: una nube emulada donde puedes crear un bucket, enviar un mensaje a una cola, construir una imagen y reproducir infraestructura con Terraform sin una cuenta real y sin generar una factura. Floci emula AWS, Azure, GCP y OCI; aquí usaremos su emulador AWS porque es el que aparece en el Compose del repositorio y el que permite practicar los mismos comandos de la CLI de AWS.

El objetivo no es memorizar comandos, sino aprender a **verificar el entorno antes de culpar al código**. La mayoría de los fallos de un laboratorio local no están en S3 ni en SQS: están en un endpoint que apunta a otro sitio, en credenciales reales que se colaron en la terminal o en un contenedor que intenta llegar a `localhost` cuando `localhost` es él mismo. Cada tema termina con una prueba que distingue esas causas.

**Alcance de verificación:** los comandos y rutas se contrastaron con la documentación oficial de Floci, con la documentación de AWS, Docker y Terraform, y con `docs/floci.md` del repositorio. Este entorno de redacción no tiene la CLI de Floci ni la CLI de AWS instaladas, así que la ejecución completa queda como **revisión manual pendiente**. No presentes estas lecciones como un laboratorio ya ejecutado.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Floci desde cero: instalar, aislar y verificar**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Laboratorio DevOps con Floci: ejercicios verificables**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura en la nube se apoya en el modelo de **responsabilidad compartida**, elasticidad bajo demanda, aislamiento de redes (VPC, subredes públicas/privadas) y control de identidad bajo el principio de **mínimo privilegio (IAM)**. Cada decisión técnica impacta directamente en disponibilidad, superficie de ataque y costo operativo. En este módulo aplicas exactamente ese principio al trabajar con **Laboratorio DevOps con Floci: ejercicios verificables**.

**Ficha conceptual (las 5 preguntas clave para Laboratorio DevOps con Floci: ejercicios verificables):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Laboratorio DevOps con Floci: ejercicios verificables** dentro de `cloud`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Laboratorio DevOps con Floci: ejercicios verificables** en proyectos de cloud. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cloud`. |
| **Por qué se aplica aquí** | Porque dominar **Laboratorio DevOps con Floci: ejercicios verificables** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Laboratorio DevOps con Floci: ejercicios verificables**. |


### Tema 1: Floci desde cero: instalar, aislar y verificar · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: instalar la CLI de Floci, iniciar el emulador local, comprobar su endpoint de salud y ejecutar un script de verificación en Node.js que rechaza cualquier endpoint que no sea local. Conocimiento previo: terminal, Docker o Podman en ejecución, Node.js 22 o superior y nociones de variables de entorno.

**Problema real:** Ejecutar pruebas de integración o scripts de Terraform creyendo que apuntan al emulador local cuando `AWS_ENDPOINT_URL` quedó vacío o sobreescrito por un perfil real crea buckets y colas facturables en la cuenta AWS corporativa o falla con errores confusos de permisos.

**Modelo mental:** Antes de probar lógica de aplicación, la terminal debe funcionar como una compuerta de aislamiento explícito: `eval $(floci env)` fija el endpoint local y credenciales ficticias, y una función validadora (`validarEndpoint`) garantiza en código que ninguna petición salga hacia `amazonaws.com`.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  T["Terminal"] -->|"floci start"| D["Docker o Podman"]
  D --> E["Emulador AWS<br/>:4566"]
  T -->|"eval $(floci env)"| V["AWS_ENDPOINT_URL<br/>credenciales test"]
  V --> C["AWS CLI / SDK / Terraform"]
  C -->|"HTTP local"| E
  E -->|"health"| H["/_localstack/health"]
```

1. **Arranque aislado del emulador:** Al ejecutar `floci start` desde la terminal, Docker o Podman levanta el contenedor del emulador AWS exponiendo su API compatible en el puerto `:4566`.
2. **Redirección de entorno en la shell:** Correr `eval $(floci env)` exporta `AWS_ENDPOINT_URL` y las credenciales ficticias `test`, logrando que `AWS CLI`, SDKs y Terraform envíen tráfico HTTP local a `:4566` sin tocar ninguna cuenta real de AWS.
3. **Verificación de salud antes de trabajar:** Consultar el endpoint de salud (`/_localstack/health`) confirma que los servicios internos terminaron de arrancar y están listos para recibir comandos.

#### Conceptos clave
- **Aislamiento de endpoint:** Práctica de validar explícitamente que `AWS_ENDPOINT_URL` apunte a hosts permitidos (`localhost`, `127.0.0.1`, `aws-local`) antes de ejecutar operaciones SDK.
- **Endpoint de salud (`/_localstack/health`):** Ruta HTTP local que expone el estado de inicialización de los servicios emulados dentro del contenedor.
- **Credenciales ficticias (`test`/`test`):** Pares clave-secreto requeridos sintácticamente por la firma SigV4 de AWS CLI y SDKs sin otorgar acceso a cuentas reales.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Abrir una nueva pestaña de terminal sin volver a ejecutar `eval $(floci env)` o tener `AWS_PROFILE` exportado en el shell, haciendo que el SDK ignore el endpoint local o intente resolver perfiles de `~/.aws/credentials`.

```bash
mkdir -p laboratorio-floci/modulo-22/tema-1-entorno/{src,test,scripts}
cd laboratorio-floci/modulo-22/tema-1-entorno
npm init -y
npm pkg set type=module
curl --fail --location --show-error --output floci-install.sh https://floci.io/install.sh
less floci-install.sh
sh floci-install.sh
floci --version
```

```bash
floci doctor
floci start
eval $(floci env)
printf 'AWS_ENDPOINT_URL=%s
' "$AWS_ENDPOINT_URL"
curl --fail --show-error http://localhost:4566/_localstack/health
```

```javascript
// Valida que el laboratorio apunte a un endpoint local y consulta su salud.
const HOSTS_PERMITIDOS = new Set(['localhost', '127.0.0.1', 'aws-local', 'host.docker.internal']);

export function validarEndpoint(endpoint) {
  if (!endpoint) throw new Error('AWS_ENDPOINT_URL no está definido');
  if (/amazonaws\.com/i.test(endpoint)) {
    throw new Error(`endpoint real detectado: ${endpoint}`);
  }
  const url = new URL(endpoint);
  if (!HOSTS_PERMITIDOS.has(url.hostname)) {
    throw new Error(`host no permitido para el laboratorio: ${url.hostname}`);
  }
  return url;
}

export async function verificarSalud({ endpoint, fetchImpl = fetch }) {
  const url = validarEndpoint(endpoint);
  const respuesta = await fetchImpl(new URL('/_localstack/health', url));
  if (!respuesta.ok) {
    throw new Error(`salud falló (${respuesta.status}) en ${url.origin}`);
  }
  const cuerpo = await respuesta.json();
  return { origen: url.origin, servicios: cuerpo.services ?? {} };
}
```

```javascript
import { verificarSalud } from '../src/verificar.mjs';

const resultado = await verificarSalud({ endpoint: process.env.AWS_ENDPOINT_URL });
console.log(JSON.stringify(resultado, null, 2));
```

```javascript
import test from 'node:test';
import assert from 'node:assert/strict';
import { validarEndpoint, verificarSalud } from '../src/verificar.mjs';

test('rechaza un endpoint de AWS real', () => {
  assert.throws(() => validarEndpoint('https://s3.us-east-1.amazonaws.com'), /endpoint real/);
});

test('acepta un endpoint local y conserva el puerto', () => {
  const url = validarEndpoint('http://localhost:4566');
  assert.equal(url.hostname, 'localhost');
  assert.equal(url.port, '4566');
});

test('incluye el origen cuando la salud falla', async () => {
  const fetchImpl = async () => ({ ok: false, status: 404 });
  await assert.rejects(
    () => verificarSalud({ endpoint: 'http://localhost:4567', fetchImpl }),
    /salud falló \(404\) en http:\/\/localhost:4567/,
  );
});
```

#### Ejercicio verificable 1
Ejecuta la suite unitaria con `node --test` en `tema-1-entorno` y luego prueba `validarEndpoint('https://s3.us-east-1.amazonaws.com')` desde Node para comprobar que aborta antes de enviar tráfico de red.

**Respuesta esperada:** Los tres tests en `node --test` pasan con estado `pass` y la invocación contra el dominio real lanza `Error: endpoint real detectado: https://s3.us-east-1.amazonaws.com`.

</details>

### Tema 2: S3 y diagnóstico de red: objetos, metadatos y errores · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: crear un bucket S3, subir un objeto con metadatos personalizados, consultarlo con `head-object` y clasificar sistemáticamente los errores más frecuentes de S3 (`NoSuchBucket`, `AccessDenied`, `SignatureDoesNotMatch`, `PermanentRedirect`, `ECONNREFUSED`) en causa probable y acción. Conocimiento previo: Tema 1, CLI de AWS instalada y el emulador en ejecución.

**Problema real:** Cuando una aplicación falla al leer o escribir en S3, los desarrolladores suelen asumir un bug de código o de permisos IAM cuando la causa real puede ser un puerto caído (`ECONNREFUSED`), una región distinta (`PermanentRedirect`) o un bucket no inicializado (`NoSuchBucket`).

**Modelo mental:** Diagnosticar errores de almacenamiento en la nube sigue un árbol de descarte de cuatro capas de red a dato: conectividad HTTP al endpoint -> validez de firma SigV4 y región -> existencia del contenedor/bucket -> existencia exacta de la clave y metadatos del objeto.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
  E["Error al operar S3"] --> A{"¿Responde el endpoint?"}
  A -->|"no"| A1["Revisa floci start, puerto y red del contenedor"]
  A -->|"sí"| B{"¿Firma o permisos?"}
  B -->|"SignatureDoesNotMatch / AccessDenied"| B1["Revisa credenciales test/test y región"]
  B -->|"firma correcta"| C{"¿Existe el bucket?"}
  C -->|"NoSuchBucket"| C1["Crea el bucket o corrige el nombre"]
  C -->|"existe"| D{"¿Existe la clave?"}
  D -->|"404 en head-object"| D1["Revisa prefijo y clave exacta"]
  D -->|"existe"| F["Revisa metadatos y contenido"]
```

1. **Diagnóstico por capas desde red hasta objeto:** Ante un error en S3, primero descartas conectividad (¿responde `:4566`? Si no, revisas `floci start`, puerto y red del contenedor) y después firmas/permisos (`SignatureDoesNotMatch` o `AccessDenied` apuntan a credenciales `test/test` o región equivocada).
2. **Verificación de existencia de recursos:** Superada la autenticación, compruebas si falla el bucket (`NoSuchBucket` → créalo o corrige el nombre) o la clave exacta (`404` en `head-object` → revisa prefijo y nombre).
3. **Inspección de contenido como último paso:** Solo cuando red, firma, bucket y clave están confirmados revisas metadatos y cuerpo del objeto, ahorrando horas de prueba y error desordenado.

#### Conceptos clave
- **`head-object`:** Operación ligera de la API S3 que recupera únicamente encabezados HTTP y metadatos personalizados (`x-amz-meta-*`) sin descargar el cuerpo del objeto.
- **`SignatureDoesNotMatch`:** Error devuelto por S3 cuando la firma criptográfica SigV4 calculada por el cliente no coincide con la esperada por el servidor (clave secreta, región o payload).
- **Prefijo en S3:** Subcadena inicial de la clave de un objeto (por ejemplo `envios/`) que simula carpetas lógicas aunque S3 almacena objetos en un espacio plano.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Confundir `NoSuchBucket` con un error `404` de clave inexistente en `head-object`, o añadir una barra inicial `/` en `--key /envios/RF-1.json` creando una ruta distinta a `envios/RF-1.json`.

```bash
mkdir -p laboratorio-floci/modulo-22/tema-2-s3/{src,test,datos}
cd laboratorio-floci/modulo-22/tema-2-s3
npm init -y
npm pkg set type=module
floci start
eval $(floci env)
aws s3 mb s3://rutaflow-labs
printf '{"envio":"RF-1","estado":"confirmado"}
' > datos/RF-1.json
aws s3 cp datos/RF-1.json s3://rutaflow-labs/envios/RF-1.json
aws s3 ls s3://rutaflow-labs/envios/
```

```javascript
// Traduce errores frecuentes de S3 a una causa probable y una acción.
const GUIA = {
  NoSuchBucket: ({ bucket }) => `El bucket "${bucket}" no existe en este endpoint.`,
  AccessDenied: ({ bucket }) => `Acceso denegado a "${bucket}": revisa credenciales y política.`,
  SignatureDoesNotMatch: () => 'La firma no coincide: revisa clave secreta, región y cuerpo enviado.',
  PermanentRedirect: ({ region }) => `La petición llegó a otra región; configura ${region}.`,
  ECONNREFUSED: ({ endpoint }) => `No hay nada escuchando en ${endpoint}; inicia Floci o corrige el puerto.`,
};

export function explicarErrorS3(error, contexto) {
  const nombre = error?.name ?? error?.code ?? 'ErrorDesconocido';
  const guia = GUIA[nombre];
  return {
    nombre,
    endpoint: contexto.endpoint,
    bucket: contexto.bucket,
    key: contexto.key,
    detalle: guia ? guia(contexto) : `Error no clasificado: ${error?.message ?? nombre}`,
  };
}
```

```javascript
import test from 'node:test';
import assert from 'node:assert/strict';
import { explicarErrorS3 } from '../src/diagnostico.mjs';

const contexto = { endpoint: 'http://localhost:4566', bucket: 'rutaflow-labs', key: 'envios/RF-1.json' };

test('un bucket inexistente se explica con su nombre', () => {
  const salida = explicarErrorS3({ name: 'NoSuchBucket' }, contexto);
  assert.match(salida.detalle, /rutaflow-labs/);
});

test('una firma incorrecta no se confunde con permisos', () => {
  const salida = explicarErrorS3({ name: 'SignatureDoesNotMatch' }, contexto);
  assert.match(salida.detalle, /firma/i);
  assert.doesNotMatch(salida.detalle, /política/i);
});

test('una conexión rechazada muestra el endpoint', () => {
  const salida = explicarErrorS3({ code: 'ECONNREFUSED' }, contexto);
  assert.match(salida.detalle, /localhost:4566/);
});

test('un error desconocido conserva el mensaje original', () => {
  const salida = explicarErrorS3({ name: 'AlgoRaro', message: 'respuesta inesperada' }, contexto);
  assert.match(salida.detalle, /respuesta inesperada/);
});
```

```bash
aws s3api put-object \
  --bucket rutaflow-labs \
  --key envios/RF-1.json \
  --body datos/RF-1.json \
  --metadata origen=laboratorio,tema=s3
aws s3api head-object \
  --bucket rutaflow-labs \
  --key envios/RF-1.json \
  --query 'Metadata'
node --test
```

#### Ejercicio verificable 2
Sube `datos/RF-1.json` con `--metadata origen=laboratorio,tema=s3`, ejecuta `aws s3api head-object --bucket rutaflow-labs --key envios/RF-1.json --query 'Metadata'` y corre `node --test` para validar los cuatro casos de `explicarErrorS3`.

**Respuesta esperada:** `head-object` devuelve `{"origen": "laboratorio", "tema": "s3"}` y `node --test` reporta los 4 tests en estado `pass` clasificando correctamente `NoSuchBucket`, `SignatureDoesNotMatch`, `ECONNREFUSED` y errores desconocidos.

</details>

### Tema 3: Contenedores y CI: una imagen que se prueba contra Floci · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: empaquetar una prueba de humo en una imagen Docker sin dependencias externas, esperar activamente a que el endpoint de salud de Floci responda desde otro contenedor dentro de la red de Compose y diagnosticar fallos de resolución de nombres. Conocimiento previo: Temas 1 y 2, Docker y Docker Compose instalados.

**Problema real:** Un error clásico en pipelines con Docker Compose es asumir que porque el contenedor del emulador o base de datos ya inició (`depends_on`), la API HTTP ya escucha peticiones, provocando fallos intermitentes (`ECONNREFUSED`) o llamadas erróneas a `localhost` desde dentro de otro contenedor.

**Modelo mental:** Dentro de un contenedor Docker, `localhost` apunta al propio contenedor y no al host ni a contenedores vecinos; la comunicación entre servicios usa el nombre del servicio Compose (`http://aws-local:4566`), y la disponibilidad real solo se confirma haciendo polling sobre el endpoint de salud (`esperarSalud`).

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  B["docker compose build"] --> I["Imagen del verificador"]
  F["Servicio aws-local<br/>Floci :4566"] --> N["Red de Compose"]
  I --> N
  N --> T["Pruebas dentro del contenedor"]
  T -->|"verde"| R["Informe / artefacto"]
  T -->|"rojo"| L["Logs y limpieza"]
  L --> D["docker compose down -v"]
```

1. **Empaquetado y red aislada de Compose:** `docker compose build` construye la imagen del verificador y la conecta, junto con el servicio `aws-local` (`Floci :4566`), dentro de la red interna de Compose donde ambos se resuelven por nombre de servicio.
2. **Ejecución de pruebas reproducibles:** Las pruebas corren dentro del contenedor verificador contra Floci sin depender de dependencias instaladas en la máquina anfitriona.
3. **Salida limpia en éxito o fallo:** Si las pruebas pasan (`verde`) se genera el informe o artefacto; si fallan (`rojo`) se recolectan logs y siempre se cierra con `docker compose down -v` para borrar contenedores y volúmenes temporales.

#### Conceptos clave
- **Red de Docker Compose:** Red bridge aislada donde cada servicio declarado en `docker-compose.yml` es resoluble por su nombre de servicio mediante DNS interno.
- **Sondeo de disponibilidad (Readiness polling):** Bucle acotado de reintentos con espera exponencial o fija hasta que una API responde HTTP `200`, distinto al arranque del proceso.
- **Prueba de humo (Smoke test):** Verificación mínima y rápida que confirma que el entorno integrado responde antes de ejecutar suites extensas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Configurar `AWS_ENDPOINT_URL=http://localhost:4566` dentro de un contenedor de pruebas en Compose en lugar de `http://aws-local:4566`, haciendo que el verificador intente conectarse a sí mismo y agote los reintentos con `ECONNREFUSED`.

```bash
mkdir -p laboratorio-floci/modulo-22/tema-3-contenedor/{src,test}
cd laboratorio-floci/modulo-22/tema-3-contenedor
npm init -y
npm pkg set type=module
docker --version
docker compose version
```

```javascript
// Espera a que la salud responda; no confunde "contenedor iniciado" con "API lista".
export async function esperarSalud({
  endpoint,
  intentos = 30,
  esperaMs = 500,
  fetchImpl = fetch,
  dormir = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
}) {
  let ultimoError;
  for (let intento = 1; intento <= intentos; intento += 1) {
    try {
      const respuesta = await fetchImpl(new URL('/_localstack/health', endpoint));
      if (respuesta.ok) return { intento, endpoint };
      ultimoError = new Error(`HTTP ${respuesta.status}`);
    } catch (error) {
      ultimoError = error;
    }
    if (intento < intentos) await dormir(esperaMs);
  }
  throw new Error(`salud no disponible en ${endpoint}: ${ultimoError?.message}`);
}
```

```javascript
import test from 'node:test';
import assert from 'node:assert/strict';
import { esperarSalud } from '../src/esperar.mjs';

test('reintenta hasta que la salud responde', async () => {
  let llamadas = 0;
  const fetchImpl = async () => {
    llamadas += 1;
    if (llamadas < 3) throw new Error('ECONNREFUSED');
    return { ok: true, status: 200 };
  };
  const resultado = await esperarSalud({
    endpoint: 'http://aws-local:4566',
    fetchImpl,
    dormir: async () => {},
  });
  assert.equal(resultado.intento, 3);
  assert.equal(llamadas, 3);
});

test('falla con el endpoint cuando se agotan los intentos', async () => {
  await assert.rejects(
    () => esperarSalud({
      endpoint: 'http://aws-local:4566',
      intentos: 2,
      fetchImpl: async () => { throw new Error('ECONNREFUSED'); },
      dormir: async () => {},
    }),
    /salud no disponible en http:\/\/aws-local:4566/,
  );
});
```

```javascript
import test from 'node:test';
import { esperarSalud } from '../src/esperar.mjs';

test('el contenedor alcanza Floci por el nombre del servicio', async () => {
  const endpoint = process.env.AWS_ENDPOINT_URL;
  const resultado = await esperarSalud({ endpoint, intentos: 10, esperaMs: 200 });
  assert.equal(resultado.endpoint, 'http://aws-local:4566');
});
```

```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package.json ./
COPY src ./src
COPY test ./test
CMD ["node", "--test"]
```

#### Ejercicio verificable 3
Construye la imagen del verificador con `docker build -t verificador-floci .` y ejecuta las pruebas unitarias de `esperarSalud` con `docker run --rm verificador-floci` (o conectado a la red de Compose con `-e AWS_ENDPOINT_URL=http://aws-local:4566`).

**Respuesta esperada:** La imagen construye sin instalar paquetes externos (`npm` vacío) y `node --test` confirma que `esperarSalud` reintenta ante `ECONNREFUSED`, resuelve al tercer intento y lanza el mensaje con el endpoint exacto cuando agota intentos.

</details>

### Tema 4: Terraform, SQS y operación: infraestructura reproducible y ejercicios · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: declarar un bucket S3 y una cola SQS en Terraform apuntando a Floci, revisar y guardar un plan de ejecución, aplicar la infraestructura, enviar y consumir un mensaje JSON con AWS CLI y destruir todos los recursos sin dejar residuos. Conocimiento previo: Temas 1 a 3, Terraform instalado y el emulador en ejecución.

**Problema real:** Ejecutar `terraform apply` contra un emulador local sin las banderas de omisión de metadatos (`skip_credentials_validation`, `s3_use_path_style`) bloquea el `plan` durante minutos intentando contactar al servicio STS o IMDS de AWS real, o falla al resolver subdominios `<bucket>.localhost`.

**Modelo mental:** Terraform gestiona un grafo de estado declarativo (`plan` -> `apply` -> `output` -> `destroy`) donde el bloque `provider "aws"` traduce llamadas CRUD hacia `http://localhost:4566` usando acceso *path-style* para S3, manteniendo idempotencia entre infraestructura y estado guardado.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  H["main.tf"] --> P["terraform plan"]
  P --> S["Estado local"]
  P --> A["terraform apply"]
  A --> R["Provider AWS"]
  R -->|"endpoints"| F["Floci :4566"]
  F --> Q["SQS"]
  F --> B["S3"]
  A --> O["Outputs"]
  D["terraform destroy"] --> R
```

1. **Planificación y estado declarativo:** `terraform plan` lee `main.tf` y lo compara contra el estado local (`terraform.tfstate`) para previsualizar exactamente qué recursos se crearán o modificarán antes de ejecutar cambios.
2. **Aprovisionamiento contra Floci `:4566`:** Al ejecutar `terraform apply`, el `Provider AWS` redirige sus *endpoints* hacia `Floci :4566`, aprovisiona las colas `SQS` y buckets `S3` declarados y expone sus URLs/ARNs en `Outputs`.
3. **Destrucción reproducible:** Cuando termina el ejercicio o la prueba, `terraform destroy` usa el mismo proveedor y estado para desmontar cada recurso creado sin dejar residuos.

#### Conceptos clave
- **`s3_use_path_style`:** Opción del proveedor AWS de Terraform que envía peticiones a `http://localhost:4566/<bucket>` en lugar de `<bucket>.localhost:4566`, evitando fallos de resolución DNS local.
- **Plan guardado (`-out=laboratorio.tfplan`):** Instantánea binaria del plan revisado que garantiza que `terraform apply` ejecutará exactamente los cambios aprobados y no otros posteriores.
- **Ciclo completo IaC (`apply` / `destroy`):** Validación de punta a punta que demuestra no solo que la infraestructura se crea de cero, sino también que puede desmontarse limpiamente sin dependencias colgadas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Omitir `s3_use_path_style = true` o `skip_requesting_account_id = true` en el bloque `provider "aws"` al trabajar con emuladores locales, o ejecutar `terraform destroy` sin comprobar que el bucket S3 esté vacío cuando no se habilitó `force_destroy`.

```bash
mkdir -p laboratorio-floci/modulo-22/tema-4-terraform
cd laboratorio-floci/modulo-22/tema-4-terraform
terraform version
floci start
eval $(floci env)
curl --fail --show-error http://localhost:4566/_localstack/health
```

```hcl
terraform {
  required_version = ">= 1.6"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region                      = "us-east-1"
  access_key                  = "test"
  secret_key                  = "test"
  skip_credentials_validation = true
  skip_metadata_api_check     = true
  skip_requesting_account_id  = true
  s3_use_path_style           = true

  endpoints {
    s3  = "http://localhost:4566"
    sqs = "http://localhost:4566"
  }
}

resource "aws_s3_bucket" "evidencias" {
  bucket = "rutaflow-evidencias-tf"
}

resource "aws_sqs_queue" "eventos" {
  name = "rutaflow-eventos"
}

output "cola_url" {
  value = aws_sqs_queue.eventos.url
}
```

```bash
terraform init
terraform fmt
terraform validate
terraform plan -out=laboratorio.tfplan
terraform apply laboratorio.tfplan
terraform output -raw cola_url
```

```bash
COLA="$(terraform output -raw cola_url)"
aws sqs send-message \
  --queue-url "$COLA" \
  --message-body '{"tipo":"EntregaConfirmada","envio":"RF-1"}'
aws sqs receive-message \
  --queue-url "$COLA" \
  --max-number-of-messages 1 \
  --query 'Messages[0].Body'
terraform destroy -auto-approve
```

#### Ejercicio verificable 4
Aplica `laboratorio.tfplan`, envía el mensaje `{"tipo":"EntregaConfirmada","envio":"RF-1"}` a la URL devuelta por `terraform output -raw cola_url`, léelo con `receive-message` y finalmente ejecuta `terraform destroy -auto-approve` comprobando con `terraform show` que no quedan recursos gestionados.

**Respuesta esperada:** `aws sqs receive-message` imprime `"{\"tipo\":\"EntregaConfirmada\",\"envio\":\"RF-1\"}"`, `terraform destroy` reporta `Destroy complete! Resources: 2 destroyed.` y `terraform show` no lista recursos activos.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Floci desde cero: instalar, aislar y verificar**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Laboratorio DevOps con Floci: ejercicios verificables** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Se otorga permiso `AdministratorAccess` (`*:*`) a una función o instancia cuando solo necesitaba leer un bucket concreto (violando mínimo privilegio).

#### Procedimiento recomendado antes de programar (Laboratorio DevOps con Floci: ejercicios verificables)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Laboratorio DevOps con Floci: ejercicios verificables** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Laboratorio DevOps con Floci: ejercicios verificables** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Laboratorio DevOps con Floci: ejercicios verificables** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Laboratorio DevOps con Floci: ejercicios verificables** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Laboratorio DevOps con Floci: ejercicios verificables** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Laboratorio DevOps con Floci: ejercicios verificables** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 0](/curso/cloud/0) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 2](/curso/cloud/2).
