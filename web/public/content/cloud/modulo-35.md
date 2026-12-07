# Módulo 35: Proyecto integrador: API multi-nube con AWS, Azure y GCP

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Proyecto integrador: API multi-nube con AWS, Azure y GCP**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Arquitectura multi-nube y portabilidad de conocimiento**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Proyecto integrador: API multi-nube con AWS, Azure y GCP**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura en la nube se apoya en el modelo de **responsabilidad compartida**, elasticidad bajo demanda, aislamiento de redes (VPC, subredes públicas/privadas) y control de identidad bajo el principio de **mínimo privilegio (IAM)**. Cada decisión técnica impacta directamente en disponibilidad, superficie de ataque y costo operativo. En este módulo aplicas exactamente ese principio al trabajar con **Proyecto integrador: API multi-nube con AWS, Azure y GCP**.

**Ficha conceptual (las 5 preguntas clave para Proyecto integrador: API multi-nube con AWS, Azure y GCP):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Proyecto integrador: API multi-nube con AWS, Azure y GCP** dentro de `cloud`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Proyecto integrador: API multi-nube con AWS, Azure y GCP** en proyectos de cloud. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cloud`. |
| **Por qué se aplica aquí** | Porque dominar **Proyecto integrador: API multi-nube con AWS, Azure y GCP** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Proyecto integrador: API multi-nube con AWS, Azure y GCP**. |


### Tema 1: Arquitectura multi-nube y portabilidad de conocimiento · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: escribir y probar un caso de uso `confirmDelivery` de RutaFlow diseñado contra el puerto `DeliveryRepository` —independiente de AWS, Azure o GCP— y validarlo con un adaptador en memoria antes de conectarlo a proveedores reales. Prerrequisitos: Módulo 5 completo y Node.js.

**Problema real:** Acoplar las reglas de negocio directamente a `@aws-sdk/client-dynamodb`, `@azure/cosmos` o `@google-cloud/firestore` impide correr pruebas unitarias rápidas sin red y convierte cualquier estrategia multi-nube o cambio de base de datos en una reescritura costosa.

**Modelo mental:** La **arquitectura hexagonal (Puertos y Adaptadores)** mantiene el dominio (`confirmDelivery`) y sus contratos (`DeliveryRepository`) libres de SDKs externos; los principios de validación e idempotencia por `commandId` son 100 % portables entre AWS, Azure y GCP aunque cambie la sintaxis de cada adaptador.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    A["Principio: #quot;desacoplar productor y consumidor con una cola#quot;"] --> A1["PORTABLE"]
    B["Sintaxis: aws sqs send-message vs az servicebus queue send"] --> B1["ESPECÍFICO de cada proveedor"]
```

1. **Principio arquitectónico portable:** El patrón de desacoplar productor y consumidor con una cola (protegiendo contra picos y caídas) se transfiere intacto entre AWS, Azure, GCP o infraestructura propia.
2. **Sintaxis y CLI específicas del proveedor:** En cambio, los comandos concretos (`aws sqs send-message` frente a `az servicebus queue send`) cambian de nombre, flags y SDK según la nube elegida.
3. **Estrategia de aprendizaje:** Dominar primero el patrón arquitectónico hace que cambiar de proveedor sea solo cuestión de consultar documentación de sintaxis, no de reaprender ingeniería cloud desde cero.

#### Conceptos clave
- **Idempotencia por `commandId`:** Garantía de que reintentar el mismo comando devuelve el resultado previo sin duplicar efectos secundarios en el repositorio.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Filtrar tipos de respuesta propios del SDK de AWS/Azure/GCP (como `AttributeValue` de DynamoDB) dentro de la interfaz del puerto, o comprobar `findCommandResult(commandId)` después de ejecutar la escritura en lugar de hacerlo antes de confirmar.
```
AWS: API Gateway → Lambda → DynamoDB / SQS / S3, protegido con Cognito, desplegado con CloudFormation
Azure: Functions → Cosmos DB / Service Bus / Blob Storage local
GCP: Firestore + Cloud Storage + Pub/Sub local (solo lectura)
```

```bash
mkdir rutaflow-puertos
cd rutaflow-puertos
npm init -y
npm install --save-dev tsx
mkdir src tests
```

```ts
export type ConfirmDeliveryCommand = {
  shipmentId: string;
  commandId: string;
  recipientPin: string;
};

export type DeliveryResult = {
  shipmentId: string;
  commandId: string;
  status: 'confirmed';
};

export interface DeliveryRepository {
  findCommandResult(commandId: string): Promise<DeliveryResult | undefined>;
  confirm(command: ConfirmDeliveryCommand): Promise<DeliveryResult>;
}

export async function confirmDelivery(
  command: ConfirmDeliveryCommand,
  repository: DeliveryRepository
): Promise<DeliveryResult> {
  if (!command.shipmentId) throw new TypeError('shipmentId es obligatorio');
  if (!/^\d{6}$/.test(command.recipientPin)) {
    throw new TypeError('recipientPin debe tener 6 dígitos');
  }

  const previous = await repository.findCommandResult(command.commandId);
  if (previous) return previous;
  return repository.confirm(command);
}
```

