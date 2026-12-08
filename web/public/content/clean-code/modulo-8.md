# Módulo 8: El problema: el controlador que lo hace todo

**Objetivo:** reconocer un controlador de Spring que mezcla validación, reglas del negocio, SQL y HTTP; explicar por qué cuesta cambiarlo y probarlo, y entender la idea de puertos y adaptadores que lo resuelve.

**Fuente:** ideas de Robert C. Martin («Clean Architecture»), Alistair Cockburn («Hexagonal Architecture») y Tom Hombergs («Get Your Hands Dirty on Clean Architecture»), y documentación oficial de Spring Boot 4.2. Probado el 8 de diciembre de 2026 con Java 25 y Spring Boot 4.2.0 (Gradle 9.2.1): el controlador gordo con H2 y sus respuestas reales con `curl`, el tiempo real de su prueba con `@SpringBootTest`, y los ejemplos de Java puro con `java Archivo.java`.

Para practicar: los ejemplos de Java puro van en un archivo suelto (por ejemplo `Tarifas.java`) y se ejecutan con `java Tarifas.java`. El controlador gordo es un proyecto de Spring Boot con Web, JPA y H2; cómo crearlo se explica en el capítulo 12, tema 1.

## Aprende construyendo

### Tema 1: El controlador que lo hace todo · Básico · 15 min

#### Explicación

Un **controlador** (controller) es la clase de Spring que recibe las peticiones HTTP. Lo normal al empezar es meter todo ahí: leer el JSON, validarlo, aplicar las **reglas del negocio** (qué se permite y cuánto cuesta), escribir el SQL y armar la respuesta. Funciona, y por eso se hace tanto. El problema aparece después, cuando hay que cambiar algo.

En Reparto, crear un pedido tiene cuatro trabajos distintos: validar los datos, aplicar las reglas (máximo 50 kg; tarifa de $6.000 más $1.500 por kilo), guardar en la base de datos y responder por HTTP. En este controlador los cuatro viven en el mismo método.

#### Ejemplos

```animacion
cc08-controlador-gordo
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Contar los trabajos de un método
paso: Abre el método `crear` del controlador y busca los comentarios `// 1.` a `// 4.`.
paso: Escribe al lado de cada bloque qué lo haría cambiar: un campo nuevo en el JSON, una tarifa nueva, otra base de datos, otro código HTTP.
paso: Son cuatro motivos de cambio distintos en un mismo método. Cada cambio obliga a leer y arriesgar los otros tres.
```

```pasos
titulo: Ejemplo 2 · Un dato con otro tipo rompe todo
paso: Envía el peso como texto: `"pesoKg":"2"` en vez de `"pesoKg":2`.
paso: La línea `int pesoKg = (Integer) body.get("pesoKg");` lanza `ClassCastException`, porque el `Map` trae un `String`.
paso: El cliente recibe `"status":500,"error":"Internal Server Error"`, sin decirle qué hizo mal. La validación quedó revuelta con todo lo demás y nadie la vio.
```

### Tema 2: Por qué duele cambiarlo y probarlo · Básico · 15 min

#### Explicación

Una **prueba unitaria** (unit test) revisa una pieza pequeña de código en milisegundos. Pero si la regla «máximo 50 kg» vive dentro del controlador, no hay forma de llamarla sola: hay que levantar Spring, la base de datos y una petición HTTP de mentira. Esa prueba es lenta y se rompe por motivos que no tienen nada que ver con la regla.

Lo mismo pasa al cambiar: pasar de `JdbcClient` a JPA obliga a tocar el archivo donde está la tarifa. Cada cambio técnico pone en riesgo el negocio.

#### Ejemplos

```animacion
cc08-probar-duele
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Leer cuánto tarda cada prueba
paso: Ejecuta `./gradlew test` en el proyecto.
paso: Abre `build/test-results/test/` y busca el archivo XML de la prueba.
paso: El atributo `time` dice los segundos de cada prueba: `time="2.9"` para revisar un `if`.
```

```pasos
titulo: Ejemplo 2 · Qué arranca @SpringBootTest
paso: Mira la salida completa de la prueba gorda: al final aparecen `HikariPool-1 - Shutdown completed.` y `Closing JPA EntityManagerFactory`.
paso: Se cierran porque se habían abierto: el pool de conexiones y JPA arrancaron solo para revisar el peso de un pedido.
paso: Si la base de datos o la configuración fallan, falla también la prueba de la regla, aunque la regla esté bien.
```

### Tema 3: Acoplamiento y cohesión · Básico · 15 min

#### Explicación

El **acoplamiento** (coupling) mide cuánto depende una clase de otra: si para usar A necesitas que B exista y funcione, están acopladas. La **cohesión** (cohesion) mide qué tan relacionado está lo que hay dentro de una clase: alta cohesión es que todo hable de lo mismo.

El código fácil de cambiar tiene **bajo acoplamiento y alta cohesión**. El controlador gordo es lo contrario: depende del JSON, de la base de datos y de HTTP, y mezcla cuatro temas en un método.

#### Ejemplos

```animacion
cc08-acoplamiento
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · La pregunta del acoplamiento
paso: Toma una clase y pregunta: ¿qué tiene que existir para que yo pueda llamar a este método?
paso: Para `CalculadoraTarifa` con `new BaseDeDatosMySql()` adentro, la respuesta es «un MySQL encendido».
paso: Para la versión que recibe `precioPorKilo` en el constructor, la respuesta es «un número». Ese es el acoplamiento bajo.
```

```pasos
titulo: Ejemplo 2 · La pregunta de la cohesión
paso: Lista los métodos de la clase: `calcular` y `conRecargoNocturno`.
paso: Pregunta si todos hablan del mismo tema. Los dos hablan de tarifas: cohesión alta.
paso: Si alguien agrega `enviarSms`, la respuesta cambia: ese método va en otra clase.
```

### Tema 4: Arquitectura en capas (layered architecture) · Intermedio · 20 min

#### Explicación

La **arquitectura en capas** reparte el código en web, negocio y datos, y cada capa solo llama a la de abajo. Es el arreglo más común en Spring (`@Controller`, `@Service`, `@Repository`) y ya mejora mucho al controlador gordo.

Su límite está en la dirección de la flecha: el negocio depende de la capa de datos. Si la capa de datos cambia, el negocio se rompe, y para probar el negocio necesitas la capa de datos. Lo más importante (las reglas) depende de lo más cambiante (la base de datos).

```mermaid
flowchart TD
  W["Capa web<br/>PedidoController"] --> N["Capa de negocio<br/>PedidoService"]
  N --> D["Capa de datos<br/>PedidoRepositoryJdbc"]
  D --> BD[("Base de datos")]
