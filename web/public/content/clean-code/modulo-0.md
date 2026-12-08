# Módulo 0: Por qué código limpio

**Objetivo:** distinguir código sucio de código limpio en un programa real de Reparto, entender por qué leer cuesta más que escribir, reconocer la deuda técnica, aplicar la regla del boy scout y dejar listo Java 25 para ejecutar cada ejemplo del curso.

**Fuente:** ideas de Robert C. Martin («Clean Code», capítulo 1) y documentación oficial de Java 25 (el lanzador `java` de archivos fuente). Probado el 8 de diciembre de 2026 con Java 25 (OpenJDK 25.0.5): cada programa se ejecutó con `java Archivo.java` y `javac`; las salidas y los errores son los reales.

**Para practicar:** crea una carpeta `reparto` en tu escritorio, ábrela en tu editor, crea el archivo que diga cada ejemplo (por ejemplo `Reparto.java`), escribe el código y en la terminal ejecuta `java Reparto.java`. El tema 5 explica cómo instalar Java 25 si aún no lo tienes.

## Aprende construyendo

### Tema 1: Código limpio (clean code) · Básico · 15 min

#### Explicación

**Código limpio** (clean code) es código que otra persona entiende rápido y puede cambiar sin miedo. No se trata de que funcione: el código sucio también funciona. La diferencia está en cuánto le cuesta a quien llega después entender qué hace y cambiarlo sin dañar nada.

En este curso todo pasa en **Reparto**, una empresa de envíos: pedidos, entregas, conductores y tarifas en pesos colombianos. La tarifa de un envío es 5000 de base, más 1200 por kilo, más 4000 si es express.

#### Ejemplos

```animacion
cc00-sucio-limpio
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Leer un llamado sucio y uno limpio
paso: Mira el llamado sucio `c(3, 2)`. Sin abrir el método no sabes qué es 3 ni qué es 2.
paso: Mira el llamado limpio `calcularTarifa(3, true)`. Se lee: tarifa de 3 kilos, express.
paso: Ejecuta los dos programas con `java Reparto.java`. Los dos imprimen la misma tarifa: `12600`.
```

```pasos
titulo: Ejemplo 2 · Probar otros envíos en la versión limpia
paso: En `main`, cambia el llamado por `System.out.println(calcularTarifa(1, false));`.
paso: Agrega debajo `System.out.println(calcularTarifa(10, true));`.
paso: Ejecuta `java Reparto.java`. Sale `6200` (5000 + 1200) y `21000` (5000 + 12000 + 4000).
```

### Tema 2: El costo de leer frente a escribir · Básico · 10 min

#### Explicación

Un programa se escribe una vez y se lee muchas: cada vez que alguien corrige un error, agrega una regla o revisa un cambio. Robert C. Martin calcula que se pasa mucho más tiempo leyendo código que escribiéndolo (más de diez veces). Por eso ahorrar letras al escribir sale caro: cada lectura posterior paga ese ahorro.

#### Ejemplos

```animacion
cc00-leer
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · El error que se esconde en un número
paso: En la versión sucia escribe `System.out.println(c(2, 3));`.
paso: Ejecuta `java Reparto.java`. Sale `7400.0`: 5000 + 2 × 1200, sin recargo express.
paso: Abre el método `c`: solo el número 2 activa el recargo. Quien escribió 3 creía que era express.
paso: En la versión limpia el mismo envío se escribe `calcularTarifa(2, true)` y no hay número que adivinar.
```

### Tema 3: Deuda técnica · Básico · 15 min

#### Explicación

La **deuda técnica** es el costo futuro de un atajo de hoy. Copiar y pegar una fórmula, dejar un nombre de una letra o saltarse una prueba ahorra minutos ahora; después, cada cambio cuesta más y los errores aparecen donde nadie mira. Esos costos extra son los «intereses». Se paga la deuda limpiando el código.

#### Ejemplos

