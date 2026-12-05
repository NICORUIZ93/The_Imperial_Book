# Módulo 13: WebFlux y programación reactiva

Reactive no es «más rápido por defecto». Es un modelo para concurrencia no bloqueante con backpressure, útil cuando hay muchas I/O concurrentes y el stack completo es reactivo. Usarlo mal agrega complejidad y bugs difíciles.

**Entorno de referencia verificado (2026-12-04):** JDK 27.0.1.0.2, Spring Boot 3.5.0, Reactor 3.7.6, Maven 3.9.

## Aprende construyendo


### Tema 1: Mono, Flux y el ciclo de suscripción · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- distinguir `Mono` de `Flux` por su cardinalidad;
- explicar por qué una secuencia no hace nada hasta que alguien se suscribe;
- componer secuencias con `map`, `filter` y `flatMap`;
- leer las señales `onNext`, `onComplete` y `onError`;
- evitar el error de llamar a `subscribe()` dentro de un servicio.

**Conceptos clave:** Mono, Flux, suscripción, operador, evaluación perezosa, señal, backpressure

#### El problema
Una API que consulta una base de datos y devuelve una guía necesita un tipo que represente «cero o un resultado que llegará después». Devolver `null` mientras llega no distingue «no hay guía» de «todavía no llegó». Devolver una lista obliga a esperar siempre.

El modelo reactivo resuelve eso con dos tipos: `Mono<T>` para cero o un elemento, `Flux<T>` para cero o muchos. El cálculo se describe como una cadena de operadores y se ejecuta cuando alguien se suscribe. Esa separación entre describir y ejecutar es la base de todo el módulo, y también la fuente de los bugs más comunes.

El riesgo aparece cuando se mezcla el modelo con código bloqueante: un `subscribe()` en medio de un servicio dispara el trabajo en otro hilo y devuelve vacío; un `block()` en el event loop detiene todas las peticiones. Este tema enseña el ciclo correcto antes de tocar WebFlux.

#### Glosario del tema

**Mono**
- **Definición técnica:** `Publisher<T>` que emite cero o un elemento y luego termina, con éxito o con error.
- **En palabras sencillas:** una caja que entregará un solo valor, o ninguno.
- **Dónde se rompe la comparación:** no es un `Optional`; el valor puede llegar de forma asíncrona y el error es una señal más.
- **Ejemplo:** `Mono.just("hola")` emite `hola` al suscribirse.
- **Error típico:** llamar a `mono.get()` como si fuera un contenedor síncrono; no existe.

**Flux**
- **Definición técnica:** `Publisher<T>` que emite de cero a muchos elementos y luego termina.
- **En palabras sencillas:** una tubería que puede entregar varios valores, incluso infinitos.
- **Dónde se rompe la comparación:** no es una lista; los elementos llegan a medida que el consumidor los pide.
- **Ejemplo:** `Flux.range(1, 6)` emite `1` a `6`.
- **Error típico:** recolectar con `collectList()` cuando no hace falta materializar todo.

**suscripción**
- **Definición técnica:** acto por el cual un `Subscriber` se conecta a un `Publisher` y comienza a recibir señales.
- **En palabras sencillas:** apretar el interruptor que pone la cadena en marcha.
- **Dónde se rompe la comparación:** no es una llamada al método que construye la cadena; la construcción es perezosa.
- **Ejemplo:** `saludo.subscribe()` imprime el valor.
- **Error típico:** suscribirse dentro de un servicio en vez de devolver el `Mono` al llamador.

**operador**
- **Definición técnica:** etapa intermedia que transforma, filtra o compone una secuencia, como `map`, `filter` o `flatMap`.
- **En palabras sencillas:** una estación de la tubería que cambia lo que pasa.
- **Dónde se rompe la comparación:** `map` es síncrono y uno a uno; `flatMap` es asíncrono y uno a muchos.
- **Ejemplo:** `Flux.range(1, 6).filter(n -> n % 2 == 0).map(n -> n * n)`.
- **Error típico:** usar `map` para una operación que devuelve otro `Mono`; el resultado es un `Mono<Mono<T>>`.

**evaluación perezosa**
- **Definición técnica:** propiedad por la que el trabajo descrito por un `Publisher` se ejecuta solo al suscribirse.
- **En palabras sencillas:** la receta se escribe ahora y se cocina cuando alguien la pide.
- **Dónde se rompe la comparación:** los efectos secundarios dentro de `map` ocurren en la suscripción, no en la construcción.
- **Ejemplo:** `Mono.fromCallable(() -> trabajo())` no ejecuta `trabajo` hasta `subscribe()`.
- **Error típico:** creer que `doOnNext` imprime al construir la cadena.

**señal**
- **Definición técnica:** evento del protocolo reactivo: `onNext`, `onComplete`, `onError`, `onSubscribe`, `request`.
- **En palabras sencillas:** los avisos que el editor envía al consumidor.
- **Dónde se rompe la comparación:** `onComplete` y `onError` son terminales; no llegan más elementos después.
- **Ejemplo:** `Flux.just(1, 2)` emite dos `onNext`, un `onComplete`.
- **Error típico:** ignorar el error y dejar la cadena sin manejo.

**backpressure**
- **Definición técnica:** mecanismo por el cual el consumidor indica cuántos elementos está dispuesto a recibir (`request(n)`).
- **En palabras sencillas:** el consumidor pide de a poco en vez de recibir todo de golpe.
- **Dónde se rompe la comparación:** no todos los `Publisher` lo respetan; `Flux.interval` no puede frenar el tiempo.
- **Ejemplo:** `BaseSubscriber` que llama a `request(3)`.
- **Error típico:** asumir que un `Flux` infinito se puede consumir sin límite.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo
Piensa en una línea de ensamblaje. Al principio no hay nada en movimiento: solo están las estaciones y la cinta. Cuando llega un pedido (la suscripción), la cinta arranca y las piezas pasan por cada estación. Cada estación hace su trabajo y entrega lo que produce a la siguiente.

`Mono` es una caja con una sola pieza posible; `Flux`, una cinta con muchas. Las estaciones son los operadores. La suscripción es el pedido que pone todo en marcha. Sin pedido, la línea está montada pero quieta.

Esa imagen explica el primer error de todo el que empieza: construir la línea y esperar que se mueva. En código, `Mono.just("hola").map(...)` no imprime nada; solo `subscribe()` dispara el recorrido. En un servicio, el pedido lo hace el framework web cuando necesita la respuesta, no el servicio que arma la cadena.

##### 2. Definición formal y vocabulario
Reactor implementa la especificación Reactive Streams. Un `Publisher<T>` acepta un `Subscriber<T>` y se comunica con él mediante señales: `onSubscribe`, `onNext`, `onError`, `onComplete`. El `Subscriber` puede pedir elementos con `request(n)` y cancelar con `cancel()`.

`Mono<T>` es un `Publisher` que emite a lo sumo un `onNext`; `Flux<T>`, de cero a `Long.MAX_VALUE`. Ambos son interfaces, y los operadores devuelven nuevas instancias sin ejecutar nada:

\[
\text{Flux.range}(1,6)\ \to\ \text{filter}(\ldots)\ \to\ \text{map}(\ldots)
\]

Cada operador decora al anterior. La cadena final es un `Publisher` que, al suscribirse, pide al origen y propaga las señales hacia abajo. `flatMap` acepta una función que devuelve otro `Publisher` y lo aplana; `map` acepta una función que devuelve un valor. Esa diferencia explica los tipos: `map` de una función que devuelve `Mono` produce `Mono<Mono<T>>`, y `flatMap` produce `Mono<T>`.

##### 3. Cómo funciona por dentro, paso a paso
Al ejecutar el programa, la primera línea crea un `Mono` con dos operadores: `map` y `doOnNext`. No ocurre nada más: la cadena es una descripción. La segunda línea imprime «antes de suscribirse», y la tercera llama a `subscribe()`.

En ese momento, el `Subscriber` anónimo recibe `onSubscribe` y pide un elemento (`request(1)` para `Mono`). El origen emite `hola`, `map` lo transforma en `HOLA`, `doOnNext` lo imprime y el valor llega al consumidor. Después llega `onComplete`. La cuarta línea imprime «después de suscribirse».

Con `Flux`, el consumidor pide sin límite (`request(Long.MAX_VALUE)`) y el origen emite los seis números. `filter` deja pasar los pares, `map` los eleva al cuadrado y `doOnNext` imprime cada uno: `4`, `16`, `36`. Finalmente llega `onComplete`.

El tercer bloque muestra la pereza con `fromCallable`: el mensaje «trabajo costoso ejecutado» aparece solo después de `subscribe`, no antes. Si se omite la suscripción, el trabajo nunca ocurre y el programa termina sin imprimir nada.

```mermaid
flowchart LR
  A["Mono.just hola"] --> B["map: HOLA"]
  B --> C["doOnNext: imprime"]
  C --> D["subscribe: dispara"]
  D -->|"request(1)"| A
```

##### 4. Reglas, variantes y casos límite
`Mono.empty()` completa sin emitir; `Mono.error(...)` termina con error; `Flux.never()` no emite ni completa. Distinguir «vacío» de «nunca» importa: `defaultIfEmpty` actúa sobre el primero, no sobre el segundo.