```ts
import type {
  ConfirmDeliveryCommand,
  DeliveryRepository,
  DeliveryResult
} from './confirm-delivery';

export class MemoryDeliveryRepository implements DeliveryRepository {
  private readonly results = new Map<string, DeliveryResult>();
  confirmCalls = 0;

  async findCommandResult(commandId: string): Promise<DeliveryResult | undefined> {
    return this.results.get(commandId);
  }

  async confirm(command: ConfirmDeliveryCommand): Promise<DeliveryResult> {
    this.confirmCalls += 1;
    const result: DeliveryResult = {
      shipmentId: command.shipmentId,
      commandId: command.commandId,
      status: 'confirmed'
    };
    this.results.set(command.commandId, result);
    return result;
  }
}
```

```ts
import test from 'node:test';
import assert from 'node:assert/strict';
import { confirmDelivery } from '../src/confirm-delivery';
import { MemoryDeliveryRepository } from '../src/memory-delivery-repository';

const command = {
  shipmentId: 'env-4471',
  commandId: 'cmd-001',
  recipientPin: '837201'
};

test('confirma una sola vez por commandId', async () => {
  const repository = new MemoryDeliveryRepository();
  const first = await confirmDelivery(command, repository);
  const second = await confirmDelivery(command, repository);
  assert.deepEqual(second, first);
  assert.equal(repository.confirmCalls, 1);
});

test('rechaza un PIN inválido antes de escribir', async () => {
  const repository = new MemoryDeliveryRepository();
  await assert.rejects(
    confirmDelivery({ ...command, recipientPin: '1234' }, repository),
    /6 dígitos/
  );
  assert.equal(repository.confirmCalls, 0);
});
```

#### Ejercicio verificable 1
Guarda los archivos en `src/confirm-delivery.ts`, `src/memory-delivery-repository.ts` y `tests/confirm-delivery.test.ts` dentro de `rutaflow-puertos` y ejecuta la suite de pruebas con `tsx`.

```bash
npx tsx --test tests/*.test.ts
```

**Respuesta esperada:** La ejecución finaliza con código de salida `0` reportando `2` pruebas superadas (`confirma una sola vez por commandId` y `rechaza un PIN inválido antes de escribir`) y `0` fallos.

</details>

### Tema 2: Arquitectura interna de cloud local y su uso en CI/CD · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: automatizar pruebas de integración contra motores cloud reales en un flujo efímero de CI/CD con contenedores Floci aislados. Prerrequisitos: Docker, y JDK 21 con Gradle o Node.js según el lenguaje; verifica `java --version` o `node --version`.

**Problema real:** Ejecutar pruebas de integración contra una cuenta compartida de desarrollo genera colisiones entre ramas paralelas, costos residuales por recursos sin limpiar y falsos negativos cuando dos pipelines modifican el mismo bucket o tabla al mismo tiempo.

**Modelo mental:** En CI/CD, un emulador con motores reales funciona como un **sandbox efímero por ejecución**: el script levanta el contenedor (`docker run`), espera el endpoint de salud (`_floci/health`), valida contra motores reales (PostgreSQL, ECS, Lambda en Docker) y destruye el contenedor con `trap ... EXIT` al terminar.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    A["RDS (cloud local)"] --> A1["PostgreSQL REAL corriendo"]
    B["ECS (cloud local)"] --> B1["contenedores Docker REALES"]
    C["Lambda (cloud local)"] --> C1["runtime REAL en contenedor Docker"]
```

1. **Motores reales detrás del endpoint emulado:** En cloud local (Floci), las llamadas de control traducen los servicios AWS a procesos reales: `RDS` levanta un PostgreSQL real, `ECS` ejecuta contenedores Docker reales y `Lambda` corre tu código dentro de un runtime real en contenedor.
2. **Fidelidad en pruebas de integración:** Como las consultas SQL, las variables de entorno y el aislamiento del contenedor se ejecutan en motores genuinos y no en simulaciones en memoria, los errores de sintaxis, timeouts y drivers aparecen antes de llegar a AWS.
3. **Uso directo en CI/CD:** Puedes ejecutar toda tu suite contra el mismo entorno local en cada Pull Request sin cuentas compartidas ni costos de nube.

#### Conceptos clave
- **Healthcheck (`/_floci/health`):** Endpoint HTTP de verificación que confirma cuándo el emulador y sus servicios internos están listos para recibir llamadas CLI/SDK.
- **`trap ... EXIT`:** Mecanismo de Bash que garantiza la detención y limpieza del contenedor de pruebas aunque un comando intermedio aborte con error (`set -euo pipefail`).
- **Motor real en contenedor:** Ejecución de procesos reales (PostgreSQL, Lambda runtime, contenedores ECS) en lugar de respuestas mockeadas en memoria.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Ejecutar `aws s3 mb` inmediatamente después de `docker run -d` sin esperar a que `/_floci/health` responda HTTP 200, u olvidar el `trap` de limpieza dejando contenedores huérfanos bloqueando el puerto `4566` en runners autoalojados.

```bash
mkdir ejemplo-ci && cd ejemplo-ci
```

Crea el archivo `ci-integracion.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
NOMBRE=floci-ci-$$
docker run -d --rm --name "$NOMBRE" -p 4566:4566 floci/floci:2.2.0 > /dev/null
trap 'docker stop "$NOMBRE" > /dev/null; echo "limpieza: $NOMBRE detenido"' EXIT
for intento in $(seq 1 30); do
  curl -sf http://localhost:4566/_floci/health > /dev/null && break
  sleep 1
