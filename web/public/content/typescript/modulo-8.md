# Módulo 8: Testing tipado y contratos Full-Stack (API <-> Frontend)

> **De dónde venimos:** En el [Módulo 7: Asincronía tipada](/curso/typescript/7) dejaste listo en `~/labs/typescript/aurora-ts`: *Cliente asíncrono tipado y patrón Result<T, E> en src/20_async_result.ts*. Seguimos trabajando dentro de **la misma carpeta `~/labs/typescript/aurora-ts`** de **Tienda Aurora TypeScript (aurora-ts)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Testing tipado y contratos Full-Stack (API <-> Frontend)**.

## Aprende construyendo

### Tema 1: Pruebas automatizadas tipadas con node:test (cero configuración extra) · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- probar `validarpedido` (módulo 8) y `reservarstock` (módulo 9) juntos: Cero archivos fantasma: probamos exactamente el código que construiste
- cubrir casos felices y errores tipados (`sin_stock`, `no_existe`): Cobertura real de bordes
- ejecutar tipos + tests en un solo comando: Feedback inmediato

> **Antes de empezar:** Al igual que en producción, tus tests también deben pasar `tsc --noEmit` para que un cambio de firma en un modelo actualice y verifique también todas tus pruebas.

> **Problema real:** Pruebas escritas en JS sin tipos se rompen silenciosamente o prueban propiedades que ya ni existen.

> **Modelo mental:** Combinar `npx tsc --noEmit && node --test src/*.test.ts` verifica tipos y comportamiento real en menos de 1 segundo.

#### Cómo funciona

```mermaid
flowchart LR
  TSC["1. npx tsc --noEmit"] --> Test["2. node --test src/aurora.test.ts"] --> Green["Tipos + lógica en verde"]
```

1. **Probar `validarPedido` (Módulo 8) y `reservarStock` (Módulo 9) juntos:** Cero archivos fantasma: probamos exactamente el código que construiste.
2. **Cubrir casos felices y errores tipados (`SIN_STOCK`, `NO_EXISTE`):** Cobertura real de bordes.
3. **Ejecutar tipos + tests en un solo comando:** Feedback inmediato.

#### Glosario del tema
- **Test tipado:** Prueba automatizada verificada por `tsc` que garantiza coherencia entre contratos y casos de prueba.
- **Regresión:** Fallo que reaparece en una funcionalidad que antes funcionaba; las pruebas automatizadas lo bloquean al instante.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora TypeScript (aurora-ts)** · Carpeta única `~/labs/typescript/aurora-ts` · Archivo que creas o editas ahora: `src/aurora.test.ts` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/typescript/aurora-ts`: `src/19_validacion_frontera.ts`, `src/20_async_result.ts` · Comando para probarlo: `npx tsc --noEmit && node --test src/aurora.test.ts`.

Asegúrate de estar dentro de `~/labs/typescript/aurora-ts` y crea o actualiza `src/aurora.test.ts`:

```ts
import test from 'node:test';
import assert from 'node:assert/strict';
import { validarPedido } from './19_validacion_frontera.ts';
import { reservarStock } from './20_async_result.ts';

test('validarPedido acepta SKU y cantidad validos', () => {
  const res = validarPedido({ sku: 'CAF-001', cantidad: 2 });
  assert.equal(res.ok, true);
});

test('reservarStock devuelve SIN_STOCK cuando falta inventario', async () => {
  const inv = new Map([['CAF-001', 1]]);
  const res = await reservarStock(inv, 'CAF-001', 5);
  assert.equal(res.ok, false);
  if (!res.ok) assert.equal(res.error, 'SIN_STOCK');
});
```

Ejecuta en tu terminal dentro de `~/labs/typescript/aurora-ts`:

```bash
npx tsc --noEmit && node --test src/aurora.test.ts
```

Verificaste con una sola corrida tanto el compilador estricto de TypeScript como 2 pruebas reales sobre tu lógica de negocio.

> **Salida esperada:**
> ```text
> tests 2 | pass 2 | fail 0
> ```

> **Trampa común:** Usar `as any` dentro de los tests para armar mocks incompletos: oculta roturas cuando un modelo añade un campo obligatorio.

> **Si algo falla:**
> - **En proyectos con Vitest:** Exactamente la misma filosofía, añadiendo `expectTypeOf` para probar tipos avanzados.

> **Dudas frecuentes:**
> - *¿Puedo probar que una línea DEBE fallar en compilación?* Sí, usando `// @ts-expect-error` encima de esa línea en un test de tipos.