Los operadores no se ejecutan en el hilo que construye la cadena. Por defecto, se ejecutan en el hilo que llama a `subscribe`; para moverlos se usa `subscribeOn` o `publishOn`. Esa distinción se retoma en el tema de backpressure.

Suscribirse varias veces ejecuta la cadena varias veces, salvo que se aplique `cache()` o se use un origen caliente (`Sinks`, `share`). Un `Mono.fromCallable` con efectos secundarios se ejecutará en cada suscripción.

`subscribe()` sin consumidores descarta los valores y, si hay error, lo lanza en el hilo de suscripción como `ErrorCallbackNotImplemented`. En un servicio, devolver el `Mono` es siempre preferible a suscribirse: el llamador decide cuándo y cómo consumirlo.

Los operadores también se diferencian por su política de error. `onErrorReturn` sustituye el error por un valor; `onErrorResume` por otra secuencia; `retry` vuelve a suscribirse al origen. Elegir uno u otro depende de si el error es recuperable y de si repetir la operación tiene sentido. Un `retry` sobre una escritura no idempotente puede duplicar datos.

##### 5. Relación con lo que ya sabes y lo que viene
Ya usaste `Optional` y colecciones para expresar ausencia y multiplicidad. `Mono` y `Flux` son sus versiones asíncronas, con la diferencia de que el valor puede llegar después y el error es parte del protocolo.

El siguiente tema usa estos tipos para llamar servicios externos con `WebClient`. La composición con `zip` y `flatMap` es la misma que aquí, aplicada a respuestas HTTP.

Más adelante, WebFlux y R2DBC usan `Mono` y `Flux` en toda la pila. El backpressure del tema 4 completa el panorama: no basta saber componer, hay que saber cuánto pedir.

#### Problema resuelto 13.1
Ejecuta una cadena con `Mono` y otra con `Flux`, comprueba que no se ejecuta nada antes de la suscripción y observa las señales que imprime cada operador.

**Antes de ejecutar:** predice en qué orden aparecerán «antes de suscribirse», «Mono emite: HOLA» y «después de suscribirse». Si tu predicción es que la emisión ocurre al construir la cadena, este ejemplo la corrige.

**Razonamiento:**
1. Construye el `Mono` con `map` y `doOnNext`.
2. Imprime un mensaje antes y después de suscribirse.
3. Construye un `Flux` con `filter` y `map`.
4. Comprueba la pereza con `Mono.fromCallable`.

```java
// MonoFluxDemo.java
package lab;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

public class MonoFluxDemo {
    public static void main(String[] args) {
        Mono<String> saludo = Mono.just("hola")
                .map(String::toUpperCase)
                .doOnNext(v -> System.out.println("Mono emite: " + v));

        System.out.println("antes de suscribirse");
        saludo.subscribe();
        System.out.println("despues de suscribirse");

        Flux<Integer> numeros = Flux.range(1, 6)
                .filter(n -> n % 2 == 0)
                .map(n -> n * n)
                .doOnNext(n -> System.out.println("Flux emite: " + n));
        numeros.subscribe();

        Mono.fromCallable(() -> {
            System.out.println("trabajo costoso ejecutado");
            return 42;
        }).map(n -> n + 1).subscribe(v -> System.out.println("resultado: " + v));
    }
}
```

```bash
mvn -q compile exec:java -Dexec.mainClass=lab.MonoFluxDemo
```

```text
antes de suscribirse
Mono emite: HOLA
despues de suscribirse
Flux emite: 4
Flux emite: 16
Flux emite: 36
trabajo costoso ejecutado
resultado: 43
```

**Explicación por partes.**
- `Mono.just("hola")` es el origen; `map` y `doOnNext` solo describen la transformación.
- La impresión ocurre entre «antes» y «después»: la suscripción es la que dispara.
- `Flux.range(1, 6)` genera seis elementos; `filter` deja los pares y `map` los eleva al cuadrado: `4`, `16`, `36`.
- `fromCallable` demuestra que el trabajo costoso se ejecuta en la suscripción, no al construir.

> **Error común.** Hacer `saludo.subscribe(); return saludo;` en un servicio. El trabajo se ejecuta dos veces si el llamador también se suscribe, y la primera ejecución pierde el resultado. Devuelve la cadena y deja que el llamador decida.

> **Error común.** Usar `map` con una función que devuelve `Mono`. El tipo resultante es `Mono<Mono<String>>` y el consumidor recibe un `Mono` en vez del valor. Usa `flatMap` para aplanar.

> **Buena práctica.** Mantén las cadenas puras: sin `subscribe` ni `block` dentro de un método que devuelve `Mono` o `Flux`. La suscripción pertenece al borde de la aplicación, no al servicio.

#### Checkpoint 13.1
¿Por qué `Mono.just("hola").map(String::toUpperCase)` no imprime nada si no se suscribe?

Respuesta: porque los operadores construyen una descripción de la cadena y no ejecutan el trabajo. La ejecución comienza cuando un `Subscriber` se conecta y pide elementos; sin suscripción, la cadena queda armada pero inerte.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Construir y componer secuencias
Empieza con un `Mono` de un valor y aplica `map`, `filter` y `defaultIfEmpty`. Observa qué operadores cambian el tipo y cuáles solo el contenido.

```java
// Componer.java
package lab;

import reactor.core.publisher.Mono;

public class Componer {
    public static void main(String[] args) {
        Mono<String> vacio = Mono.<String>empty().defaultIfEmpty("sin dato");
        Mono<Integer> longitud = Mono.just("mensaje").map(String::length);
        System.out.println(vacio.block());
        System.out.println(longitud.block());
    }
}
```

```text
sin dato
7
```

#### Paso 2 · Encadenar dependencias con flatMap
Cuando el siguiente paso depende del resultado anterior y devuelve otro `Mono`, usa `flatMap`. Compara el tipo con lo que produciría `map`.

```java
// Encadenar.java
package lab;

import reactor.core.publisher.Mono;

public class Encadenar {
    static Mono<String> autorDe(long guiaId) {
        return Mono.just("autor-" + guiaId);
    }

    public static void main(String[] args) {
        Mono<String> conFlatMap = Mono.just(7L).flatMap(Encadenar::autorDe);
        Mono<Mono<String>> conMap = Mono.just(7L).map(Encadenar::autorDe);
        System.out.println(conFlatMap.block());
        System.out.println(conMap.block().block());
    }
}
```

```text
autor-7
autor-7
```

#### Resumen
- **Mono** emite cero o uno; **Flux**, cero o muchos.
- La **evaluación perezosa** hace que nada ocurra hasta la **suscripción**.
- Los **operadores** decoran la cadena y devuelven nuevas instancias.
- Las **señales** son `onNext`, `onComplete` y `onError`.
- `map` transforma valores; `flatMap` aplana `Publisher` internos.
- El **backpressure** permite al consumidor pedir de a poco.
- Los servicios devuelven la cadena; el borde se suscribe.

#### Ejercicio verificable 1
¿Qué tipo devuelve `Flux.range(1, 5).map(n -> Mono.just(n * 2))`?

Respuesta esperada: `Flux<Mono<Integer>>`. Para obtener `Flux<Integer>` hay que usar `flatMap` en lugar de `map`.

#### Ejercicio verificable 2
¿Cuántos `onNext` emite `Mono.empty()` y cuántos `Flux.empty()`?

Respuesta esperada: ninguno en ambos casos; emiten solo `onComplete`. La diferencia está en la cardinalidad del tipo, no en las señales de una secuencia vacía.

#### Ejercicio verificable 3
Un método devuelve `Mono<String>` pero internamente hace `mono.subscribe()`. ¿Qué problema tiene?

Respuesta esperada: dispara el trabajo antes de que el llamador lo consuma, pierde el resultado y puede ejecutar la cadena dos veces. Debe devolver la cadena sin suscribirse.

#### En el trabajo
En un servicio reactivo, cada método devuelve `Mono` o `Flux` y el framework web se encarga de la suscripción. Esa disciplina permite componer llamadas, aplicar timeouts y propagar errores sin bloquear hilos.

En entrevistas técnicas, la pregunta «¿qué diferencia hay entre `map` y `flatMap`?» distingue a quien usó Reactor de quien solo lo leyó. La respuesta corta: `map` transforma el valor; `flatMap` transforma el valor en otra secuencia y la aplana.

</details>


### Tema 2: WebClient y composición no bloqueante · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- construir un `WebClient` con URL base y conector;
- consumir una respuesta con `retrieve` y `bodyToMono`;
- componer llamadas independientes con `zip` y dependientes con `flatMap`;
- mapear errores HTTP con `onStatus` y recuperarlos;
- aplicar `timeout` y `retry` sin bloquear el hilo.

**Conceptos clave:** WebClient, retrieve, bodyToMono, zip, flatMap, onStatus, timeout, retry

#### El problema
Una API que arma una vista necesita datos de dos servicios: la guía y su autor. Si las llamadas son independientes, esperarlas en serie duplica la latencia. Si una depende de la otra, hay que encadenarlas sin bloquear.

