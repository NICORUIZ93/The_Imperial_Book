# Módulo 1: Nombres que revelan intención

**Objetivo:** elegir nombres de variables, métodos, clases y booleanos que expliquen el código sin comentarios, cambiar números mágicos por constantes con nombre y seguir las convenciones de nombres de Java.

**Fuente:** ideas de Robert C. Martin («Clean Code», capítulo 2) y las convenciones de código de Java. Probado el 8 de diciembre de 2026 con Java 25 (OpenJDK 25.0.5): cada versión de cada programa se ejecutó con `java Reparto.java`; las salidas y el error de compilación son los reales.

**Para practicar:** en tu carpeta `reparto`, crea `Reparto.java`, escribe el código de cada paso y ejecuta `java Reparto.java`. Después de cada cambio de nombre, la salida debe seguir igual.

## Aprende construyendo

### Tema 1: Nombres que revelan intención · Básico · 15 min

#### Explicación

Un nombre **revela intención** cuando responde, sin leer nada más, qué guarda la variable y para qué existe. `d` obliga a buscar; `diasDesdeDespacho` lo dice todo. Si un nombre necesita un comentario al lado para entenderse, el nombre está mal elegido.

Un nombre largo no es un problema: el editor lo completa por ti, y quien lee ahorra tiempo cada vez.

#### Ejemplos

```animacion
cc01-variables
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Del número suelto al nombre
paso: Escribe `int pesoEnKilos = 12;`. El nombre dice qué es y en qué unidad.
paso: Escribe `int pesoMaximoEnKilos = 30;`.
paso: Escribe `System.out.println(pesoEnKilos <= pesoMaximoEnKilos);`.
paso: Ejecuta `java Reparto.java`. Sale `true`, y la línea se lee como una frase: ¿el peso cabe en el máximo?
```

### Tema 2: Nombres de métodos: verbos · Básico · 10 min

#### Explicación

Un **método** hace algo, así que su nombre empieza con un verbo: `calcularTarifa`, `asignarConductor`, `contarEntregasPendientes`. Nombres como `procesar`, `datos` o `manejar` no dicen qué pasa adentro. Si el método responde sí o no, su nombre es una pregunta: `estaEntregado()`, `hayEntregasPendientes()`, `tieneSeguro()`.

#### Ejemplos

