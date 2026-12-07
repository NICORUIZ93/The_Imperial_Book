# Módulo 9: Inmutabilidad profunda, copias defensivas y memoria de referencias

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Inmutabilidad profunda, copias defensivas y memoria de referencias**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Inmutabilidad real en records que contienen colecciones**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Inmutabilidad profunda, copias defensivas y memoria de referencias**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Java combina tipado estático fuerte con compilación a bytecode ejecutado sobre la **JVM** (gestión automática de memoria Heap/Stack y recolección de basura). Los tipos primitivos viven por valor, mientras que las variables de objeto almacenan referencias; diseñar con interfaces, inmutabilidad y manejo explícito de excepciones previene fallos en tiempo de ejecución. En este módulo aplicas exactamente ese principio al trabajar con **Inmutabilidad profunda, copias defensivas y memoria de referencias**.

**Ficha conceptual (las 5 preguntas clave para Inmutabilidad profunda, copias defensivas y memoria de referencias):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Inmutabilidad profunda, copias defensivas y memoria de referencias** dentro de `java`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Inmutabilidad profunda, copias defensivas y memoria de referencias** en proyectos de java. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `java`. |
| **Por qué se aplica aquí** | Porque dominar **Inmutabilidad profunda, copias defensivas y memoria de referencias** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Inmutabilidad profunda, copias defensivas y memoria de referencias**. |


### Tema 1: Inmutabilidad real en records que contienen colecciones · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- descubrir por qué un `record` con una `List` mutable NO es inmutable por sí solo
- blindar colecciones en el constructor compacto usando `List.copyOf(...)`
- garantizar que modificar la lista original del llamador nunca corrompa un pedido ya creado

**Problema real:** Creas un `Pedido` con una `ArrayList` de líneas, apruebas el cobro y luego otro método hace `listaOriginal.clear()`, dejando el pedido cobrado vacío.

**Modelo mental:** Declarar un campo `final` es atornillar la carpeta al escritorio, pero si dejas hojas sueltas mutables dentro, cualquiera puede arrancarlas; `List.copyOf` plastifica una copia propia de las hojas al entrar.

#### Cómo funciona

```mermaid
flowchart LR
  Ext["ArrayList externa"] -->|"List.copyOf(lineas)"| Int["Lista inmutable interna"]
  Ext -->|"ext.add('extra')"| NoEff["Pedido permanece 100% intacto"]
```

1. **Blindar en el constructor compacto:** `lineas = List.copyOf(lineas);` crea una copia inmutable independiente (y si ya era inmutable, reutiliza sin copiar extra).
2. **Comprobar que nadie puede mutar la salida:** Intentar `pedido.lineas().add(...)` lanza `UnsupportedOperationException`.
3. **Combinar con elementos inmutables:** Si los elementos dentro de la lista también son `record`s inmutables, logras inmutabilidad profunda real.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `PedidoInmutable.java` en `~/labs/java/tienda-aurora` para blindar un `record` frente a mutaciones externas:

```java
import java.util.*;

record PedidoSeguro(String id, List<String> skus) {
    PedidoSeguro {
        skus = List.copyOf(skus);
    }
}

public class PedidoInmutable {
    public static void main(String[] args) {
        List<String> carritoTemporal = new ArrayList<>();
        carritoTemporal.add("CAF-001");
        PedidoSeguro pedido = new PedidoSeguro("PED-500", carritoTemporal);

        carritoTemporal.add("HACK-999"); // mutamos la lista original
        System.out.println("Carrito temporal : " + carritoTemporal);
        System.out.println("Pedido blindado  : " + pedido.skus());
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac PedidoInmutable.java && java PedidoInmutable
```

Al añadir `"HACK-999"` a `carritoTemporal`, `pedido.skus()` sigue teniendo solo `["CAF-001"]` gracias a `List.copyOf(skus)` en el constructor compacto.

**Salida esperada:**
```text
Carrito temporal : [CAF-001, HACK-999]
Pedido blindado  : [CAF-001]
```