```animacion
cc00-deuda
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Medir el interés de la deuda
paso: Con la fórmula copiada, cambia la base a 5500 solo en `tarifaEnvio`.
paso: En `main` escribe `System.out.println(tarifaEnvio(10) - tarifaDevolucion(10));`.
paso: Ejecuta `java Reparto.java`. Sale `500`: cada devolución se está cobrando 500 pesos de menos.
paso: Con la versión que paga la deuda (un solo método `tarifaPorPeso`), la misma resta da `0`.
```

### Tema 4: La regla del boy scout · Básico · 10 min

#### Explicación

La **regla del boy scout** dice: deja el código un poco más limpio de lo que lo encontraste. No hace falta reescribir todo; basta con una mejora pequeña cada vez que pasas por un archivo, como renombrar una variable o darle nombre a un número. Con el tiempo el código mejora en lugar de pudrirse.

La mejora no debe cambiar lo que hace el programa: la salida antes y después de limpiar es la misma.

#### Ejemplos

```animacion
cc00-boy-scout
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Una mejora pequeña y segura
paso: Antes de tocar nada, ejecuta `java Reparto.java` y anota la salida: `12600`.
paso: Renombra la variable `r` a `tarifa` en las tres líneas donde aparece.
paso: Ejecuta otra vez. Sigue saliendo `12600`: limpiaste sin cambiar el comportamiento.
paso: Ahora sí escribe la regla nueva (el recargo por sobrepeso) sobre el código más claro.
```

### Tema 5: Preparar el entorno: JDK 25 y el editor · Básico · 20 min

#### Explicación

El **JDK** (Java Development Kit) es el paquete que trae el compilador `javac` y el programa `java`. Este curso usa **Java 25**, la versión con soporte largo más reciente. Desde Java 11, `java Archivo.java` compila y ejecuta un archivo suelto en un paso, sin crear proyecto: así se prueban todos los ejemplos de los capítulos 0 a 5.

El editor puede ser **VS Code** (con el paquete de extensiones de Java) o **IntelliJ IDEA** (la edición Community es gratis). Los dos sirven para el curso.

#### Ejemplos

```animacion
cc00-entorno
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Instalar el JDK 25
paso: En el navegador busca «Temurin 25» (es la distribución gratuita de Eclipse Adoptium) y descarga el instalador de tu sistema.
paso: Ejecuta el instalador. En Windows, marca la opción que agrega Java al PATH y la que crea JAVA_HOME.
paso: En macOS el instalador es un archivo `.pkg`: ábrelo y sigue los pasos. En Linux (Ubuntu) también se instala con `sudo apt install openjdk-25-jdk`.
paso: Abre una terminal nueva (las que estaban abiertas no ven el cambio).
paso: Escribe `java -version`. La primera línea debe mostrar `25`.
```

```pasos
titulo: Ejemplo 2 · Preparar el editor
paso: En VS Code, abre Extensiones (Ctrl+Shift+X) e instala «Extension Pack for Java».
paso: Abre tu carpeta `reparto` con File → Open Folder.
paso: Crea `Hola.java` con el código de la animación y guarda.
paso: Abre la terminal de VS Code (Ctrl+ñ o View → Terminal) y ejecuta `java Hola.java`. Sale `Reparto listo para despachar`.
paso: En IntelliJ IDEA el camino es New Project, elegir el JDK 25 y crear la clase dentro de `src`; el botón verde junto a `main` la ejecuta.
```

### Tema 6: El error más común: ejecutar el archivo equivocado · Básico · 10 min

#### Explicación

Hay dos formas de ejecutar y se confunden. `java Hola.java` (con extensión) compila en memoria y ejecuta. `java Hola` (sin extensión) busca un `Hola.class` ya compilado con `javac`. Además, `javac` exige que una clase `public` viva en un archivo con su mismo nombre, letra por letra.

#### Ejemplos

```animacion
cc00-error-comun
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Leer el mensaje y arreglarlo
paso: Ejecuta `java Hola` sin haber compilado. Sale `Error: Could not find or load main class Hola`.
paso: Lee la segunda línea: `Caused by: java.lang.ClassNotFoundException: Hola`. Java no encontró `Hola.class`.
paso: Arréglalo agregando la extensión: `java Hola.java`.
paso: Sale `Reparto listo para despachar`.
```