`WebClient` es el cliente reactivo de Spring. Devuelve `Mono` o `Flux` y se compone con los mismos operadores del tema anterior. La diferencia es que ahora cada operador representa una llamada de red, con sus errores, timeouts y códigos de estado.

El problema de diseño es elegir entre `zip` y `flatMap`. `zip` combina resultados independientes y los pide en paralelo; `flatMap` encadena cuando el segundo depende del primero. Elegir mal no rompe el código, pero desperdicia latencia o produce llamadas innecesarias.

#### Glosario del tema

**WebClient**
- **Definición técnica:** cliente HTTP reactivo de Spring que expone peticiones como `Mono` o `Flux`.
- **En palabras sencillas:** el navegador programático que hace llamadas sin bloquear.
- **Dónde se rompe la comparación:** no es `RestTemplate`; no espera la respuesta, la publica.
- **Ejemplo:** `WebClient.create("http://localhost:8080")`.
- **Error típico:** llamar a `block()` en cada petición y perder el no bloqueo.

**retrieve**
- **Definición técnica:** atajo de `WebClient` que obtiene la respuesta y lanza una excepción para estados 4xx y 5xx.
- **En palabras sencillas:** pedir la respuesta y tratar los errores HTTP como errores.
- **Dónde se rompe la comparación:** por defecto solo considera error los códigos 4xx/5xx; un 3xx o un cuerpo vacío no lo son.
- **Ejemplo:** `client.get().uri("/guias/7").retrieve().bodyToMono(JsonNode.class)`.
- **Error típico:** ignorar el cuerpo de error y perder el mensaje del servidor.

**bodyToMono**
- **Definición técnica:** operador que deserializa el cuerpo de la respuesta en un `Mono<T>`.
- **En palabras sencillas:** convertir el texto de la respuesta en el objeto que esperas.
- **Dónde se rompe la comparación:** un cuerpo vacío produce `Mono.empty()`, no un error.
- **Ejemplo:** `bodyToMono(String.class)` para una respuesta de texto.
- **Error típico:** usar `bodyToFlux` para una respuesta única y recibir un flujo de un elemento.

**zip**
- **Definición técnica:** operador que combina varios `Publisher` y emite una tupla cuando todos han emitido.
- **En palabras sencillas:** esperar varias respuestas y juntarlas en una.
- **Dónde se rompe la comparación:** si uno de los flujos está vacío, el resultado se completa sin emitir.
- **Ejemplo:** `Mono.zip(guia, autor).map(t -> t.getT1() + t.getT2())`.
- **Error típico:** usar `zip` cuando la segunda llamada depende de la primera.

**flatMap**
- **Definición técnica:** operador que aplica una función a cada elemento y aplana los `Publisher` resultantes.
- **En palabras sencillas:** encadenar un paso que a su vez devuelve otra secuencia.
- **Dónde se rompe la comparación:** no garantiza orden cuando hay concurrencia; `concatMap` sí.
- **Ejemplo:** `guia.flatMap(g -> autor(g.autorId()))`.
- **Error típico:** confundirlo con `map` y obtener `Mono<Mono<T>>`.

**onStatus**
- **Definición técnica:** manejador de la respuesta HTTP que decide si un código de estado es error y con qué excepción.
- **En palabras sencillas:** traducir un código 500 en un error de negocio.
- **Dónde se rompe la comparación:** no reemplaza el manejo del cuerpo de error; solo clasifica el estado.
- **Ejemplo:** `onStatus(s -> s.isError(), r -> Mono.just(new IllegalStateException(r.statusCode())))`.
- **Error típico:** mapear todo a la misma excepción y perder el código.

**timeout**
- **Definición técnica:** operador que emite `TimeoutException` si el origen no emite dentro del plazo.
- **En palabras sencillas:** cortar una llamada que tarda demasiado.
- **Dónde se rompe la comparación:** no cancela necesariamente el trabajo del servidor; solo corta la espera del cliente.
- **Ejemplo:** `mono.timeout(Duration.ofMillis(100))`.
- **Error típico:** poner un timeout más corto que el p99 del servicio y llenar de errores falsos.

**retry**
- **Definición técnica:** operador que vuelve a suscribirse al origen cuando ocurre un error, hasta un número de veces.
- **En palabras sencillas:** reintentar la llamada que falló.
- **Dónde se rompe la comparación:** no es idempotente por sí mismo; repetir una escritura puede duplicar efectos.
- **Ejemplo:** `inestable.retry(2)` intenta hasta tres veces en total.
- **Error típico:** reintentar errores 4xx, que no se arreglan repitiendo.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo
Hacer llamadas HTTP es como encargar piezas a varios proveedores. Si las piezas son independientes, conviene pedirlas a la vez: el tiempo total es el del proveedor más lento, no la suma. Si una pieza depende de otra, hay que esperar la primera para saber qué pedir.

`zip` es el pedido simultáneo: lanza todas las llamadas y combina las respuestas cuando llegan. `flatMap` es el pedido encadenado: usa la respuesta de la primera para armar la segunda. La diferencia no es de estilo: cambia la latencia y el número de llamadas.

El otro aspecto es la falla. Una red puede tardar, devolver un error o cortarse. El cliente reactivo expresa esas posibilidades como señales: `timeout` corta la espera, `onStatus` clasifica el error HTTP, `retry` reintenta y `onErrorReturn` da una respuesta de respaldo. La cadena entera se describe sin bloquear y se ejecuta al suscribirse.

##### 2. Definición formal y vocabulario
`WebClient` se construye con una URL base y un conector. El conector por defecto usa Reactor Netty; `JdkClientHttpConnector` usa el cliente del JDK. La petición se arma con `get()`, `post()`, `uri(...)` y se ejecuta con `retrieve()` o `exchangeToMono()`.

`retrieve()` devuelve un `ResponseSpec` que expone `bodyToMono`, `bodyToFlux`, `toBodilessEntity` y `onStatus`. Por defecto, los estados 4xx y 5xx se convierten en `WebClientResponseException`.

La composición sigue las reglas del tema anterior:

\[
\text{Mono.zip}(a,b)\ \to\ \text{Tupla2}(A,B),
\qquad
a.\text{flatMap}(f)\ \to\ \text{Mono}(B)
\]

Con \(a\) y \(b\) independientes, `zip` los suscribe a ambos. Con dependencia, `flatMap` suscribe \(b\) solo cuando \(a\) emite. El tipo de `zip` es una tupla; se accede con `getT1()` y `getT2()`.

Los operadores de resiliencia se aplican en orden: primero `timeout`, luego `retry`, después la recuperación. El orden cambia el comportamiento: reintentar antes del timeout repite la espera completa; hacerlo después, no.

##### 3. Cómo funciona por dentro, paso a paso
El ejemplo levanta un `HttpServer` local con tres rutas: `/guias/7` devuelve `{"id":7,"autorId":3}`, `/autores/3` devuelve `{"id":3,"nombre":"Ada"}` y `/autores/99` responde 500.

Primero se crean dos `Mono` independientes, uno por ruta. `Mono.zip` los combina: al suscribirse, pide ambos y espera el último. El resultado se mapea a un texto con `zip: guia=7 autor=Ada`.

Después se encadena: se pide la guía, se lee `autorId` y con ese valor se construye la URL del autor. `flatMap` hace la segunda llamada solo cuando la primera responde. El resultado es `flatMap: guia=7 autor=Ada`.

Por último se pide `/autores/99`. `retrieve()` lo trataría como error por defecto, pero `onStatus` permite clasificarlo: si el estado es de error, se emite una excepción con el código. `onErrorReturn("sin autor")` recupera y da un valor de respaldo.

```mermaid
flowchart LR
  A["GET /guias/7"] --> B["flatMap: autorId=3"]
  B --> C["GET /autores/3"]
  C --> D["map: texto combinado"]
  E["GET /autores/99"] --> F["onStatus: 500"]
  F --> G["onErrorReturn: sin autor"]
```

##### 4. Reglas, variantes y casos límite
`zip` se completa vacío si alguno de los flujos está vacío. Si la guía existe pero el autor no, el resultado no emite nada. Para ese caso conviene `zipWith` con `defaultIfEmpty` o usar `flatMap` con recuperación.

`flatMap` puede ejecutar varios elementos en paralelo si el origen emite más de uno. Para preservar el orden, se usa `concatMap`. En una `Mono`, la diferencia no se nota porque solo hay un elemento.

`timeout` lanza `TimeoutException` pero no interrumpe el servidor: la petición puede seguir procesándose. `retry` vuelve a suscribirse, lo que repite la llamada completa. Reintentar un `POST` sin clave de idempotencia puede crear dos recursos.

Los códigos 4xx indican un error del cliente: reintentarlos no cambia el resultado. Los 5xx y los timeouts sí pueden ser transitorios. Una política razonable distingue ambos casos con `retryWhen` y un filtro por excepción.

El cuerpo del error también importa. Un 422 suele traer la lista de campos inválidos; descartarlo deja al usuario sin saber qué corregir. `WebClientResponseException` expone `getResponseBodyAsString()`, y una buena API traduce ese texto a un mensaje útil antes de devolverlo al cliente.