> **Trampa común:** Usar `Collections.unmodifiableList(skus)` en el constructor: eso solo crea una vista de solo lectura sobre la MISMA lista externa, así que mutar `carritoTemporal` SÍ corrompe el pedido.

**Si algo falla:**
- **`NullPointerException` en `List.copyOf`:** `List.copyOf` rechaza listas `null` o con elementos `null`; valida antes si necesitas mensaje personalizado.

#### Ejercicio verificable 1
¿Por qué `List.copyOf(lista)` protege mejor un constructor que `Collections.unmodifiableList(lista)`?

**Respuesta esperada:** Porque List.copyOf desvincula la copia de la lista externa mutable, mientras unmodifiableList solo crea una vista sobre la lista original

</details>

### Tema 2: Copia superficial frente a copia profunda (wither pattern) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- distinguir compartir una referencia interna de clonar realmente el estado
- evolucionar objetos inmutables usando métodos *wither* (`conEstado(...)`, `agregarSku(...)`)
- evitar el método obsoleto `Object.clone()` y sus trampas

**Problema real:** Un código intenta duplicar un cliente usando `Object.clone()`; ambos clones terminan apuntando a la misma `ArrayList` de direcciones y borrar una dirección en la copia la borra en el original.

**Modelo mental:** Un método *wither* es como «Guardar como...» en un documento: conservas intacta la versión original y generas una nueva versión limpia con la modificación solicitada.

#### Cómo funciona

```mermaid
flowchart LR
  V1["Pedido v1 (PENDIENTE)"] -->|"v1.marcarPagado()"| V2["Pedido v2 (PAGADO)"]
  V1 -.->|"intacto"| Hist["Historial seguro"]
```

1. **Reemplazar `clone()` por constructores de copia o *withers*:** Son claros, tipados y no lanzan `CloneNotSupportedException`.
2. **Construir nueva instancia:** `PedidoRegistro conEstado(String nuevo)` retorna `new PedidoRegistro(id, nuevo, skus)`.
3. **Razonar sin sorpresas en concurrencia:** Objetos inmutables pueden compartirse entre hilos sin `synchronized`.

#### Conceptos clave
- **Aliasing:** Dos variables distintas apuntando al mismo objeto mutable en memoria, causando cambios inesperados a distancia.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `DemoWither.java` para evolucionar un pedido inmutable con métodos *wither*:

```java
import java.util.*;

record PedidoVersionado(String id, String estado, List<String> skus) {
    PedidoVersionado { skus = List.copyOf(skus); }

    PedidoVersionado conEstado(String nuevoEstado) {
        return new PedidoVersionado(id, nuevoEstado, skus);
    }

    PedidoVersionado agregarSku(String sku) {
        List<String> nuevos = new ArrayList<>(skus);
        nuevos.add(sku);
        return new PedidoVersionado(id, estado, nuevos);
    }
}

public class DemoWither {
    public static void main(String[] args) {
        PedidoVersionado v1 = new PedidoVersionado("PED-501", "BORRADOR", List.of("CAF-001"));
        PedidoVersionado v2 = v1.agregarSku("TAZ-002").conEstado("CONFIRMADO");
        System.out.println("v1: " + v1);
        System.out.println("v2: " + v2);
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac DemoWither.java && java DemoWither
```

`v1` nunca se altera y `v2` nace con el nuevo SKU y estado `CONFIRMADO` de forma atómica y segura para múltiples hilos.

**Salida esperada:**
```text
v1: PedidoVersionado[id=PED-501, estado=BORRADOR, skus=[CAF-001]]
v2: PedidoVersionado[id=PED-501, estado=CONFIRMADO, skus=[CAF-001, TAZ-002]]
```

> **Trampa común:** Implementar `Cloneable` y usar `super.clone()` creyendo que hace una copia profunda: solo copia referencias de primer nivel.

**Si algo falla:**
- **`UnsupportedOperationException` dentro de `agregarSku`:** Recuerda crear `new ArrayList<>(skus)` antes de llamar `.add(sku)` porque `skus` es inmutable.

#### Ejercicio verificable 2
¿Qué ventaja ofrece un método *wither* frente a un `setter` mutable cuando varios hilos leen el mismo objeto?

