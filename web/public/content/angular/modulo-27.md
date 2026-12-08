# Módulo 27: Arquitectura por features

**Objetivo:** ordenar una aplicación que crece en las carpetas `core/`, `shared/` y `features/`, cargar cada feature con sus propias rutas, respetar las reglas de importación, usar alias en `tsconfig.json`, detectar dependencias circulares y dividir componentes que hacen demasiado.

**Fuente:** documentación oficial de Angular 22 (angular.dev, guía de estilo). Probado el 8 de diciembre de 2026 con Angular 22.3: la panadería ordenada en tres carpetas, `loadChildren` con la salida real de `ng build`, los alias `paths` con su error real cuando faltan, una feature que importa otra, un import circular y dos servicios que se piden entre sí (ninguno de los dos da aviso en `ng build`; los errores son los de la consola).

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: Las carpetas core, shared y features · Básico · 10 min

#### Explicación

Con cinco componentes, una carpeta `src/app` basta. Con cincuenta, encontrar algo cuesta. La **arquitectura por features** ordena el código por partes del negocio: cada **feature** (funcionalidad) es una carpeta con todo lo de esa parte, como el catálogo o el pedido. Al lado van `core/`, con lo que existe una vez, y `shared/`, con lo que usan varias features.

#### Ejemplos

```animacion
a27-carpetas
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Crear una feature nueva con la CLI
paso: En la terminal: `ng g c features/ofertas/lista-ofertas`.
paso: La CLI crea la carpeta y responde `CREATE src/app/features/ofertas/lista-ofertas/lista-ofertas.ts (212 bytes)`, junto con su `.html`, `.css` y `.spec.ts`.
paso: Todo lo de ofertas vivirá en `features/ofertas/`: si un día se elimina esa parte del negocio, se borra una sola carpeta.
```

### Tema 2: Qué va en cada carpeta · Básico · 15 min

#### Explicación

En **core** va lo que se crea una sola vez y usa toda la aplicación: servicios con `providedIn: 'root'` (carrito, sesión), interceptores y el encabezado. En **shared** van piezas reutilizables que no saben nada del negocio: componentes que reciben datos con `input()`, pipes e interfaces. En cada **feature** van sus pantallas, sus rutas y lo que solo ella usa.

#### Ejemplos

```animacion
a27-que-va
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Decidir dónde va un archivo
paso: Un servicio de sesión que usan todas las pantallas: `ng g s core/sesion`. En Angular 22 la CLI lo crea con `@Service()`; en proyectos existentes verás `@Injectable({ providedIn: 'root' })`, que hace lo mismo.
paso: Un pipe que muestra fechas como «8 de diciembre»: `shared/`, porque lo usarán el pedido y las ofertas.
paso: El formulario de dirección de entrega: `features/pedido/`, porque solo lo usa el pedido.
```

### Tema 3: Rutas por feature con loadChildren · Intermedio · 15 min

#### Explicación

Cada feature tiene su archivo de rutas, por ejemplo `catalogo.routes.ts`, que exporta una lista `Routes`. En `app.routes.ts`, **loadChildren** carga esa lista solo cuando alguien entra a la ruta, igual que `loadComponent` pero con todas las rutas de la feature. Así `app.routes.ts` queda corto y cada feature llega en su propio archivo perezoso.

#### Ejemplos

```animacion
a27-load-children
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Agregar una ruta dentro de la feature
paso: En `catalogo.routes.ts` agrega `{ path: ':id', component: DetalleProducto }` debajo de la ruta vacía.
paso: No toques `app.routes.ts`: la feature ya tiene `/catalogo`, así que la nueva ruta queda en `/catalogo/1`.
paso: Todo el código de la feature, incluido el detalle, sigue llegando en el archivo `catalogo-routes`.
```

### Tema 4: Reglas de importación · Intermedio · 15 min

#### Explicación

