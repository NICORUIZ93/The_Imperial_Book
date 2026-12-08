# Módulo 11: Adaptadores

**Objetivo:** escribir los adaptadores del servicio de pedidos con Spring: el controlador REST con sus DTOs, el adaptador de persistencia con Spring Data JPA y H2, el adaptador que llama a un servicio externo con RestClient y el adaptador falso en memoria para las pruebas.

**Fuente:** ideas de Alistair Cockburn («Hexagonal Architecture») y Tom Hombergs («Get Your Hands Dirty on Clean Architecture»: adaptadores web y de persistencia), y documentación oficial de Spring Boot 4.2 y Spring Framework 7.1 (Spring Web MVC, Spring Data JPA, RestClient, ProblemDetail). Probado el 8 de diciembre de 2026 con Java 25, Spring Boot 4.2.0 y Gradle 9.2.1: respuestas reales con `curl` contra `./gradlew bootRun`, el SQL real que escribe Hibernate 7.4 en H2 2.5, el mensaje real que recibe un servicio externo de prueba y las pruebas del módulo `application`.

Para practicar: el proyecto `reparto` con los módulos `domain`, `application` y `adapters` (cómo crearlo y unirlo se explica en el capítulo 12; puedes leerlo primero). Estos archivos van en `adapters/src/main/java/co/reparto/pedidos/adapter/…`, y el adaptador falso en `application/src/test/java/…`.

## Aprende construyendo

### Tema 1: Adaptador web con Spring Web (@RestController) · Básico · 20 min

#### Explicación

Un **adaptador de entrada** traduce algo de afuera en una llamada a un puerto de entrada. El adaptador web traduce HTTP: `@RestController` le dice a Spring que la clase atiende peticiones y responde JSON, `@RequestMapping("/pedidos")` fija la ruta base y `@PostMapping`, `@GetMapping` o `@PutMapping` eligen el método HTTP.

El controlador recibe los puertos de entrada por el constructor y hace tres cosas por método: leer la petición, llamar al caso de uso y armar la respuesta. No tiene reglas del negocio ni SQL.

#### Ejemplos

```animacion
cc11-adaptador-web
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Leer datos de la ruta
paso: En `@GetMapping("/{id}")`, la parte `{id}` es una variable de la ruta.
paso: `@PathVariable String id` la recibe como texto.
paso: `PedidoId.de(id)` la convierte al tipo del dominio antes de llamar al caso de uso.
```

```pasos
titulo: Ejemplo 2 · Elegir el código de respuesta
paso: Por defecto, Spring responde 200 OK.
paso: `@ResponseStatus(HttpStatus.CREATED)` sobre el método de creación cambia la respuesta a 201.
paso: Con `curl -i` se ve la primera línea: `HTTP/1.1 201`.
```

### Tema 2: DTOs y mapeo en el adaptador web · Básico · 15 min

#### Explicación

Un **DTO** (Data Transfer Object, objeto de transferencia de datos) es una clase que solo describe la forma de los datos que viajan por la red. `CrearPedidoRequest` es el JSON que entra y `PedidoResponse` el que sale; son records.

El **mapeo** es copiar datos de un objeto a otro: del DTO al comando, y del dominio a la respuesta. Hacerlo en el adaptador permite que el JSON cambie sin tocar el dominio, y que el dominio cambie sin romper a quien usa la API.

#### Ejemplos

```animacion
cc11-dtos
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · El nombre del campo es el nombre en el JSON
paso: El record `CrearPedidoRequest(String cliente, String calle, String ciudad, int pesoKg)` espera las claves `cliente`, `calle`, `ciudad` y `pesoKg`.
paso: Envía el JSON con `"peso":2` en vez de `"pesoKg":2`.
paso: La respuesta es `"status":400,"error":"Bad Request"`: falta `pesoKg` y un `int` no puede quedar vacío.
paso: El log de Spring dice la causa: ``Cannot map `null` into type `int` ``. Jackson 3, el que trae Spring Boot 4.2, rechaza por defecto un número primitivo que no llegó.
```

