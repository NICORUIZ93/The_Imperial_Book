# Módulo 3: Dobles de prueba: Stubs, Fakes, Spies y Mocks sin abuso

**Objetivo:** Cuándo aislar dependencias externas (reloj, pasarela de pago) y cómo evitar pruebas acopladas a implementación.

#### Problema de apertura
Tu código llama a `Date.now()` y falla cada medianoche. ¿Cómo lo haces determinista?

### Tema 1: Dobles de prueba: Stubs, Fakes, Spies y Mocks sin abuso · Aplicación · 2 h

Un **Fake** implementa un reemplazo funcional ligero en memoria; un **Stub** devuelve datos fijos; un **Mock** verifica interacciones. Abusar de mocks internos rompe las pruebas en cada refactorización.

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** Inyecta un reloj (`Clock` / función `now()`). **Paso 2:** En el test pasa un reloj fijo.

#### Práctica guiada (predice antes de desplegar)
¿Qué pasa si mockeas la propia clase que estás intentando probar?

<details>
<summary>Comprobar predicción</summary>

Que la prueba no verifica absolutamente nada de tu lógica real.

</details>

#### Detecta el error
Un test verifica exactamente cuántas veces se llamó a un método privado interno.