done
export AWS_ENDPOINT_URL=http://localhost:4566 AWS_ACCESS_KEY_ID=test AWS_SECRET_ACCESS_KEY=test AWS_DEFAULT_REGION=us-east-1
aws s3 mb "s3://ci-evidencias-$$"
aws s3 ls | grep -q "ci-evidencias-$$" && echo "prueba de integración: ok"
```

```bash
bash ci-integracion.sh
```

#### Ejercicio verificable 2
Ejecuta `bash ci-integracion.sh` y comprueba inmediatamente después con `docker ps` que no quedó ningún contenedor `floci-ci-*` residual en ejecución.

```bash
bash ci-integracion.sh && docker ps --filter "name=floci-ci-" --format "{{.Names}}"
```

**Respuesta esperada:** El script imprime `prueba de integración: ok` seguido de `limpieza: floci-ci-... detenido`, y el comando `docker ps` final no devuelve ninguna línea (limpieza garantizada).

</details>

### Tema 3: Migración desde otros emuladores, y límites de un emulador · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: levantar Floci con un único `docker-compose.yml` unificando emulación multi-nube y comprobar en vivo un límite real documentado en vez de asumir paridad total con los proveedores en producción. Prerrequisitos: Módulo 30 completo.

**Problema real:** Mantener múltiples emuladores independientes (LocalStack, Azurite y gcloud emulators) consume mucha memoria, fragmenta los scripts de arranque y suele generar falsa seguridad cuando los equipos asumen que el emulador reproduce el 100 % de políticas IAM, latencias y cuotas reales.

**Modelo mental:** Un emulador unificado acelera el **desarrollo local y la validación de contratos SDK** de AWS, Azure y GCP desde un único punto de entrada, pero siempre existe una **frontera de paridad documentada** (cuotas, IAM estricto, planos de datos específicos) que debe validarse en entornos cloud de staging antes de producción.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    A["LocalStack + Azurite + gcloud emulators (3 herramientas separadas)"] -->|migración| B["cloud local (1 único endpoint, AWS + Azure + GCP)"]
```

1. **Consolidación de herramientas fragmentadas:** En lugar de instalar, configurar puertos y mantener versiones compatibles de tres emuladores separados (`LocalStack` para AWS, `Azurite` para Azure y los emuladores de `gcloud` para GCP), migras hacia un único entorno local.
2. **Un solo endpoint multi-nube:** Cloud local expone servicios de AWS, Azure y GCP detrás de un punto de entrada unificado, simplificando `docker compose`, scripts de CI y la incorporación de nuevos desarrolladores.
3. **Conciencia de límites:** Aun consolidando el desarrollo diario y las pruebas de contrato, sigues validando en la nube real los límites físicos, cuotas, latencias y permisos IAM finos que ningún emulador reproduce al 100 %.

#### Conceptos clave
- **Endpoint unificado multi-nube:** Punto único de acceso local que expone superficies compatibles con APIs de AWS, Azure y GCP desde una sola instancia.
- **Límite de paridad:** Diferencia documentada entre un servicio emulado localmente y su homólogo gestionado en la nube real (por ejemplo, evaluación IAM estricta o tiempos de aprovisionamiento).
- **Consolidación de stack:** Sustitución de múltiples contenedores emuladores heterogéneos por una única configuración declarativa de `docker-compose.yml`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Asumir que porque una operación no falla por permisos IAM en el emulador local tampoco fallará en AWS/Azure/GCP real, o conservar variables `AWS_ENDPOINT_URL` / `AZURITE_*` de emuladores previos apuntando a puertos antiguos tras migrar a `eval $(floci env)`.

```bash
mkdir ejemplo && cd ejemplo && floci start
```

```bash
docker compose up -d
eval $(floci env)
aws s3 mb s3://demo-multi-nube
```

#### Ejercicio verificable 3
Verifica el estado de salud del endpoint unificado en `http://localhost:4566/_floci/health` y lista el bucket `demo-multi-nube` para confirmar que las variables exportadas por `eval $(floci env)` apuntan al contenedor activo.

```bash
curl -fsS http://localhost:4566/_floci/health
aws s3 ls | grep demo-multi-nube
```

**Respuesta esperada:** El endpoint `/_floci/health` devuelve una respuesta JSON saludable (`200 OK`) y `aws s3 ls` muestra el bucket `demo-multi-nube` creado en el entorno unificado.

</details>

### Tema 4: Testcontainers — pruebas de integración automatizadas · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: aislar suites de pruebas de integración desde cero usando los módulos oficiales de Testcontainers para Floci (`FlociContainer`) en Java o Node.js, sin puertos fijos ni estado compartido entre ejecuciones. Prerrequisitos: Docker, y JDK 21 con Gradle o Node.js según el lenguaje; verifica `java --version` o `node --version`.

