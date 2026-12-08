# Módulo 9: El dominio en Java puro

**Objetivo:** escribir el corazón del servicio de pedidos de Reparto sin Spring: entidades, objetos de valor con records, reglas que se cuidan solas, excepciones propias y pruebas que corren en milisegundos.

**Fuente:** ideas de Robert C. Martin («Clean Architecture»), Eric Evans y Tom Hombergs («Get Your Hands Dirty on Clean Architecture») sobre el modelo de dominio, y documentación oficial de Spring Boot 4.2. Probado el 8 de diciembre de 2026 con Java 25 y Gradle 9.2.1: cada ejemplo con `java Main.java` y las pruebas del módulo `domain` con JUnit 6.1.3 y AssertJ 3.27.7.

Para practicar: crea una carpeta vacía, escribe ahí los archivos del ejemplo y ejecuta `java Main.java`. Desde Java 22, ese comando también compila los otros archivos `.java` de la misma carpeta, así que `Pedido.java`, `Dinero.java` y los demás pueden vivir en archivos separados. Las pruebas van en el módulo `domain` del proyecto (capítulo 12).

## Aprende construyendo

### Tema 1: Entidades (Entity) · Básico · 15 min

#### Explicación

El **dominio** es la parte del código que habla del negocio: pedidos, tarifas, conductores. No sabe nada de HTTP ni de bases de datos.

Una **entidad** (entity) es un objeto que se reconoce por su **identidad** y no por sus datos. Un pedido sigue siendo el mismo aunque pase de CREADO a ENTREGADO; dos pedidos con los mismos datos son dos pedidos distintos. Por eso tiene un **id** que nunca cambia, y su `equals` compara solo ese id.

#### Ejemplos

```animacion
cc09-entidad
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · El id como objeto propio
paso: En vez de un `UUID` suelto, el proyecto usa `record PedidoId(UUID valor)`.
paso: Así un método que pide `PedidoId` no acepta por error el id de un conductor.
paso: `PedidoId.nuevo()` crea uno al azar y `PedidoId.de("7f1c…")` lo arma desde el texto que llega por HTTP.
```

```pasos
titulo: Ejemplo 2 · equals y hashCode van juntos
paso: Si escribes `equals`, escribe también `hashCode` con los mismos campos: `Objects.hash(id)`.
paso: Sin `hashCode`, un `HashMap<PedidoId, Pedido>` o un `HashSet<Pedido>` no encontraría el pedido que ya guardaste.
paso: El repositorio en memoria del capítulo 11 usa justo un `HashMap`.
```

### Tema 2: Objetos de valor con records: Dinero · Básico · 15 min

#### Explicación

Un **objeto de valor** (value object) no tiene identidad: lo define lo que vale. Dos billetes de $10.000 son intercambiables. Se usa para conceptos pequeños del negocio, como el dinero, y no cambia nunca después de creado (es **inmutable**).

En Java, un **record** es una clase de datos inmutable: el compilador escribe por ti el constructor, los métodos para leer cada campo, `equals`, `hashCode` y `toString`. Su **constructor compacto** (`Dinero { … }`) sirve para revisar los datos antes de crear el objeto.

#### Ejemplos

```animacion
cc09-dinero
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Por qué no un long suelto
paso: Con `long tarifa = 9000;` nada impide escribir `tarifa = -9000;`.
paso: Con `Dinero tarifa = new Dinero(9000);` un valor negativo lanza la excepción en el momento de crearlo.
paso: Además, el tipo dice qué es: un método `cobrar(Dinero valor)` no acepta por error un peso en kilos.
```

```pasos
titulo: Ejemplo 2 · Operaciones que devuelven uno nuevo
paso: En el proyecto, `Dinero` tiene `sumar(Dinero otro)` y `por(int veces)`.
paso: La tarifa se escribe con ellas: `TARIFA_BASE.sumar(POR_KILO.por(pesoKg))`.
paso: Para 2 kg: $6.000 más $1.500 × 2 = $9.000, y `TARIFA_BASE` sigue valiendo $6.000.
```

### Tema 3: Objeto de valor: Dirección · Básico · 10 min

#### Explicación

`Direccion` es otro objeto de valor: una calle y una ciudad que viajan juntas. Al agruparlas, un método recibe `Direccion destino` en vez de dos `String` que se pueden confundir de orden.

Su constructor compacto hace dos trabajos de dominio: rechaza datos vacíos y **normaliza** el texto (quita espacios sobrantes con `strip`). Así, un objeto `Direccion` siempre está limpio y es válido.

#### Ejemplos

```animacion
cc09-direccion
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Asignar en el constructor compacto
paso: Dentro de `Direccion { … }` puedes escribir `calle = calle.strip();`.
paso: Esa línea cambia el parámetro antes de que el record lo guarde en su campo.
paso: No escribas `this.calle = …`: el compilador responde `error: cannot assign a value to final variable calle`, porque en un constructor compacto la asignación al campo la hace él al final.
```

