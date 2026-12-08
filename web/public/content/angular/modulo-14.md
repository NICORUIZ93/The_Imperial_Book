# Módulo 14: Inyección de dependencias moderna

**Objetivo:** pedirle a Angular lo que un componente necesita con `inject()`, decidir qué entrega Angular con proveedores (`useClass`, `useValue`, `useFactory`) e `InjectionToken`, y entender cuándo se comparte una copia y cuándo cada componente tiene la suya.

**Fuente:** documentación oficial de Angular 22 (angular.dev). Probado el 8 de diciembre de 2026 con Angular 22.3: `inject()` en campos y en el constructor, un servicio que inyecta otro, `providers` en `app.config.ts` y en un componente con `useClass`, `useValue` y `useFactory`, `InjectionToken` con y sin `factory`, dos copias de un servicio con `providers` en el componente, la inyección por constructor, y los errores NG0203 y NG0201.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: Inyección de dependencias (DI) · Básico · 15 min

#### Explicación

Una **dependencia** es algo que una clase necesita para trabajar, como un servicio de precios. Con la **inyección de dependencias** (dependency injection, DI), la clase no crea lo que necesita con `new`: se lo pide a Angular, que lo crea, lo guarda y lo entrega. Así varias clases pueden compartir la misma copia, y cambiar lo que se entrega no obliga a tocar a quien lo pide.

#### Ejemplos

```animacion
a14-di
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Otro precio en el mismo servicio
paso: En `precios.ts`, dentro de la clase, agrega: `almojabana() { return 2200; }`.
paso: En la plantilla de `Vitrina`, otra línea: `<p>Almojábana: {{ precios.almojabana() }}</p>`.
paso: La página muestra «Pan de bono: 2500» y «Almojábana: 2200». La Vitrina usa todo lo que trae el servicio que recibió.
```

### Tema 2: inject() · Básico · 15 min

#### Explicación

`inject()` es la función con la que se pide una dependencia. Solo funciona mientras Angular está creando algo: en un campo de la clase, en el constructor o dentro de una función `useFactory`. A ese momento se le llama **contexto de inyección** (injection context). Un servicio también puede pedir otros servicios con `inject()`.

#### Ejemplos

```animacion
a14-inject
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un servicio que usa otro
paso: Crea el servicio con `ng g s cajero`.
paso: En `cajero.ts`, dentro de la clase: `private precios = inject(Precios);` (agrega `inject` al `import` e importa `Precios` de `./precios`).
paso: Debajo, un método: `cobrar(cantidad: number) { return cantidad * this.precios.pan(); }`.
paso: En `Vitrina`: `cajero = inject(Cajero);` y en la plantilla `<p>Tres panes: {{ cajero.cobrar(3) }}</p>`. Se ve «Tres panes: 7500».
```

### Tema 3: Proveedores: useClass · Intermedio · 20 min

#### Explicación

Un **proveedor** (provider) le dice a Angular qué entregar cuando alguien pide algo. Se escribe `{ provide: LoQueSePide, useClass: LoQueSeEntrega }` y va en la lista `providers` de `app.config.ts`. Con **useClass** se entrega una clase distinta en lugar de la original: quien la pide no se entera del cambio.

#### Ejemplos

```animacion
a14-useclass
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Por qué PreciosNavidad lleva @Injectable()
paso: Quita `@Injectable()` de `PreciosNavidad` y guarda.
paso: La página sigue mostrando 2000, pero la consola (F12) avisa: `DEPRECATED: DI is instantiating a token "PreciosNavidad" that inherits its @Injectable decorator but does not provide one itself.`
paso: El aviso dice que heredar el decorador de `Precios` dejará de funcionar. Vuelve a poner `@Injectable()` y el aviso desaparece.
```

### Tema 4: InjectionToken y useValue · Intermedio · 15 min

#### Explicación

Un texto o un número no son clases, así que no se pueden pedir por su nombre. Un **InjectionToken** es una etiqueta para pedir esos valores: `new InjectionToken<string>('NOMBRE_TIENDA')`, donde `<string>` dice qué tipo de valor entrega. Con **useValue** el proveedor entrega un valor fijo, tal cual.

#### Ejemplos