##### 5. Relación con lo que ya sabes y lo que viene
Ya sabes construir y componer `Mono` y `Flux`. `WebClient` aplica lo mismo a llamadas de red: cada petición es un `Publisher` y cada operador es una etapa de la cadena.

El tema siguiente discute cuándo vale la pena el modelo reactivo completo y cómo persistir con R2DBC. El último tema profundiza el backpressure, que aquí aparece de forma implícita en cada respuesta.

En un proyecto real, esta composición es la base de un `BFF` o de un servicio que agrega datos de varios orígenes. La diferencia entre `zip` y `flatMap` decide la latencia del endpoint.

#### Problema resuelto 13.2
Compón dos llamadas independientes con `zip`, dos dependientes con `flatMap` y una llamada con error con `onStatus` y `onErrorReturn`.

**Razonamiento:**
1. Levanta un servidor local con rutas de guía, autor y error.
2. Crea un `WebClient` apuntando a ese puerto.
3. Combina guía y autor con `zip`.
4. Encadena guía y autor con `flatMap`.
5. Clasifica el 500 con `onStatus` y recupera con `onErrorReturn`.

```java
// WebClientDemo.java
package lab;

import com.fasterxml.jackson.databind.JsonNode;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import org.springframework.http.client.reactive.JdkClientHttpConnector;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;

public class WebClientDemo {
    static void responder(HttpExchange ex, int codigo, String json) throws IOException {
        byte[] body = json.getBytes(StandardCharsets.UTF_8);
        ex.getResponseHeaders().add("Content-Type", "application/json");
        ex.sendResponseHeaders(codigo, body.length);
        ex.getResponseBody().write(body);
        ex.close();
    }

    public static void main(String[] args) throws Exception {
        HttpServer server = HttpServer.create(new InetSocketAddress(0), 0);
        server.createContext("/guias/7", ex ->
                responder(ex, 200, "{\"id\":7,\"autorId\":3}"));
        server.createContext("/autores/3", ex ->
                responder(ex, 200, "{\"id\":3,\"nombre\":\"Ada\"}"));
        server.createContext("/autores/99", ex ->
                responder(ex, 500, "{\"error\":\"sin autor\"}"));
        server.start();
        int puerto = server.getAddress().getPort();

        WebClient client = WebClient.builder()
                .baseUrl("http://localhost:" + puerto)
                .clientConnector(new JdkClientHttpConnector())
                .build();

        Mono<JsonNode> guia = client.get().uri("/guias/7")
                .retrieve().bodyToMono(JsonNode.class);
        Mono<JsonNode> autor = client.get().uri("/autores/3")
                .retrieve().bodyToMono(JsonNode.class);

        String independientes = Mono.zip(guia, autor)
                .map(t -> "zip: guia=" + t.getT1().get("id").asInt()
                        + " autor=" + t.getT2().get("nombre").asText())
                .block();
        System.out.println(independientes);

        String dependientes = client.get().uri("/guias/7")
                .retrieve().bodyToMono(JsonNode.class)
                .flatMap(g -> client.get().uri("/autores/" + g.get("autorId").asInt())
                        .retrieve().bodyToMono(JsonNode.class)
                        .map(a -> "flatMap: guia=" + g.get("id").asInt()
                                + " autor=" + a.get("nombre").asText()))
                .block();
        System.out.println(dependientes);

        String conError = client.get().uri("/autores/99")
                .retrieve()
                .onStatus(status -> status.isError(),
                        resp -> Mono.just(new IllegalStateException("HTTP " + resp.statusCode())))
                .bodyToMono(JsonNode.class)
                .map(a -> a.get("nombre").asText())
                .onErrorReturn("sin autor")
                .block();
        System.out.println("error: " + conError);
        server.stop(0);
    }
}
```

```bash
mvn -q compile exec:java -Dexec.mainClass=lab.WebClientDemo
```

```text
zip: guia=7 autor=Ada
flatMap: guia=7 autor=Ada
error: sin autor
```

**Explicación por partes.**
- El servidor local hace el ejemplo reproducible sin depender de internet.
- `Mono.zip` suscribe ambas peticiones y combina las respuestas.
- `flatMap` usa `autorId` de la guía para armar la segunda URL: la llamada depende de la primera.
- `onStatus` convierte el 500 en `IllegalStateException`; `onErrorReturn` da el valor de respaldo.

> **Error común.** Usar `zip` cuando la segunda llamada necesita un dato de la primera. No compila con la URL correcta porque el `autorId` todavía no existe; el diseño obliga a `flatMap`.

> **Error común.** Reintentar un 404. `retry` repetirá la misma petición contra el mismo recurso inexistente; el error no es transitorio.

> **Buena práctica.** Aplica `timeout` a toda llamada externa y distingue errores transitorios de permanentes antes de reintentar.

#### Checkpoint 13.2
¿Cuándo conviene `zip` y cuándo `flatMap`?

Respuesta: `zip` cuando las llamadas son independientes y se pueden hacer en paralelo; `flatMap` cuando la segunda necesita el resultado de la primera. Usar `zip` con dependencia no compila con los datos correctos, y usar `flatMap` con independencia suma latencia innecesaria.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Cortar una llamada lenta con timeout
Un servicio externo puede tardar más de lo aceptable. `timeout` corta la espera y permite dar una respuesta de respaldo. El ejemplo usa un `Mono.delay` de 300 ms con un límite de 100 ms.

```java
// TimeoutDemo.java
package lab;

import reactor.core.publisher.Mono;

import java.time.Duration;

public class TimeoutDemo {
    public static void main(String[] args) {
        String lento = Mono.delay(Duration.ofMillis(300))
                .map(x -> "respuesta tardia")
                .timeout(Duration.ofMillis(100))
                .onErrorReturn("timeout")
                .block();
        System.out.println("timeout: " + lento);
    }
}
```

```bash
mvn -q compile exec:java -Dexec.mainClass=lab.TimeoutDemo
```

```text
timeout: timeout
```

#### Paso 2 · Reintentar un error transitorio
`retry(n)` vuelve a suscribirse hasta \(n\) veces. El contador muestra que el tercer intento es el que funciona.

```java
// RetryDemo.java
package lab;

import reactor.core.publisher.Mono;

import java.util.concurrent.atomic.AtomicInteger;

public class RetryDemo {
    public static void main(String[] args) {
        AtomicInteger intentos = new AtomicInteger();
        Mono<String> inestable = Mono.fromCallable(() -> {
            if (intentos.incrementAndGet() < 3) {
                throw new IllegalStateException("fallo " + intentos.get());
            }
            return "ok en intento " + intentos.get();
        });
        System.out.println("retry: " + inestable.retry(2).block());
    }
}
```

```bash
mvn -q compile exec:java -Dexec.mainClass=lab.RetryDemo
```

```text
retry: ok en intento 3
```

#### Resumen
- **WebClient** expone peticiones como `Mono` o `Flux`.
- **retrieve** convierte 4xx y 5xx en errores.
- **bodyToMono** deserializa el cuerpo de la respuesta.
- **zip** combina llamadas independientes.
- **flatMap** encadena llamadas dependientes.
- **onStatus** clasifica errores HTTP; **onErrorReturn** los recupera.
- **timeout** corta la espera; **retry** repite errores transitorios.

#### Ejercicio verificable 1
Dos llamadas independientes tardan 200 ms cada una. ¿Cuánto tarda el conjunto con `zip` y cuánto con dos `flatMap` en serie?

Respuesta esperada: con `zip`, cerca de 200 ms (en paralelo); en serie, cerca de 400 ms (la suma).

#### Ejercicio verificable 2
¿Qué excepción emite `retrieve()` ante un 500 por defecto?

Respuesta esperada: `WebClientResponseException` (subtipo de `WebClientException`), con el código y el cuerpo de la respuesta accesibles.

#### Ejercicio verificable 3
¿Por qué no conviene reintentar un 400?

Respuesta esperada: porque el error es del cliente y la petición no cambia al repetirla; el servidor responderá lo mismo. Solo se reintentan errores transitorios, como 5xx o timeouts.

#### En el trabajo
En un servicio que agrega datos de varios orígenes, la diferencia entre `zip` y `flatMap` se mide en latencia. Un endpoint con dos dependencias en serie puede duplicar el tiempo de respuesta; con independencia, `zip` lo mantiene.

La resiliencia también es parte del trabajo: timeouts, reintentos selectivos y respuestas de respaldo evitan que una dependencia lenta tumbe todo el servicio. La disciplina de distinguir errores transitorios es lo que separa un reintento útil de uno que empeora la carga.

</details>


### Tema 3: Cuándo WebFlux vale la complejidad, y R2DBC · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- explicar qué es el event loop y por qué no se debe bloquear;
- distinguir trabajo ligado a CPU de trabajo ligado a E/S;
- medir el efecto de bloquear un hilo frente a desplazar el trabajo;
- decidir entre WebFlux, MVC con hilos virtuales y MVC clásico;
- persistir con R2DBC sin bloquear el hilo llamador.

**Conceptos clave:** event loop, boundedElastic, hilos virtuales, R2DBC, ConnectionFactory, DatabaseClient, criterio de decisión

