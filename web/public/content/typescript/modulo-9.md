# Módulo 9: Proyecto final master TypeScript: librería de dominio Tienda Aurora 100 % strict

> **De dónde venimos:** En el [Módulo 8: Testing y contratos TS](/curso/typescript/8) dejaste listo en `~/labs/typescript/aurora-ts`: *Suite de pruebas ejecutables sobre validarPedido y reservarStock en src/aurora.test.ts*. Seguimos trabajando dentro de **la misma carpeta `~/labs/typescript/aurora-ts`** de **Tienda Aurora TypeScript (aurora-ts)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Proyecto final master TypeScript: librería de dominio Tienda Aurora 100 % strict**.

## Aprende construyendo

### Tema 1: Ensamblar el punto de entrada maestro src/index.ts uniendo todo el dominio · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- unir validación, catálogo, reserva de stock y formato de pago en `src/index.ts`: Flujo completo de extremo a extremo
- compilar a `dist/` con `npx tsc` verificando 0 errores: Artefacto listo para producción
- ejecutar tanto el flujo maestro como la suite `node --test`: Verificación integral real

> **Antes de empezar:** Conectamos en `src/index.ts` las piezas reales que fuiste creando paso a paso: `CatalogoEnMemoria`, `validarPedido`, `reservarStock`, `CacheTipada`, `describirPago` y `etiquetar`.

> **Problema real:** Tener archivos sueltos de ejercicios sin probar cómo cooperan juntos como una librería coherente.

> **Modelo mental:** `src/index.ts` actúa como la fachada pública (*barrel* limpio) y ejecuta un flujo completo de compra tipado de principio a fin.

#### Cómo funciona

```mermaid
flowchart LR
  In["JSON externo"] --> Val["validarPedido"] --> Cat["CatalogoEnMemoria"] --> Stock["reservarStock (Result)"] --> Pay["describirPago"]
```

1. **Unir validación, catálogo, reserva de stock y formato de pago en `src/index.ts`:** Flujo completo de extremo a extremo.
2. **Compilar a `dist/` con `npx tsc` verificando 0 errores:** Artefacto listo para producción.
3. **Ejecutar tanto el flujo maestro como la suite `node --test`:** Verificación integral real.

#### Glosario del tema
- **Fachada pública (`src/index.ts`):** Punto de entrada único y documentado que expone la API pública tipada de una librería.
- **Compilación limpia:** Salida de `tsc` con cero errores y cero `any` implícitos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora TypeScript (aurora-ts)** · Carpeta única `~/labs/typescript/aurora-ts` · Archivo que creas o editas ahora: `src/index.ts` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/typescript/aurora-ts`: `src/07_clases.ts`, `src/19_validacion_frontera.ts`, `src/20_async_result.ts`, `src/04_uniones.ts`, `src/06_satisfies.ts`, `src/aurora.test.ts` · Comando para probarlo: `npx tsc --noEmit && node src/index.ts && node --test src/aurora.test.ts`.

Asegúrate de estar dentro de `~/labs/typescript/aurora-ts` y crea o actualiza `src/index.ts`:

```ts
import { CatalogoEnMemoria } from './07_clases.ts';
import { validarPedido } from './19_validacion_frontera.ts';
import { reservarStock } from './20_async_result.ts';
import { describirPago } from './04_uniones.ts';
import { etiquetar } from './06_satisfies.ts';

const catalogo = new CatalogoEnMemoria([
  { sku: 'CAF-001', nombre: 'Cafe Origen', precioCentavos: 1490 },
]);
const inventario = new Map([['CAF-001', 10]]);

const entrada = validarPedido({ sku: 'CAF-001', cantidad: 2 });
if (!entrada.ok) throw new Error(entrada.errores.join(', '));

const producto = catalogo.buscarPorSku(entrada.dato.sku);
if (!producto) throw new Error('SKU ausente');

const reserva = await reservarStock(inventario, producto.sku, entrada.dato.cantidad);
if (!reserva.ok) throw new Error(reserva.error);

