# Módulo 7: Refactorizar paso a paso

**Objetivo:** reconocer los olores de código más comunes (método largo, clase dios, duplicación, obsesión por los primitivos y condicionales repetidos), proteger el código con pruebas de caracterización y aplicar refactorizaciones seguras hasta limpiar por completo una clase heredada de Reparto sin cambiar lo que hace.

**Fuente:** ideas de Martin Fowler («Refactoring», catálogo de olores y refactorizaciones), Robert C. Martin («Clean Code», capítulos 14 y 17) y Michael Feathers (pruebas de caracterización). Probado el 8 de diciembre de 2026 con Java 25 (OpenJDK 25.0.5), Gradle 9.2.1, JUnit 5.14.5 y AssertJ 3.27.7: los ejemplos sueltos se ejecutaron con `java Reparto.java` y los de la clase heredada con `./gradlew test` en cada paso; las salidas son las reales (en Gradle, recortadas a las pruebas y al resultado).

**Para practicar:** los temas 1 a 4, 6 y 7 usan `Reparto.java` en tu carpeta `reparto`. Los temas 5 y 8 usan el proyecto `reparto-pruebas` del capítulo 6: la clase va en `src/main/java/co/reparto/Liquidador.java` y su prueba en `src/test/java/co/reparto/LiquidadorTest.java`.

## Aprende construyendo

### Tema 1: Olores de código: método largo y clase dios · Intermedio · 15 min

#### Explicación

Un **olor de código** (code smell) es una señal de que algo podría estar mal diseñado. No es un error: el programa funciona, pero cambiarlo cuesta. El **método largo** hace varias cosas a la vez. La **clase dios** (god class) sabe y hace de todo: pedidos, mensajes, nómina, reportes. Se arreglan con extraer método y mover métodos a clases con una sola responsabilidad.

#### Ejemplos

```animacion
cc07-metodo-largo
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Detectar una clase dios
paso: Lee solo los nombres de los métodos de `GestorDeReparto`.
paso: Agrúpalos por tema: pedidos (`procesarPedido`), nómina (`liquidarNomina`) y reportes (`exportarReporteMensual`).
paso: Tres temas sin relación en una clase: es una clase dios. Cada grupo será una clase.
```

### Tema 2: Olor: código duplicado · Básico · 10 min

#### Explicación

El **código duplicado** es la misma lógica copiada en varios lugares. El problema aparece cuando la regla cambia: se actualiza una copia y la otra queda vieja, como la validación del celular que ya no es igual en los dos métodos. El arreglo es extraer la lógica a un solo método y llamarlo desde todos los lugares.

#### Ejemplos

```animacion
cc07-duplicacion
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Comprobar el camino feliz
paso: En la versión arreglada, cambia los dos celulares por `"3001234567"`.
paso: Ejecuta `java Reparto.java`.
paso: Sale `SMS a 3001234567: P-104 entregado` y `Cliente Ana Torres registrado`: la regla única acepta un celular válido.
```

### Tema 3: Olor: obsesión por los primitivos · Intermedio · 15 min

#### Explicación

La **obsesión por los primitivos** (primitive obsession) es representar datos del negocio con tipos básicos: el celular, la dirección y el código del pedido como `String`, el dinero como `long`. Java no distingue un `String` de otro, así que cruzarlos compila. El arreglo es **reemplazar el primitivo por un objeto de valor**: un record `Celular` que además valida su propia regla.

#### Ejemplos

```animacion
cc07-primitivos
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · La regla del celular
paso: Lee `numero.matches("3\\d{9}")`: un 3 seguido de exactamente 9 dígitos.
paso: `"3001234567"` cumple: el record se crea.
paso: `"300123"` no cumple: el constructor lanza `Celular inválido: 300123`.
```

### Tema 4: Olor: condicionales repetidos · Intermedio · 10 min

#### Explicación

Los **condicionales repetidos** son el mismo `switch` o la misma cadena de `if` sobre un tipo («NORMAL», «EXPRESS»…) en varios métodos. Cada caso nuevo obliga a buscar y cambiar todos, y el que se olvida falla en ejecución, no al compilar. El arreglo es **reemplazar el condicional por polimorfismo**, que se ve en el tema 7.

#### Ejemplos