#### El problema
«Usá WebFlux porque es más rápido» es una media verdad. El modelo reactivo brilla cuando hay muchas operaciones de E/S concurrentes y poco trabajo de CPU. Si el código bloquea el event loop, la ventaja desaparece y el sistema se vuelve más frágil que un MVC simple.

La decisión no se toma por moda: se toma midiendo. ¿Cuánto tiempo se pasa esperando red o base de datos? ¿Cuántas peticiones concurrentes hay? ¿El equipo domina el modelo reactivo? ¿Hay librerías bloqueantes en la pila?

Además, persistir en reactivo exige cambiar de tecnología: R2DBC en lugar de JPA. No hay lazy loading ni entidades administradas. El beneficio es no bloquear; el costo es más código explícito. Este tema enseña a decidir con datos y a escribir la persistencia básica.

#### Glosario del tema

**event loop**
- **Definición técnica:** hilo o conjunto pequeño de hilos que procesa eventos y callbacks sin bloquearse, usado por Netty en WebFlux.
- **En palabras sencillas:** el mesero que atiende muchas mesas y no se queda esperando en una.
- **Dónde se rompe la comparación:** no es un hilo por petición; muchas peticiones comparten el mismo hilo.
- **Ejemplo:** un `Thread.sleep` en el event loop detiene todas las peticiones que comparten ese hilo.
- **Error típico:** llamar a JDBC o a un servicio bloqueante dentro de un controlador reactivo.

**boundedElastic**
- **Definición técnica:** `Scheduler` de Reactor con un pool acotado para trabajo bloqueante, pensado como válvula de escape.
- **En palabras sencillas:** un grupo de hilos extra donde mandar lo que bloquea.
- **Dónde se rompe la comparación:** no es el event loop y no escala infinitamente; su tamaño está acotado.
- **Ejemplo:** `mono.subscribeOn(Schedulers.boundedElastic())`.
- **Error típico:** usarlo para todo y convertir la aplicación reactiva en una bloqueante con extra pasos.

**hilos virtuales**
- **Definición técnica:** hilos livianos del JDK que se montan sobre hilos de plataforma y se bloquean sin desperdiciar un hilo del sistema.
- **En palabras sencillas:** muchos hilos baratos que permiten escribir código bloqueante simple y escalar.
- **Dónde se rompe la comparación:** no aceleran el trabajo de CPU; ayudan con E/S bloqueante.
- **Ejemplo:** `Executors.newVirtualThreadPerTaskExecutor()`.
- **Error típico:** creer que reemplazan a WebFlux en todos los casos.

**R2DBC**
- **Definición técnica:** especificación de acceso reactivo a bases relacionales basada en `Publisher`.
- **En palabras sencillas:** el driver de base de datos que no bloquea.
- **Dónde se rompe la comparación:** no es JPA; no hay entidades administradas ni lazy loading.
- **Ejemplo:** `r2dbc:h2:mem:///guias`.
- **Error típico:** esperar que una relación se cargue sola al acceder a ella.

**ConnectionFactory**
- **Definición técnica:** fábrica de conexiones R2DBC, equivalente reactivo de `DataSource`.
- **En palabras sencillas:** de dónde salen las conexiones a la base.
- **Dónde se rompe la comparación:** `create()` devuelve un `Publisher<Connection>`, no una conexión.
- **Ejemplo:** `ConnectionFactories.get("r2dbc:h2:mem:///guias")`.
- **Error típico:** tratarla como un pool síncrono y llamar a `getConnection()` inexistente.

**DatabaseClient**
- **Definición técnica:** abstracción de Spring Data R2DBC para ejecutar SQL y mapear resultados de forma no bloqueante.
- **En palabras sencillas:** el ayudante que arma consultas y devuelve `Flux` o `Mono`.
- **Dónde se rompe la comparación:** no genera SQL por ti ni maneja transacciones automáticamente.
- **Ejemplo:** `db.sql("SELECT ...").map((row, meta) -> ...).all()`.
- **Error típico:** llamar a `block()` para obtener el resultado.

**criterio de decisión**
- **Definición técnica:** conjunto de preguntas medibles (tipo de carga, concurrencia, stack, equipo) que justifican o no el modelo reactivo.
- **En palabras sencillas:** la lista que se responde antes de elegir la tecnología.
- **Dónde se rompe la comparación:** no es una regla fija; cada proyecto tiene restricciones distintas.
- **Ejemplo:** alta concurrencia de E/S con stack reactivo justifica WebFlux; un CRUD simple, no.
- **Error típico:** decidir por benchmark ajeno sin medir el propio caso.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo
Imagina un restaurante. En el modelo clásico, cada mesa tiene un mesero que se queda esperando hasta que la cocina entrega el plato. Si hay cien mesas, hacen falta cien meseros, y la mayoría está esperando. En el modelo reactivo, un mesero atiende muchas mesas: toma el pedido, lo deja en la cocina y sigue con otra mesa; cuando el plato está listo, vuelve.

El event loop es ese mesero. Su ventaja es que no se queda esperando. Su debilidad es que, si una mesa lo retiene (por ejemplo, porque el mesero decide cocinar), todas las demás esperan. Bloquear el event loop es pedirle al mesero que se ponga a cocinar.

Los hilos virtuales son otra solución al mismo problema: en vez de un mesero que atiende muchas mesas, muchos meseros baratos. El código se escribe como el clásico (bloqueante), pero el costo por mesero es mínimo. Para muchas aplicaciones, esa combinación es más simple que el modelo reactivo completo.

##### 2. Definición formal y vocabulario
WebFlux corre sobre Reactor y, por defecto, Netty. El event loop tiene un número de hilos del orden de los núcleos de CPU. Una petición se procesa en uno de esos hilos y no debe bloquearse: si lo hace, el hilo deja de atender las demás.

El trabajo bloqueante se puede mover a otro `Scheduler`:

\[
\text{Mono.fromCallable}(\text{jdbc})\ \big|\
\text{subscribeOn}(\text{Schedulers.boundedElastic})
\]

`boundedElastic` tiene un pool acotado y colas; no es un event loop ni un pool infinito. Los hilos virtuales, en cambio, son hilos del JDK que se bloquean sin ocupar un hilo de plataforma durante la espera.

R2DBC define `ConnectionFactory` y `Connection` como `Publisher`. Spring Data R2DBC agrega `DatabaseClient` para ejecutar SQL:

\[
\text{db.sql}(q).\text{map}(f).\text{all}() \to \text{Flux}(T)
\]

La consulta no se ejecuta hasta la suscripción, igual que todo el resto del modelo.

##### 3. Cómo funciona por dentro, paso a paso
El ejemplo mide tres formas de ejecutar cuatro tareas que tardan 200 ms cada una, casi todo el tiempo esperando (simulan E/S).

En un solo hilo, las tareas se ejecutan una tras otra: unos 800 ms. En `boundedElastic`, se ejecutan en paralelo en varios hilos: unos 200 ms. Con hilos virtuales, también en paralelo: unos 200 ms.

La conclusión no es «reactivo es más rápido». Es que el tiempo dominante es la espera, y la espera se puede solapar. La pregunta es qué mecanismo conviene para solaparla: el event loop, un pool acotado o hilos virtuales.

Después, el ejemplo de R2DBC crea una tabla, inserta dos filas y las consulta. `DatabaseClient.create(cf)` envuelve la `ConnectionFactory`. La cadena encadena `rowsUpdated` con `then` y finalmente `all()` emite cada fila.

```mermaid
flowchart TD
  A["¿Mucha E/S concurrente?"] -->|"no"| B["MVC clásico"]
  A -->|"sí"| C{"¿Stack completo no bloqueante?"}
  C -->|"no"| D["MVC + hilos virtuales"]
  C -->|"sí"| E["WebFlux + R2DBC"]
  D --> F["Medir latencia y estabilidad"]
  E --> F
```

##### 4. Reglas, variantes y casos límite
El event loop no tolera bloqueos, pero tampoco es infinito: un trabajo de CPU largo también lo detiene. Para cálculos pesados se usa `Schedulers.parallel()` o se delega a otro servicio.

`boundedElastic` tiene un límite. Si todas las peticiones lo saturan, se encolan y la latencia sube. Usarlo como solución universal contradice el motivo por el que se eligió WebFlux.

R2DBC no reemplaza a JPA en comodidad. Las relaciones se resuelven con consultas explícitas o `join`, y las transacciones se manejan con `TransactionOperator`. Un equipo acostumbrado a JPA pagará un costo de aprendizaje real.

Los hilos virtuales no son una bala de plata: si el trabajo es de CPU, no ayudan; si hay pools de conexiones limitados, el cuello de botella sigue allí. La decisión correcta depende de dónde está la espera.

Una forma práctica de decidir es medir la proporción de tiempo en espera. Si el 90 % del tiempo de una petición es espera de red o base, solapar esa espera es lo que escala. Si la mayor parte es cálculo, el paralelismo de hilos no aporta y conviene optimizar el algoritmo antes que cambiar el modelo web. Esa medición se hace con un profiler o con temporizadores en los puntos de entrada y salida.