#### Ejercicio verificable 1
¿Por qué es mala práctica usar `as any` al construir objetos de prueba dentro de tus tests TypeScript?

**Respuesta esperada:** Porque oculta errores de compilación cuando cambian los campos obligatorios de tus modelos reales

</details>

### Tema 2: Compartir contratos entre Backend y Frontend (o OpenAPI -> tipos TS) · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- definir contratos de api en `src/23_contratos_api.ts`: Separa peticiones (`Req`), respuestas (`Res`) y errores
- mantener versiones de contrato estables (`/api/v1/...`): Cero sorpresas para clientes
- verificar en ci que el build de frontend y backend pasan juntos contra el mismo contrato: Detección temprana de roturas

> **Antes de empezar:** El mayor retorno de TypeScript en equipos completos ocurre cuando Frontend y Backend comparten exactamente el mismo contrato de API: cambias un campo en el backend y el frontend te muestra al instante cada pantalla que debes actualizar.

> **Problema real:** El backend renombra `precioCentavos` a `importeCentavos` y el frontend muestra `$NaN` en producción durante horas.

> **Modelo mental:** Dos estrategias probadas: 1) paquete compartido `packages/contracts` en monorepo TS (o tRPC), o 2) generar tipos TS automáticamente desde el `openapi.yaml` de Spring Boot/Go con `openapi-typescript`.

#### Cómo funciona

```mermaid
flowchart LR
  Spec["OpenAPI / packages/contracts"] -->|"tipos compartidos"| FE["Angular / React (0 desincronización)"]
  Spec --> BE["Node / Spring Boot"]
```

1. **Definir contratos de API en `src/23_contratos_api.ts`:** Separa peticiones (`Req`), respuestas (`Res`) y errores.
2. **Mantener versiones de contrato estables (`/api/v1/...`):** Cero sorpresas para clientes.
3. **Verificar en CI que el build de frontend y backend pasan juntos contra el mismo contrato:** Detección temprana de roturas.

#### Glosario del tema
- **End-to-end Type Safety:** Garantía de que un cambio en el contrato del servidor se propaga y verifica en compilación hasta los componentes del cliente.
- **`openapi-typescript`:** Herramienta que genera definiciones `.d.ts` exactas a partir de cualquier especificación OpenAPI.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora TypeScript (aurora-ts)** · Carpeta única `~/labs/typescript/aurora-ts` · Archivo que creas o editas ahora: `src/23_contratos_api.ts` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/typescript/aurora-ts`: `src/03_modelos.ts` · Comando para probarlo: `npx tsc --noEmit && node src/23_contratos_api.ts`.

Asegúrate de estar dentro de `~/labs/typescript/aurora-ts` y crea o actualiza `src/23_contratos_api.ts`:

```ts
import type { Producto } from './03_modelos.ts';

export interface RespuestaCatalogoV1 {
  readonly version: 'v1';
  readonly items: readonly Producto[];
}

export function crearRespuestaCatalogo(items: readonly Producto[]): RespuestaCatalogoV1 {
  return { version: 'v1', items };
}

console.log(crearRespuestaCatalogo([{ sku: 'CAF-001', nombre: 'Cafe Origen', precioCentavos: 1490 }]));
```

Ejecuta en tu terminal dentro de `~/labs/typescript/aurora-ts`:

```bash
npx tsc --noEmit && node src/23_contratos_api.ts
```

Cualquier cliente (React, Angular o CLI) que importe `RespuestaCatalogoV1` recibe el contrato exacto.

> **Salida esperada:**
> ```text
> { version: 'v1', items: [ { sku: 'CAF-001', nombre: 'Cafe Origen', precioCentavos: 1490 } ] }
> ```

> **Trampa común:** Importar código de servidor (conexiones SQL o `node:fs`) dentro del paquete de contratos compartidos: rompe el build del navegador.

> **Si algo falla:**
> - **Regla de oro:** El paquete de contratos solo exporta `type`, `interface` y esquemas puros sin dependencias de Node ni del navegador.

> **Dudas frecuentes:**
> - *¿Sirve esto si mi backend es Spring Boot (Java)?* Sí: Springdoc expone `/v3/api-docs` y `openapi-typescript` genera los tipos TS exactos para Angular/React en 2 segundos.

#### Ejercicio verificable 2
¿Qué ventaja clave ofrece generar tipos TypeScript desde OpenAPI o compartir un paquete de contratos entre backend y frontend?

**Respuesta esperada:** Detecta en compilación cualquier cambio de campo o tipo de la API antes de desplegar a producción

</details>

### Tema 3: Rendimiento del compilador, ESLint tipado y calidad en CI · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- bloquear promesas olvidadas sin `await` con `no-floating-promises`: Atrapa uno de los bugs más frecuentes en Node y web
- preferir anotar tipos de retorno explícitos en funciones `export` públicas: Acelera enormemente la compilación en monorepos (`isolatedDeclarations`)
- medir tiempos de compilación con `npx tsc --noemit --extendeddiagnostics`: Diagnóstico objetivo si el proyecto crece mucho

> **Antes de empezar:** En repositorios de cientos de miles de líneas, mantener `tsc` rápido y bloquear `any` con `typescript-eslint` protege la productividad de todo el equipo.

> **Problema real:** El IDE tarda 8 segundos en mostrar errores y se cuelan 40 `as any` sin que nadie los revise.

> **Modelo mental:** Activar `"incremental": true`, `typescript-eslint` con reglas `no-explicit-any` + `no-floating-promises` y correr `tsc --noEmit` en CI mantiene la base de código impecable.

#### Cómo funciona

```mermaid
flowchart LR
  CI["CI Pipeline"] --> T["tsc --noEmit"] --> L["ESLint (no-floating-promises)"] --> U["Tests en verde"]