```animacion
cc07-condicionales
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Contar los switch
paso: Busca en el archivo (Ctrl+F) la palabra `switch`.
paso: Encuentras dos, y los dos preguntan por `modalidad`.
paso: Si hubiera diez métodos así, una modalidad nueva serían diez cambios: ese es el olor.
```

### Tema 5: Red de seguridad: pruebas de caracterización · Intermedio · 20 min

#### Explicación

**Refactorizar** es cambiar la estructura del código sin cambiar lo que hace. Para saber que no cambió, hace falta una **red de seguridad**: pruebas que pasen antes y después. Con código heredado (legacy) sin pruebas se escriben **pruebas de caracterización**: describen lo que el código hace hoy, aunque parezca raro. Se pone un valor cualquiera, la prueba falla y dice el valor real.

#### Ejemplos

```animacion
cc07-red-de-seguridad
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Caracterizar un caso nuevo
paso: Agrega a la tabla la fila `"N, 10, 1, false, 0"`, con un valor esperado cualquiera.
paso: Ejecuta `./gradlew test`. Esa fila falla.
paso: Lee la línea `but was:` del fallo: ese es el valor real.
paso: Copia ese valor a la fila y vuelve a ejecutar: pasa. Un caso más queda protegido.
```

### Tema 6: Refactorizaciones seguras: renombrar, extraer método e introducir objeto parámetro · Intermedio · 20 min

#### Explicación

Una **refactorización segura** es un cambio pequeño, con nombre conocido, que no altera el comportamiento. Las tres más usadas: **renombrar** (Rename), **extraer método** (Extract Method) e **introducir objeto parámetro** (Introduce Parameter Object). Se hacen de a una, y después de cada una se ejecuta el programa o las pruebas: si la salida cambió, se deshace con Ctrl+Z.

#### Ejemplos

```animacion
cc07-seguras
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Comprobar otra rama
paso: En la última versión, cambia el segundo envío por `new Envio("N", 3, 2, false)`.
paso: Ejecuta `java Reparto.java`.
paso: Sale `11600.0`: 8600 más el recargo rural de 3000. La rama rural también sobrevivió a los cambios.
```

### Tema 7: Reemplazar condicional por polimorfismo · Avanzado · 20 min

#### Explicación

**Reemplazar condicional por polimorfismo** (Replace Conditional with Polymorphism) convierte cada caso del `switch` en una clase que implementa una interfaz y responde sus propias preguntas. Con una **interfaz sellada** (`sealed interface ... permits ...`), Java conoce la lista completa de casos: si a uno le falta un método, el error aparece al compilar y no frente al cliente.

#### Ejemplos

```animacion
cc07-polimorfismo
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Leer una interfaz sellada
paso: `sealed interface Modalidad` dice que la lista de implementaciones está cerrada.
paso: `permits Normal, Express, MismoDia, Nocturno` es esa lista completa.
paso: Cada record de la lista debe implementar `recargo()` y `diasDeEntrega()`, o el archivo no compila.
```

### Tema 8: Refactor completo de una clase heredada de Reparto · Avanzado · 30 min

#### Explicación

Este es el método completo sobre una clase real: primero la red de pruebas de caracterización; luego pasos pequeños (renombrar, nombrar números, quitar duplicación, reemplazar el condicional), con `./gradlew test` en verde después de cada uno. Arreglar un error de comportamiento es un cambio aparte, con su propia prueba: refactorizar nunca cambia lo que el código hace.

#### Ejemplos

```animacion
cc07-refactor-completo
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · El arreglo aparte, en rojo y verde
paso: Con el paso 3 terminado, quita de la tabla la fila de `X`.
paso: Escribe la prueba `modalidadDesconocidaSeRechaza` con `assertThatThrownBy`.
paso: Ejecuta `./gradlew test`. Falla con `Expecting code to raise a throwable.`: el código aún devuelve 0.
paso: Cambia `desdeCodigo` para que lance `IllegalArgumentException` si no encuentra la modalidad.
paso: Ejecuta otra vez: las 7 pruebas en `PASSED`.
```

```pasos
titulo: Ejemplo 2 · Guardar cada paso con git
paso: Después de cada paso en verde, ejecuta `git add .`.
paso: Ejecuta `git commit -m "Refactor: renombrar parámetros de Liquidador"` (un mensaje por paso).
paso: Si un paso sale mal, `git restore .` vuelve al último commit en verde.
```
