# Módulo 5: Clases y principios SOLID

**Objetivo:** escribir clases pequeñas y cohesivas, modelar valores con records inmutables y aplicar los cinco principios SOLID (SRP, OCP, LSP, ISP y DIP) y la composición sobre herencia, viendo en cada uno el error real que evita en el código de Reparto.

**Fuente:** ideas de Robert C. Martin («Clean Code», capítulo 10, y «Clean Architecture», parte III, sobre los principios SOLID) y la documentación oficial de Java 25 (records e interfaces). Probado el 8 de diciembre de 2026 con Java 25 (OpenJDK 25.0.5): cada versión se ejecutó con `java Reparto.java`; las salidas, el error de compilación y las excepciones son los reales.

**Para practicar:** en tu carpeta `reparto`, escribe cada versión en `Reparto.java` (todas las clases del ejemplo en el mismo archivo) y ejecuta `java Reparto.java`.

## Aprende construyendo

### Tema 1: Clases pequeñas y cohesivas · Intermedio · 15 min

#### Explicación

Una clase es **pequeña** cuando tiene pocas responsabilidades, no cuando tiene pocas líneas. Es **cohesiva** cuando sus métodos usan casi todos sus campos: todo en ella trata de lo mismo. Si un grupo de métodos usa unos campos y otro grupo usa otros, adentro hay dos clases esperando separarse.

#### Ejemplos

```animacion
cc05-cohesion
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Medir la cohesión a ojo
paso: En la primera versión, mira qué campos usa `calcularTarifa`: `kilos` y `esExpress`.
paso: Mira qué campos usa `describirConductor`: `nombreConductor` y `placaVehiculo`.
paso: No comparten ninguno: son dos grupos, y cada grupo es una clase (`Pedido` y `Conductor`).
```

### Tema 2: Records y objetos de valor inmutables · Intermedio · 20 min

#### Explicación

Un **objeto de valor** (value object) representa un valor del negocio, como una cantidad de dinero o un peso: dos con los mismos datos son iguales y no cambian. Se modela con un **record**, que es **inmutable** (sus campos son `private final`) y trae `equals` por valor. Para «cambiar» un valor se crea otro: `sumar` devuelve un `Dinero` nuevo. El constructor compacto impide que nazca un valor inválido.

#### Ejemplos

```animacion
cc05-records
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Sumar sin cambiar nada
paso: Escribe `Dinero total = new Dinero(5000).sumar(new Dinero(3600)).sumar(new Dinero(4000));`.
paso: Escribe `System.out.println(total);`.
paso: Ejecuta `java Reparto.java`. Sale `Dinero[pesos=12600]`: el `toString` que el record trae hecho.
```

```pasos
titulo: Ejemplo 2 · Ni desde adentro se cambia
paso: Dentro del record `Dinero`, agrega el método `void cambiar() { pesos = 1; }`.
paso: Ejecuta `java Reparto.java`.
paso: Sale `error: cannot assign a value to final variable pesos`: el campo es `final` también para el propio record.
```

### Tema 3: Principio de responsabilidad única (SRP) · Intermedio · 20 min

#### Explicación

El **principio de responsabilidad única** (SRP, Single Responsibility Principle) dice que una clase debe tener un solo motivo para cambiar, o sea, responder a un solo grupo de personas del negocio. Si la tarifa la decide el área comercial, la guía la diseña operaciones y la base de datos es de sistemas, juntarlas en una clase hace que el cambio de uno pueda dañar lo de otro.

#### Ejemplos

```animacion
cc05-srp
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Preguntar quién pide el cambio
paso: Lee cada método de la primera versión de `Envio` y pregunta: ¿quién pediría cambiarlo?
paso: `calcularTarifa`: el área comercial. `generarGuia`: operaciones. `guardar`: sistemas.
paso: Tres respuestas distintas son tres responsabilidades: van a tres clases.
```

### Tema 4: Principio abierto/cerrado (OCP) · Intermedio · 20 min

#### Explicación