```animacion
cc01-metodos
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Leer solo el llamado
paso: Lee `procesar(0)`. No sabes qué hace sin abrirlo.
paso: Lee `describirEntrega(0)`. Sabes que devuelve el texto de la entrega en la posición 0.
paso: Ejecuta el programa. Sale `Entregar en Calle 26 # 68-35`: lo que el nombre prometía.
```

### Tema 3: Nombres de clases: sustantivos · Básico · 10 min

#### Explicación

Una **clase** representa una cosa del negocio, así que su nombre es un sustantivo: `Pedido`, `Conductor`, `Asignacion`, `CalculadoraDeTarifa`. Evita palabras que sirven para todo, como `Manager`, `Datos`, `Info` o `Procesador`: si una clase solo se puede nombrar así, probablemente hace demasiadas cosas distintas.

#### Ejemplos

```animacion
cc01-clases
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Nombrar desde el negocio
paso: Pregúntate qué es la cosa en el lenguaje de Reparto: un conductor lleva un pedido, y eso es una **asignación**.
paso: Ese sustantivo es el nombre de la clase: `class Asignacion`.
paso: Lo que la clase hace con eso va en un método con verbo: `redactar(asignacion)`.
paso: Ejecuta el programa: sigue saliendo `Carlos lleva el pedido P-104`.
```

### Tema 4: Evitar abreviaturas y codificaciones · Básico · 10 min

#### Explicación

Las **abreviaturas** (`cntPaq`, `dirEnt`) ahorran letras y cobran en comprensión: cada quien las lee distinto y no se pueden pronunciar en una conversación. Las **codificaciones**, como poner el tipo en el nombre (`strNombre`, `intCantidad`), repiten algo que Java ya dice a la izquierda. Usa palabras completas que se puedan buscar con Ctrl+F.

#### Ejemplos

```animacion
cc01-abreviaturas
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Buscar un nombre
paso: En la versión con abreviaturas, presiona Ctrl+F y busca «cantidad». No encuentra nada: el dato se llama `cntPaq`.
paso: En la versión limpia busca «cantidad» otra vez.
paso: Encuentra `cantidadDePaquetes` en la declaración y en el `println`.
```

### Tema 5: Números mágicos y constantes con nombre · Básico · 15 min

#### Explicación

Un **número mágico** es un valor escrito suelto en el código (`30`, `8000`) sin decir qué significa. Se reemplaza por una **constante con nombre**: un campo `static final` que no cambia mientras corre el programa, como `static final long RECARGO_SOBREPESO = 8000;`. Así el número se explica, se cambia en un solo lugar y no se confunde con otro igual.

#### Ejemplos

```animacion
cc01-numeros-magicos
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un paquete de 31 kilos
paso: En la versión con constantes, cambia el primer llamado por `calcularTarifa(31)`.
paso: Cambia el segundo por `debeDevolverse(31)`.
paso: Ejecuta `java Reparto.java`. Sale `50200` (5000 + 31 × 1200 + 8000) y `true`.
paso: Cada constante decidió una regla distinta, y las dos se leen por su nombre.
```

### Tema 6: Nombres de booleanos · Básico · 10 min

#### Explicación

Un **booleano** guarda `true` o `false`, así que su nombre es una pregunta que se responde con sí o no: `esExpress`, `fueEntregado`, `tieneSobrepeso`, `puedeAsignarse`. Evita `flag`, `estado` o `ok`, que no dicen qué es verdad. Y nómbralo en positivo: `!noFueEntregado` es una doble negación difícil de leer.

#### Ejemplos

```animacion
cc01-booleanos
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Guardar una condición con nombre
paso: Escribe `int kilos = 35;`.
paso: Escribe `boolean tieneSobrepeso = kilos > 30;`. La condición queda guardada con su significado.
paso: Escribe `System.out.println(tieneSobrepeso);`.
paso: Ejecuta el programa. Sale `true`.
```

### Tema 7: Convenciones de nombres en Java · Básico · 10 min

#### Explicación

Java tiene **convenciones** que todos los proyectos siguen, y con ellas sabes qué es cada nombre con solo verlo. **PascalCase** para clases, records e interfaces: `PedidoDeEnvio`. **camelCase** para variables, campos y métodos: `codigoDelPedido`, `calcularTarifa()`. **MAYÚSCULAS_CON_GUION_BAJO** para constantes: `TARIFA_BASE`. Los paquetes van en minúsculas: `co.reparto.envios`.

#### Ejemplos

```animacion
cc01-convenciones
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Reconocer cada cosa por su forma
paso: `Conductor` empieza en mayúscula: es una clase.
paso: `conductorAsignado` empieza en minúscula: es una variable o un campo.
paso: `asignarConductor()` empieza en minúscula y lleva paréntesis: es un método.
paso: `MAXIMO_DE_ENTREGAS` está todo en mayúsculas: es una constante.
```

### Tema 8: El error más común: renombrar a mano · Básico · 10 min

#### Explicación

Al renombrar a mano es fácil cambiar la declaración y olvidar algún uso. Java no compila y dice `cannot find symbol` (no encuentra el símbolo), con la línea y el nombre que falta. El editor tiene una acción **Rename** que cambia la declaración y todos sus usos a la vez, sin tocar textos parecidos que no son la misma variable.

#### Ejemplos

```animacion
cc01-error-renombrar
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Renombrar con el editor
paso: Pon el cursor sobre la `d` de `int d = 5;`.
paso: Presiona F2 en VS Code (Shift+F6 en IntelliJ IDEA).
paso: Escribe `diasDesdeDespacho` y presiona Enter.
paso: Ejecuta `java Reparto.java`. Sale `Retrasado 2 días`, sin errores.
```