**Problema real:** Ejecutar suites de integración contra un servidor Floci único y persistente en el puerto `4566` filtra buckets y registros creados por pruebas anteriores y provoca fallos por conflicto de puertos cuando varias suites corren en paralelo en CI.

**Modelo mental:** Testcontainers acopla un contenedor Floci limpio al ciclo de vida de cada suite (`@Container static` en JUnit 5 o `beforeAll`/`afterAll` en Jest), asigna un puerto dinámico aleatorio expuesto vía `floci.getEndpoint()` y destruye el contenedor al concluir las pruebas.

#### LA ANALOGÍA
El módulo gestiona ciclo de vida como un técnico que prepara y limpia el laboratorio.

**Conceptos clave:** módulo Testcontainers oficial por lenguaje, ciclo de vida gestionado automáticamente, sin puerto fijo ni contenedor persistente entre suites.

Floci publica módulos Testcontainers propios para los lenguajes SDK principales: `io.floci:testcontainers-floci` en Maven Central (Java) y `@floci/testcontainers` en npm (Node.js/TypeScript); también hay versiones para Python y .NET. Cada módulo expone una clase `FlociContainer` que envuelve la imagen `floci/floci:latest`: al arrancar, espera a que el puerto 4566 esté listo dentro del contenedor y expone cuatro métodos — `getEndpoint()`, `getRegion()`, `getAccessKey()` y `getSecretKey()` — que se pasan directamente al cliente del SDK que estés probando, sin variables de entorno ni configuración manual del endpoint.

La diferencia frente a levantar Floci con `floci start` o Docker Compose (como hiciste en el resto del track) es el ciclo de vida: Testcontainers arranca un contenedor Floci **nuevo y aislado** para cada suite de pruebas (o para toda la sesión de pruebas, según el scope que elijas) y lo destruye automáticamente al terminar. Esto elimina dos problemas típicos de compartir un único Floci de larga duración entre suites de test: estado que se filtra de una prueba a otra (un bucket creado en el test A todavía existe cuando corre el test B), y conflictos de puerto cuando varias suites corren en paralelo (Testcontainers asigna un puerto de host aleatorio y disponible en cada arranque, expuesto vía `getEndpoint()`).

**Ejemplo en Java (JUnit 5):**

```java
import io.floci.testcontainers.FlociContainer;
import org.junit.jupiter.api.Test;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;

import java.net.URI;

import static org.assertj.core.api.Assertions.assertThat;

@Testcontainers
class S3IntegrationTest {

    @Container
    static FlociContainer floci = new FlociContainer();

    @Test
    void shouldCreateBucket() {
        S3Client s3 = S3Client.builder()
                .endpointOverride(URI.create(floci.getEndpoint()))
                .region(Region.of(floci.getRegion()))
                .credentialsProvider(StaticCredentialsProvider.create(
                        AwsBasicCredentials.create(floci.getAccessKey(), floci.getSecretKey())))
                .forcePathStyle(true)
                .build();

        s3.createBucket(b -> b.bucket("my-bucket"));

        assertThat(s3.listBuckets().buckets())
                .anyMatch(b -> b.name().equals("my-bucket"));
    }
}
```

**Ejemplo en Node.js (Jest):**

```typescript
import { FlociContainer } from "@floci/testcontainers";
import { S3Client, CreateBucketCommand, ListBucketsCommand } from "@aws-sdk/client-s3";

describe("S3", () => {
    let floci: FlociContainer;

    beforeAll(async () => {
        floci = await new FlociContainer().start();
    });

    afterAll(async () => {
        await floci.stop();
    });

    it("should create and list a bucket", async () => {
        const s3 = new S3Client({
            endpoint: floci.getEndpoint(),
            region: floci.getRegion(),
            credentials: {
                accessKeyId: floci.getAccessKey(),
                secretAccessKey: floci.getSecretKey(),
            },
            forcePathStyle: true,
        });

        await s3.send(new CreateBucketCommand({ Bucket: "my-bucket" }));

        const { Buckets } = await s3.send(new ListBucketsCommand({}));
        expect(Buckets?.some(b => b.Name === "my-bucket")).toBe(true);
    });
});
```

Fíjate en el patrón compartido por los dos lenguajes: el contenedor se declara una sola vez con alcance de clase o de suite (`@Container static` en Java, `beforeAll`/`afterAll` en Jest), no dentro de cada test individual — arrancar un contenedor Docker por cada test sería innecesariamente lento. El módulo Go equivalente (`testcontainers-floci-go`) está en desarrollo activo en el momento de escribir esto; para Go, sigue usando el patrón manual del Módulo 1 (`floci start` + variables de entorno) en tus pruebas de integración.

**Analogía:** un Floci levantado con `floci start` para desarrollo diario es como la cocina de tu propia casa: siempre está ahí, acumula lo que vas dejando en ella entre una comida y otra. Un Floci gestionado por Testcontainers es como una cocina de alquiler por horas que llega completamente limpia y vacía para cada evento, y se desmonta por completo al terminar — ideal precisamente porque ninguna prueba puede heredar por accidente algo que dejó la prueba anterior.