```pasos
titulo: Ejemplo 2 · Un método desde en vez de una clase mapeadora
paso: `PedidoResponse.desde(pedido)` está dentro del mismo record de respuesta.
paso: Es un método `static` de paquete: solo lo usa el controlador.
paso: No hace falta una clase `PedidoMapper` aparte para copiar siete campos. En el capítulo 14 verás cuándo sí.
```

### Tema 3: Excepciones del dominio a HTTP (@RestControllerAdvice y ProblemDetail) · Intermedio · 15 min

#### Explicación

El dominio lanza `ReglaDeNegocioException` y `PedidoNoEncontradoException`, pero no sabe de códigos HTTP. Esa traducción es trabajo del adaptador web.

`@RestControllerAdvice` marca una clase que atiende excepciones de todos los controladores. Cada método con `@ExceptionHandler(Tipo.class)` recibe la excepción y devuelve la respuesta. **ProblemDetail** es la clase de Spring para el formato estándar de errores HTTP (RFC 9457): un JSON con `status`, `title` y `detail`, y el tipo `application/problem+json`.

#### Ejemplos

```animacion
cc11-errores-http
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Qué código para cada excepción
paso: Una regla del negocio rota (peso, estado): 422, «no se puede procesar este contenido».
paso: Un pedido que no existe: 404.
paso: Cualquier otra excepción: Spring responde 500 por su cuenta. No la atrapes para disimularla; arregla el error.
```

```pasos
titulo: Ejemplo 2 · El nombre nuevo de 422 en Spring 7
paso: En Spring Framework 7, la constante es `HttpStatus.UNPROCESSABLE_CONTENT`.
paso: El nombre viejo, `UNPROCESSABLE_ENTITY`, sigue existiendo pero está marcado como obsoleto.
paso: Por eso la respuesta dice `"title":"Unprocessable Content"`.
```

### Tema 4: Adaptador de persistencia con Spring Data JPA · Intermedio · 20 min

#### Explicación

Un **adaptador de salida** cumple un puerto de salida con una tecnología. El de persistencia cumple `PedidoRepository` con **Spring Data JPA**, que guarda objetos Java en una base de datos relacional y escribe el SQL por ti.

Necesita dos piezas propias del adaptador: una **entidad JPA** (`@Entity`), que describe la tabla, y un **repositorio de Spring Data**, una interfaz que extiende `JpaRepository` y trae `save` y `findById` listos. **H2** es una base de datos que corre dentro del mismo programa; sin configurar nada, Spring Boot la crea en memoria al arrancar y la borra al apagar.

#### Ejemplos

```animacion
cc11-persistencia-jpa
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Por qué un select antes del insert
paso: Mira el SQL: antes del `insert into pedidos` aparece un `select … where pje1_0.id=?`.
paso: El id lo pone el dominio (`PedidoId.nuevo()`), así que `save` no sabe si el pedido es nuevo o viejo.
paso: Spring Data pregunta primero si existe: si no existe lo inserta; si existe lo actualiza. Así sirve el mismo `guardar` para crear y para cambiar el estado.
```

```pasos
titulo: Ejemplo 2 · La tabla la crea Hibernate
paso: Con H2 en memoria, Spring Boot le pide a Hibernate crear las tablas al arrancar.
paso: El nombre de la tabla sale de `@Table(name = "pedidos")` y las columnas, de los campos (`pesoKg` se vuelve `peso_kg`).
paso: Con una base de datos real (PostgreSQL) las tablas se crean con migraciones, por ejemplo con Flyway.
```

### Tema 5: Entidades JPA separadas del dominio y su mapeo · Intermedio · 20 min

#### Explicación

`PedidoJpaEntity` y `Pedido` son clases distintas a propósito. La entidad JPA necesita un constructor vacío, campos que JPA pueda llenar y anotaciones; el `Pedido` del dominio tiene constructor privado, reglas y ninguna anotación.

