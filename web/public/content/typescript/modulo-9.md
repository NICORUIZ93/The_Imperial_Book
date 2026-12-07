# Módulo 9: Proyecto final master TypeScript: librería de dominio Tienda Aurora 100 % strict

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Proyecto final master TypeScript: librería de dominio Tienda Aurora 100 % strict**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Ensamblar el punto de entrada maestro src/index.ts uniendo todo el dominio**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Proyecto final master TypeScript: librería de dominio Tienda Aurora 100 % strict**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
TypeScript añade un sistema de **tipos estructurales en tiempo de compilación** encima de JavaScript (se borra por completo al transpilar a JS). Dos tipos son compatibles si comparten la misma forma estructural; usar uniones discriminadas, genéricos y `unknown` traslada errores de producción al editor antes de ejecutar una línea. En este módulo aplicas exactamente ese principio al trabajar con **Proyecto final master TypeScript: librería de dominio Tienda Aurora 100 % strict**.

**Ficha conceptual (las 5 preguntas clave para Proyecto final master TypeScript: librería de dominio Tienda Aurora 100 % strict):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Proyecto final master TypeScript: librería de dominio Tienda Aurora 100 % strict** dentro de `typescript`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Proyecto final master TypeScript: librería de dominio Tienda Aurora 100 % strict** en proyectos de typescript. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `typescript`. |
| **Por qué se aplica aquí** | Porque dominar **Proyecto final master TypeScript: librería de dominio Tienda Aurora 100 % strict** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Proyecto final master TypeScript: librería de dominio Tienda Aurora 100 % strict**. |


### Tema 1: Ensamblar el punto de entrada maestro src/index.ts uniendo todo el dominio · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- unir validación, catálogo, reserva de stock y formato de pago en `src/index.ts`: Flujo completo de extremo a extremo
- compilar a `dist/` con `npx tsc` verificando 0 errores: Artefacto listo para producción
- ejecutar tanto el flujo maestro como la suite `node --test`: Verificación integral real

**Problema real:** Tener archivos sueltos de ejercicios sin probar cómo cooperan juntos como una librería coherente.

**Modelo mental:** `src/index.ts` actúa como la fachada pública (*barrel* limpio) y ejecuta un flujo completo de compra tipado de principio a fin.

#### Cómo funciona

```mermaid
flowchart LR
  In["JSON externo"] --> Val["validarPedido"] --> Cat["CatalogoEnMemoria"] --> Stock["reservarStock (Result)"] --> Pay["describirPago"]
```

1. **Unir validación, catálogo, reserva de stock y formato de pago en `src/index.ts`:** Flujo completo de extremo a extremo.
2. **Compilar a `dist/` con `npx tsc` verificando 0 errores:** Artefacto listo para producción.
3. **Ejecutar tanto el flujo maestro como la suite `node --test`:** Verificación integral real.

#### Conceptos clave
- **Fachada pública (`src/index.ts`):** Punto de entrada único y documentado que expone la API pública tipada de una librería.
- **Compilación limpia:** Salida de `tsc` con cero errores y cero `any` implícitos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Pedido OK: Cafe Origen x2 = $29.80 | Aprobado ref=AUR-FINAL
tests 2 | pass 2 | fail 0
```

> **Trampa común:** Olvidar ejecutar `npx tsc --noEmit` después del último refactor.

**Si algo falla:**
- **Nota:** Si quieres compilar a `dist/` en JS estándar, ejecuta `npx tsc`.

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

**Problema real:** Un proyecto sin scripts claros en `package.json` obliga a adivinar cómo probarlo.

**Modelo mental:** Añadir `"typecheck": "tsc --noEmit"` y `"test": "node --test src/*.test.ts"` convierte la verificación en estándar del proyecto.

#### Cómo funciona

```mermaid
flowchart LR
  Pkg["package.json (typecheck + test)"] --> Doc["README.md"] --> Ready["Proyecto TS listo"]
```

1. **Registrar scripts `typecheck` y `test` en `package.json`:** Un comando único para CI y local.
2. **Crear `README.md` describiendo la arquitectura del dominio:** Cierre profesional.
3. **Ejecutar `npm run typecheck && npm test`:** Todo en verde.

#### Conceptos clave
- **Script `typecheck`:** Comando estándar (`tsc --noEmit`) usado en CI y desarrollo para validar tipos sin emitir archivos.
- **Portafolio reproducible:** Repositorio con scripts claros y cero dependencias ocultas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
tests 2 | pass 2 | fail 0
```

> **Trampa común:** Olvidar incluir `node_modules/` y `dist/` en `.gitignore`.

**Si algo falla:**
- **Siguientes cursos recomendados:** [React](/curso/react/0), [Angular](/curso/angular/0) y [Node.js](/curso/node/0).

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

**Problema real:** Muchos proyectos se dicen «strict» pero esconden docenas de `as any` por debajo.

**Modelo mental:** Una auditoría automática buscando `: any` / `as any` en `src/` demuestra disciplina real de TypeScript.

#### Cómo funciona

```mermaid
flowchart LR
  Grep["0 ocurrencias de ': any' o 'as any'"] --> TSC["tsc --noEmit: 0 errores"] --> OK["TypeScript Master"]
```

1. **Comprobar cero `: any` / `as any` en `src/`:** Rigor demostrable.
2. **Correr `npm run typecheck && npm test` una última vez:** Evidencia real.
3. **Cerrar el curso listo para construir frontends y backends tipados a escala:** Nivel master alcanzado.

#### Conceptos clave
- **Disciplina de tipos:** Evitar atajos (`any`, `@ts-ignore`) resolviendo siempre la causa raíz con narrowing o tipos precisos.
- **`@ts-expect-error` vs `@ts-ignore`:** Si algún test requiere suprimir un error a propósito, `@ts-expect-error` falla si el error desaparece, evitando comentarios muertos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Auditoria TypeScript: 0 any, 0 errores, tests en verde
```

**Trampa común:** Usar `// @ts-ignore` para esconder un error real de tipos: oculta bugs futuros en esa línea para siempre.

**Si algo falla:**
- **Nota:** Usa `unknown` + type guards (o Zod) siempre que recibas datos sin forma garantizada.

#### Ejercicio verificable 3
¿Por qué `// @ts-expect-error` es preferible a `// @ts-ignore` cuando necesitas suprimir un error intencional en un test de tipos?

**Respuesta esperada:** Porque @ts-expect-error falla si la línea deja de producir error, evitando supresiones obsoletas olvidadas

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Ensamblar el punto de entrada maestro src/index.ts uniendo todo el dominio**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Proyecto final master TypeScript: librería de dominio Tienda Aurora 100 % strict** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Alguien tipa la respuesta de una API como `any` para quitar un error del compilador y en producción `res.user.name.toUpperCase()` lanza `TypeError`. ¿Cómo lo evitas con `unknown` y un *type guard*?

#### Procedimiento recomendado antes de programar (Proyecto final master TypeScript: librería de dominio Tienda Aurora 100 % strict)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Proyecto final master TypeScript: librería de dominio Tienda Aurora 100 % strict** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Proyecto final master TypeScript: librería de dominio Tienda Aurora 100 % strict** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Proyecto final master TypeScript: librería de dominio Tienda Aurora 100 % strict** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Proyecto final master TypeScript: librería de dominio Tienda Aurora 100 % strict** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Proyecto final master TypeScript: librería de dominio Tienda Aurora 100 % strict** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Proyecto final master TypeScript: librería de dominio Tienda Aurora 100 % strict** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 8](/curso/typescript/8) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Completaste todos los módulos de **typescript**.