**¿Por qué es importante?** Los módulos Testcontainers oficiales convierten "prueba de integración contra Floci" en una línea de configuración dentro del propio código de test, sin depender de que un Floci externo esté corriendo de antemano (ni en tu máquina ni en el runner de CI) ni de gestionar manualmente su ciclo de vida — el mismo patrón que ya usaste conceptualmente en el Módulo 9 al mencionar CI/CD, pero ahora con el contenedor arrancando y destruyéndose automáticamente alrededor de cada suite.

**Diagrama:**

```mermaid
flowchart TD
    subgraph SIN["Sin Testcontainers"]
        S1["CI arranca Floci manualmente"] --> S2["corren las suites"] --> S3["CI apaga Floci manualmente"]
        S3 -.-> N1["estado compartido entre suites, puerto fijo, arranque/apagado a mano"]
    end
    subgraph CON["Con Testcontainers"]
        A1["Suite A: FlociContainer.start()"] --> A2["prueba"] --> A3["stop() (aislado, puerto aleatorio)"]
        B1["Suite B: FlociContainer.start()"] --> B2["prueba"] --> B3["stop() (aislado, puerto aleatorio)"]
    end
```

---

**Transferencia al proyecto integrador «Cloud local multi-nube»:** Crea recursos únicos por prueba de integración y consulta una evidencia recién almacenada. Ejecuta dos pruebas en paralelo y demuestra que no comparten nombres ni dejan recursos tras un fallo.

#### CÓMO FUNCIONA

1. **Riesgo del flujo manual sin Testcontainers:** Cuando CI arranca un único Floci en un puerto fijo antes de todas las suites y lo apaga al final, las pruebas comparten estado global: un bucket o cola olvidado por la Suite A puede romper o contaminar silenciosamente a la Suite B.
2. **Ciclo de vida aislado con Testcontainers:** Cada suite declara su propio `FlociContainer.start()` y `stop()`, obteniendo un contenedor limpio en un puerto aleatorio del host sin colisiones.
3. **Paralelismo reproducible:** Gracias a ese aislamiento total, `Suite A` y `Suite B` corren en paralelo tanto en tu portátil como en CI sin preparación manual previa ni recursos huérfanos tras un fallo.

#### Conceptos clave
- **`FlociContainer`:** Clase del módulo Testcontainers oficial (`io.floci:testcontainers-floci` / `@floci/testcontainers`) que gestiona el arranque, espera de puerto y apagado de Floci.
- **Puerto dinámico de host:** Puerto aleatorio asignado por Docker/Testcontainers en cada ejecución para evitar colisiones entre suites paralelas, consultado con `getEndpoint()`.
- **Aislamiento de suite:** Garantía de que cada clase o archivo de pruebas parte de un estado vacío y utiliza nombres únicos (por ejemplo con `UUID`) por caso de prueba.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Declarar `FlociContainer` como campo no estático por cada método `@Test` (arrancando un contenedor Docker completo en cada prueba y multiplicando la duración del build), o olvidar `.forcePathStyle(true)` en `S3Client` al conectarse al puerto aleatorio de `floci.getEndpoint()`.

```java
import io.floci.testcontainers.FlociContainer;
import org.junit.jupiter.api.Test;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;

import java.net.URI;

import static org.assertj.core.api.Assertions.assertThat;

@Testcontainers
class S3IntegrationTest {

    @Container
    static FlociContainer floci = new FlociContainer();

    @Test
    void shouldCreateBucket() {
        S3Client s3 = S3Client.builder()
                .endpointOverride(URI.create(floci.getEndpoint()))
                .region(Region.of(floci.getRegion()))
                .credentialsProvider(StaticCredentialsProvider.create(
                        AwsBasicCredentials.create(floci.getAccessKey(), floci.getSecretKey())))
                .forcePathStyle(true)
                .build();

        s3.createBucket(b -> b.bucket("my-bucket"));

        assertThat(s3.listBuckets().buckets())
                .anyMatch(b -> b.name().equals("my-bucket"));
    }
}
```

```typescript
import { FlociContainer } from "@floci/testcontainers";
import { S3Client, CreateBucketCommand, ListBucketsCommand } from "@aws-sdk/client-s3";

describe("S3", () => {
    let floci: FlociContainer;

    beforeAll(async () => {
        floci = await new FlociContainer().start();
    });

    afterAll(async () => {
        await floci.stop();
    });

    it("should create and list a bucket", async () => {
        const s3 = new S3Client({
            endpoint: floci.getEndpoint(),
            region: floci.getRegion(),
            credentials: {
                accessKeyId: floci.getAccessKey(),
                secretAccessKey: floci.getSecretKey(),
            },
            forcePathStyle: true,
        });

        await s3.send(new CreateBucketCommand({ Bucket: "my-bucket" }));

        const { Buckets } = await s3.send(new ListBucketsCommand({}));
        expect(Buckets?.some(b => b.Name === "my-bucket")).toBe(true);
    });
});
```

Crea el proyecto con este `build.gradle.kts`:

```kotlin
plugins { java }

java { toolchain { languageVersion = JavaLanguageVersion.of(21) } }

repositories { mavenCentral() }

dependencies {
    testImplementation(platform("software.amazon.awssdk:bom:2.55.6"))
    testImplementation("software.amazon.awssdk:s3")
    testImplementation("io.floci:testcontainers-floci:2.11.0")
    testImplementation("org.testcontainers:testcontainers-junit-jupiter:2.0.5")
    testImplementation(platform("org.junit:junit-bom:5.13.4"))
    testImplementation("org.junit.jupiter:junit-jupiter")
    testRuntimeOnly("org.junit.platform:junit-platform-launcher")
}

tasks.test { useJUnitPlatform() }
```

Y la prueba en `src/test/java/AisladoTest.java`:

```java
import io.floci.testcontainers.FlociContainer;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;

import java.net.URI;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;

@Testcontainers
class AisladoTest {

    @Container
    static FlociContainer floci = new FlociContainer();   // un contenedor para toda la clase

    static S3Client s3;

    @BeforeAll
    static void cliente() {
        s3 = S3Client.builder()
                .endpointOverride(URI.create(floci.getEndpoint()))
                .region(Region.of(floci.getRegion()))
                .credentialsProvider(StaticCredentialsProvider.create(
                        AwsBasicCredentials.create(floci.getAccessKey(), floci.getSecretKey())))
                .forcePathStyle(true)
                .build();
    }

    /** Cada prueba usa su propio bucket: ninguna depende de lo que dejó otra. */
    static String bucketUnico() {
        return "evidencias-" + UUID.randomUUID().toString().substring(0, 12);
    }

    @Test
    void guardaEvidencia() {
        String bucket = bucketUnico();
        s3.createBucket(b -> b.bucket(bucket));
        s3.putObject(b -> b.bucket(bucket).key("RF-101.json"), RequestBody.fromString("{\"estado\":\"entregado\"}"));
        String leido = s3.getObjectAsBytes(b -> b.bucket(bucket).key("RF-101.json")).asUtf8String();
        assertEquals("{\"estado\":\"entregado\"}", leido);
    }

    @Test
    void bucketNuevoEstaVacio() {
        String bucket = bucketUnico();
        s3.createBucket(b -> b.bucket(bucket));
        assertEquals(0, s3.listObjectsV2(b -> b.bucket(bucket)).keyCount());
    }
}
```

```bash
mkdir -p ejemplo-isolated-tests/src/test/java && cd ejemplo-isolated-tests
touch settings.gradle.kts            # proyecto de un solo módulo
gradle wrapper && ./gradlew test     # con Docker en marcha
```

Las dos pruebas pasan aunque se ejecuten en cualquier orden: cada una crea su bucket con un nombre aleatorio y
`bucketNuevoEstaVacio` no ve el objeto que guardó `guardaEvidencia`.

#### Ejercicio verificable 4
Ejecuta la suite `AisladoTest` con Gradle forzando la re-ejecución de pruebas (`--rerun-tasks`) para verificar que ambas pruebas pasan de forma repetible e independiente sobre un contenedor nuevo.

```bash
cd ejemplo-isolated-tests
./gradlew test --rerun-tasks --info | grep -E "guardaEvidencia|bucketNuevoEstaVacio|BUILD SUCCESSFUL"
```

**Respuesta esperada:** La salida confirma que `guardaEvidencia` y `bucketNuevoEstaVacio` pasaron sin depender del orden de ejecución y finaliza con `BUILD SUCCESSFUL`, destruyendo el contenedor `FlociContainer` automáticamente al terminar.

</details>

### Tema 5: Migrar a la nube: las 7 R para decidir qué hacer con cada aplicación · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: clasificar un inventario real de aplicaciones usando el árbol de decisión de las 7 R para elegir entre retirar, retener, recomprar, refactorizar, replataformar o rehospedar cada carga de trabajo. Prerrequisitos: JDK 21 o superior (`java --version`), carpeta `academia-labs/cloud/migracion` y una lista de aplicaciones de tu organización (o la del ejemplo).

**Problema real:** Abordar una migración masiva aplicando *Rehost* (*lift-and-shift*) a todo el inventario traslada ineficiencias y costos heredados a la nube, mientras que intentar *Refactor* cloud-native en todas las aplicaciones simultáneamente agota presupuesto y retrasa meses los beneficios de la migración.

**Modelo mental:** El marco de las 7 R ordena las decisiones de migración como un **árbol de costo y retorno de inversión**: primero elimina lo obsoleto (**Retire**), respeta restricciones físicas (**Retain**), adopta SaaS donde no hay ventaja competitiva (**Repurchase**), e invierte **Refactor** solo donde el negocio cambia rápido, dejando **Replatform** y **Rehost** para acelerar el resto.

#### CÓMO FUNCIONA
```mermaid
flowchart TB
    A["¿Se usa?"] -->|no| R1["Retirar"]
    A -->|sí| B["¿Depende de algo local?"]
    B -->|sí| R2["Retener"]
    B -->|no| C["¿Hay SaaS equivalente?"]
    C -->|sí| R3["Recomprar"]
    C -->|no| D["¿Cambia seguido?"]
    D -->|sí| R4["Refactorizar"]
    D -->|no| E["¿SO soportado?"]
    E -->|no| R5["Replataformar"]
    E -->|sí| R6["Rehospedar"]
```

