# Módulo 3: Comentarios y formato

**Objetivo:** saber cuándo un comentario sobra y cuándo sí vale (el porqué, las advertencias, el Javadoc de la API pública), borrar el código comentado sin miedo y dar formato vertical y horizontal al código, a mano y con un formateador automático.

**Fuente:** ideas de Robert C. Martin («Clean Code», capítulos 4 y 5), la herramienta `javadoc` del JDK 25 y la documentación de Spotless y google-java-format. Probado el 8 de diciembre de 2026 con Java 25 (OpenJDK 25.0.5), Gradle 9.2.1 y Spotless 8.12.0 (google-java-format 2.0.0): cada programa se ejecutó con `java Reparto.java`, la documentación se generó con `javadoc` y el formato se revisó con `./gradlew spotlessCheck`; las salidas son las reales.

**Para practicar:** los temas 1 a 7 usan `Reparto.java` (o `Tarifas.java`) en tu carpeta `reparto`, con `java Reparto.java`. El tema 8 usa un proyecto Gradle: el capítulo 6 explica cómo crearlo paso a paso.

## Aprende construyendo

### Tema 1: Cuándo un comentario sobra · Básico · 10 min

#### Explicación

Un **comentario** es texto que el compilador ignora. Sobra cuando repite lo que el código ya dice (`// calcula la tarifa` encima de `calcularTarifa`) o cuando tapa un mal nombre. Además, el código cambia y el comentario no se actualiza solo: con el tiempo, un comentario puede **mentir**. Antes de escribir uno, intenta decir lo mismo con un nombre.

#### Ejemplos

