# Módulo 2: Funciones (métodos) pequeñas

**Objetivo:** escribir métodos cortos que hagan una sola cosa, con un solo nivel de abstracción, pocos parámetros y sin efectos escondidos; separar comandos de consultas y extraer métodos sin cambiar lo que hace el programa.

**Fuente:** ideas de Robert C. Martin («Clean Code», capítulo 3) y de Martin Fowler («Refactoring», la refactorización «Extraer función»). Probado el 8 de diciembre de 2026 con Java 25 (OpenJDK 25.0.5): cada versión se ejecutó con `java Reparto.java`; las salidas, el error de compilación y las excepciones son los reales.

**Para practicar:** en tu carpeta `reparto`, escribe cada versión en `Reparto.java` y ejecuta `java Reparto.java`. Al mover código a un método nuevo, la salida debe seguir siendo la misma.

## Aprende construyendo

### Tema 1: Funciones pequeñas · Básico · 15 min

#### Explicación

En Java las funciones se llaman **métodos**. Un método pequeño (de pocas líneas) se entiende de una mirada y su nombre resume lo que hace. Cuando un método crece, se divide en métodos más pequeños con buenos nombres; el método de arriba queda como un índice que se lee de corrido.

#### Ejemplos

```animacion
cc02-pequenas
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Reutilizar el método extraído
paso: En la última versión, cambia el llamado por `calcularTarifa(10, false)`.
paso: Ejecuta `java Reparto.java`. Sale `Tarifa: 17000` (5000 + 10 × 1200).
paso: Cambia `long kilos = 3;` por `long kilos = 0;`.
paso: Ejecuta otra vez. Sale `Pedido inválido`: `esPedidoValido` hizo su trabajo.
```

### Tema 2: Hacer una sola cosa · Básico · 15 min

#### Explicación

Un método debe **hacer una sola cosa**. Una prueba sencilla: si puedes sacar de él otro método con un nombre que no sea repetir el suyo, hacía más de una cosa. `registrarPedido` que valida, guarda y manda un SMS hace tres. Separadas, cada parte se puede usar, probar y cambiar sola.

#### Ejemplos

```animacion
cc02-una-cosa
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Describir el método en una frase
paso: Describe `registrarPedido` de la primera versión: «valida el código **y** lo guarda **y** manda un SMS».
paso: Cada «y» es una cosa distinta: valen un método cada una.
paso: Describe la versión nueva: «registra un pedido llamando a sus tres pasos». Ahora es una sola cosa: coordinar.
```

### Tema 3: Un nivel de abstracción por función · Intermedio · 15 min

#### Explicación

El **nivel de abstracción** es qué tan cerca del negocio o del detalle está una línea. `validarDireccion(direccion)` es de nivel alto (dice qué se hace); `direccion.replace("#", "No.")` es de nivel bajo (dice cómo). Mezclarlos en un método obliga a cambiar de idea a cada línea. La **regla de arriba hacia abajo**: el método general va arriba y los que usa, debajo.

#### Ejemplos

```animacion
cc02-nivel
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Una dirección vacía
paso: En la versión final, cambia la dirección del llamado por `""`.
paso: Ejecuta `java Reparto.java`.
paso: Sale `Exception in thread "main" java.lang.IllegalArgumentException: Falta la dirección`.
paso: La traza muestra el camino de arriba hacia abajo: `main` llamó a `despachar`, que llamó a `validarDireccion`.
```

### Tema 4: Pocos parámetros: objeto parámetro con record · Intermedio · 20 min

#### Explicación

Cada parámetro es algo que hay que entender y poner en el orden correcto. Con más de tres, los errores de orden se vuelven fáciles y Java no los detecta si los tipos coinciden. El arreglo es el **objeto parámetro** (introduce parameter object): agrupar los datos que viajan juntos en un **record**, una clase corta e inmutable para datos que Java completa sola (constructor, métodos de acceso, `equals` y `toString`).

#### Ejemplos

