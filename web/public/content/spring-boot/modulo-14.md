# Módulo 14: Spring GraphQL

GraphQL permite a clientes pedir exactamente los campos que necesitan. Spring GraphQL integra esquema, resolvers, DataLoader y seguridad. El riesgo es mover complejidad al cliente o crear N+1 en resolvers.

**Entorno de referencia verificado (2026-12-04):** JDK 27.0.1.0.2, Spring Boot 3.5.0, Spring GraphQL 1.4.0, GraphQL Java 24, Maven 3.9.

## Aprende construyendo


### Tema 1: Schema-first: el contrato antes del código · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- escribir un esquema GraphQL con tipos, queries, mutations y subscriptions;
- implementar un resolver con `@QueryMapping` y `@Argument`;
- explicar por qué el esquema es un contrato y no documentación;
- probar el contrato con `GraphQlTester` sin arrancar un servidor;
- decidir qué exponer y qué ocultar con la introspección.

**Conceptos clave:** schema-first, SDL, tipo, query, mutation, subscription, resolver, contrato, introspección

#### El problema
Una API REST devuelve un recurso completo: el cliente elige los campos después de recibirlo. Con datos anidados, eso obliga a varias peticiones o a respuestas enormes. GraphQL invierte el control: el cliente declara qué campos quiere y el servidor responde exactamente eso.

Ese poder exige un contrato explícito. Sin esquema, cada resolver podría devolver cualquier cosa y el cliente no tendría garantías. El esquema define tipos, campos obligatorios y operaciones disponibles; el código implementa ese contrato.

El riesgo es tratar el esquema como un detalle. Si el modelo interno se expone tal cual, cada cambio de base rompe la API. Si se diseña como contrato, el esquema evoluciona por versiones aditivas y el cliente no se entera de los cambios internos.

#### Glosario del tema

**schema-first**
- **Definición técnica:** enfoque en el que se escribe primero el esquema GraphQL y luego se implementan los resolvers que lo satisfacen.
- **En palabras sencillas:** primero el contrato, después el código.
- **Dónde se rompe la comparación:** no es lo mismo que code-first, donde el esquema se genera desde clases; ambos producen un esquema, pero el orden cambia el diseño.
- **Ejemplo:** `schema.graphqls` con `type Query { guia(id: ID!): Guia }`.
- **Error típico:** escribir el esquema copiando las entidades de la base y filtrar campos internos uno por uno.

**SDL**
- **Definición técnica:** Schema Definition Language, la sintaxis textual con la que se declaran tipos y operaciones.
- **En palabras sencillas:** el idioma en el que se escribe el contrato.
- **Dónde se rompe la comparación:** no es Java; el esquema se valida al arrancar y no depende del compilador de Java.
- **Ejemplo:** `type Guia { id: ID! codigo: String! }`.
- **Error típico:** usar un campo en la query que no existe en el SDL y descubrirlo en producción.

**tipo**
- **Definición técnica:** definición de un objeto con campos tipados, como `Guia` o `Cliente`.
- **En palabras sencillas:** la forma de un dato que la API puede devolver.
- **Dónde se rompe la comparación:** no es una clase Java; el resolver puede devolver un `record` distinto mientras el esquema lo mapee.
- **Ejemplo:** `type Cliente { id: ID! nombre: String! }`.
- **Error típico:** exponer `password` o `salario` en un tipo público.

**query**
- **Definición técnica:** operación de lectura declarada en `type Query`.
- **En palabras sencillas:** una pregunta que el cliente hace sin cambiar datos.
- **Dónde se rompe la comparación:** no es idempotente por el protocolo HTTP; la convención es que no tenga efectos.
- **Ejemplo:** `guia(id: ID!): Guia`.
- **Error típico:** poner efectos secundarios en una query y ejecutarla dos veces.

**mutation**
- **Definición técnica:** operación con efectos declarada en `type Mutation`.
- **En palabras sencillas:** una acción que cambia algo.
- **Dónde se rompe la comparación:** no garantiza idempotencia; dos mutaciones iguales pueden crear dos recursos.
- **Ejemplo:** `crearGuia(codigo: String!): Guia!`.
- **Error típico:** usarla para lecturas y perder la distinción semántica.

**subscription**
- **Definición técnica:** operación que entrega eventos en tiempo real a través de un `Publisher`, declarada en `type Subscription`.
- **En palabras sencillas:** un canal que avisa cuando algo cambia.
- **Dónde se rompe la comparación:** no es una consulta periódica; el servidor empuja cuando hay datos.
- **Ejemplo:** `guiaCreada: Guia!`.
- **Error típico:** usarla para datos que el cliente puede pedir con una query.

**resolver**
- **Definición técnica:** función que obtiene el valor de un campo del esquema.
- **En palabras sencillas:** el código que responde cada campo.
- **Dónde se rompe la comparación:** no es un controlador HTTP; se invoca por campo, no por ruta.
- **Ejemplo:** `@QueryMapping public Guia guia(@Argument("id") long id)`.
- **Error típico:** asumir que el resolver se llama una vez por petición; un campo anidado puede llamarse una vez por elemento.

**contrato**
- **Definición técnica:** acuerdo explícito entre cliente y servidor sobre tipos, campos y operaciones disponibles.
- **En palabras sencillas:** lo que la API promete entregar.
- **Dónde se rompe la comparación:** no es documentación que se puede desactualizar sin consecuencias; el servidor falla si el contrato no se cumple.
- **Ejemplo:** cambiar un campo de opcional a obligatorio rompe a los clientes.
- **Error típico:** eliminar un campo sin deprecación previa.

**introspección**
- **Definición técnica:** capacidad de consultar el propio esquema para descubrir tipos y campos.
- **En palabras sencillas:** preguntarle a la API qué sabe hacer.
- **Dónde se rompe la comparación:** no es lo mismo que autorización; conocer un campo no implica poder usarlo.
- **Ejemplo:** la query `{ __schema { types { name } } }`.
- **Error típico:** dejarla abierta en producción y regalar el mapa completo de la API.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo
Piensa en un restaurante con menú fijo. En REST, el cliente pide «el plato del día» y recibe todo lo que traiga, le guste o no. En GraphQL, hay una carta detallada y el cliente compone su pedido: una entrada, dos acompañamientos y sin postre. La cocina prepara exactamente eso.

