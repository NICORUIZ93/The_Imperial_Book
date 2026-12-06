# Módulo 9: Inmutabilidad profunda, copias defensivas y memoria de referencias

> **De dónde venimos:** En el [Módulo 8: Sealed y pattern matching](/curso/java/8) dejaste listo en `~/labs/java/tienda-aurora`: *Máquina de estados de Pedido (Pendiente, Pagado, Cancelado) verificada exhaustivamente en compilación*. Seguimos trabajando dentro de **la misma carpeta `~/labs/java/tienda-aurora`** de **Tienda Aurora Java (tienda-aurora)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Inmutabilidad profunda, copias defensivas y memoria de referencias**.

## Aprende construyendo

### Tema 1: Inmutabilidad real en records que contienen colecciones · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- descubrir por qué un `record` con una `List` mutable NO es inmutable por sí solo
- blindar colecciones en el constructor compacto usando `List.copyOf(...)`
- garantizar que modificar la lista original del llamador nunca corrompa un pedido ya creado

> **Antes de empezar:** Un campo `final List<String> items` impide cambiar la *referencia* a la lista, pero NO impide que alguien llame a `items.add("hack")` sobre la misma lista en memoria.

> **Problema real:** Creas un `Pedido` con una `ArrayList` de líneas, apruebas el cobro y luego otro método hace `listaOriginal.clear()`, dejando el pedido cobrado vacío.

> **Modelo mental:** Declarar un campo `final` es atornillar la carpeta al escritorio, pero si dejas hojas sueltas mutables dentro, cualquiera puede arrancarlas; `List.copyOf` plastifica una copia propia de las hojas al entrar.

#### Cómo funciona

```mermaid
flowchart LR
  Ext["ArrayList externa"] -->|"List.copyOf(lineas)"| Int["Lista inmutable interna"]
  Ext -->|"ext.add('extra')"| NoEff["Pedido permanece 100% intacto"]
```

1. **Blindar en el constructor compacto:** `lineas = List.copyOf(lineas);` crea una copia inmutable independiente (y si ya era inmutable, reutiliza sin copiar extra).
2. **Comprobar que nadie puede mutar la salida:** Intentar `pedido.lineas().add(...)` lanza `UnsupportedOperationException`.
3. **Combinar con elementos inmutables:** Si los elementos dentro de la lista también son `record`s inmutables, logras inmutabilidad profunda real.

#### Glosario del tema
- **Inmutabilidad superficial (*shallow*):** Referencias finales que todavía apuntan a estructuras mutables (`ArrayList`, `Date`).
- **Inmutabilidad profunda (*deep*):** Ni las referencias ni los objetos alcanzables desde ellas pueden alterarse tras construirse.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `PedidoInmutable.java` · Qué tienes listo antes de este paso: tu proyecto vivo en `~/labs/java/tienda-aurora` (ya tienes `EstadosSellados.java`, `PatternMatchingPagos.java`, `DemoEnumEnvio.java`) · Comando para probarlo: `javac PedidoInmutable.java && java PedidoInmutable`.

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

> **Salida esperada:**
> ```text
> Carrito temporal : [CAF-001, HACK-999]
> Pedido blindado  : [CAF-001]
> ```

> **Trampa común:** Usar `Collections.unmodifiableList(skus)` en el constructor: eso solo crea una vista de solo lectura sobre la MISMA lista externa, así que mutar `carritoTemporal` SÍ corrompe el pedido.

> **Si algo falla:**
> - **`NullPointerException` en `List.copyOf`:** `List.copyOf` rechaza listas `null` o con elementos `null`; valida antes si necesitas mensaje personalizado.

> **Dudas frecuentes:**
> - *¿`List.copyOf` copia siempre la lista aunque ya sea inmutable?* No: en la implementación del JDK, si recibe una lista ya creada por `List.of`/`List.copyOf`, devuelve la misma referencia en O(1).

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

> **Antes de empezar:** Si un objeto es inmutable, ¿cómo cambias un dato? Creando una nueva versión con el cambio aplicado y dejando intacta la anterior.

> **Problema real:** Un código intenta duplicar un cliente usando `Object.clone()`; ambos clones terminan apuntando a la misma `ArrayList` de direcciones y borrar una dirección en la copia la borra en el original.

> **Modelo mental:** Un método *wither* es como «Guardar como...» en un documento: conservas intacta la versión original y generas una nueva versión limpia con la modificación solicitada.

#### Cómo funciona

```mermaid
flowchart LR
  V1["Pedido v1 (PENDIENTE)"] -->|"v1.marcarPagado()"| V2["Pedido v2 (PAGADO)"]
  V1 -.->|"intacto"| Hist["Historial seguro"]
```