##### 5. Relación con lo que ya sabes y lo que viene
Ya sabes componer `Mono`, `Flux` y llamadas con `WebClient`. Ahora sabes cuándo ese modelo paga su costo y cómo persistir sin bloquear.

El tema siguiente profundiza el backpressure, el mecanismo que evita que un productor rápido desborde a un consumidor lento. Es la pieza que completa el modelo reactivo.

En el trabajo, la decisión entre MVC y WebFlux se documenta con mediciones y se revisa cuando cambia la carga. La tecnología se elige por el problema, no por el currículum.

#### Problema resuelto 13.3
Mide el tiempo de cuatro tareas de E/S en un hilo, en `boundedElastic` y con hilos virtuales. Luego crea una tabla con R2DBC, inserta dos filas y consúltalas.

**Razonamiento:**
1. Simula una tarea de E/S con `Thread.sleep(200)`.
2. Ejecuta cuatro tareas en serie, en `boundedElastic` y con hilos virtuales.
3. Compara los tiempos.
4. Con R2DBC, crea la tabla, inserta y consulta.

```java
// EventLoop.java
package lab;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;
import reactor.core.scheduler.Schedulers;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.Executors;

public class EventLoop {
    static String trabajoPesado(int id) {
        try { Thread.sleep(200); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        return "respuesta-" + id;
    }

    public static void main(String[] args) {
        long t0 = System.currentTimeMillis();
        List<String> bloqueante = Flux.range(1, 4)
                .map(EventLoop::trabajoPesado)
                .collectList().block();
        long msBloqueante = System.currentTimeMillis() - t0;
        Collections.sort(bloqueante);

        long t1 = System.currentTimeMillis();
        List<String> reactivo = Flux.range(1, 4)
                .flatMap(id -> Mono.fromCallable(() -> trabajoPesado(id))
                        .subscribeOn(Schedulers.boundedElastic()))
                .collectList().block();
        long msReactivo = System.currentTimeMillis() - t1;
        Collections.sort(reactivo);

        long t2 = System.currentTimeMillis();
        List<String> virtuales = new ArrayList<>();
        try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
            var tareas = new ArrayList<java.util.concurrent.Callable<String>>();
            for (int i = 1; i <= 4; i++) {
                int id = i;
                tareas.add(() -> trabajoPesado(id));
            }
            for (var futuro : executor.invokeAll(tareas)) {
                virtuales.add(futuro.get());
            }
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
        long msVirtuales = System.currentTimeMillis() - t2;
        Collections.sort(virtuales);

        System.out.println("un solo hilo:    " + bloqueante + " en " + msBloqueante + " ms");
        System.out.println("boundedElastic:  " + reactivo + " en " + msReactivo + " ms");
        System.out.println("hilos virtuales: " + virtuales + " en " + msVirtuales + " ms");
    }
}
```

```bash
mvn -q compile exec:java -Dexec.mainClass=lab.EventLoop
```

```text
un solo hilo:    [respuesta-1, respuesta-2, respuesta-3, respuesta-4] en 856 ms
boundedElastic:  [respuesta-1, respuesta-2, respuesta-3, respuesta-4] en 229 ms
hilos virtuales: [respuesta-1, respuesta-2, respuesta-3, respuesta-4] en 211 ms
```

Los milisegundos exactos varían con la máquina; lo relevante es la proporción: el trabajo solapado tarda cerca de un cuarto de lo que tarda en serie.

```java
// R2dbcDemo.java
package lab;

import io.r2dbc.spi.ConnectionFactories;
import io.r2dbc.spi.ConnectionFactory;
import org.springframework.r2dbc.core.DatabaseClient;

public class R2dbcDemo {
    public static void main(String[] args) {
        ConnectionFactory cf = ConnectionFactories.get("r2dbc:h2:mem:///guias?options=DB_CLOSE_DELAY=-1");
        DatabaseClient db = DatabaseClient.create(cf);
        db.sql("CREATE TABLE guia (id INT PRIMARY KEY, codigo VARCHAR(20))").fetch().rowsUpdated()
          .then(db.sql("INSERT INTO guia VALUES (1, 'G-001'), (2, 'G-002')").fetch().rowsUpdated())
          .thenMany(db.sql("SELECT id, codigo FROM guia ORDER BY id")
                      .map((row, meta) -> row.get("id", Integer.class) + ":" + row.get("codigo", String.class))
                      .all())
          .subscribe(System.out::println);
    }
}
```

```bash
mvn -q compile exec:java -Dexec.mainClass=lab.R2dbcDemo
```

```text
1:G-001
2:G-002
```

**Explicación por partes.**
- Las tres mediciones hacen el mismo trabajo; solo cambia cómo se solapa la espera.
- `boundedElastic` y los hilos virtuales logran el paralelismo; el hilo único no.
- `DatabaseClient.create(cf)` permite ejecutar SQL sin abrir una conexión síncrona.
- `then` encadena la creación y la inserción; `all()` emite las filas de la consulta.

> **Error común.** Concluir que WebFlux es más rápido siempre. En el ejemplo, el tiempo lo dominan las esperas; con trabajo de CPU, el event loop no aporta y puede empeorar la latencia.

> **Error común.** Bloquear el event loop con JDBC. El hilo deja de atender otras peticiones y la ventaja reactiva desaparece; hay que usar R2DBC o desplazar el trabajo.

> **Buena práctica.** Antes de elegir WebFlux, mide la proporción de tiempo en E/S, revisa que las librerías sean no bloqueantes y evalúa si el equipo puede mantener el modelo.

#### Checkpoint 13.3
¿Por qué `boundedElastic` no es la solución a todos los bloqueos?

Respuesta: porque su pool es acotado. Si muchas peticiones lo usan, se encolan y la latencia sube; además, usar un pool bloqueante debajo de WebFlux contradice el motivo por el que se eligió el modelo reactivo. Es una válvula de escape, no un sustituto del stack no bloqueante.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Consultar con R2DBC y mapear filas
`DatabaseClient` permite encadenar DDL, inserción y consulta sin abrir una conexión síncrona. `all()` emite todas las filas; el mapeo recibe la fila y los metadatos.

```java
// R2dbcDemo.java
package lab;

import io.r2dbc.spi.ConnectionFactories;
import io.r2dbc.spi.ConnectionFactory;
import org.springframework.r2dbc.core.DatabaseClient;

public class R2dbcDemo {
    public static void main(String[] args) {
        ConnectionFactory cf = ConnectionFactories.get("r2dbc:h2:mem:///guias?options=DB_CLOSE_DELAY=-1");
        DatabaseClient db = DatabaseClient.create(cf);
        db.sql("CREATE TABLE guia (id INT PRIMARY KEY, codigo VARCHAR(20))").fetch().rowsUpdated()
          .then(db.sql("INSERT INTO guia VALUES (1, 'G-001'), (2, 'G-002')").fetch().rowsUpdated())
          .thenMany(db.sql("SELECT id, codigo FROM guia ORDER BY id")
                      .map((row, meta) -> row.get("id", Integer.class) + ":" + row.get("codigo", String.class))
                      .all())
          .subscribe(System.out::println);
    }
}
```

```bash
mvn -q compile exec:java -Dexec.mainClass=lab.R2dbcDemo
```

```text
1:G-001
2:G-002
```

#### Paso 2 · Parametrizar y pedir una sola fila
`bind` evita concatenar valores en el SQL, y `one()` devuelve un `Mono` con la única fila esperada. Si la consulta no devuelve nada, `one()` completa vacío; si devuelve más de una, emite error.

```java
// R2dbcParam.java
package lab;

import io.r2dbc.spi.ConnectionFactories;
import io.r2dbc.spi.ConnectionFactory;
import org.springframework.r2dbc.core.DatabaseClient;

public class R2dbcParam {
    public static void main(String[] args) {
        ConnectionFactory cf = ConnectionFactories.get("r2dbc:h2:mem:///guias2?options=DB_CLOSE_DELAY=-1");
        DatabaseClient db = DatabaseClient.create(cf);
        db.sql("CREATE TABLE guia (id INT PRIMARY KEY, codigo VARCHAR(20))").fetch().rowsUpdated()
          .then(db.sql("INSERT INTO guia VALUES (1, 'G-001'), (2, 'G-002')").fetch().rowsUpdated())
          .then(db.sql("SELECT codigo FROM guia WHERE id = :id")
                  .bind("id", 2)
                  .map((row, meta) -> row.get("codigo", String.class))
                  .one())
          .subscribe(codigo -> System.out.println("codigo = " + codigo));
    }
}
```

```bash
mvn -q compile exec:java -Dexec.mainClass=lab.R2dbcParam
```

```text
codigo = G-002
```

#### Resumen
- El **event loop** atiende muchas peticiones y no debe bloquearse.
- **boundedElastic** es una válvula de escape acotada, no un pool infinito.
- Los **hilos virtuales** simplifican la concurrencia bloqueante de E/S.
- **R2DBC** es acceso reactivo: `ConnectionFactory` y `Connection` son `Publisher`.
- **DatabaseClient** ejecuta SQL y devuelve `Mono` o `Flux`.
- `one()` espera una fila; `all()` emite muchas.
- El **criterio de decisión** se basa en medir la carga y revisar el stack.