El esquema es la carta. Declara qué platos hay, qué ingredientes tiene cada uno y qué se puede modificar. El cliente no puede pedir algo que no esté en la carta, y la cocina se compromete a entregarlo. Esa doble garantía es el contrato.

El resolver es el cocinero de cada plato. Hay uno por campo: el de `guia` busca la guía, el de `cliente` busca su cliente. La cocina se organiza por platos, no por pedidos completos. Esa granularidad es lo que da flexibilidad y también lo que crea el problema N+1 que se estudia en el tema siguiente.

##### 2. Definición formal y vocabulario
Un esquema GraphQL se escribe en SDL. La raíz tiene tres tipos especiales: `Query`, `Mutation` y `Subscription`. Cada campo declara su nombre, argumentos y tipo de retorno. El signo `!` indica que el valor no puede ser nulo; los corchetes indican listas.

```graphql
type Query {
    guia(id: ID!): Guia
    guias: [Guia!]!
}

type Guia {
    id: ID!
    codigo: String!
    cliente: Cliente!
}
```

Spring GraphQL carga los archivos `graphql/*.graphqls` del classpath y los combina. Un `@Controller` con `@QueryMapping` asocia un método a un campo de `Query` por nombre; `@Argument("id")` enlaza el argumento del esquema con el parámetro Java. El retorno del método se mapea al tipo declarado.

La petición llega como un documento GraphQL a un único endpoint (`/graphql`). El servidor valida el documento contra el esquema antes de ejecutarlo: un campo inexistente produce error de validación, no una excepción del resolver.

##### 3. Cómo funciona por dentro, paso a paso
Al arrancar, Spring GraphQL lee el SDL, valida que sea sintácticamente correcto y construye un `GraphQlSource`. Después inspecciona los controladores anotados y verifica que cada `@QueryMapping` corresponda a un campo del esquema.

Cuando llega `{ guia(id: 7) { id codigo } }`, la ejecución recorre el árbol: primero el campo `guia` con su argumento, luego los subcampos `id` y `codigo` de la guía devuelta. Cada subcampo se resuelve por defecto leyendo la propiedad del objeto; si no existe, se puede declarar un `@SchemaMapping`.

El test con `GraphQlTester` ejecuta ese documento sin levantar el puerto HTTP. Verifica el camino `guia.codigo` y compara con `G-007`. Es la forma más rápida de validar el contrato: si el esquema y el resolver no coinciden, el test falla antes de desplegar.

```mermaid
flowchart LR
  A["Documento GraphQL"] --> B["Validación contra SDL"]
  B --> C["Ejecución por campo"]
  C --> D["Resolver guia"]
  D --> E["Subcampos id y codigo"]
  E --> F["Respuesta JSON"]
```

##### 4. Reglas, variantes y casos límite
El esquema es case-sensitive y los nombres deben coincidir exactamente con los métodos o con la anotación explícita. Un `@QueryMapping` sin `@Argument("id")` puede fallar al arrancar si el compilador no conserva los nombres de parámetros; por eso conviene declarar el nombre explícito.

Los campos anulables y no anulables no son decorativos. `String!` obliga a devolver un valor; si el resolver devuelve `null`, GraphQL produce un error que puede propagarse al objeto padre. Un campo anulable permite `null` sin romper la respuesta.

La introspección está habilitada por defecto en desarrollo y suele deshabilitarse en producción. Ocultarla no reemplaza la autorización: cada resolver debe comprobar permisos. Una query que no aparece en el mapa sigue siendo ejecutable si el cliente la conoce.

Los errores también forman parte del contrato. Por defecto, un `IllegalArgumentException` se convierte en un mensaje saneado `INTERNAL_ERROR`; para devolver un mensaje útil hay que registrar un `DataFetcherExceptionResolver`, que se ve en el tema 3.

Un esquema bien diseñado también piensa en la evolución. Agregar un campo es compatible; quitarlo o volverlo obligatorio rompe a los clientes. La convención es marcar lo viejo como `@deprecated` y mantenerlo al menos una versión, mientras los consumidores migran a lo nuevo.

##### 5. Relación con lo que ya sabes y lo que viene
Ya sabes construir APIs con Spring y validar DTOs. GraphQL reemplaza la ruta HTTP por un único endpoint y un documento; la validación del esquema cumple el papel que en REST tenía Bean Validation sobre el DTO.

El tema siguiente profundiza los resolvers de campos anidados y el problema N+1, que aparece justo porque cada campo se resuelve por separado. El tema 3 agrega mutations, subscriptions y pruebas de contrato completas.

En el trabajo, el esquema es el documento que se revisa con el equipo cliente antes de implementar. Un cambio de esquema se discute como un cambio de contrato, no como un detalle de código.

#### Problema resuelto 14.1
Define el esquema con `guia(id)` y el tipo `Guia`, implementa el resolver y pruébalo con `GraphQlTester` consultando la guía 7.

**Razonamiento:**
1. Declara `Query.guia` y el tipo `Guia` en SDL.
2. Implementa `@QueryMapping` con `@Argument("id")`.
3. Escribe un test con `@AutoConfigureGraphQlTester`.
4. Ejecuta el documento y verifica el campo `codigo`.

```java
// GuiaController.java
package lab.gql;

import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.stereotype.Controller;

@Controller
public class GuiaController {
    public record Guia(long id, String codigo) {}

    @QueryMapping
    public Guia guia(@Argument("id") long id) {
        return new Guia(id, "G-00" + id);
    }
}
```

```java
// GuiaGraphQlTest.java
package lab.gql;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.graphql.tester.AutoConfigureGraphQlTester;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.graphql.test.tester.GraphQlTester;

@SpringBootTest
@AutoConfigureGraphQlTester
class GuiaGraphQlTest {
    @Autowired
    GraphQlTester graphQlTester;

    @Test
    void consultaGuia() {
        graphQlTester.document("{ guia(id: 7) { id codigo } }")
                .execute()
                .path("guia.codigo").entity(String.class).isEqualTo("G-007");
    }
}
```

```bash
mvn test -Dtest=GuiaGraphQlTest
```