```

#### Ejemplos

```animacion
cc08-capas
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Seguir la flecha
paso: En `PedidoService`, busca el tipo del campo: `private final PedidoRepositoryJdbc repositorio;`.
paso: Es una clase concreta de la capa de datos, con JDBC en el nombre.
paso: El negocio conoce cómo se guardan los pedidos. En el capítulo 10 esa flecha se invierte con una interfaz.
```

```pasos
titulo: Ejemplo 2 · La pista de JPA
paso: En muchos proyectos en capas, la clase `Pedido` del negocio lleva `@Entity` y `@Table`.
paso: Eso significa que la forma de la tabla decide la forma del negocio.
paso: El capítulo 11 separa las dos: `Pedido` (dominio) y `PedidoJpaEntity` (tabla).
```

### Tema 5: Puertos y adaptadores (Alistair Cockburn) · Intermedio · 20 min

#### Explicación

Alistair Cockburn propuso en 2005 la **arquitectura hexagonal**, también llamada **puertos y adaptadores** (ports and adapters). En el centro está la aplicación con sus reglas. Un **puerto** (port) es una interfaz que el centro define para hablar con el mundo. Un **adaptador** (adapter) es la clase que conecta ese puerto con una tecnología concreta: HTTP, una base de datos, un servicio de SMS.

Hay dos tipos. Los **puertos de entrada** dicen qué se le puede pedir a la aplicación (crear un pedido); los usa, por ejemplo, el controlador web. Los **puertos de salida** dicen qué necesita la aplicación de afuera (guardar, avisar); los cumplen los adaptadores de base de datos o de mensajes. El hexágono es solo un dibujo: no importa que tenga seis lados.

```mermaid
flowchart LR
  subgraph Afuera_entrada["Adaptadores de entrada"]
    WEB["Controlador REST"]
    PRU["Prueba JUnit"]
  end
  subgraph Hexagono["Aplicación (el hexágono)"]
    PE(["Puerto de entrada<br/>CrearPedidoUseCase"])
    NU["Dominio y casos de uso"]
    PS(["Puerto de salida<br/>PedidoRepository, Notificador"])
    PE --> NU --> PS
  end
  subgraph Afuera_salida["Adaptadores de salida"]
    JPA["JPA + base de datos"]
    SMS["Servicio de mensajes"]
    MEM["Repositorio en memoria"]
  end
  WEB --> PE
  PRU --> PE
  JPA -.->|implementa| PS
  SMS -.->|implementa| PS
  MEM -.->|implementa| PS
```

#### Ejemplos

```animacion
cc08-puertos-adaptadores
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Nombrar las piezas
paso: En `Entregas.java`, la interfaz `Notificador` es el puerto: dice «necesito avisar» sin decir cómo.
paso: `ServicioEntregas` es el núcleo: solo conoce la interfaz.
paso: `NotificadorConsola`, `NotificadorSms` y `NotificadorFalso` son adaptadores: cada uno cumple el puerto con una tecnología distinta.
```

```pasos
titulo: Ejemplo 2 · Quién elige el adaptador
paso: Mira `main`: ahí se escribe `new ServicioEntregas(new NotificadorSms("300 123 4567"))`.
paso: El núcleo nunca hace `new` de un adaptador: lo recibe.
paso: En Spring, ese `main` lo hace una clase `@Configuration` (capítulo 12). En las pruebas lo haces tú con el adaptador falso (capítulo 13).
```