1. **Descarte y contención inicial:** El árbol empieza preguntando si la aplicación aún se usa (`Retirar` si nadie la necesita) y si tiene dependencias legales o de hardware local inamovibles (`Retener` en sitio).
2. **Sustitución o rediseño de valor:** Si existe un producto comercial equivalente conviene `Recomprar` (SaaS); si el sistema cambia con frecuencia y da ventaja competitiva merece `Refactorizar` hacia arquitectura cloud-native.
3. **Migración práctica de sistemas estables:** Para aplicaciones estables, si su sistema operativo ya no tiene soporte se actualiza la plataforma (`Replataformar`), y si está soportado se traslada tal cual con menor riesgo (`Rehospedar` / *lift-and-shift*).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Migrar servidores sin validar antes si la aplicación sigue en uso (desperdiciando dinero en la nube por cargas candidatas a *Retire*), o confundir *Replatform* con *Refactor* elevando innecesariamente el alcance técnico de una migración de plataforma.

```java
// SieteR.java — decide qué hacer con cada aplicación al migrar, de la pregunta más barata a la más cara
import java.util.List;

public class SieteR {
    record Aplicacion(String nombre, boolean seUsa, boolean tieneSaasEquivalente, boolean cambiaSeguido,
                      boolean dependeDeHardwareLocal, boolean sistemaOperativoSoportado) {}

    static String decidir(Aplicacion app) {
        if (!app.seUsa()) return "Retirar (retire)";
        if (app.dependeDeHardwareLocal()) return "Retener (retain): revisar en 12 meses";
        if (app.tieneSaasEquivalente()) return "Recomprar (repurchase): reemplazar por SaaS";
        if (app.cambiaSeguido()) return "Refactorizar (refactor): rediseñar para la nube";
        if (!app.sistemaOperativoSoportado()) return "Replataformar (replatform): cambiar la base, no el código";
        return "Rehospedar (rehost): mover tal cual";
    }

    public static void main(String[] args) {
        List<Aplicacion> inventario = List.of(
                new Aplicacion("reportes-2015", false, false, false, false, true),
                new Aplicacion("impresora-etiquetas", true, false, false, true, true),
                new Aplicacion("correo-interno", true, true, false, false, true),
                new Aplicacion("api-rutas", true, false, true, false, true),
                new Aplicacion("facturacion", true, false, false, false, false),
                new Aplicacion("intranet", true, false, false, false, true));
        for (Aplicacion app : inventario) System.out.printf("%-20s -> %s%n", app.nombre(), decidir(app));
    }
}
```

```bash
cd academia-labs/cloud/migracion
java SieteR.java
```

```text
reportes-2015        -> Retirar (retire)
impresora-etiquetas  -> Retener (retain): revisar en 12 meses
correo-interno       -> Recomprar (repurchase): reemplazar por SaaS
api-rutas            -> Refactorizar (refactor): rediseñar para la nube
facturacion          -> Replataformar (replatform): cambiar la base, no el código
intranet             -> Rehospedar (rehost): mover tal cual
```

#### Ejercicio verificable 5
Añade al inventario de `SieteR.java` una aplicación adicional llamada `legacy-almacen` (`seUsa=true`, `tieneSaasEquivalente=false`, `cambiaSeguido=false`, `dependeDeHardwareLocal=false`, `sistemaOperativoSoportado=false`), ejecuta `java SieteR.java` y verifica la estrategia asignada.

```bash
cd academia-labs/cloud/migracion
java SieteR.java
```

**Respuesta esperada:** La salida imprime las 6 clasificaciones originales más `legacy-almacen       -> Replataformar (replatform): cambiar la base, no el código`, confirmando que el árbol prioriza la compatibilidad del sistema operativo antes de rehospedar.

</details>

### Tema 6: Nube híbrida: conectar el centro de datos con la nube de forma segura y medible · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: diseñar y validar con Terraform una conexión de nube híbrida VPN Site-to-Site IPsec con enrutamiento acotado de mínimo privilegio entre una bodega local y una VPC de RutaFlow. Prerrequisitos: Terraform instalado con el proveedor AWS; la VPN real requiere un equipo o software VPN local (por ejemplo, strongSwan), aunque puedes practicar el plan y el diseño de rutas sin él.

**Problema real:** Exponer servicios internos on-premise (servidores de impresión o bases locales) directamente a Internet para conectarlos con la nube amplía la superficie de ataque, mientras que anunciar todo el rango `/24` de la oficina por una VPN permite movimientos laterales hacia equipos que la nube nunca necesita alcanzar.