```text
[INFO] Tests run: 1, Failures: 0, Errors: 0, Skipped: 0
[INFO] BUILD SUCCESS
```

**Explicación por partes.**
- El SDL declara `guia(id: ID!): Guia`, y el resolver implementa exactamente ese campo.
- `@Argument("id")` es necesario porque el nombre del parámetro Java no siempre está disponible en el bytecode.
- `GraphQlTester` ejecuta el documento contra el esquema real, sin abrir el puerto HTTP.
- `path("guia.codigo")` navega la respuesta y compara el valor esperado.

> **Error común.** Omitir `@Argument("id")` y confiar en el nombre del parámetro. Sin información de parámetros en el bytecode, el arranque falla con «Name for argument of type [long] not specified».

> **Error común.** Exponer la entidad `Guia` completa con campos internos como `costo` o `proveedorId`. El esquema es público; cada campo expuesto es parte del contrato.

> **Buena práctica.** Escribe el SDL antes que el resolver y prueba cada query con `GraphQlTester`. El test detecta la desalineación entre contrato e implementación en segundos.

#### Checkpoint 14.1
¿Por qué un cambio de esquema se trata como cambio de contrato y no como detalle de implementación?

Respuesta: porque los clientes construyen sus queries contra los tipos y campos publicados. Eliminar o cambiar un campo rompe esas queries aunque el código interno siga funcionando; por eso se evoluciona con campos nuevos y deprecación.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Escribir el SDL y el resolver
Declara el tipo `Guia` con `id`, `codigo` y el campo anidado `cliente`. Después implementa un `@QueryMapping` para una guía y un `@SchemaMapping` para su cliente.

```java
// Resolver anidado
@SchemaMapping(typeName = "Guia", field = "cliente")
public Cliente cliente(Guia guia) {
    return clientes.buscar(guia.clienteId());
}
```

#### Paso 2 · Probar la query anidada
El test pide `guias { codigo cliente { nombre } }` y verifica que la lista tenga tres elementos. La ejecución fuerza un resolver de cliente por cada guía.

```java
graphQlTester.document("{ guias { codigo cliente { nombre } } }")
        .execute().path("guias").entityList(Object.class).hasSize(3);
```

#### Resumen
- **schema-first** escribe el contrato antes que los resolvers.
- El **SDL** declara tipos, queries, mutations y subscriptions.
- Cada **tipo** define campos tipados y anulables.
- Una **query** lee, una **mutation** cambia y una **subscription** empuja eventos.
- El **resolver** responde un campo, no una ruta.
- El **contrato** se valida al arrancar y en los tests.
- La **introspección** se controla en producción.

#### Ejercicio verificable 1
Escribe el SDL para una query que devuelva una lista no nula de guías no nulas.

Respuesta esperada: `guias: [Guia!]!` dentro de `type Query`.

#### Ejercicio verificable 2
¿Qué anotación asocia un método al campo `crearGuia` de `Mutation`?

Respuesta esperada: `@MutationMapping` sobre el método, con `@Argument` en cada parámetro que venga del documento.

#### Ejercicio verificable 3
¿Por qué conviene deshabilitar la introspección en producción?

Respuesta esperada: porque expone el mapa completo de tipos y campos de la API, lo que facilita el reconocimiento a un atacante. No reemplaza la autorización por resolver, pero reduce la información disponible.

#### En el trabajo
El esquema GraphQL se revisa como documento de diseño: se discute con el equipo cliente, se versiona en el repositorio y se prueba con documentos reales. Las herramientas de desarrollo lo usan para autocompletar, lo que convierte al contrato en la fuente de verdad de la integración.

En una empresa, el cambio de un campo del esquema requiere coordinación con los consumidores. La disciplina de deprecación y versionado es la misma que en cualquier API pública, con la diferencia de que el esquema hace visible el contrato en un solo archivo.

</details>


### Tema 2: Data fetchers, relaciones y el problema N+1 · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- explicar por qué un campo anidado se resuelve una vez por elemento;
- reconocer un N+1 en un resolver de relación;
- medir las llamadas con un contador;
- eliminar el N+1 con `@BatchMapping` o DataLoader;
- decidir cuándo la agregación por lote no es suficiente.

**Conceptos clave:** data fetcher, resolver por campo, N+1, SchemaMapping, BatchMapping, DataLoader, lote, caché por petición

#### El problema
Una query pide la lista de guías y el cliente de cada una. El resolver de `cliente` se ejecuta por cada guía, y cada ejecución consulta la base o el servicio de clientes. Con tres guías son tres llamadas; con trescientas, trescientas.

Ese patrón se llama N+1: una consulta para la lista y N consultas para las relaciones. En REST no aparece porque se resuelve a mano; en GraphQL es consecuencia directa de la ejecución por campo. El cliente no lo ve, pero la latencia y la carga se multiplican.

La solución es agrupar: recibir todas las claves de una vez y resolverlas en un solo lote. `@BatchMapping` lo hace declarativo; DataLoader agrega caché por petición. El problema práctico es verificarlo: sin un contador, el N+1 pasa desapercibido en pruebas con pocos datos.

#### Glosario del tema

**data fetcher**
- **Definición técnica:** función que obtiene el valor de un campo durante la ejecución de una query.
- **En palabras sencillas:** el código que responde un campo.
- **Dónde se rompe la comparación:** no es un controlador; se invoca por campo y por elemento del padre.
- **Ejemplo:** `@QueryMapping` para `guia`, `@SchemaMapping` para `Guia.cliente`.
- **Error típico:** asumir una sola invocación por petición.

**resolver por campo**
- **Definición técnica:** resolver asociado a un campo de un tipo, que recibe el objeto padre como fuente.
- **En palabras sencillas:** el que completa un dato dentro de otro.
- **Dónde se rompe la comparación:** no es un resolver de query raíz; se ejecuta en el contexto del padre.
- **Ejemplo:** `public Cliente cliente(Guia guia)`.
- **Error típico:** consultar la base dentro del resolver sin agrupar.