```animacion
cc03-sobra
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Cambiar un comentario por un nombre
paso: Lee `// tarifa base` encima de `static final long TB = 5000;`.
paso: Renombra `TB` a `TARIFA_BASE` con F2 (o Shift+F6 en IntelliJ IDEA).
paso: Borra el comentario: el nombre ya dice lo mismo.
paso: Ejecuta `java Reparto.java`: la salida no cambia.
```

### Tema 2: Comentarios que explican el porqué · Básico · 10 min

#### Explicación

El código dice **qué** se hace y **cómo**; lo que no puede decir es **por qué** se tomó una decisión. Un comentario que explica el porqué (una regla del negocio, una ley, un acuerdo con un cliente) sí vale: evita que alguien borre algo importante creyendo que sobra.

#### Ejemplos

```animacion
cc03-porque
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · El redondeo con 5 kilos
paso: En la última versión, cambia el llamado por `calcularTarifa(5)`.
paso: La cuenta sin redondear es 5000 + 5 × 1150 = 10750.
paso: Ejecuta `java Reparto.java`. Sale `10800`: se redondeó a la centena, y el comentario dice por qué.
```

### Tema 3: Comentarios de advertencia y TODO · Básico · 10 min

#### Explicación

Una **advertencia** avisa una consecuencia que no se ve a simple vista: «no cambies este orden», «esto tarda mucho». Un comentario **TODO** (por hacer) marca un trabajo pendiente conocido; VS Code e IntelliJ IDEA los listan para que no se pierdan. Úsalos poco y bórralos cuando el trabajo se haga.

#### Ejemplos

```animacion
cc03-advertencia
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Comprobar que el orden importa
paso: En la versión con la advertencia, cambia el llamado por `tarifaNocturna(12340)`.
paso: Ejecuta `java Reparto.java`. Sale `13530`: 12300 redondeado, más 1230.
paso: En la versión «simplificada» (orden al revés), usa el mismo llamado.
paso: Ejecuta otra vez. Sale `13600`: otro valor. La advertencia protegía esa diferencia.
```

### Tema 4: Javadoc para la API pública · Intermedio · 15 min

#### Explicación

**Javadoc** es el comentario que empieza con `/**`. La herramienta `javadoc` del JDK lo convierte en páginas HTML de documentación. Se escribe en la **API pública**: las clases y métodos `public` que otros equipos van a usar sin leer su código. Las etiquetas más comunes: `@param` (qué es un parámetro), `@return` (qué devuelve) y `@throws` (qué excepción puede lanzar y cuándo).

#### Ejemplos

```animacion
cc03-javadoc
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Documentar una excepción
paso: Agrega al Javadoc de `calcular` la línea `@throws IllegalArgumentException si kilos es menor o igual a cero`.
paso: Ejecuta `javadoc -quiet -Xdoclint:all -d docs Tarifas.java`.
paso: Abre `docs/Tarifas.html` en el navegador: el método muestra su descripción, el parámetro, lo que devuelve y la excepción.
```

### Tema 5: Código comentado: se borra · Básico · 10 min

#### Explicación

El **código comentado** son líneas viejas que alguien desactivó con `//` en vez de borrarlas. Nadie sabe si son importantes, así que nadie las borra, y se acumulan. Se borran sin miedo: **git** (el sistema de control de versiones) guarda cada versión del archivo, y desde ahí se puede recuperar cualquier línea.

#### Ejemplos

```animacion
cc03-codigo-comentado
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Recuperar el archivo viejo con git
paso: Ejecuta `git log --format=%s` para ver la lista de cambios guardados.
paso: Ejecuta `git show HEAD~1:Reparto.java`. `HEAD~1` es la versión anterior a la última.
paso: La terminal muestra el archivo completo como estaba, con el código comentado incluido.
```

### Tema 6: Formato vertical · Básico · 10 min

#### Explicación

El **formato vertical** es el orden de arriba hacia abajo. Las líneas en blanco separan ideas, como párrafos de un texto. Lo que va junto se pone cerca: las constantes al principio de la clase, y cada método justo debajo del que lo llama. Así el archivo se lee de arriba abajo, del concepto general al detalle.

#### Ejemplos

```animacion
cc03-vertical
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Ordenar una clase
paso: Lleva las constantes (`static final`) al principio de la clase.
paso: Deja una línea en blanco entre cada método.
paso: Pon cada método de ayuda justo debajo del primero que lo usa.
paso: Ejecuta `java Reparto.java`. Sale `8500`: el orden no cambia lo que hace el programa.
```

### Tema 7: Formato horizontal · Básico · 10 min

#### Explicación

El **formato horizontal** es lo que pasa dentro de cada línea. La **sangría** (indentación) de 4 espacios por nivel muestra qué está dentro de qué. Los espacios alrededor de los operadores (`5000 + kilos * 1200`) y después de cada coma separan las piezas. Las líneas muy largas se parten antes de un operador, con la continuación más adentro.

#### Ejemplos

```animacion
cc03-horizontal
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Revisar una línea
paso: Mira `long tarifa=5000+kilos*1200;`: todo pegado.
paso: Agrega un espacio a cada lado de `=`, `+` y `*`: `long tarifa = 5000 + kilos * 1200;`.
paso: Mira `calcularTarifa(3,true)` y agrega un espacio después de la coma: `calcularTarifa(3, true)`.
```

### Tema 8: Formateador automático · Intermedio · 15 min

#### Explicación

Un **formateador** acomoda sangría, espacios y saltos de línea por ti, siempre igual. En el editor: Shift+Alt+F en VS Code (Shift+Option+F en Mac) y Ctrl+Alt+L en IntelliJ IDEA (Cmd+Option+L en Mac). En el proyecto, el plugin **Spotless** de Gradle aplica **google-java-format** y hace fallar el build si un archivo no cumple el formato.

#### Ejemplos

```animacion
cc03-formateador
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Formatear en el editor
paso: Abre `Reparto.java` con todo el código en una línea por método.
paso: Presiona Shift+Alt+F en VS Code (Ctrl+Alt+L en IntelliJ IDEA).
paso: El editor reparte el código en líneas, con sangría y espacios.
paso: Revisa los `if` de una línea: el formateador no les agrega llaves. Agrégalas tú.
```

```pasos
titulo: Ejemplo 2 · Revisar todo el proyecto con Spotless
paso: En `build.gradle`, dentro de `plugins { }`, agrega `id 'com.diffplug.spotless' version '8.12.0'`.
paso: Agrega el bloque `spotless { java { googleJavaFormat().aosp() } }` al final del archivo.
paso: Ejecuta `./gradlew spotlessCheck`: muestra cada archivo con formato distinto y no cambia nada.
paso: Ejecuta `./gradlew spotlessApply`: reescribe esos archivos con el formato correcto.
```