El **principio abierto/cerrado** (OCP, Open/Closed Principle) dice que el código debe estar abierto a extenderse y cerrado a modificarse: agregar un comportamiento nuevo no debería obligar a editar código que ya funciona. Se logra con una **interfaz**: cada caso nuevo es una clase que la implementa, y quien usa la interfaz no cambia.

#### Ejemplos

```animacion
cc05-ocp
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Una modalidad nocturna
paso: Escribe `record Nocturno() implements Modalidad { public long recargo() { return 2500; } }`.
paso: En `main`, escribe `System.out.println(calcularTarifa(new Nocturno(), 3));`.
paso: Ejecuta `java Reparto.java`. Sale `11100` (8600 + 2500), y `calcularTarifa` no se tocó.
```

### Tema 5: Principio de sustitución de Liskov (LSP) · Avanzado · 20 min

#### Explicación

El **principio de sustitución de Liskov** (LSP, Liskov Substitution Principle) dice que una subclase debe poder usarse en cualquier lugar donde se usa su clase padre sin romper nada. Si `Bicicleta` hereda de `Vehiculo` pero lanza una excepción donde `Vehiculo` funcionaba, el código que confiaba en `Vehiculo` se rompe. La señal típica: una subclase que lanza `UnsupportedOperationException`.

#### Ejemplos

```animacion
cc05-lsp
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Buscar la señal
paso: En la primera versión, busca `UnsupportedOperationException` en las subclases.
paso: La encuentras en `Bicicleta.cargar`: la hija rechaza algo que el padre acepta.
paso: El arreglo no es atrapar la excepción: es que el contrato (la capacidad) sea parte de todos los vehículos.
```

### Tema 6: Principio de segregación de interfaces (ISP) · Intermedio · 15 min

#### Explicación

El **principio de segregación de interfaces** (ISP, Interface Segregation Principle) dice que ninguna clase debe verse obligada a implementar métodos que no usa. Una interfaz grande que lo pide todo obliga a implementaciones falsas que lanzan excepciones. Se arregla partiéndola en interfaces pequeñas; una clase puede implementar varias.

#### Ejemplos

```animacion
cc05-isp
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Implementar dos interfaces
paso: Lee `class Moto implements Transporte, Motorizado`: las interfaces se separan con coma.
paso: `Moto` escribe los métodos de las dos: `cargar` y `tanquear`.
paso: `Bicicleta implements Transporte` escribe solo `cargar`. Ya no existe un `tanquear` falso.
```

### Tema 7: Principio de inversión de dependencias (DIP) · Avanzado · 20 min

#### Explicación

El **principio de inversión de dependencias** (DIP, Dependency Inversion Principle) dice que las reglas del negocio no deben depender de detalles técnicos (SMS, base de datos), sino de interfaces. El servicio recibe la interfaz por su constructor y alguien de afuera le pasa la implementación; eso se llama **inyección de dependencias**. Spring hace ese trabajo por ti, como verás en los capítulos de Spring.

#### Ejemplos

```animacion
cc05-dip
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Encontrar la dependencia escondida
paso: En la primera versión, busca la palabra `new` dentro de `ServicioDeEntregas`.
paso: `new NotificadorSms()` ata el servicio al SMS para siempre.
paso: Cámbialo por un parámetro del constructor de tipo `Notificador`: quien crea el servicio decide cuál usar.
```

### Tema 8: Composición sobre herencia · Intermedio · 20 min

#### Explicación

**Herencia** (`extends`) dice «es un»: un `EnvioExpress` es un `Envio`. **Composición** dice «tiene un»: un envío tiene recargos. La herencia crece mal cuando las variantes se combinan: cada combinación pide una subclase nueva. Con composición se arma cualquier combinación juntando piezas, sin clases nuevas. Prefiere composición y deja la herencia para un «es un» que no cambia.

#### Ejemplos

```animacion
cc05-composicion
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Contar las clases
paso: Con herencia y dos recargos (express y refrigerado) necesitas 4 clases: sin recargo, cada uno solo y los dos juntos.
paso: Con tres recargos son 8 combinaciones; con cuatro, 16.
paso: Con composición, cada recargo nuevo es una constante más: `static final Recargo FRAGIL = new Recargo("Frágil", 3000);`.
```
