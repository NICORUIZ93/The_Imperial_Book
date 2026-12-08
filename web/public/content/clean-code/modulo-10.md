# Módulo 10: Puertos

**Objetivo:** definir los puertos de entrada (casos de uso con comandos y resultados) y los puertos de salida (repositorio y notificador) del servicio de pedidos, escribir el servicio de aplicación que los une y comprobar la regla de dependencias con el compilador.

**Fuente:** ideas de Alistair Cockburn («Hexagonal Architecture»), Robert C. Martin («Clean Architecture»: la regla de dependencias) y Tom Hombergs («Get Your Hands Dirty on Clean Architecture»: casos de uso, comandos y puertos), y documentación oficial de Spring Boot 4.2. Probado el 8 de diciembre de 2026 con Java 25: cada ejemplo con `java Main.java` (varios archivos en la misma carpeta) y la regla de dependencias con `javac`.

Para practicar: usa la carpeta del capítulo 9 (con `Pedido.java`, `Dinero.java` y los demás) y agrega los archivos de cada ejemplo; luego ejecuta `java Main.java`. En el proyecto de Spring (capítulo 12) estos archivos van en el módulo `application`, paquetes `application.port.in`, `application.port.out` y `application.service`.

## Aprende construyendo

### Tema 1: Puertos de entrada (casos de uso) · Básico · 15 min

#### Explicación

Un **caso de uso** (use case) es una cosa que un usuario puede pedirle a la aplicación: crear un pedido, asignar un conductor, marcar un pedido como entregado. Un **puerto de entrada** es una interfaz de Java con un caso de uso: `CrearPedidoUseCase` tiene un solo método, `crear`.

Quien llama (un controlador web, una prueba, una tarea programada) depende de esa interfaz y no de la clase que la implementa. Una interfaz por caso de uso hace que cada llamador vea solo lo que necesita.

#### Ejemplos

```animacion
cc10-puerto-entrada
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Los cuatro puertos de entrada de Reparto
paso: `CrearPedidoUseCase` con `PedidoCreado crear(CrearPedidoCommand comando)`.
paso: `AsignarConductorUseCase` con `void asignar(AsignarConductorCommand comando)`.
paso: `MarcarEntregadoUseCase` con `void marcarEntregado(PedidoId id)`.
paso: `ConsultarPedidoUseCase` con `Pedido consultar(PedidoId id)`. Cuatro interfaces pequeñas, una por cosa que se le pide a Reparto.
```

```pasos
titulo: Ejemplo 2 · El nombre dice el negocio
paso: Nombra el puerto con lo que hace el usuario: `MarcarEntregadoUseCase`, no `PedidoManager` ni `PedidoHelper`.
paso: Si alguien lee la carpeta `port/in`, sabe qué hace la aplicación sin abrir ningún archivo.
```

### Tema 2: Comandos y resultados (Command y Result) · Básico · 15 min

#### Explicación

Un **comando** (command) es un objeto con los datos que necesita un caso de uso: `CrearPedidoCommand(cliente, calle, ciudad, pesoKg)`. Un **resultado** es lo que el caso de uso responde: `PedidoCreado(id, tarifa)`. Los dos son records.

Con ellos, la firma del caso de uso queda estable: si mañana el pedido necesita un teléfono, se agrega un campo al comando y el método `crear` sigue igual. Además, el comando no tiene nada de HTTP ni de JSON: lo puede armar un controlador, una prueba o un archivo CSV.

#### Ejemplos

```animacion
cc10-comando-resultado
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Comando con un id
paso: Asignar un conductor necesita dos datos: qué pedido y quién lo lleva.
paso: El comando es `record AsignarConductorCommand(PedidoId pedidoId, String conductor)`.
paso: Usa `PedidoId` y no `String`: el comando ya trae el tipo del dominio.
```

```pasos
titulo: Ejemplo 2 · Cuándo no hace falta un comando
paso: `marcarEntregado` solo necesita el id.
paso: Un record con un único campo no aporta nada: el puerto recibe `PedidoId id` directamente.
paso: Crea un comando cuando hay dos o más datos, o cuando esperas que crezca.
```

### Tema 3: Puertos de salida: el repositorio · Intermedio · 15 min

#### Explicación

Un **puerto de salida** es una interfaz que la aplicación define para pedir algo al mundo de afuera. `PedidoRepository` dice «necesito guardar y buscar pedidos» con dos métodos: `guardar(Pedido)` y `buscar(PedidoId)`, que devuelve un `Optional`.