**N+1**
- **Definición técnica:** patrón de una consulta inicial más una consulta por cada elemento de la lista.
- **En palabras sencillas:** pedir la lista y después ir uno por uno completando.
- **Dónde se rompe la comparación:** no es un error de sintaxis; el resultado es correcto y solo el costo es malo.
- **Ejemplo:** tres guías producen tres llamadas a `buscar`.
- **Error típico:** medir solo el tiempo con datos de prueba pequeños y no notar el crecimiento.

**SchemaMapping**
- **Definición técnica:** anotación que asocia un método a un campo de un tipo específico.
- **En palabras sencillas:** la forma de decir «este método completa este campo».
- **Dónde se rompe la comparación:** por defecto ya hay un resolver de propiedad; la anotación solo hace falta cuando hay lógica o el nombre no coincide.
- **Ejemplo:** `@SchemaMapping(typeName = "Guia", field = "cliente")`.
- **Error típico:** usarlo para campos que el record ya expone y duplicar la ejecución.

**BatchMapping**
- **Definición técnica:** anotación que agrupa la resolución de un campo para todos los padres de una petición en una sola llamada.
- **En palabras sencillas:** resolver la relación de toda la lista de una vez.
- **Dónde se rompe la comparación:** no es caché; si el mismo id aparece en dos lotes, se vuelve a pedir salvo que haya DataLoader.
- **Ejemplo:** `@BatchMapping(typeName = "Guia", field = "clienteBatch") public Map<Guia, Cliente> clienteBatch(List<Guia> guias)`.
- **Error típico:** devolver un mapa incompleto y dejar campos nulos sin explicación.

**DataLoader**
- **Definición técnica:** mecanismo de agrupación y caché por petición que recolecta claves durante la ejecución y las resuelve en un lote.
- **En palabras sencillas:** el que junta los pedidos de la misma vuelta y los manda juntos.
- **Dónde se rompe la comparación:** no es un caché global; vive durante una petición y se descarta después.
- **Ejemplo:** `DataLoader.newMappedDataLoader(ids -> servicio.buscarTodos(ids))`.
- **Error típico:** compartir el DataLoader entre peticiones y mezclar datos de usuarios.

**lote**
- **Definición técnica:** conjunto de claves agrupadas que se resuelven en una sola operación.
- **En palabras sencillas:** todas las claves de una vez.
- **Dónde se rompe la comparación:** no es la lista completa de la base; es lo que pide la petición actual.
- **Ejemplo:** tres guías con cliente 1, 2 y 3 forman el lote `[1, 2, 3]`.
- **Error típico:** no deduplicar las claves repetidas.

**caché por petición**
- **Definición técnica:** almacenamiento temporal de resultados durante una sola ejecución, compartido por los resolvers de esa petición.
- **En palabras sencillas:** lo que ya se pidió en esta vuelta no se vuelve a pedir.
- **Dónde se rompe la comparación:** no persiste entre peticiones; no es un caché de aplicación.
- **Ejemplo:** dos campos que piden el mismo cliente comparten resultado.
- **Error típico:** usarlo como caché global y servir datos viejos.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo
Imagina que un mesero toma una mesa con cinco personas y, en vez de anotar los cinco platos y llevarlos juntos, va a la cocina cinco veces: una por persona. El servicio funciona, pero la cocina recibe cinco pedidos separados cuando podía recibir uno.

Eso es el N+1. GraphQL ejecuta el campo `cliente` para cada guía, y cada ejecución va a buscar un cliente. El mesero repite el viaje. La solución es juntar los pedidos: anotar los cinco, llevarlos juntos y repartirlos al volver.

`@BatchMapping` hace exactamente eso: recibe la lista completa de padres, extrae las claves, las deduplica y llama una vez al servicio. Después reparte los resultados uno a uno. El viaje a la cocina pasa de cinco a uno.

##### 2. Definición formal y vocabulario
En el grafo de ejecución, cada campo de un tipo se resuelve con el objeto padre como fuente. Para una lista de \(N\) guías, el campo `cliente` se invoca \(N\) veces:

\[
\text{llamadas} = 1 + N
\]

La primera es la query de la lista; las \(N\) restantes son las relaciones. `@SchemaMapping` mantiene ese patrón porque trabaja por padre. `@BatchMapping` cambia la firma:

\[
f: \text{List}(G) \to \text{Map}(G, C)
\]

Recibe todos los padres y devuelve un mapa de padre a hijo. Spring llama al método una vez por petición, agrupa los padres y distribuye el mapa.

DataLoader generaliza: las claves se recolectan durante la ejecución, se resuelven en un lote y se cachean por petición. La diferencia con `@BatchMapping` es que DataLoader puede usarse desde cualquier resolver y deduplicar entre campos distintos.

##### 3. Cómo funciona por dentro, paso a paso
El ejemplo tiene tres guías con `clienteId` 1, 2 y 3. El resolver `cliente` llama a `clientes.buscar(id)` y el contador registra cada llamada. La query `{ guias { codigo cliente { nombre } } }` produce tres llamadas.

Después se consulta `clienteBatch`, resuelto por `@BatchMapping`. El método recibe las tres guías, extrae `[1, 2, 3]`, llama una vez a `buscarTodos` y arma el mapa. El contador marca una sola llamada.

La diferencia se mide, no se intuye. Con tres elementos parece menor; con trescientos, la diferencia entre 1 y 300 llamadas decide si el endpoint responde en milisegundos o en segundos. El contador es la herramienta que hace visible el patrón.

```mermaid
flowchart LR
  A["Query guias"] --> B["3 padres"]
  B --> C["SchemaMapping: 3 llamadas"]
  B --> D["BatchMapping: 1 lote"]
  D --> E["buscarTodos([1,2,3])"]
  E --> F["Map Guia → Cliente"]
```

##### 4. Reglas, variantes y casos límite
El mapa que devuelve `@BatchMapping` debe contener todos los padres, aunque el valor sea nulo. Si falta una clave, el campo queda nulo sin error visible, lo que dificulta el diagnóstico.

`@BatchMapping` agrupa por petición, pero no cachea entre campos. Si dos partes de la query piden el mismo cliente por caminos distintos, puede haber dos lotes. DataLoader con caché por petición resuelve ese caso.