```

1. **Bloquear promesas olvidadas sin `await` con `no-floating-promises`:** Atrapa uno de los bugs más frecuentes en Node y web.
2. **Preferir anotar tipos de retorno explícitos en funciones `export` públicas:** Acelera enormemente la compilación en monorepos (`isolatedDeclarations`).
3. **Medir tiempos de compilación con `npx tsc --noEmit --extendedDiagnostics`:** Diagnóstico objetivo si el proyecto crece mucho.

#### Glosario del tema
- **`no-floating-promises`:** Regla de `typescript-eslint` que marca error cuando llamas una función `async` sin `await`, `.catch()` ni `void`.
- **`--extendedDiagnostics`:** Bandera de `tsc` que muestra cuántos tipos comprobó y cuánto tardó cada fase.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora TypeScript (aurora-ts)** · Carpeta única `~/labs/typescript/aurora-ts` · Archivo que creas o editas ahora: `docs/ci-typescript.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/typescript/aurora-ts`: `docs/tsconfig-guia.md` · Comando para probarlo: `test -f docs/ci-typescript.md && npx tsc --noEmit && echo "Calidad CI verificada"`.

Asegúrate de estar dentro de `~/labs/typescript/aurora-ts` y crea o actualiza `docs/ci-typescript.md`:

```markdown
# Puerta de calidad TypeScript en CI
1. `npx tsc --noEmit` (0 errores en modo `strict`)
2. Linter `typescript-eslint` con `no-explicit-any` y `no-floating-promises`
3. `node --test src/*.test.ts` (o Vitest) en verde
```

Ejecuta en tu terminal dentro de `~/labs/typescript/aurora-ts`:

```bash
test -f docs/ci-typescript.md && npx tsc --noEmit && echo "Calidad CI verificada"
```

Estas 3 puertas combinadas hacen prácticamente imposible introducir bugs de tipos o promesas perdidas.

> **Salida esperada:**
> ```text
> Calidad CI verificada
> ```

> **Trampa común:** Confiar solo en `vite build` o `esbuild` en CI: los bundlers eliminan tipos sin comprobarlos; SIEMPRE ejecuta `tsc --noEmit` aparte.

> **Si algo falla:**
> - **Nota crucial:** `esbuild`, `swc` y `tsx` NO ejecutan verificación de tipos; `tsc --noEmit` es obligatorio en tu pipeline.

> **Dudas frecuentes:**
> - *¿Cómo indico que intencionalmente no espero una promesa?* Con el operador `void miPromesa();`.

#### Ejercicio verificable 3
¿Por qué debes ejecutar `npx tsc --noEmit` en CI aunque ya ejecutes `vite build` o `esbuild`?

**Respuesta esperada:** Porque Vite/esbuild solo eliminan la sintaxis de tipos para empaquetar rápido y no ejecutan comprobación de tipos

</details>

> **Hacia dónde vamos:** Ya tienes listo *Suite de pruebas ejecutables sobre validarPedido y reservarStock en src/aurora.test.ts* dentro de `~/labs/typescript/aurora-ts`. En el [Módulo 9: Proyecto final TypeScript](/curso/typescript/9) continuaremos sobre estos mismos archivos para avanzar a **Proyecto final master TypeScript: librería de dominio Tienda Aurora 100 % strict**.