1. **Reemplazar `clone()` por constructores de copia o *withers*:** Son claros, tipados y no lanzan `CloneNotSupportedException`.
2. **Construir nueva instancia:** `PedidoRegistro conEstado(String nuevo)` retorna `new PedidoRegistro(id, nuevo, skus)`.
3. **Razonar sin sorpresas en concurrencia:** Objetos inmutables pueden compartirse entre hilos sin `synchronized`.

#### Glosario del tema
- **Método *wither*:** Método en un objeto inmutable que devuelve una copia nueva con uno de sus atributos actualizado.
- **Aliasing:** Dos variables distintas apuntando al mismo objeto mutable en memoria, causando cambios inesperados a distancia.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `DemoWither.java` · Qué tienes listo antes de este paso: tu proyecto vivo en `~/labs/java/tienda-aurora` (ya tienes `PatternMatchingPagos.java`, `DemoEnumEnvio.java`, `PedidoInmutable.java`) · Comando para probarlo: `javac DemoWither.java && java DemoWither`.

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

> **Salida esperada:**
> ```text
> v1: PedidoVersionado[id=PED-501, estado=BORRADOR, skus=[CAF-001]]
> v2: PedidoVersionado[id=PED-501, estado=CONFIRMADO, skus=[CAF-001, TAZ-002]]
> ```

> **Trampa común:** Implementar `Cloneable` y usar `super.clone()` creyendo que hace una copia profunda: solo copia referencias de primer nivel.

> **Si algo falla:**
> - **`UnsupportedOperationException` dentro de `agregarSku`:** Recuerda crear `new ArrayList<>(skus)` antes de llamar `.add(sku)` porque `skus` es inmutable.

> **Dudas frecuentes:**
> - *¿No consume mucha memoria crear copias nuevas?* Para objetos pequeños de corta vida, el recolector generacional de la JVM los recicla en nanosegundos con costo mínimo.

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

> **Antes de empezar:** Una clase declarada dentro de otra sin `static` guarda secretamente un puntero (`this$0`) hacia el objeto padre que la creó.

> **Problema real:** Un objeto grande de 50 MB (caché temporal) crea una clase interna pequeña y la devuelve a un listener de larga vida; los 50 MB jamás pueden ser liberados por el recolector de basura.

> **Modelo mental:** Una clase interna no estática lleva una cuerda invisible atada al edificio entero; marcarla `static` corta esa cuerda para que viaje liviana y sola.

#### Cómo funciona

```mermaid
flowchart LR
  Inner["class Interna (sin static)"] -->|"retiene this$0"| Big["ObjetoPadre (50 MB atrapados)"]
  Static["static class Anidada"] -.->|"sin referencia oculta"| Free["ObjetoPadre liberado por GC"]
```

1. **Añadir `static` por defecto:** `static class Resumen { ... }` no guarda referencia a la instancia externa.
2. **Usar `record` anidado:** Todo `record` declarado dentro de otra clase es implícitamente `static` en Java.
3. **Inspeccionar el efecto:** Una clase `static` se instancia directo (`new Contenedor.Resumen(...)`) sin necesitar un `new Contenedor()`.

#### Glosario del tema
- **`this$0`:** Campo sintético generado por `javac` dentro de clases internas no estáticas apuntando a la instancia externa.
- **Fuga de memoria (*memory leak*):** Retención involuntaria de referencias que impide al Garbage Collector liberar objetos que ya no se usan.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `ClasesAnidadas.java` · Qué tienes listo antes de este paso: tu proyecto vivo en `~/labs/java/tienda-aurora` (ya tienes `DemoEnumEnvio.java`, `PedidoInmutable.java`, `DemoWither.java`) · Comando para probarlo: `javac ClasesAnidadas.java && java ClasesAnidadas`.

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

> **Salida esperada:**
> ```text
> Instanciado sin retener padre: Pedido PED-502 listo
> ```

> **Trampa común:** Crear clases internas no estáticas para Builders, nodos de lista o DTOs dentro de servicios pesados: retienen la instancia del servicio entero.

> **Si algo falla:**
> - **`non-static variable cannot be referenced from a static context`:** Si tu clase anidada `static` necesita un dato del padre, pásalo explícitamente por constructor en vez de quitar `static`.

> **Dudas frecuentes:**
> - *¿Los `enum` y `record` anidados también son implícitamente `static`?* Sí, ambos son siempre `static` de forma automática en Java.

#### Ejercicio verificable 3
¿Por qué una clase interna no estática puede provocar fugas de memoria si sobrevive más que su clase externa?

**Respuesta esperada:** Porque guarda una referencia oculta (this$0) hacia la instancia externa que impide al recolector de basura liberarla

</details>

> **Hacia dónde vamos:** Ya tienes listo *Objeto Pedido inmutable de extremo a extremo protegido contra modificación externa de sus listas internas* dentro de `~/labs/java/tienda-aurora`. En el [Módulo 10: Fechas, dinero y Regex](/curso/java/10) continuaremos sobre estos mismos archivos para avanzar a **Librería estándar profesional: java.time, BigDecimal y Regex**.