**Respuesta esperada:** Permite compartir versiones anteriores sin bloqueos ni carreras de datos porque ninguna instancia cambia tras crearse

</details>

### Tema 3: Clases anidadas estáticas frente a internas (fuga de this$0) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- distinguir una clase anidada `static` de una clase interna no estática
- entender la referencia oculta `this$0` que retiene a la clase contenedora en memoria
- aplicar la regla de declarar siempre `static class` salvo que realmente necesites el estado de la instancia externa

**Problema real:** Un objeto grande de 50 MB (caché temporal) crea una clase interna pequeña y la devuelve a un listener de larga vida; los 50 MB jamás pueden ser liberados por el recolector de basura.

**Modelo mental:** Una clase interna no estática lleva una cuerda invisible atada al edificio entero; marcarla `static` corta esa cuerda para que viaje liviana y sola.

#### Cómo funciona

```mermaid
flowchart LR
  Inner["class Interna (sin static)"] -->|"retiene this$0"| Big["ObjetoPadre (50 MB atrapados)"]
  Static["static class Anidada"] -.->|"sin referencia oculta"| Free["ObjetoPadre liberado por GC"]
```

1. **Añadir `static` por defecto:** `static class Resumen { ... }` no guarda referencia a la instancia externa.
2. **Usar `record` anidado:** Todo `record` declarado dentro de otra clase es implícitamente `static` en Java.
3. **Inspeccionar el efecto:** Una clase `static` se instancia directo (`new Contenedor.Resumen(...)`) sin necesitar un `new Contenedor()`.

#### Conceptos clave
- **`this$0`:** Campo sintético generado por `javac` dentro de clases internas no estáticas apuntando a la instancia externa.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `ClasesAnidadas.java` para comprobar cómo una clase `static` anidada vive independiente de la instancia padre:

```java
public class ClasesAnidadas {
    private final String etiqueta = "ContenedorPesado";

    static class ResumenLiviano {
        private final String texto;
        ResumenLiviano(String texto) { this.texto = texto; }
        String texto() { return texto; }
    }

    public static void main(String[] args) {
        ResumenLiviano resumen = new ClasesAnidadas.ResumenLiviano("Pedido PED-502 listo");
        System.out.println("Instanciado sin retener padre: " + resumen.texto());
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac ClasesAnidadas.java && java ClasesAnidadas
```

`ResumenLiviano` puede instanciarse sin crear un `ClasesAnidadas` y no mantiene ningún puntero `this$0` hacia `etiqueta`.

**Salida esperada:**
```text
Instanciado sin retener padre: Pedido PED-502 listo
```

**Trampa común:** Crear clases internas no estáticas para Builders, nodos de lista o DTOs dentro de servicios pesados: retienen la instancia del servicio entero.

**Si algo falla:**
- **`non-static variable cannot be referenced from a static context`:** Si tu clase anidada `static` necesita un dato del padre, pásalo explícitamente por constructor en vez de quitar `static`.

#### Ejercicio verificable 3
¿Por qué una clase interna no estática puede provocar fugas de memoria si sobrevive más que su clase externa?

**Respuesta esperada:** Porque guarda una referencia oculta (this$0) hacia la instancia externa que impide al recolector de basura liberarla

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Inmutabilidad real en records que contienen colecciones**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Inmutabilidad profunda, copias defensivas y memoria de referencias** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un endpoint compara tokens con `if (token == "secreto")` y devuelve `false` aunque el texto sea idéntico. ¿Qué compara `==` en objetos Java frente a `.equals()`?

#### Procedimiento recomendado antes de programar (Inmutabilidad profunda, copias defensivas y memoria de referencias)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Inmutabilidad profunda, copias defensivas y memoria de referencias** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Inmutabilidad profunda, copias defensivas y memoria de referencias** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Inmutabilidad profunda, copias defensivas y memoria de referencias** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Inmutabilidad profunda, copias defensivas y memoria de referencias** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Inmutabilidad profunda, copias defensivas y memoria de referencias** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Inmutabilidad profunda, copias defensivas y memoria de referencias** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 8](/curso/java/8) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 10](/curso/java/10).