```animacion
cc02-parametros
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Leer un record
paso: `record Ruta(String origen, String destino) {}` crea una clase con dos campos que no cambian.
paso: `new Ruta("Bodega Fontibón", "Calle 26 # 68-35")` crea una ruta.
paso: `ruta.origen()` devuelve `Bodega Fontibón`: el método de acceso lleva el nombre del campo, sin `get`.
paso: Un método propio, como `describir()` en `Paquete`, va dentro de las llaves del record.
```

### Tema 5: Sin efectos secundarios ocultos · Intermedio · 15 min

#### Explicación

Un **efecto secundario** es un cambio que un método hace fuera de sí mismo: modificar un campo, una lista o imprimir. Es **oculto** cuando el nombre no lo anuncia: `calcularTarifa` debería solo calcular. Quien lo llama para cotizar no espera que cuente un cobro. Un método sin efectos (función pura) se puede llamar las veces que quieras sin cambiar nada.

#### Ejemplos

```animacion
cc02-efectos
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Encontrar el efecto escondido
paso: Lee el cuerpo de `calcularTarifa` en la primera versión, línea por línea.
paso: `pedidosCobrados++;` cambia un campo de la clase: ese es el efecto.
paso: El nombre dice «calcular», no «cobrar»: el efecto está oculto.
paso: Arreglo: muévelo a un método cuyo nombre lo anuncie, `registrarCobro`.
```

### Tema 6: Separar comandos de consultas (CQS) · Intermedio · 15 min

#### Explicación

**CQS** (Command-Query Separation, separación de comandos y consultas) dice que un método hace una de dos cosas. Una **consulta** responde algo y no cambia nada: `puedeRecibirOtraEntrega()`. Un **comando** cambia algo y no devuelve nada (`void`): `asignar(pedido)`. Cuando un método hace las dos, una línea que parece preguntar termina cambiando el estado.

#### Ejemplos

```animacion
cc02-cqs
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · El comando que se protege
paso: En la última versión, cambia `entregasDeCarlos = 11` por `entregasDeCarlos = 13`.
paso: En `main`, deja solo la línea `asignar("P-104");`.
paso: Ejecuta `java Reparto.java`.
paso: Sale `java.lang.IllegalStateException: Carlos ya tiene el máximo de entregas`: el comando no se ejecuta en silencio.
```

### Tema 7: Extraer método (Extract Method) · Básico · 15 min

#### Explicación

**Extraer método** (Extract Method) es mover unas líneas a un método nuevo con nombre y dejar en su lugar el llamado. Es la refactorización más usada para lograr métodos pequeños. El editor la hace sin errores: en IntelliJ IDEA, selecciona las líneas y presiona Ctrl+Alt+M (Cmd+Option+M en Mac); en VS Code, Ctrl+. y elige «Extract to method».

#### Ejemplos

```animacion
cc02-extraer
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Extraer con el editor
paso: Selecciona la línea `long tarifa = 5000 + kilos * 1200;`, solo la parte derecha del `=`.
paso: Presiona Ctrl+Alt+M en IntelliJ IDEA (en VS Code, Ctrl+. y «Extract to method»).
paso: Escribe el nombre `calcularTarifa` y presiona Enter.
paso: Ejecuta `java Reparto.java`. La salida es la misma: `Tarifa: 8600`.
```

### Tema 8: El error más común: cambiar un parámetro dentro del método · Intermedio · 10 min

#### Explicación

Java pasa a los métodos una **copia del valor** de cada variable. Si al extraer un método este cambia su parámetro (`tarifa = tarifa - 1000`), cambia la copia y la variable de afuera queda igual. No hay error de compilación: el programa da un resultado equivocado. El arreglo es que el método **devuelva** el valor nuevo y quien lo llama lo guarde.

#### Ejemplos

```animacion
cc02-error-parametro
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Comparar antes y después de extraer
paso: Antes de extraer, ejecuta y anota la salida: `Tarifa con descuento: 7600`.
paso: Extrae el método y ejecuta otra vez.
paso: Si la salida cambió (`8600`), la extracción dañó algo: revisa si el método cambia un parámetro.
paso: Haz que devuelva el resultado (`return tarifa - DESCUENTO;`) y vuelve a ejecutar: `7600`.
```