La interfaz vive en la aplicación (`application.port.out`), no en el adaptador. Por eso la aplicación no depende de la base de datos: es la base de datos la que tendrá que cumplir esta interfaz. A eso se le llama **inversión de dependencias** (dependency inversion).

#### Ejemplos

```animacion
cc10-puerto-repositorio
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Solo lo que la aplicación necesita
paso: Spring Data trae `findAll`, `count`, `deleteAll` y muchos métodos más.
paso: El puerto tiene solo dos, porque los casos de uso solo usan dos.
paso: Si un caso de uso nuevo necesita listar pedidos, agregas `List<Pedido> pendientes()` al puerto en ese momento.
```

### Tema 4: Puertos de salida: el notificador · Intermedio · 15 min

#### Explicación

`Notificador` es el segundo puerto de salida: «avísale al cliente este mensaje». La aplicación no sabe si el aviso sale por SMS, por correo o por un servicio externo de mensajes; eso lo decide el adaptador que se conecte.

Así, cambiar de proveedor de mensajes es escribir un adaptador nuevo, sin tocar el servicio. Y en las pruebas se usa un adaptador falso que solo anota los avisos.

#### Ejemplos

```animacion
cc10-puerto-notificador
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Tres adaptadores para el mismo puerto
paso: `NotificadorConsola` escribe en la terminal: para trabajar en tu computador.
paso: `NotificadorRestClient` llama por HTTP a un servicio de mensajes: para producción (capítulo 11).
paso: `NotificadorFalso` guarda los avisos en una lista: para las pruebas (capítulo 13).
```

### Tema 5: Servicios de aplicación (application services) · Intermedio · 20 min

#### Explicación

Un **servicio de aplicación** es la clase que implementa los puertos de entrada. Su trabajo es coordinar: buscar el pedido por el puerto de salida, pedirle al dominio que cambie, guardar y avisar. No contiene reglas del negocio: esas están en `Pedido`.

`PedidoService` recibe sus puertos de salida por el **constructor**. No hace `new` de ningún adaptador y no tiene anotaciones de Spring: quién le pasa los adaptadores se decide afuera (en `main`, en una prueba o en la configuración de Spring del capítulo 12).

#### Ejemplos

```animacion
cc10-servicio-aplicacion
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Dónde va cada línea
paso: «Si el pedido no existe, error 404»: el servicio lanza `PedidoNoEncontradoException`; el 404 lo decide el adaptador web.
paso: «Solo se entrega un pedido asignado»: es regla del negocio, va en `Pedido.marcarEntregado()`.
paso: «Después de entregar, avisar al cliente»: es coordinación entre pasos, va en el servicio.
```

```pasos
titulo: Ejemplo 2 · Un servicio para varios casos de uso
paso: `PedidoService` implementa los cuatro puertos de entrada a la vez.
paso: Es válido mientras la clase sea corta; si crece mucho, se parte en `CrearPedidoService`, `EntregaService` y así.
paso: Los llamadores no notan el cambio, porque dependen de las interfaces.
```

### Tema 6: La regla de dependencias (Dependency Rule) · Intermedio · 20 min

#### Explicación

La **regla de dependencias** dice que el código solo puede depender de lo que está más adentro. Los adaptadores dependen de la aplicación, la aplicación depende del dominio, y el dominio no depende de nadie. Ninguna flecha sale del centro.

Una forma práctica de comprobarlo: el dominio tiene que compilar solo, sin ningún otro archivo del proyecto. Si un `import` del dominio apunta a la aplicación o a un adaptador, la regla está rota.

```mermaid
flowchart LR
  A["Adaptadores<br/>web, JPA, RestClient"] --> P["Aplicación<br/>puertos y servicio"]
  P --> D["Dominio<br/>Pedido, Dinero, Direccion"]
  A --> D
```

#### Ejemplos

```animacion
cc10-regla-dependencias
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Revisar los import
paso: Abre cada archivo del dominio y lee solo las líneas `import`.
paso: Solo pueden aparecer `java.` y el propio paquete `co.reparto.pedidos.domain`.
paso: Un `import org.springframework…` o `import co.reparto.pedidos.application…` en el dominio rompe la regla. En el capítulo 12 el compilador lo vigila solo, y en el 13 lo vigila ArchUnit.
```