El adaptador `PedidoPersistenceAdapter` hace el **mapeo** en los dos sentidos: `aEntidad` al guardar y `aDominio` al leer (con `Pedido.reconstruir`). Todo el paquete es **de paquete** (sin `public`): desde afuera solo se ve el puerto `PedidoRepository`.

#### Ejemplos

```animacion
cc11-mapeo-jpa
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · La tabla y el dominio no tienen la misma forma
paso: En el dominio, el destino es un solo objeto: `Direccion destino`.
paso: En la tabla son dos columnas: `calle varchar(255)` y `ciudad varchar(255)`, como se ve en el `create table` de Hibernate.
paso: `@Enumerated(EnumType.STRING)` guarda el nombre del estado (`'CREADO'`), no su posición (0, 1, 2); en H2 la columna queda `estado enum ('ASIGNADO','CREADO','ENTREGADO')`. Esas decisiones son de la tabla y viven solo en el adaptador.
```

```pasos
titulo: Ejemplo 2 · Por qué flush y clear en la prueba
paso: JPA guarda en memoria lo que ya leyó o guardó (su caché de primer nivel).
paso: Sin `em.clear()`, `buscar` devolvería el objeto de esa caché y no pasaría por la base de datos.
paso: `em.flush()` manda el `insert`; `em.clear()` vacía la caché. Así la prueba lee de verdad desde H2 y comprueba `aDominio`.
```

### Tema 6: Adaptador de un servicio externo con RestClient · Intermedio · 20 min

#### Explicación

**RestClient** es el cliente HTTP de Spring Framework para llamar a otros servicios: `post()`, `uri(…)`, `body(…)` y `retrieve()` se encadenan y se leen como una frase. Convierte el objeto del `body` a JSON con Jackson.

`NotificadorRestClient` cumple el puerto `Notificador` llamando a un servicio de mensajes externo. La URL no está escrita en el adaptador: llega en el `RestClient` que le pasa la configuración, a partir de la propiedad `reparto.notificaciones.url`.

#### Ejemplos

```animacion
cc11-restclient
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Pasar la URL al arrancar
paso: Ejecuta `./gradlew bootRun --args='--reparto.notificaciones.url=http://localhost:9099'`.
paso: Todo lo que va después de `--` en `--args` es una propiedad de Spring, igual que si estuviera en `application.properties`.
paso: Sin esa propiedad, `PedidoConfig` enchufa `NotificadorEnConsola` y el aviso sale en el log como `Aviso para Ana Gómez: …`.
```

```pasos
titulo: Ejemplo 2 · Si el servicio externo falla
paso: Si el servicio de mensajes responde 500, `retrieve()` lanza `HttpServerErrorException`.
paso: Esa excepción es del adaptador: no la atrapes en el dominio.
paso: Decide en el adaptador qué hacer (reintentar, registrar en el log, ignorar el aviso) según lo que pida Reparto.
```

### Tema 7: Adaptador falso en memoria para pruebas · Básico · 15 min

#### Explicación

Un **adaptador falso** (fake) cumple el puerto de verdad, pero de la forma más simple posible: `PedidoRepositoryEnMemoria` guarda en un `HashMap` y `NotificadorFalso` anota los avisos en una lista. No es un mock: tiene comportamiento real, solo que sin tecnología.

Va en `src/test`, junto a las pruebas del servicio. Con él, el caso de uso completo se prueba sin Spring, sin base de datos y sin red, y la prueba puede revisar qué quedó guardado y qué avisos salieron.

#### Ejemplos

```animacion
cc11-adaptador-falso
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Agregar ayudas solo para la prueba
paso: El falso puede tener métodos que el puerto no tiene, como `int cantidad()`.
paso: La prueba los usa para revisar: `assertThat(repositorio.cantidad()).isEqualTo(1);`.
paso: El servicio no los ve, porque solo conoce la interfaz `PedidoRepository`.
```