### Tema 4: Invariantes: reglas de negocio dentro del dominio · Intermedio · 20 min

#### Explicación

Una **invariante** es una regla que debe cumplirse siempre: «un pedido pesa entre 1 y 50 kg», «solo se entrega un pedido que tiene conductor». Si la regla vive en el objeto, nadie puede crear ni dejar un pedido en un estado inválido.

Para lograrlo, `Pedido` tiene el constructor **privado**: se crea con `Pedido.crear(…)`, que revisa las reglas. No tiene setters: el estado cambia solo con métodos del negocio (`asignarConductor`, `marcarEntregado`) que revisan antes de cambiar. Esto es un **modelo de dominio rico**.

#### Ejemplos

```animacion
cc09-invariantes
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · crear y reconstruir
paso: `Pedido.crear` es para pedidos nuevos: genera el id y los deja en CREADO.
paso: `Pedido.reconstruir` es para volver a armar uno que ya existía, por ejemplo al leerlo de la base de datos.
paso: `reconstruir` no repite las validaciones de creación: un pedido viejo puede estar ENTREGADO y eso es válido.
```

```pasos
titulo: Ejemplo 2 · Una regla nueva va al dominio
paso: Reparto decide que el nombre del conductor no puede estar vacío.
paso: La regla va dentro de `asignarConductor`, con `conductor.isBlank()`.
paso: El controlador, la base de datos y las pruebas de los otros casos no cambian.
```

### Tema 5: Excepciones del dominio · Intermedio · 15 min

#### Explicación

Una **excepción del dominio** es una clase propia que dice qué regla del negocio falló: `ReglaDeNegocioException` («el peso debe estar entre 1 y 50 kg») o `PedidoNoEncontradoException` («no existe el pedido …»). Extienden `RuntimeException`, así que no obligan a escribir `throws` en cada método.

Tener tipos propios sirve para separar los errores del negocio de los errores de programación. El dominio solo las lanza; quien está afuera decide qué hacer con cada una (el adaptador web las convierte en 422 o 404 en el capítulo 11).

#### Ejemplos

```animacion
cc09-excepciones
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · El mensaje es para personas
paso: Escribe el mensaje como lo diría alguien de Reparto: `"Solo se entrega un pedido ASIGNADO; este está CREADO"`.
paso: Incluye el dato que falló (`este está CREADO`, `: 51`).
paso: Ese texto llega tal cual al JSON de error, así que debe entenderlo quien usa la API.
```

### Tema 6: Pruebas del dominio sin Spring (JUnit y AssertJ) · Intermedio · 20 min

#### Explicación

**JUnit** es la librería que ejecuta las pruebas: cada método con `@Test` es una prueba. **AssertJ** da `assertThat(…)`, que se lee casi como una frase: «afirma que el estado es CREADO». Spring Boot 4.2 trae **JUnit 6** (versión 6.1.3); las pruebas se escriben igual que en JUnit 5, con el mismo paquete `org.junit.jupiter.api`.

Como el dominio es Java puro, sus pruebas solo hacen `new` o `Pedido.crear` y revisan el resultado. No arrancan Spring ni bases de datos, y cada una tarda milésimas de segundo.

#### Ejemplos

```animacion
cc09-pruebas-dominio
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Probar que algo falla
paso: Escribe `assertThatThrownBy(() -> Pedido.crear("Ana Gómez", destino, 51))`.
paso: Encadena `.isInstanceOf(ReglaDeNegocioException.class)` para revisar el tipo.
paso: Encadena `.hasMessage("El peso debe estar entre 1 y 50 kg: 51")` para revisar el texto exacto.
```

```pasos
titulo: Ejemplo 2 · Los tres pasos de una prueba
paso: Preparar: `Pedido pedido = Pedido.crear("Ana Gómez", destino, 2);`.
paso: Actuar: `pedido.asignarConductor("Carlos Ruiz");`.
paso: Revisar: `assertThat(pedido.estado()).isEqualTo(EstadoPedido.ASIGNADO);`. Deja una línea en blanco entre cada parte para que se vean.
```

### Tema 7: El error más común: el modelo de dominio anémico · Intermedio · 15 min

#### Explicación

Un **modelo de dominio anémico** (anemic domain model) es una clase con solo campos, getters y setters, y las reglas escritas en otro lado (en un servicio o en el controlador). Parece ordenado, pero cualquiera puede llamar `setEstado("ENTREGADO")` sin conductor, y la regla queda repetida o se olvida.

La salida es la del tema 4: quitar los setters y poner métodos con nombres del negocio que revisan la regla antes de cambiar el estado.

#### Ejemplos

```animacion
cc09-anemico
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · La señal en el código
paso: Busca en tu proyecto `setEstado(`.
paso: Cada lugar que lo llama tiene su propia copia (o su olvido) de la regla.
paso: Reemplaza todas esas llamadas por un método del dominio, como `marcarEntregado()`, y borra el setter.
```