const total = producto.precioCentavos * entrada.dato.cantidad;
console.log(`Pedido OK: ${producto.nombre} x${entrada.dato.cantidad} = ${etiquetar(total, 'USD')} | ${describirPago({ tipo: 'aprobado', referencia: 'AUR-FINAL' })}`);
```

Ejecuta en tu terminal dentro de `~/labs/typescript/aurora-ts`:

```bash
npx tsc --noEmit && node src/index.ts && node --test src/aurora.test.ts
```

Cada paso (validación runtime -> búsqueda tipada -> reserva Result -> pago discriminado -> formato) funciona junto con cero `any`.

> **Salida esperada:**
> ```text
> Pedido OK: Cafe Origen x2 = $29.80 | Aprobado ref=AUR-FINAL
> tests 2 | pass 2 | fail 0
> ```

> **Trampa común:** Olvidar ejecutar `npx tsc --noEmit` después del último refactor.

> **Si algo falla:**
> - **Nota:** Si quieres compilar a `dist/` en JS estándar, ejecuta `npx tsc`.

> **Dudas frecuentes:**
> - *¿Qué curso aprovecha inmediatamente este nivel de TypeScript?* [React](/curso/react/0), [Angular](/curso/angular/0) o [Node.js](/curso/node/0).

#### Ejercicio verificable 1
En `src/index.ts`, ¿qué papel cumple `validarPedido` antes de consultar el catálogo y reservar stock?

**Respuesta esperada:** Valida en tiempo de ejecución los datos desconocidos de entrada y los estrecha al tipo seguro CrearPedidoInput

</details>

### Tema 2: Documentación reproducible y checklist final de TypeScript Master · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- registrar scripts `typecheck` y `test` en `package.json`: Un comando único para CI y local
- crear `readme.md` describiendo la arquitectura del dominio: Cierre profesional
- ejecutar `npm run typecheck && npm test`: Todo en verde

> **Antes de empezar:** Documenta los scripts de `package.json` (`typecheck`, `test`, `start`) y el `README.md` para que cualquier persona verifique tu proyecto en 2 comandos.

> **Problema real:** Un proyecto sin scripts claros en `package.json` obliga a adivinar cómo probarlo.

> **Modelo mental:** Añadir `"typecheck": "tsc --noEmit"` y `"test": "node --test src/*.test.ts"` convierte la verificación en estándar del proyecto.

#### Cómo funciona

```mermaid
flowchart LR
  Pkg["package.json (typecheck + test)"] --> Doc["README.md"] --> Ready["Proyecto TS listo"]
```

1. **Registrar scripts `typecheck` y `test` en `package.json`:** Un comando único para CI y local.
2. **Crear `README.md` describiendo la arquitectura del dominio:** Cierre profesional.
3. **Ejecutar `npm run typecheck && npm test`:** Todo en verde.

#### Glosario del tema
- **Script `typecheck`:** Comando estándar (`tsc --noEmit`) usado en CI y desarrollo para validar tipos sin emitir archivos.
- **Portafolio reproducible:** Repositorio con scripts claros y cero dependencias ocultas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora TypeScript (aurora-ts)** · Carpeta única `~/labs/typescript/aurora-ts` · Archivo que creas o editas ahora: `README.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/typescript/aurora-ts`: `src/index.ts`, `package.json` · Comando para probarlo: `npm pkg set scripts.typecheck="tsc --noEmit" scripts.test="node --test src/*.test.ts" && npm run typecheck && npm test`.

Asegúrate de estar dentro de `~/labs/typescript/aurora-ts` y crea o actualiza `README.md`:

```markdown
# Tienda Aurora TypeScript (aurora-ts)
- Verificar tipos estrictos: `npm run typecheck`
- Ejecutar pruebas: `npm test`
- Ejecutar flujo completo: `node src/index.ts`
```

Ejecuta en tu terminal dentro de `~/labs/typescript/aurora-ts`:

```bash
npm pkg set scripts.typecheck="tsc --noEmit" scripts.test="node --test src/*.test.ts" && npm run typecheck && npm test
```

Confirmas con los propios scripts de `package.json` que el proyecto entero pasa verificación estricta y pruebas.

> **Salida esperada:**
> ```text
> tests 2 | pass 2 | fail 0
> ```

> **Trampa común:** Olvidar incluir `node_modules/` y `dist/` en `.gitignore`.

> **Si algo falla:**
> - **Siguientes cursos recomendados:** [React](/curso/react/0), [Angular](/curso/angular/0) y [Node.js](/curso/node/0).

> **Dudas frecuentes:**
> - *¿Ya dominas TypeScript a nivel profesional?* Sí: cubriste fundamentos, uniones discriminadas, narrowing, genéricos, utility/mapped/conditional types, validación runtime, asincronía Result y testing.

#### Ejercicio verificable 2
¿Qué dos comandos estándar en `package.json` garantizan en CI tanto la corrección de tipos como el comportamiento funcional?

**Respuesta esperada:** npm run typecheck (tsc --noEmit) y npm test

</details>

### Tema 3: Auditoría final anti-any y verificación completa del proyecto · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- comprobar cero `: any` / `as any` en `src/`: Rigor demostrable
- correr `npm run typecheck && npm test` una última vez: Evidencia real
- cerrar el curso listo para construir frontends y backends tipados a escala: Nivel master alcanzado

> **Antes de empezar:** Verificamos objetivamente que en todo `src/` no se coló ningún `: any` ni `as any` y que todas las pruebas y chequeos pasan limpio.

> **Problema real:** Muchos proyectos se dicen «strict» pero esconden docenas de `as any` por debajo.

> **Modelo mental:** Una auditoría automática buscando `: any` / `as any` en `src/` demuestra disciplina real de TypeScript.

#### Cómo funciona

```mermaid
flowchart LR
  Grep["0 ocurrencias de ': any' o 'as any'"] --> TSC["tsc --noEmit: 0 errores"] --> OK["TypeScript Master"]