El N+1 también aparece dentro de bucles en resolvers de listas anidadas: una lista de guías, cada una con una lista de versiones, cada versión con un autor. Cada nivel multiplica. La solución es agrupar en cada nivel o usar DataLoader con claves compuestas.

El rendimiento no lo arregla solo el lote. Una consulta SQL mal indexada sigue siendo lenta aunque sea una sola. El lote reduce el número de viajes; el índice reduce el costo de cada viaje. Ambas cosas se miden por separado.

Hay un caso intermedio que conviene reconocer: la relación se resuelve una vez por padre, pero el servicio subyacente ya cachea por id. El contador de llamadas al servicio baja aunque el resolver se ejecute \(N\) veces. Distinguir las capas evita atribuir al resolver un beneficio que viene del caché. La medición honesta cuenta las llamadas que salen del proceso, no solo las invocaciones del método.

##### 5. Relación con lo que ya sabes y lo que viene
Ya sabes declarar el esquema y resolver campos anidados. El N+1 es la primera consecuencia de rendimiento del modelo por campo, y su solución introduce la idea de agrupar.

El tema siguiente agrega mutations, subscriptions y pruebas completas. La disciplina de medir con contadores se aplica también allí: una mutation que dispara eventos se verifica contando lo que llega.

En el trabajo, el N+1 es una de las causas más comunes de endpoints GraphQL lentos. Revisar los resolvers de relación y agregar contadores en pruebas es parte del checklist de cualquier API en producción.

#### Problema resuelto 14.2
Implementa el campo `cliente` con `@SchemaMapping` y `clienteBatch` con `@BatchMapping`. Mide las llamadas al servicio en cada caso con una query de tres guías.

**Antes de ejecutar:** predice cuántas llamadas hará cada versión. Si crees que el lote no cambia nada porque «igual hay que buscar cada cliente», el contador te muestra la diferencia entre invocar tres veces un método y resolver tres claves en una sola llamada.

**Razonamiento:**
1. Crea un `ClienteService` con contador y métodos `buscar` y `buscarTodos`.
2. Resuelve `cliente` por padre con `@SchemaMapping`.
3. Resuelve `clienteBatch` con `@BatchMapping` sobre la lista.
4. Ejecuta ambas queries y compara el contador.

```java
// ClienteService.java
package lab.gql;

import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicInteger;

@Service
public class ClienteService {
    private final AtomicInteger llamadas = new AtomicInteger();

    public record Cliente(long id, String nombre) {}

    public Cliente buscar(long id) {
        llamadas.incrementAndGet();
        return new Cliente(id, "Cliente-" + id);
    }

    public Map<Long, Cliente> buscarTodos(List<Long> ids) {
        llamadas.incrementAndGet();
        Map<Long, Cliente> resultado = new LinkedHashMap<>();
        ids.forEach(id -> resultado.put(id, new Cliente(id, "Cliente-" + id)));
        return resultado;
    }

    public int llamadas() {
        return llamadas.get();
    }

    public void reiniciar() {
        llamadas.set(0);
    }
}
```

```java
// Resolvers de relación
@SchemaMapping(typeName = "Guia", field = "cliente")
public ClienteService.Cliente cliente(Guia guia) {
    return clientes.buscar(guia.clienteId());
}

@BatchMapping(typeName = "Guia", field = "clienteBatch")
public Map<Guia, ClienteService.Cliente> clienteBatch(List<Guia> guias) {
    Map<Long, ClienteService.Cliente> porId = clientes.buscarTodos(
            guias.stream().map(Guia::clienteId).distinct().toList());
    Map<Guia, ClienteService.Cliente> resultado = new LinkedHashMap<>();
    guias.forEach(g -> resultado.put(g, porId.get(g.clienteId())));
    return resultado;
}
```

```java
// Test de medición
@Test
void nMasUnoVsBatchMapping() {
    clientes.reiniciar();
    graphQlTester.document("{ guias { codigo cliente { nombre } } }")
            .execute().path("guias").entityList(Object.class).hasSize(3);
    System.out.println("llamadas con resolver por item: " + clientes.llamadas());

    clientes.reiniciar();
    graphQlTester.document("{ guias { codigo clienteBatch { nombre } } }")
            .execute().path("guias").entityList(Object.class).hasSize(3);
    System.out.println("llamadas con @BatchMapping: " + clientes.llamadas());
}
```

```bash
mvn test -Dtest=GuiaGraphQlTest
```

```text
llamadas con resolver por item: 3
llamadas con @BatchMapping: 1
```

**Explicación por partes.**
- El contador mide llamadas al servicio, no tiempo: es determinista y no depende de la máquina.
- `@SchemaMapping` resuelve por padre, por eso hay una llamada por guía.
- `@BatchMapping` recibe la lista, deduplica con `distinct()` y resuelve todo en una llamada.
- El mapa final asocia cada guía con su cliente para que GraphQL complete el campo.

> **Error común.** Devolver una lista de clientes en vez de un mapa. `@BatchMapping` necesita la asociación padre-hijo; una lista no dice qué cliente corresponde a cada guía.

> **Error común.** No deduplicar las claves. Si tres guías comparten el mismo cliente, se piden tres veces el mismo id aunque el lote sea uno.

> **Buena práctica.** Agrega un contador de llamadas en los servicios que resuelven relaciones y verifícalo en los tests. El N+1 no se ve en la respuesta, solo en el costo.

#### Checkpoint 14.2
¿Por qué `@BatchMapping` resuelve el N+1 y `@SchemaMapping` no?

Respuesta: porque `@SchemaMapping` se invoca una vez por objeto padre y consulta la relación en cada invocación; `@BatchMapping` recibe todos los padres juntos, consulta una sola vez y reparte el resultado en un mapa.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Medir el N+1
Agrega un contador al servicio de clientes y ejecuta la query anidada. Con tres guías, el contador marca tres. Con diez, marcará diez: el crecimiento es lineal con la lista.

```java
// Contador en el servicio
private final AtomicInteger llamadas = new AtomicInteger();

public Cliente buscar(long id) {
    llamadas.incrementAndGet();
    return new Cliente(id, "Cliente-" + id);
}
```

#### Paso 2 · Agrupar y verificar
Implementa `@BatchMapping` y compara. La clave está en extraer las claves de todos los padres, deduplicarlas y resolver en una sola llamada.

