# Módulo 4: Manejo de errores

**Objetivo:** usar excepciones en vez de códigos de error, crear excepciones propias del dominio de Reparto, evitar `null` con `Optional` y `Objects.requireNonNull`, cerrar recursos con try-with-resources y escribir mensajes de error que digan qué pasó.

**Fuente:** ideas de Robert C. Martin («Clean Code», capítulo 7) y la documentación oficial de Java 25 (`Optional`, `Objects`, `AutoCloseable`). Probado el 8 de diciembre de 2026 con Java 25 (OpenJDK 25.0.5): cada versión se ejecutó con `java Reparto.java`; las excepciones y sus trazas son las reales (se quitaron de las trazas solo las líneas internas del lanzador de Java).

**Para practicar:** en tu carpeta `reparto`, escribe cada versión en `Reparto.java` y ejecuta `java Reparto.java`. Cuando un ejemplo tenga dos archivos (como `RegistroDeRuta.java`), ponlos en la misma carpeta: desde Java 22, `java Reparto.java` encuentra solo las otras clases.

## Aprende construyendo

### Tema 1: Excepciones en vez de códigos de error · Básico · 15 min

#### Explicación

Un **código de error** es un valor especial (como `-1`) que un método devuelve cuando falla. Quien llama tiene que revisarlo siempre, y si lo olvida el error pasa en silencio. Una **excepción** es un objeto que Java lanza con `throw` y que detiene el flujo normal hasta que alguien la atrapa con `try`/`catch`: no se puede ignorar sin querer.

#### Ejemplos

```animacion
cc04-excepciones
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · El camino feliz
paso: En la última versión, cambia el llamado por `registrarEnvio(3)`.
paso: Ejecuta `java Reparto.java`.
paso: Sale `Envío registrado: 3 kg` y luego `Factura enviada al cliente`: sin error, el `catch` no se ejecuta.
```

### Tema 2: Excepciones propias del dominio · Intermedio · 15 min

#### Explicación

Una **excepción propia del dominio** es una clase que extiende `RuntimeException` y nombra un problema del negocio: `PesoExcedidoException`, `ConductorNoDisponibleException`. Su nombre dice qué pasó y su constructor arma un mensaje con los datos. Quien llama puede atrapar justo ese problema. Se extiende `RuntimeException` (excepción no comprobada) para no obligar a declarar `throws` en cada método, como hace Spring.

#### Ejemplos

```animacion
cc04-propias
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Crear la excepción
paso: Escribe `class PesoExcedidoException extends RuntimeException { }`.
paso: Dentro, agrega un constructor que reciba `String pedido, long kilos, long maximo`.
paso: En el constructor llama a `super(...)` con el mensaje armado: `"El pedido " + pedido + " pesa " + kilos + " kg y el máximo es " + maximo + " kg"`.
paso: Lánzala con `throw new PesoExcedidoException(pedido, kilos, PESO_MAXIMO);`.
```

### Tema 3: No devolver null: Optional · Intermedio · 20 min

#### Explicación

Devolver `null` cuando algo no existe deja una trampa: quien llama usa el resultado y recibe un **NullPointerException** (el error de usar algo que no existe). **Optional** es una caja que puede tener un valor o estar vacía, y el tipo `Optional<Conductor>` avisa que puede no haber conductor. Sus métodos: `map` (transformar si hay valor), `orElse` (valor por defecto) y `orElseThrow` (lanzar una excepción si está vacía).

#### Ejemplos

```animacion
cc04-optional
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · ifPresent e isPresent
paso: Escribe `buscarConductor("C-7").ifPresent(c -> System.out.println("Asignado a " + c.nombre()));`.
paso: Escribe `System.out.println(buscarConductor("C-9").isPresent());`.
paso: Ejecuta `java Reparto.java`. Sale `Asignado a Carlos Rojas` y `false`.
```

### Tema 4: No pasar null: Objects.requireNonNull · Intermedio · 15 min

#### Explicación

Pasar `null` a un método o constructor crea un objeto incompleto que falla después, lejos de donde nació el problema. `Objects.requireNonNull(valor, "mensaje")` lanza el error en el mismo momento, con tu mensaje. En un record se pone en el **constructor compacto**: el bloque `Entrega { ... }` que se ejecuta antes de guardar los campos.

#### Ejemplos

```animacion
cc04-no-pasar-null
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · El otro campo
paso: Crea la entrega con `new Entrega(null, "Calle 26 # 68-35")`.
paso: Ejecuta `java Reparto.java`.
paso: Sale `java.lang.NullPointerException: El pedido es obligatorio`, en la línea de `new Entrega`.
```

### Tema 5: try-with-resources · Intermedio · 15 min

#### Explicación

Un **recurso** es algo que se abre y se debe cerrar: un archivo, una conexión a la base de datos. Si ocurre un error antes de `close()`, queda abierto. **try-with-resources** (`try (Recurso r = ...) { }`) cierra solo, al salir del bloque, haya error o no. Sirve con cualquier clase que implemente la interfaz `AutoCloseable`.

#### Ejemplos

```animacion
cc04-try-with-resources
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Escribir un archivo de verdad
paso: Importa `java.io.BufferedWriter`, `java.io.IOException`, `java.nio.file.Files` y `java.nio.file.Path`.
paso: Agrega `throws IOException` a `main`.
paso: Escribe `Path archivo = Path.of("entregas.txt");`.
paso: Abre el escritor en el try: `try (BufferedWriter escritor = Files.newBufferedWriter(archivo)) { escritor.write("P-104 entregado"); }`.
paso: Después del bloque, escribe `System.out.println(Files.readString(archivo));`.
paso: Ejecuta `java Reparto.java`. Sale `P-104 entregado`, y el archivo `entregas.txt` quedó cerrado y guardado.
```

### Tema 6: Mensajes de error útiles · Básico · 10 min

#### Explicación

Un **mensaje de error útil** responde tres cosas: qué se intentó, con qué datos y por qué no se pudo. «Error» no responde ninguna. Cuando atrapas un error técnico (como `NumberFormatException`) para lanzar uno con contexto, pasa el original como **causa** (el último argumento del constructor): la traza muestra los dos, unidos por `Caused by`.

#### Ejemplos

```animacion
cc04-mensajes
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Revisar un mensaje
paso: Lee el mensaje `No se puede asignar P-104 a C-7: ya tiene 12 entregas (máximo 12)`.
paso: Qué se intentó: asignar. Con qué datos: P-104 y C-7.
paso: Por qué no se pudo: ya tiene 12 entregas y el máximo es 12. Quien lo lee no necesita abrir el código.
```

### Tema 7: El error más común: el catch vacío · Básico · 10 min

#### Explicación

Un **catch vacío** atrapa la excepción y no hace nada: el error desaparece y el programa sigue con datos equivocados. `e.printStackTrace()` solo muestra el error, pero tampoco lo maneja. Atrapa una excepción solo si sabes qué hacer con ella; si no, déjala subir o vuelve a lanzarla con contexto.

#### Ejemplos

```animacion
cc04-catch-vacio
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Buscar catch vacíos
paso: En tu editor, busca en toda la carpeta (Ctrl+Shift+F) el texto `catch (`.
paso: Abre cada resultado y mira si el bloque está vacío o solo tiene `printStackTrace`.
paso: Decide en cada uno: manejar el error de verdad, o lanzar una excepción con contexto.
```