```

1. **Comprobar cero `: any` / `as any` en `src/`:** Rigor demostrable.
2. **Correr `npm run typecheck && npm test` una última vez:** Evidencia real.
3. **Cerrar el curso listo para construir frontends y backends tipados a escala:** Nivel master alcanzado.

#### Glosario del tema
- **Disciplina de tipos:** Evitar atajos (`any`, `@ts-ignore`) resolviendo siempre la causa raíz con narrowing o tipos precisos.
- **`@ts-expect-error` vs `@ts-ignore`:** Si algún test requiere suprimir un error a propósito, `@ts-expect-error` falla si el error desaparece, evitando comentarios muertos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora TypeScript (aurora-ts)** · Carpeta única `~/labs/typescript/aurora-ts` · Archivo que creas o editas ahora: `scripts_auditoria.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/typescript/aurora-ts`: `README.md`, `src/index.ts` · Comando para probarlo: `bash scripts_auditoria.sh`.

Asegúrate de estar dentro de `~/labs/typescript/aurora-ts` y crea o actualiza `scripts_auditoria.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
if grep -rnE ":\s*any\b|\bas\s+any\b" src/; then
  echo "Se encontro any prohibido" >&2
  exit 1
fi
npm run typecheck && npm test
echo "Auditoria TypeScript: 0 any, 0 errores, tests en verde"
```

Ejecuta en tu terminal dentro de `~/labs/typescript/aurora-ts`:

```bash
bash scripts_auditoria.sh
```

Cero `any`, cero errores de compilación estricta y todas las pruebas unitarias aprobadas.

> **Salida esperada:**
> ```text
> Auditoria TypeScript: 0 any, 0 errores, tests en verde
> ```

> **Trampa común:** Usar `// @ts-ignore` para esconder un error real de tipos: oculta bugs futuros en esa línea para siempre.

> **Si algo falla:**
> - **Nota:** Usa `unknown` + type guards (o Zod) siempre que recibas datos sin forma garantizada.

> **Dudas frecuentes:**
> - *¿Cuándo es aceptable `any`?* Prácticamente solo en firmas internas de utilidades genéricas muy bajas (como `(...args: any[]) => unknown`) o migraciones temporales controladas.

#### Ejercicio verificable 3
¿Por qué `// @ts-expect-error` es preferible a `// @ts-ignore` cuando necesitas suprimir un error intencional en un test de tipos?

**Respuesta esperada:** Porque @ts-expect-error falla si la línea deja de producir error, evitando supresiones obsoletas olvidadas

</details>

> **Hacia dónde vamos:** Completaste el recorrido de cero a master de **Tienda Aurora TypeScript (aurora-ts)** dentro de `~/labs/typescript/aurora-ts` con *Módulo integrador src/index.ts + build limpio + suite completa verificada en ~/labs/typescript/aurora-ts* verificado y listo para portafolio o producción.