```java
Map<Long, Cliente> porId = clientes.buscarTodos(
        guias.stream().map(Guia::clienteId).distinct().toList());
```

```text
llamadas con resolver por item: 3
llamadas con @BatchMapping: 1
```

#### Resumen
- Un **data fetcher** resuelve un campo y se invoca por elemento del padre.
- El **N+1** es una consulta inicial más una por relación.
- **SchemaMapping** mantiene el N+1; **BatchMapping** lo elimina agrupando.
- El **lote** deduplica las claves de la petición.
- **DataLoader** agrega caché por petición además del lote.
- El **mapa** devuelto debe incluir todos los padres.
- Se verifica con un contador, no con el tiempo.

#### Ejercicio verificable 1
Una query pide 50 guías, cada una con su cliente y sus versiones. ¿Cuántas llamadas hace el patrón N+1 si cada guía tiene dos versiones?

Respuesta esperada: 1 (guías) + 50 (clientes) + 100 (versiones) = 151 llamadas, sin contar los niveles anidados de cada versión.

#### Ejercicio verificable 2
¿Qué devuelve `@BatchMapping` si una guía no tiene cliente?

Respuesta esperada: el mapa debe incluir la guía con valor `null`; si la clave falta, el campo también queda nulo pero sin trazabilidad.

#### Ejercicio verificable 3
¿Por qué el DataLoader no se comparte entre peticiones?

Respuesta esperada: porque su caché es por petición; compartirlo mezclaría datos de distintos usuarios y serviría información vieja o ajena.

#### En el trabajo
El N+1 es el primer sospechoso cuando un endpoint GraphQL es lento. Las herramientas de tracing muestran decenas de llamadas idénticas a la misma tabla o servicio, y el arreglo suele ser un `@BatchMapping` o un DataLoader.

La medición con contadores en tests es una práctica de equipo: queda en el repositorio y evita que un cambio futuro reintroduzca el patrón. El rendimiento se protege con pruebas, igual que la funcionalidad.

</details>


### Tema 3: Mutations, subscriptions y pruebas · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- implementar una mutation que devuelve el recurso creado;
- publicar eventos con `Sinks` y exponerlos como subscription;
- mapear errores de negocio con `DataFetcherExceptionResolver`;
- probar mutation, subscription y error con `GraphQlTester`;
- explicar qué diferencia una subscription de una query repetida.

**Conceptos clave:** mutation, subscription, Sinks, GraphQlTester, executeSubscription, DataFetcherExceptionResolver, ErrorType, evento

#### El problema
Una API de solo lectura no cambia nada. Cuando el cliente crea una guía, espera el recurso creado con su id; cuando otro usuario crea una, quiere enterarse sin volver a preguntar. GraphQL cubre ambos casos con mutations y subscriptions.

Las mutations parecen simples, pero tienen reglas: se ejecutan en serie, no en paralelo, y su resultado es un objeto con los campos pedidos. Las subscriptions agregan un canal persistente: el servidor empuja eventos y el cliente los consume.

El problema más difícil es el error. Por defecto, una excepción en un resolver se convierte en `INTERNAL_ERROR` con un mensaje saneado. El cliente no sabe qué corregir. Un `DataFetcherExceptionResolver` traduce la excepción de negocio en un error tipado con mensaje útil.

#### Glosario del tema

**mutation**
- **Definición técnica:** operación de escritura declarada en `type Mutation` que se ejecuta secuencialmente.
- **En palabras sencillas:** la operación que cambia datos y devuelve el resultado.
- **Dónde se rompe la comparación:** no es idempotente por definición; repetirla puede crear duplicados.
- **Ejemplo:** `crearGuia(codigo: String!): Guia!`.
- **Error típico:** devolver solo un booleano y obligar al cliente a consultar después.

**subscription**
- **Definición técnica:** operación que entrega un `Flux` de eventos al cliente mientras la conexión siga abierta.
- **En palabras sencillas:** un canal de avisos en vivo.
- **Dónde se rompe la comparación:** no es una query en un bucle; el servidor decide cuándo emitir.
- **Ejemplo:** `guiaCreada: Guia!`.
- **Error típico:** usarla para datos que cambian poco y pueden pedirse al cargar la pantalla.

**Sinks**
- **Definición técnica:** API de Reactor para publicar señales de forma imperativa desde código no reactivo.
- **En palabras sencillas:** el altavoz donde el código grita el evento.
- **Dónde se rompe la comparación:** no es un `Flux` con operadores; es la fuente que se conecta a un `Flux`.
- **Ejemplo:** `Sinks.many().multicast().onBackpressureBuffer()`.
- **Error típico:** usar `unicast` y perder eventos cuando hay varios suscriptores.

**GraphQlTester**
- **Definición técnica:** cliente de pruebas de Spring GraphQL que ejecuta documentos contra el esquema y permite verificar rutas, entidades, errores y subscriptions.
- **En palabras sencillas:** el simulador de cliente que no necesita red.
- **Dónde se rompe la comparación:** no reemplaza un test de integración HTTP; verifica la capa GraphQL.
- **Ejemplo:** `graphQlTester.document("{ guia(id: 7) { codigo } }").execute()`.
- **Error típico:** verificar solo que la respuesta no sea nula y no el valor esperado.

**executeSubscription**
- **Definición técnica:** método de `GraphQlTester` que ejecuta una subscription y expone el resultado como `Flux`.
- **En palabras sencillas:** abrir el canal de eventos en un test.
- **Dónde se rompe la comparación:** no espera eventos por sí solo; hay que consumir el `Flux` con un verificador.
- **Ejemplo:** `graphQlTester.document("subscription { ... }").executeSubscription().toFlux(...)`.
- **Error típico:** no disparar el evento que la subscription espera y quedarse bloqueado.

**DataFetcherExceptionResolver**
- **Definición técnica:** interfaz de Spring GraphQL que traduce excepciones de resolvers en errores GraphQL con tipo y mensaje.
- **En palabras sencillas:** el traductor de errores técnicos a errores de negocio.
- **Dónde se rompe la comparación:** no reemplaza el manejo de errores del dominio; solo los adapta al protocolo.
- **Ejemplo:** mapear `IllegalArgumentException` a `BAD_REQUEST` con el mensaje original.
- **Error típico:** exponer el stack trace o mensajes internos al cliente.

