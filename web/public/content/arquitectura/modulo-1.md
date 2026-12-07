# Módulo 1: Principios SOLID y patrones de diseño prácticos (sin sobreingeniería)

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Principios SOLID y patrones de diseño prácticos (sin sobreingeniería)**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **SRP, OCP y el poder real de DIP (Inversión de Dependencias)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Principios SOLID y patrones de diseño prácticos (sin sobreingeniería)**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura de software trata sobre las **decisiones difíciles de cambiar**: fronteras entre módulos, dirección de dependencias y flujo de datos. La regla de oro es proteger las reglas del negocio (dominio) de los detalles cambiantes (frameworks, bases de datos, APIs externas) logrando alta cohesión interna y bajo acoplamiento entre fronteras. En este módulo aplicas exactamente ese principio al trabajar con **Principios SOLID y patrones de diseño prácticos (sin sobreingeniería)**.

**Ficha conceptual (las 5 preguntas clave para Principios SOLID y patrones de diseño prácticos (sin sobreingeniería)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Principios SOLID y patrones de diseño prácticos (sin sobreingeniería)** dentro de `arquitectura`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Principios SOLID y patrones de diseño prácticos (sin sobreingeniería)** en proyectos de arquitectura. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `arquitectura`. |
| **Por qué se aplica aquí** | Porque dominar **Principios SOLID y patrones de diseño prácticos (sin sobreingeniería)** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Principios SOLID y patrones de diseño prácticos (sin sobreingeniería)**. |


### Tema 1: SRP, OCP y el poder real de DIP (Inversión de Dependencias) · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- inyectar dependencias externas (bd, pasarela de pago, reloj) como parámetros/constructor: Hace tus tests 100× más rápidos
- usar el patrón **strategy** (mapa o funciones intercambiables) para eliminar cadenas interminables de `if/else`: Cumple OCP limpiamente
- ejecutar la demostración de dip + strategy en `src/03_solid_strategy.mjs`: Verás cero acoplamiento a proveedores concretos

**Problema real:** Un servicio de pagos hace `new StripeClient()` directamente adentro; ahora es imposible correr tests sin tarjeta real ni soportar PayPal.

#### Cómo funciona

```mermaid
flowchart LR
  Biz["ServicioPagos (Negocio)"] -->|"Depende de contrato"| Port["Interfaz PasarelaPago"]
  Stripe["Adaptador Stripe"] -.->|"Implementa"| Port
  Fake["FakePago (Tests)"] -.->|"Implementa"| Port
```

1. **Inyectar dependencias externas (BD, pasarela de pago, reloj) como parámetros/constructor:** Hace tus tests 100× más rápidos.
2. **Usar el patrón **Strategy** (mapa o funciones intercambiables) para eliminar cadenas interminables de `if/else`:** Cumple OCP limpiamente.
3. **Ejecutar la demostración de DIP + Strategy en `src/03_solid_strategy.mjs`:** Verás cero acoplamiento a proveedores concretos.

#### Conceptos clave
- **DIP (Dependency Inversion Principle):** Principio por el cual los módulos de negocio de alto nivel no dependen de detalles concretos de infraestructura, sino de contratos/abstracciones.
- **Strategy:** Patrón de diseño que encapsula variantes de un algoritmo (ej. distintos cálculos de envío o descuento) para intercambiarlas sin modificar el código cliente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/arquitectura/aurora-arq` y crea o actualiza `src/03_solid_strategy.mjs`:

```js
const estrategiasEnvio = {
  ESTANDAR: (pesoKg) => 5 + pesoKg * 1.5,
  EXPRESS: (pesoKg) => 12 + pesoKg * 3,
  RETIRO_TIENDA: () => 0,
};

export function cotizarEnvio(tipo, pesoKg, catalogo = estrategiasEnvio) {
  const fn = catalogo[tipo];
  if (!fn) throw new Error(`Tipo de envio no soportado: ${tipo}`);
  return fn(pesoKg);
}

console.log('Estandar 2kg:', cotizarEnvio('ESTANDAR', 2), '| Express 2kg:', cotizarEnvio('EXPRESS', 2));
```

Ejecuta en tu terminal dentro de `~/labs/arquitectura/aurora-arq`:

```bash
node src/03_solid_strategy.mjs
```

Añadir mañana un envío `DRON` requiere sumar 1 entrada al catálogo sin tocar la lógica de `cotizarEnvio`.

**Salida esperada:**
```text
Estandar 2kg: 8 | Express 2kg: 18
```

> **Trampa común:** Crear una `AbstractFactoryBuilderInterfaceImpl` cuando un simple objeto de funciones o un parámetro inyectado resolvía el problema en 5 líneas.

**Si algo falla:**
- **Regla pragmática (YAGNI):** Aplica abstracciones donde ya ves variabilidad real o frontera de infraestructura (BD, HTTP, pagos), no en cada función trivial.

#### Ejercicio verificable 1
¿Qué ventaja práctica directa obtienes al aplicar *Dependency Inversion (DIP)* en tu servicio de cobros?

**Respuesta esperada:** El negocio deja de depender de la librería concreta del proveedor, permitiendo probar con dobles en memoria y cambiar o añadir pasarelas sin modificar la lógica central

</details>

### Tema 2: Patrones estructurales que usarás toda tu carrera: Adapter, Facade y Decorator · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- envolver toda api de terceros tras un **adapter** propio: Si mañana cambias de proveedor, editas solo 1 archivo
- usar **decorator** para añadir logging/métricas/caché alrededor de un repositorio sin ensuciar la lógica: Composición sobre herencia
- probar un adapter + decorator real en `src/04_adapter_decorator.mjs`: Verás composición limpia en 15 líneas

**Problema real:** Una librería externa de facturación devuelve un formato XML horrible con nombres en alemán y ese formato empieza a infiltrarse por todo tu backend.

#### Cómo funciona

```mermaid
flowchart LR
  Dom["Tu Dominio limpio"] --> Adp["Adapter (traduce formato)"] --> Ext["API externa fea"]
```

1. **Envolver toda API de terceros tras un **Adapter** propio:** Si mañana cambias de proveedor, editas solo 1 archivo.
2. **Usar **Decorator** para añadir logging/métricas/caché alrededor de un repositorio sin ensuciar la lógica:** Composición sobre herencia.
3. **Probar un Adapter + Decorator real en `src/04_adapter_decorator.mjs`:** Verás composición limpia en 15 líneas.

#### Conceptos clave
- **Adapter:** Patrón estructural que envuelve un componente externo o legado para exponer una interfaz limpia compatible con tu dominio.
- **Decorator:** Patrón que añade comportamiento adicional (como caché, auditoría o reintentos) envolviendo un objeto o función con el mismo contrato.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/arquitectura/aurora-arq` y crea o actualiza `src/04_adapter_decorator.mjs`:

```js
// API externa con formato heredado
const apiEnviosLegacy = { send_pkg: (kg) => ({ cost_cents: kg * 400 }) };
// Adapter limpio para nuestro dominio
const servicioEnvio = { calcularUsd: (kg) => apiEnviosLegacy.send_pkg(kg).cost_cents / 100 };
// Decorator de logging sin tocar el adapter
const conLog = (srv) => ({
  calcularUsd: (kg) => { const r = srv.calcularUsd(kg); console.log(`[Log] ${kg}kg -> $${r}`); return r; },
});
conLog(servicioEnvio).calcularUsd(3);
```

Ejecuta en tu terminal dentro de `~/labs/arquitectura/aurora-arq`:

```bash
node src/04_adapter_decorator.mjs
```

Tu dominio habla en dólares limpios y el Decorator suma trazabilidad sin modificar una sola línea del Adapter.

**Salida esperada:**
```text
[Log] 3kg -> $12
```

> **Trampa común:** Usar herencia profunda de 5 niveles (`Animal -> Mamifero -> Domestico -> Perro -> PerroGuardian`) en aplicaciones de negocio: es rígida y frágil; prefiere siempre **composición**.

**Si algo falla:**
- **Regla clásica:** «Favorece la composición de objetos sobre la herencia de clases».

#### Ejercicio verificable 2
¿Qué problema arquitectónico resuelve envolver un SDK externo de pagos o envíos detrás de un patrón **Adapter** propio?

**Respuesta esperada:** Aísla tu dominio del formato y cambios del proveedor externo, permitiendo sustituir el proveedor modificando únicamente el adaptador

</details>

### Tema 3: Antipatrones clásicos a evitar: Big Ball of Mud, Modelo Anémico y Sobre-abstracción · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- mantener invariantes de negocio cerca de los datos que protegen (ej. `pedido.cancelar()` valida si ya fue enviado): Evita lógica duplicada por toda la app
- justificar cada capa adicional por un beneficio concreto (testing, sustitución, aislamiento): Cero burocracia sin valor
- registrar el catálogo de antipatrones en `docs/antipatrones.md`: Guía de revisiones de código (PRs)

**Problema real:** Un equipo crea 4 capas de mapeadores idénticos (`DTO -> Model -> Entity -> Record`) para un CRUD simple de 2 campos, triplicando el trabajo sin ningún beneficio.

#### Cómo funciona

```mermaid
flowchart LR
  Caos["Big Ball of Mud (0 estructura)"] --- Punto["Punto dulce: Simple + Fronteras claras"] --- Astro["Sobreingeniería (exceso de capas)"]
```

1. **Mantener invariantes de negocio cerca de los datos que protegen (ej. `pedido.cancelar()` valida si ya fue enviado):** Evita lógica duplicada por toda la app.
2. **Justificar cada capa adicional por un beneficio concreto (testing, sustitución, aislamiento):** Cero burocracia sin valor.
3. **Registrar el catálogo de antipatrones en `docs/antipatrones.md`:** Guía de revisiones de código (PRs).

#### Conceptos clave
- **Big Ball of Mud:** Sistema carente de estructura reconocible donde cualquier módulo accede directamente a los detalles internos de cualquier otro.
- **Invariante de dominio:** Regla de negocio que debe cumplirse SIEMPRE sin excepción (ej. «un pedido cancelado no puede cobrarse»).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/arquitectura/aurora-arq` y crea o actualiza `docs/antipatrones.md`:

```markdown
# Antipatrones vigilados en PRs — Tienda Aurora
1. **Big Ball of Mud:** controladores HTTP escribiendo SQL y lógica de negocio mezclados.
2. **Sobreingeniería:** crear interfaces con una sola implementación sin cruce de frontera ni necesidad de test.
3. **Modelo Anémico en reglas críticas:** permitir cambiar `pedido.estado = "ENTREGADO"` saltándose validaciones de negocio.
```

Ejecuta en tu terminal dentro de `~/labs/arquitectura/aurora-arq`:

```bash
test -f docs/antipatrones.md && echo "Catalogo antipatrones listo"
```

El criterio de un buen arquitecto es el equilibrio: tanta estructura como necesites, nunca más.

**Salida esperada:**
```text
Catalogo antipatrones listo
```

**Trampa común:** Aplicar el mismo nivel de ceremonial arquitectónico a un formulario de contacto que al motor central de facturación.

**Si algo falla:**
- **Regla de oro:** Pon máxima disciplina arquitectónica en tu **Core Domain** (donde ganas dinero y cambian las reglas) y simplicidad absoluta en partes genéricas.

#### Ejercicio verificable 3
¿Qué es una *invariante de dominio* y dónde conviene protegerla?

**Respuesta esperada:** Es una regla de negocio que siempre debe mantenerse válida (ej. stock >= 0), y conviene encapsularla dentro de la propia entidad/agregado del dominio para que nadie pueda violarla

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **SRP, OCP y el poder real de DIP (Inversión de Dependencias)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Principios SOLID y patrones de diseño prácticos (sin sobreingeniería)** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un controlador HTTP contiene 300 líneas con validaciones, SQL directo y envío de correos mezclados, impidiendo probar la lógica sin levantar servidor y BD.

#### Procedimiento recomendado antes de programar (Principios SOLID y patrones de diseño prácticos (sin sobreingeniería))

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Principios SOLID y patrones de diseño prácticos (sin sobreingeniería)** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Principios SOLID y patrones de diseño prácticos (sin sobreingeniería)** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En desarrollo móvil, la UI declarativa reacciona a un estado inmutable expuesto por el ViewModel/Controller, ejecutando E/S fuera del hilo principal (coroutines/async-await) para mantener 60–120 fps sin bloquear la interfaz.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica ciclo de vida (rotación/background), manejo de estados *loading/error/data* y ausencia de fugas en el hilo UI.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Principios SOLID y patrones de diseño prácticos (sin sobreingeniería)** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Principios SOLID y patrones de diseño prácticos (sin sobreingeniería)** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura de software desacopla el dominio del detalle de infraestructura (Arquitectura Hexagonal / Clean), define contratos explícitos entre módulos y evalúa *trade-offs* de latencia, consistencia y acoplamiento.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica que la capa de dominio no importe frameworks/DB y que los contratos se prueben con adaptadores en memoria.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Principios SOLID y patrones de diseño prácticos (sin sobreingeniería)** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Principios SOLID y patrones de diseño prácticos (sin sobreingeniería)** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 0](/curso/arquitectura/0) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 2](/curso/arquitectura/2).