#### Ejercicio verificable 1
Una API tiene 100 peticiones concurrentes, cada una espera 50 ms de base de datos y 5 ms de CPU. ¿Qué modelo conviene explorar primero?

Respuesta esperada: uno no bloqueante (WebFlux + R2DBC) o MVC con hilos virtuales, porque el tiempo dominante es la espera de E/S y hay concurrencia alta. La decisión final se valida midiendo.

#### Ejercicio verificable 2
¿Por qué `DatabaseClient.sql(...)` no ejecuta la consulta al llamarlo?

Respuesta esperada: porque devuelve una descripción perezosa (`Publisher`); la consulta se ejecuta al suscribirse, igual que cualquier cadena de Reactor.

#### Ejercicio verificable 3
¿Qué diferencia hay entre `one()` y `all()`?

Respuesta esperada: `one()` devuelve un `Mono` con la única fila esperada y falla si hay más de una; `all()` devuelve un `Flux` con todas las filas.

#### En el trabajo
La elección entre WebFlux, MVC con hilos virtuales y MVC clásico se documenta con mediciones: proporción de E/S, concurrencia esperada, latencia objetivo y madurez del equipo. Una decisión sin datos es una apuesta.

R2DBC es la pieza que completa el stack reactivo cuando se elige WebFlux. Su costo es real: menos comodidad que JPA, más consultas explícitas y transacciones manuales. El beneficio es no bloquear el hilo que atiende las peticiones.

</details>


### Tema 4: Backpressure real en WebFlux con reactor-test · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- explicar qué es la demanda y por qué el consumidor la controla;
- leer las peticiones que un operador envía al origen;
- limitar la demanda con `limitRate`;
- consumir con `BaseSubscriber` y cancelar a tiempo;
- escribir un test de backpressure con `StepVerifier`.

**Conceptos clave:** backpressure, demanda, StepVerifier, limitRate, BaseSubscriber, prefetch, productor rápido

#### El problema
Un productor que genera datos más rápido de lo que el consumidor procesa desborda memoria o pierde elementos. En un `Flux` infinito, como un stream de eventos o filas de una base, no se puede pedir todo: hay que pedir de a poco.

El backpressure es el mecanismo que permite al consumidor decir cuánto está dispuesto a recibir. No todos los productores lo respetan: un productor que no puede frenar (el tiempo, un sensor) necesita estrategias de descarte o buffer.

El problema práctico es verificarlo. Un test que solo comprueba valores no detecta que la demanda se disparó de golpe. `StepVerifier` permite pedir por tramos y comprobar que la secuencia respeta el ritmo. Este tema enseña a leer la demanda, limitarla y testearla.

#### Glosario del tema

**backpressure**
- **Definición técnica:** control de flujo por el cual el consumidor indica al productor cuántos elementos puede recibir.
- **En palabras sencillas:** el consumidor pide de a poco en vez de recibir todo junto.
- **Dónde se rompe la comparación:** no todos los productores pueden frenar; el tiempo no espera.
- **Ejemplo:** `request(3)` en un `BaseSubscriber`.
- **Error típico:** asumir que un `Flux` infinito se puede consumir sin límite.

**demanda**
- **Definición técnica:** cantidad acumulada de elementos que el consumidor pidió y aún no recibió.
- **En palabras sencillas:** cuántos lugares libres hay en la bandeja del consumidor.
- **Dónde se rompe la comparación:** no es el tamaño del buffer del operador; es una señal del protocolo.
- **Ejemplo:** tras `request(10)` y recibir 4, la demanda pendiente es 6.
- **Error típico:** confundir demanda con cantidad de elementos emitidos.

**StepVerifier**
- **Definición técnica:** API de `reactor-test` que suscribe una secuencia con demanda controlada y verifica señales paso a paso.
- **En palabras sencillas:** un consumidor de prueba que pide lo que el test decide.
- **Dónde se rompe la comparación:** no reemplaza un test de integración; verifica el contrato de la secuencia.
- **Ejemplo:** `StepVerifier.create(flux, 2).expectNext(1, 2).thenRequest(2)...`
- **Error típico:** usar `verifyComplete()` sin haber pedido todos los elementos.

**limitRate**
- **Definición técnica:** operador que traduce la demanda del consumidor en peticiones de tamaño fijo al origen.
- **En palabras sencillas:** un embudo que pide de a tandas.
- **Dónde se rompe la comparación:** no es un buffer infinito; si el consumidor no procesa, la petición se detiene.
- **Ejemplo:** `flux.limitRate(2)` pide 2 elementos por vez.
- **Error típico:** creer que acelera la secuencia; solo cambia el tamaño de las peticiones.

**BaseSubscriber**
- **Definición técnica:** clase abstracta de Reactor que permite personalizar la suscripción, la demanda y la cancelación.
- **En palabras sencillas:** un consumidor hecho a medida.
- **Dónde se rompe la comparación:** no es un `Subscriber` cualquiera; expone hooks con valores por defecto.
- **Ejemplo:** `hookOnSubscribe` con `request(3)` y `hookOnNext` con `cancel()`.
- **Error típico:** no llamar a `request` y quedarse esperando para siempre.

**prefetch**
- **Definición técnica:** cantidad de elementos que un operador solicita por adelantado antes de que el consumidor los pida.
- **En palabras sencillas:** lo que se trae de más para no esperar.
- **Dónde se rompe la comparación:** no es lo mismo que la demanda del consumidor final.
- **Ejemplo:** `limitRate(2)` usa un prefetch de 2.
- **Error típico:** poner un prefetch enorme y perder el beneficio del backpressure.

**productor rápido**
- **Definición técnica:** `Publisher` que emite más rápido de lo que el consumidor puede procesar o que ignora la demanda.
- **En palabras sencillas:** la manguera que no se puede cerrar.
- **Dónde se rompe la comparación:** no siempre es un error del productor; el tiempo o el hardware no pueden frenar.
- **Ejemplo:** `Flux.interval` emite según el reloj, sin importar la demanda.
- **Error típico:** consumir un productor rápido sin estrategia de descarte y acumular memoria.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo
Piensa en una cinta transportadora que entrega cajas a un operario. Si la cinta va más rápido de lo que el operario puede empacar, las cajas se acumulan. La solución no es ampliar el depósito hasta el infinito: es que el operario avise cuántas cajas puede recibir.

En Reactor, el operario es el `Subscriber` y el aviso es `request(n)`. La cinta es el `Publisher`. Cuando el operario pide tres cajas, la cinta entrega tres y espera otro aviso. Ese diálogo es el backpressure.

El problema aparece cuando la cinta no puede frenar: un reloj sigue marcando, un sensor sigue midiendo. Para esos casos existen estrategias: descartar, guardar lo último, agrupar o bloquear al productor. Elegir una depende de si se puede perder dato y de cuánta memoria se tolera.

##### 2. Definición formal y vocabulario
La especificación Reactive Streams define `Subscription.request(long n)` y `cancel()`. La demanda se acumula: varias llamadas a `request` suman, y cada `onNext` resta uno. El productor no debe emitir más de lo pedido.

`limitRate(n)` intercepta la demanda del consumidor y pide al origen en múltiplos de \(n\). Internamente reserva un prefetch y repone cuando se consume el \(75\) %:

\[
\text{request}_{\text{origen}} = n \quad \text{por cada } n \text{ consumidos}
\]

`StepVerifier.create(flux, n)` suscribe con demanda inicial \(n\). `thenRequest(m)` agrega demanda, y `expectNext(...)` comprueba los valores que llegan en ese orden. `verifyComplete()` exige que la secuencia haya terminado.

`BaseSubscriber` es la clase base para consumidores personalizados. Sus hooks (`hookOnSubscribe`, `hookOnNext`, `hookOnError`, `hookOnComplete`) permiten decidir cuándo pedir y cuándo cancelar.

##### 3. Cómo funciona por dentro, paso a paso
El primer bloque del ejemplo encadena `Flux.range(1, 6)` con `doOnRequest` y `limitRate(2)`. Al suscribirse, el consumidor final pide sin límite, pero `limitRate` traduce esa demanda en peticiones de 2 al origen. `doOnRequest` las imprime: cuatro peticiones de 2.

Cuatro peticiones para seis elementos parecen muchas: la primera trae 2, y las siguientes reponen a medida que se consume el 75 % del prefetch. La última petición puede quedar parcialmente sin usar al completarse la secuencia. Lo importante es que nunca se pide todo de golpe.

El segundo bloque usa `BaseSubscriber`. En `hookOnSubscribe` pide 3; en `hookOnNext` imprime cada valor y, al recibir el 3, cancela. El origen no recibe más demanda y deja de emitir: la salida muestra solo `recibido 1`, `2` y `3`.

```mermaid
sequenceDiagram
  participant C as Consumidor
  participant O as Origen
  C->>O: request(3)
  O-->>C: onNext(1)
  O-->>C: onNext(2)
  O-->>C: onNext(3)
  C->>O: cancel()
```

##### 4. Reglas, variantes y casos límite
`limitRate` no es un buffer de seguridad. Si el consumidor tarda en procesar, la demanda no se renueva y el origen se detiene. Eso es lo deseable con un productor que respeta la demanda; con uno que no, el exceso se encola en algún punto.