**ErrorType**
- **Definición técnica:** clasificación estándar del error GraphQL, como `BAD_REQUEST`, `UNAUTHORIZED` o `INTERNAL_ERROR`.
- **En palabras sencillas:** la etiqueta del error que el cliente puede interpretar.
- **Dónde se rompe la comparación:** no es un código HTTP; se viaja en el cuerpo de la respuesta con estado 200.
- **Ejemplo:** `ErrorType.BAD_REQUEST` para una validación fallida.
- **Error típico:** usar `INTERNAL_ERROR` para todo y perder la distinción.

**evento**
- **Definición técnica:** dato publicado por el servidor que una subscription entrega a sus suscriptores.
- **En palabras sencillas:** el aviso que viaja por el canal.
- **Dónde se rompe la comparación:** no es una fila de la base; es lo que se decidió publicar.
- **Ejemplo:** la guía recién creada.
- **Error típico:** publicar el objeto entero con datos sensibles.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo
Una mutation es como enviar un formulario: el cliente manda los datos, el servidor los guarda y devuelve el comprobante con el número de radicado. La diferencia con REST es que el comprobante tiene la forma que el cliente pidió: solo el id, o el recurso completo.

Una subscription es como suscribirse a un boletín. El cliente abre el canal una vez y recibe avisos cuando hay novedades. No pregunta cada segundo; el servidor lo recuerda y le empuja el evento.

El error es el tercer actor. Si el servidor dice «error interno», el cliente no puede hacer nada. Si dice «la guía 99 no existe», puede corregir. El traductor de errores convierte la excepción en esa frase útil.

##### 2. Definición formal y vocabulario
En SDL, las operaciones de escritura van en `type Mutation` y los eventos en `type Subscription`:

```graphql
type Mutation {
    crearGuia(codigo: String!): Guia!
}

type Subscription {
    guiaCreada: Guia!
}
```

`@MutationMapping` asocia el método al campo. El resultado se resuelve como cualquier objeto: el cliente elige los subcampos. Las mutations de un documento se ejecutan en serie, en el orden escrito.

`@SubscriptionMapping` debe devolver un `Publisher`, típicamente un `Flux`. `Sinks.Many` es la fuente imperativa: el código llama a `tryEmitNext(evento)` y todos los suscriptores lo reciben según la estrategia (`multicast`, `unicast`, `replay`).

Un `DataFetcherExceptionResolver` recibe la excepción y el entorno de ejecución, y devuelve un `Mono` con la lista de errores:

\[
\text{excepción} \to \text{Mono}(\text{List}(\text{GraphQLError}))
\]

Si devuelve una lista vacía, se aplica el manejador por defecto con el mensaje saneado.

##### 3. Cómo funciona por dentro, paso a paso
La mutation `crearGuia` genera un id con un contador, agrega la guía al repositorio, publica el evento en el `Sink` y devuelve la guía. El test pide `{ id codigo }` y verifica `codigo = G-100`.

La subscription `guiaCreada` devuelve `nuevas.asFlux()`. En el test se abre el canal con `executeSubscription().toFlux(...)`, y un `StepVerifier` se suscribe antes de disparar la mutation. Cuando el `Sink` emite, el verificador recibe `G-200` y completa.

El test de error pide la guía 99. El resolver lanza `IllegalArgumentException`; el `DataFetcherExceptionResolver` la convierte en un error `BAD_REQUEST` con el mensaje «guia 99 no existe». El test verifica el mensaje sin recibir un stack trace.

```mermaid
sequenceDiagram
  participant C as Cliente
  participant G as GraphQL
  participant S as Sink
  C->>G: subscription guiaCreada
  G->>S: asFlux()
  C->>G: mutation crearGuia
  G->>S: tryEmitNext(guia)
  S-->>C: guiaCreada
```

##### 4. Reglas, variantes y casos límite
Las mutations se ejecutan en serie, pero eso no las hace transaccionales: si la segunda falla, la primera ya se aplicó. La transacción se maneja en la capa de servicio, no en GraphQL.

Los `Sinks` tienen estrategias distintas. `multicast` entrega a todos los suscriptores actuales; `replay` guarda los últimos eventos para los que llegan tarde. Elegir mal pierde eventos o consume memoria.

Una subscription no sobrevive a una caída de red sin reconexión. El cliente debe reabrir el canal y decidir qué hacer con los eventos perdidos. Para datos críticos, se combina con una query de estado al reconectar.

El resolver de errores debe distinguir errores de negocio de errores inesperados. Un `IllegalArgumentException` es de negocio; un `NullPointerException` es un bug y no debería exponerse con detalles internos.

Las subscriptions también tienen límites operativos. Cada canal abierto consume una conexión y memoria; un servidor con miles de clientes necesita cuotas y heartbeats para detectar conexiones muertas. El protocolo GraphQL no define el transporte: sobre WebSocket, el servidor debe negociar el subprotocolo y manejar la reconexión. Esa parte operativa es la que separa una demo de un sistema en producción.

##### 5. Relación con lo que ya sabes y lo que viene
Ya sabes declarar el esquema, resolver relaciones y evitar el N+1. Las mutations completan la escritura, las subscriptions agregan el tiempo real y las pruebas cierran el contrato.

El siguiente módulo de arquitectura retoma estos conceptos desde el diseño: puertos, adaptadores y límites entre módulos. El esquema GraphQL es, en cierto modo, un puerto de entrada más.

En el trabajo, las subscriptions se usan para notificaciones, tableros y colaboración en vivo. Las mutations, para todo lo que cambia estado. La prueba de contrato es lo que evita que un cambio de resolver rompa al cliente sin que nadie lo note.

Una mutation bien diseñada devuelve el recurso creado, no solo un id. Así el cliente actualiza su estado sin una segunda consulta y evita la ventana en la que el dato todavía no está disponible. Si la mutation modifica varios recursos, conviene devolver un objeto con cada resultado y documentar el orden, porque la ejecución es secuencial.