```animacion
a14-token
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un token de número
paso: En `tokens.ts`: `export const PEDIDO_MINIMO = new InjectionToken<number>('PEDIDO_MINIMO');`.
paso: En `providers` de `app.config.ts`: `{ provide: PEDIDO_MINIMO, useValue: 5000 },` (con su `import` desde `./tokens`).
paso: En `Encabezado`: `minimo = inject(PEDIDO_MINIMO);` y en la plantilla `<p>Pedido mínimo: {{ minimo }}</p>`. Se ve «Pedido mínimo: 5000».
```

### Tema 5: useFactory · Intermedio · 15 min

#### Explicación

Con **useFactory** el proveedor recibe una función: Angular la ejecuta la primera vez que alguien pide el valor y entrega lo que devuelve. Sirve cuando el valor se calcula, por ejemplo a partir de otro token. Dentro de esa función se puede usar `inject()`. Un `InjectionToken` también puede traer su propia `factory`, y entonces no necesita proveedor.

#### Ejemplos

```animacion
a14-factory
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un token con su propia factory
paso: En `tokens.ts`: `export const IVA = new InjectionToken<number>('IVA', { providedIn: 'root', factory: () => 0.19 });`.
paso: No agregues nada en `app.config.ts`: la `factory` del token ya dice qué entregar.
paso: En `Encabezado`: `iva = inject(IVA);` y en la plantilla `<p>Pan con IVA: {{ 2500 + 2500 * iva }}</p>`. Se ve «Pan con IVA: 2975».
```

### Tema 6: Jerarquía de inyectores · Intermedio · 20 min

#### Explicación

Un **inyector** es el lugar donde Angular guarda lo que entrega. El **inyector raíz** (root) sirve a toda la aplicación; ahí registran `@Service()` y `app.config.ts`. Un componente con `providers` tiene su propio inyector. Al pedir algo, Angular busca primero en el componente, luego en sus padres y al final en la raíz, y usa el primero que encuentra.

#### Ejemplos

```animacion
a14-jerarquia
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Una sucursal con otro nombre
paso: Crea un componente `Sucursal` con `tienda = inject(NOMBRE_TIENDA);` y la plantilla `<p>{{ tienda }}</p>`.
paso: En su `@Component`, agrega: `providers: [{ provide: NOMBRE_TIENDA, useValue: 'La Espiga Chapinero' }],`.
paso: Pon `<app-encabezado />` y `<app-sucursal />` en la página.
paso: El Encabezado muestra «Panadería La Espiga» (de la raíz) y la Sucursal «La Espiga Chapinero» (de su propio inyector).
```

### Tema 7: Inyección por constructor · Básico · 10 min

#### Explicación

Antes de `inject()`, las dependencias se pedían como parámetros del constructor, con su tipo: `constructor(private precios: Precios) {}`. Angular lee el tipo y entrega esa clase. Sigue funcionando en Angular 22.3 y está en casi todos los proyectos existentes, así que debes reconocerla; en código nuevo, la documentación recomienda `inject()`.

#### Ejemplos

```animacion
a14-constructor
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Pasar de la forma antigua a la moderna
paso: Parte de `constructor(private precios: Precios, private contador: Contador) {}`.
paso: Escribe un campo por cada parámetro: `private precios = inject(Precios);` y `private contador = inject(Contador);`.
paso: Borra el constructor, que quedó vacío, y agrega `inject` al `import` de `@angular/core`. La página se ve igual.
```

### Tema 8: El error más común: NG0203 · Básico · 10 min

#### Explicación

Llamar `inject()` fuera del contexto de inyección, por ejemplo dentro de un método que se ejecuta con un clic. Compila sin error, pero al tocar el botón la consola muestra NG0203 y no pasa nada.

#### Ejemplos

```animacion
a14-ng0203
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Otro error parecido: NG0201
paso: Crea un token sin proveedor ni `factory`: `export const TELEFONO = new InjectionToken<string>('TELEFONO');`.
paso: En un componente: `tel = inject(TELEFONO);`.
paso: Al mostrar ese componente, la consola dice: `` ERROR ɵNotFound: NG0201: No provider found for `InjectionToken TELEFONO`. Source: Environment Injector. ``
paso: Solución: agrega en `app.config.ts` el proveedor `{ provide: TELEFONO, useValue: '601 555 0101' },`.
```