**Modelo mental:** Una conexión híbrida Site-to-Site en AWS enlaza un **Virtual Private Gateway (VGW)** en la VPC con un **Customer Gateway (CGW)** en la sede física a través de dos túneles IPsec redundantes, restringiendo el alcance mediante rutas explícitas de host (`/32`) en la tabla de rutas privada de la VPC.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    B["Bodega 192.168.10.0/24<br/>servidor de impresión"] -->|"túnel 1 y túnel 2 (IPsec)"| V["VGW"]
    V --> P["VPC 10.20.0.0/16<br/>API RutaFlow"]
    P -. "solo 192.168.10.50/32" .-> B
```

1. **Conectividad cifrada y redundante:** La red de la bodega (`192.168.10.0/24`, donde vive el servidor de impresión) se enlaza al `Virtual Private Gateway (VGW)` de la `VPC 10.20.0.0/16` mediante dos túneles IPsec simultáneos, evitando pérdida de servicio si cae un túnel.
2. **Segmentación estricta de retorno:** Aunque las dos redes quedan conectadas privadamente, las reglas de ruteo y firewall limitan el acceso desde la `API RutaFlow` únicamente al host exacto `192.168.10.50/32`.
3. **Principio de mínimo alcance híbrido:** Ningún otro equipo de la bodega queda expuesto a la nube y ningún recurso en la VPC puede escanear lateralmente la subred local.

#### Conceptos clave
- **Virtual Private Gateway (VGW):** Extremo VPN gestionado en el lado de la VPC de AWS al que se asocian los túneles IPsec y la propagación de rutas.
- **Customer Gateway (CGW):** Recurso que representa el dispositivo o software VPN físico en la red local mediante su IP pública y su ASN BGP.
- **Mínimo privilegio de red (`/32`):** Regla de enrutamiento que expone únicamente una dirección IP específica (`192.168.10.50/32`) en lugar de toda la subred local (`192.168.10.0/24`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Configurar `aws_vpn_connection_route` olvidando añadir la ruta correspondiente en `aws_route` dentro de la `aws_route_table` privada de la VPC (el tráfico nunca sale hacia el VGW), o usar rangos CIDR solapados entre la VPC (`10.20.0.0/16`) y la sede local impidiendo el enrutamiento IPsec.

```hcl
resource "aws_vpn_gateway" "vgw" {
  vpc_id = aws_vpc.principal.id # VPC 10.20.0.0/16
}

resource "aws_customer_gateway" "bodega" {
  bgp_asn    = 65010
  ip_address = "203.0.113.20" # IP pública del equipo VPN de la bodega
  type       = "ipsec.1"
}

resource "aws_vpn_connection" "bodega" {
  vpn_gateway_id      = aws_vpn_gateway.vgw.id
  customer_gateway_id = aws_customer_gateway.bodega.id
  type                = "ipsec.1"
  static_routes_only  = true
}

# Solo el servidor de impresión, no toda la red de la bodega.
resource "aws_vpn_connection_route" "impresion" {
  vpn_connection_id      = aws_vpn_connection.bodega.id
  destination_cidr_block = "192.168.10.50/32"
}

resource "aws_route" "hacia_impresion" {
  route_table_id         = aws_route_table.privada.id
  destination_cidr_block = "192.168.10.50/32"
  gateway_id             = aws_vpn_gateway.vgw.id
}
```

```bash
terraform -chdir=infra plan
# después del apply, descarga la configuración de los dos túneles para el equipo local:
aws ec2 describe-vpn-connections --query "VpnConnections[0].VgwTelemetry[].[OutsideIpAddress,Status]" --output table
```

```text
terraform plan: «Plan: 5 to add» (VGW, CGW, conexión VPN, ruta de la VPN y ruta de la tabla).
describe-vpn-connections muestra dos filas, una por túnel, con estado UP cuando el equipo local está configurado.
```

#### Ejercicio verificable 6
Valida la sintaxis del directorio `infra` y ejecuta el plan de Terraform comprobando que la ruta declarada hacia el servidor de impresión de bodega utiliza exclusivamente la máscara `/32`.

```bash
terraform -chdir=infra validate
terraform -chdir=infra plan -no-color | grep -E "Plan:|192\.168\.10\.50/32"
```

**Respuesta esperada:** `terraform validate` devuelve `Success! The configuration is valid.`, y el filtro sobre `plan` muestra `Plan: 5 to add, 0 to change, 0 to destroy.` junto a las referencias exactas a `192.168.10.50/32` sin abrir el bloque `/24`.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Arquitectura multi-nube y portabilidad de conocimiento**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Proyecto integrador: API multi-nube con AWS, Azure y GCP** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
No se configuran presupuestos ni alertas de facturación, y un bucle o recurso olvidado multiplica la factura mensual.

#### Procedimiento recomendado antes de programar (Proyecto integrador: API multi-nube con AWS, Azure y GCP)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Proyecto integrador: API multi-nube con AWS, Azure y GCP** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Proyecto integrador: API multi-nube con AWS, Azure y GCP** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Proyecto integrador: API multi-nube con AWS, Azure y GCP** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Proyecto integrador: API multi-nube con AWS, Azure y GCP** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Proyecto integrador: API multi-nube con AWS, Azure y GCP** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Proyecto integrador: API multi-nube con AWS, Azure y GCP** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 34](/curso/cloud/34) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Completaste todos los módulos de **cloud**.