#### Problema resuelto 14.3
Implementa `crearGuia`, una subscription `guiaCreada` y el manejo de error para una guía inexistente. Prueba los tres casos con `GraphQlTester`.

**Razonamiento:**
1. Publica el evento en un `Sink` multicast al crear.
2. Expón el `Flux` con `@SubscriptionMapping`.
3. Traduce `IllegalArgumentException` a `BAD_REQUEST`.
4. Prueba mutation, subscription y error.

```java
// Fragmento del controlador
private final Sinks.Many<Guia> nuevas = Sinks.many().multicast().onBackpressureBuffer();

@MutationMapping
public Guia crearGuia(@Argument("codigo") String codigo) {
    Guia nueva = new Guia(secuencia.getAndIncrement(), codigo, 1);
    repositorio.add(nueva);
    nuevas.tryEmitNext(nueva);
    return nueva;
}

@SubscriptionMapping
public Flux<Guia> guiaCreada() {
    return nuevas.asFlux();
}
```

```java
// Resolver de errores
@Bean
DataFetcherExceptionResolver excepcionesDeNegocio() {
    return (ex, env) -> {
        if (ex instanceof IllegalArgumentException) {
            GraphQLError error = GraphqlErrorBuilder.newError(env)
                    .errorType(ErrorType.BAD_REQUEST)
                    .message(ex.getMessage())
                    .build();
            return Mono.just(List.of(error));
        }
        return Mono.just(List.of());
    };
}
```

```java
// Tests
@Test
void mutationCreaGuia() {
    graphQlTester.document("mutation { crearGuia(codigo: \"G-100\") { id codigo } }")
            .execute()
            .path("crearGuia.codigo").entity(String.class).isEqualTo("G-100");
    System.out.println("mutation: guia creada con codigo G-100");
}

@Test
void subscriptionRecibeLaGuiaCreada() {
    Flux<String> codigos = graphQlTester.document("subscription { guiaCreada { codigo } }")
            .executeSubscription().toFlux("guiaCreada.codigo", String.class);
    StepVerifier.create(codigos.take(1))
            .then(() -> graphQlTester.document(
                    "mutation { crearGuia(codigo: \"G-200\") { codigo } }").executeAndVerify())
            .expectNext("G-200")
            .verifyComplete();
    System.out.println("subscription: recibida G-200");
}

@Test
void guiaInexistenteDevuelveError() {
    graphQlTester.document("{ guia(id: 99) { codigo } }")
            .execute()
            .errors().satisfy(errors -> assertThat(errors.get(0).getMessage()).contains("no existe"));
    System.out.println("error controlado: guia 99 no existe (BAD_REQUEST con mensaje propio)");
}
```

```bash
mvn test -Dtest=GuiaGraphQlTest
```

```text
mutation: guia creada con codigo G-100
subscription: recibida G-200
error controlado: guia 99 no existe (BAD_REQUEST con mensaje propio)
[INFO] Tests run: 4, Failures: 0, Errors: 0, Skipped: 0
```

**Explicación por partes.**
- `Sinks.many().multicast()` permite varios suscriptores y entrega solo eventos nuevos.
- `tryEmitNext` no bloquea; el `Flux` se encarga de propagar.
- El `StepVerifier` se suscribe antes de la mutation gracias a `then`, que se ejecuta después de la suscripción.
- El resolver de errores conserva el mensaje de la excepción y lo clasifica como `BAD_REQUEST`.

> **Error común.** Disparar la mutation antes de que la subscription se suscriba y perder el evento. El `then` del verificador asegura el orden.

> **Error común.** Exponer el mensaje de cualquier excepción al cliente. Un `NullPointerException` con stack trace revela internals; solo los errores de negocio deben traducirse.

> **Buena práctica.** Prueba el contrato completo con `GraphQlTester`: query, mutation, subscription y error. El mismo esquema que usa el cliente es el que se verifica.

#### Checkpoint 14.3
¿Qué diferencia hay entre una mutation y una subscription?

Respuesta: la mutation es una operación de escritura que el cliente inicia y recibe una respuesta única; la subscription es un canal abierto por el cliente que recibe eventos que el servidor publica cuando ocurren.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Publicar el evento
Crea el `Sink` como campo del controlador y publícalo dentro de la mutation, después de guardar el dato. Publica solo lo necesario para el evento.

```java
private final Sinks.Many<Guia> nuevas = Sinks.many().multicast().onBackpressureBuffer();
nuevas.tryEmitNext(nueva);
```

#### Paso 2 · Verificar el canal
Abre la subscription en el test y dispara la mutation con `StepVerifier`. Verifica el valor y la finalización.

```text
subscription: recibida G-200
```

#### Resumen
- Una **mutation** escribe y devuelve el resultado con los campos pedidos.
- Una **subscription** entrega eventos por un canal abierto.
- **Sinks** publica eventos desde código imperativo.
- **executeSubscription** abre el canal en los tests.
- **DataFetcherExceptionResolver** traduce excepciones a errores tipados.
- **ErrorType** clasifica el error para el cliente.
- Los tests de contrato cubren query, mutation, subscription y error.

#### Ejercicio verificable 1
¿Por qué `multicast` es preferible a `unicast` para una subscription de notificaciones?

Respuesta esperada: porque `multicast` entrega el evento a todos los suscriptores activos, mientras que `unicast` solo admite uno y pierde a los demás.

#### Ejercicio verificable 2
¿Qué estado HTTP devuelve GraphQL cuando un resolver falla?

Respuesta esperada: normalmente 200, con el error descrito en el campo `errors` del cuerpo. El código HTTP no distingue el error de negocio.

#### Ejercicio verificable 3
¿Qué debe devolver un `DataFetcherExceptionResolver` para una excepción que no sabe traducir?

Respuesta esperada: una lista vacía, para que se aplique el manejador por defecto con el mensaje saneado.

#### En el trabajo
Las mutations y subscriptions son la base de las APIs interactivas: creación de recursos, notificaciones, tableros en vivo. La prueba de contrato es lo que permite evolucionar el esquema sin romper a los clientes.

En producción, las subscriptions se combinan con autenticación y límites de conexión. Un canal abierto por usuario consume recursos; el servidor debe poder cerrarlo y el cliente reconectarse sin perder el estado.

</details>