Para productores que no respetan la demanda (`Flux.interval`, sensores), se aplican estrategias: `onBackpressureDrop` descarta, `onBackpressureLatest` guarda el último, `onBackpressureBuffer` acumula con límite. Cada una cambia qué dato se pierde.

En WebFlux, la demanda la controla el cliente HTTP: si el cliente lee lento, la respuesta se frena. Un `bodyToFlux` con `limitRate` evita cargar toda la respuesta en memoria.

`StepVerifier` con demanda inicial distinta de cero es la única forma de comprobar que la secuencia respeta el ritmo. Un test que solo verifica valores con demanda ilimitada no detecta un productor que ignora el backpressure.

Un detalle que sorprende al principio: la demanda se pide hacia arriba, pero los datos fluyen hacia abajo. Cada operador intermedio puede transformar la demanda: `limitRate` la reduce a tandas, `flatMap` la multiplica por la concurrencia interna, `buffer` la agrupa. Por eso leer las peticiones en el origen es una buena forma de entender qué hace realmente una cadena. Si el origen recibe una petición gigante, algún operador está pidiendo todo; si recibe muchas pequeñas, alguien está limitando.

##### 5. Relación con lo que ya sabes y lo que viene
Ya sabes componer secuencias, llamar servicios y decidir cuándo usar el modelo reactivo. El backpressure cierra el círculo: no basta con no bloquear, hay que controlar el flujo.

Este tema cierra el módulo de WebFlux. El siguiente módulo, GraphQL, cambia el foco del transporte de datos al contrato con el cliente y a la resolución de relaciones.

En el trabajo, el backpressure aparece en streaming de archivos, respuestas grandes de base de datos, eventos y colas. Un servicio que ignora la demanda puede funcionar en pruebas pequeñas y caer con un cliente lento.

#### Problema resuelto 13.4
Observa las peticiones que `limitRate(2)` envía al origen y consume un `Flux` con `BaseSubscriber`, pidiendo 3 elementos y cancelando.

**Razonamiento:**
1. Encadena `doOnRequest` antes de `limitRate` para ver las peticiones al origen.
2. Suscribe con un consumidor que descarta los valores.
3. Crea un `BaseSubscriber` que pida 3 y cancele al recibir el tercero.
4. Lee la salida y explica cuántas peticiones hubo.

```java
// BackpressureDemo.java
package lab;

import reactor.core.publisher.BaseSubscriber;
import reactor.core.publisher.Flux;

public class BackpressureDemo {
    public static void main(String[] args) {
        Flux.range(1, 6)
                .doOnRequest(n -> System.out.println("peticion al origen: " + n))
                .limitRate(2)
                .subscribe();

        Flux.range(1, 10).subscribe(new BaseSubscriber<>() {
            @Override protected void hookOnSubscribe(org.reactivestreams.Subscription s) {
                request(3);
            }
            @Override protected void hookOnNext(Integer v) {
                System.out.println("recibido " + v);
                if (v == 3) cancel();
            }
        });
    }
}
```

```bash
mvn -q compile exec:java -Dexec.mainClass=lab.BackpressureDemo
```

```text
peticion al origen: 2
peticion al origen: 2
peticion al origen: 2
peticion al origen: 2
recibido 1
recibido 2
recibido 3
```

**Explicación por partes.**
- `doOnRequest` está antes de `limitRate`, así que ve las peticiones que el operador envía al origen.
- Las cuatro peticiones de 2 muestran que la demanda se tradujo en tandas, no en una sola petición ilimitada.
- El `BaseSubscriber` pide 3 y cancela al recibir el tercero: no hay más peticiones ni más valores.
- Sin la cancelación, el `Flux` seguiría esperando demanda y el programa no terminaría.

> **Error común.** Suscribirse con `subscribe()` y creer que el backpressure actúa. `subscribe()` pide demanda ilimitada; para controlarla hay que usar un `Subscriber` que pida por tramos.

> **Error común.** Usar `limitRate` con un productor que ignora la demanda y esperar que frene. El operador limita lo que pide; si el productor emite igual, hace falta una estrategia de descarte.

> **Buena práctica.** Prueba el backpressure con `StepVerifier` y demanda inicial pequeña. Es la única forma de detectar que un operador pidió todo de golpe.

#### Checkpoint 13.4
¿Por qué `limitRate(2)` generó cuatro peticiones para seis elementos?

Respuesta: porque pide de a 2 y repone a medida que consume el prefetch. La primera petición trae 2; las siguientes reponen lo consumido, y la última puede quedar parcialmente sin usar al completarse la secuencia. Lo relevante es que nunca pidió los seis de una vez.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Leer la demanda de un operador
Cambia el tamaño de `limitRate` y compara cuántas peticiones recibe el origen. Con `limitRate(1)` hay una petición por elemento; con `limitRate(6)`, una petición inicial grande y una reposición.

```java
// Limites.java
package lab;

import reactor.core.publisher.Flux;

public class Limites {
    public static void main(String[] args) {
        for (int lote : new int[]{1, 3, 6}) {
            System.out.println("limitRate(" + lote + "):");
            Flux.range(1, 6)
                    .doOnRequest(n -> System.out.println("  peticion " + n))
                    .limitRate(lote)
                    .subscribe();
        }
    }
}
```

```bash
mvn -q compile exec:java -Dexec.mainClass=lab.Limites
```

```text
limitRate(1):
  peticion 1
  peticion 1
  peticion 1
  peticion 1
  peticion 1
  peticion 1
  peticion 1
limitRate(3):
  peticion 3
  peticion 3
  peticion 3
limitRate(6):
  peticion 6
  peticion 5
```

#### Paso 2 · Verificar la demanda con StepVerifier
`StepVerifier` con demanda inicial 2 comprueba que la secuencia entrega exactamente lo pedido y nada más hasta el siguiente `thenRequest`.

```java
// BackpressureTest.java
package lab;

import org.junit.jupiter.api.Test;
import reactor.core.publisher.Flux;
import reactor.test.StepVerifier;

class BackpressureTest {
    @Test
    void respetaLaDemanda() {
        StepVerifier.create(Flux.range(1, 5), 2)
                .expectNext(1, 2)
                .thenRequest(2)
                .expectNext(3, 4)
                .thenRequest(1)
                .expectNext(5)
                .verifyComplete();
    }
}
```

```bash
mvn test -Dtest=BackpressureTest
```

```text
[INFO] Tests run: 1, Failures: 0, Errors: 0, Skipped: 0
[INFO] BUILD SUCCESS
```

#### Resumen
- El **backpressure** permite al consumidor controlar el flujo.
- La **demanda** se acumula con `request(n)` y se resta con cada `onNext`.
- **limitRate** pide al origen en tandas de tamaño fijo.
- **BaseSubscriber** permite personalizar demanda y cancelación.
- **StepVerifier** verifica el contrato con demanda controlada.
- Un **productor rápido** que ignora la demanda necesita descarte o buffer.
- El **prefetch** no es la demanda del consumidor final.

#### Ejercicio verificable 1
Si el consumidor hizo `request(10)` y recibió 4 elementos, ¿cuánta demanda queda pendiente?

Respuesta esperada: 6.

#### Ejercicio verificable 2
¿Qué estrategia conviene para un sensor que emite más rápido de lo que se procesa y donde solo importa el último valor?

Respuesta esperada: `onBackpressureLatest`, que guarda el último elemento y descarta los anteriores.

#### Ejercicio verificable 3
¿Por qué un test con `StepVerifier.create(flux)` y sin demanda inicial no detecta un problema de backpressure?

Respuesta esperada: porque la demanda por defecto es ilimitada. Para detectar el problema hay que crear el verificador con una demanda inicial pequeña y pedir por tramos.

#### En el trabajo
El backpressure aparece en cualquier sistema que transfiera datos: streaming de archivos, respuestas grandes de base, eventos, colas y sensores. Un servicio que no lo respeta funciona con datos pequeños y falla con un cliente lento o un volumen grande.

En WebFlux, el control de flujo se hereda del cliente HTTP y de la base. Escribir tests con `StepVerifier` y demanda limitada es la forma de asegurar que la cadena no se rompe al cambiar un operador.

</details>

## Cierre

WebFlux no es «más rápido por defecto»: es un modelo para concurrencia no bloqueante con backpressure. Se justifica cuando hay mucha E/S concurrente, el stack completo es reactivo y el equipo puede mantenerlo. En muchos casos, MVC con hilos virtuales es una alternativa más simple. R2DBC completa el stack reactivo cuando se elige WebFlux, y `reactor-test` permite verificar que la demanda se respeta.

## Checklist

- Distingo `Mono` de `Flux` y sé cuándo se ejecuta una cadena.
- No llamo a `subscribe()` ni a `block()` dentro de un servicio.
- Uso `zip` para llamadas independientes y `flatMap` para dependientes.
- Aplico `timeout` y reintento solo errores transitorios.
- No bloqueo el event loop.
- Decido entre WebFlux, MVC virtual y MVC clásico midiendo.
- Persisto con R2DBC sin esperar lazy loading.
- Verifico el backpressure con `StepVerifier` y demanda limitada.