Tres reglas mantienen las carpetas independientes. Una feature puede importar de `core` y de `shared`. Una feature no importa otra feature. Y `shared` no importa features. Si dos features necesitan la misma pieza, esa pieza se mueve a `shared`. Angular no revisa estas reglas: compila igual, pero las features quedan amarradas entre sí.

#### Ejemplos

```animacion
a27-reglas
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Arreglar la regla rota
paso: El pedido quería mostrar productos. Lo que se repite es la tarjeta, que ya está en `shared/tarjeta-producto.ts`.
paso: En `resumen-pedido.ts`, importa `TarjetaProducto` desde `@shared/tarjeta-producto` en vez de `ListaProductos`.
paso: `ng build` todavía muestra un trozo sin nombre (`-`), pero ahora solo trae la tarjeta y el pipe de `shared`, que usan las dos. Eso está bien: el pedido ya no depende del catálogo.
```

```pasos
titulo: Ejemplo 2 · Revisar shared y core
paso: En la terminal: `grep -rn "@features" src/app/shared src/app/core`.
paso: Si no imprime nada, `shared` y `core` no importan ninguna feature.
paso: Corre esta búsqueda antes de cada `git commit`.
```

### Tema 5: Alias de rutas en tsconfig (paths) · Intermedio · 15 min

#### Explicación

Un **alias** es un nombre corto para una carpeta. Desde `features/catalogo/` habría que escribir `'../../core/carrito.service'`; con un alias se escribe `'@core/carrito.service'`, sin contar carpetas. Se configura en `tsconfig.json`, dentro de `compilerOptions`, con **paths**. TypeScript 6, el de Angular 22, ya no necesita `baseUrl`: el camino se escribe desde la raíz con `./`.

#### Ejemplos

```animacion
a27-paths
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Mover un archivo sin romper nada
paso: Con alias, `lista-productos.ts` importa `'@shared/producto'`.
paso: Mueve `lista-productos.ts` a `features/catalogo/paginas/`.
paso: El import `'@shared/producto'` sigue funcionando; con `'../../shared/producto'` habría que cambiarlo a `'../../../shared/producto'`.
```

### Tema 6: Dependencias circulares · Avanzado · 15 min

#### Explicación

Hay una **dependencia circular** cuando A necesita a B y B necesita a A. Puede pasar entre servicios (se piden uno al otro con `inject`) o entre archivos (se importan uno al otro). En Angular 22.3, `ng build` no avisa de ninguna de las dos: el error aparece en la consola del navegador. En los servicios, el código `NG0200` y la línea `Path` muestran el círculo completo.

#### Ejemplos

```animacion
a27-circular
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Romper el círculo de servicios
paso: El carrito y el pedido se pedían uno al otro para conocer los productos elegidos.
paso: Esos productos se mueven a un tercer servicio en `core/`, que no pide a nadie.
paso: Carrito y pedido piden ese tercer servicio: ya no hay círculo y la página vuelve a abrir.
```

```pasos
titulo: Ejemplo 2 · Prevenir el círculo entre archivos
paso: Casi todos los imports circulares entre carpetas nacen de romper las reglas del tema 4.
paso: Si `shared` nunca importa features y una feature nunca importa otra, el círculo entre carpetas no puede formarse.
paso: Por eso la búsqueda con `grep` del tema 4 también sirve para detectarlos.
```

### Tema 7: Un componente, una responsabilidad · Básico · 15 min

#### Explicación

La regla dice: cada componente hace un solo trabajo. Si para describirlo usas «y» (muestra la lista y da formato al precio y dibuja la tarjeta), son varios trabajos. Cada trabajo se separa en su pieza: un pipe para el formato, un componente para la tarjeta. Las piezas pequeñas se prueban más fácil, se entienden en un vistazo y se reutilizan.

#### Ejemplos

```animacion
a27-responsabilidad
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Contar los trabajos de un componente
paso: Lee la clase y escribe en una frase qué hace.
paso: Si la frase tiene «y», marca cada parte como un trabajo.
paso: Lo que no depende del negocio (formato, una tarjeta) va a `shared`; lo que es de una sola pantalla se queda en su feature.
```
