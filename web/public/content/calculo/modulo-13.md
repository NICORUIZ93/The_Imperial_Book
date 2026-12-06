# Módulo 13: Proyecto final Master: Motor Científico Verificable de Cálculo Aplicado

> **De dónde venimos:** En el [Módulo 8: Series, Probabilidad y Fourier](/curso/calculo/11) dejaste listo en `~/labs/calculo/aurora-calc`: *Calculadora ejecutable de probabilidad normal y Transformada Discreta de Fourier en src/19_fourier_prob.mjs*. Seguimos trabajando dentro de **la misma carpeta `~/labs/calculo/aurora-calc`** de **Cálculo Aplicado (aurora-calc)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Proyecto final Master: Motor Científico Verificable de Cálculo Aplicado**.

## Aprende construyendo

### Tema 1: Integración práctica: problema de negocio + ingeniería resuelto de principio a fin · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- documentar el mapa de aplicaciones reales en `docs/mapa-calculo-ingenieria.md`: Puente permanente entre matemáticas e ingeniería de software
- revisar que cada uno de los 19 scripts es autocontenido y reproducible: Cero cajas negras
- verificar la existencia de toda la documentación: Cierre ordenado

> **Antes de empezar:** Unimos optimización con derivadas, integración acumulada y simulación dinámica en un resumen práctico para Tienda Aurora.

> **Problema real:** Ver cada tema de Cálculo como un capítulo aislado sin notar cómo se combinan en un proyecto real.

> **Modelo mental:** Con Cálculo modelas demanda y optimizas precios (derivadas), acumulas ingresos o energía (integrales), entrenas predicciones de ventas (Gradient Descent) y simulas inventarios o sistemas físicos (RK4).

#### Cómo funciona

```mermaid
flowchart LR
  D["Derivadas -> Optimizar precio"] --> I["Integrales -> Acumular total"] --> ML["Gradiente -> Aprender tendencia"] --> Sim["RK4 -> Simular futuro"]
```

1. **Documentar el mapa de aplicaciones reales en `docs/mapa-calculo-ingenieria.md`:** Puente permanente entre matemáticas e ingeniería de software.
2. **Revisar que cada uno de los 19 scripts es autocontenido y reproducible:** Cero cajas negras.
3. **Verificar la existencia de toda la documentación:** Cierre ordenado.

#### Glosario del tema
- **Cálculo numérico aplicado:** Uso de algoritmos computacionales (diferencias centradas, Newton, Simpson, Gradient Descent, RK4, FFT) para resolver problemas matemáticos reales con precisión controlada.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cálculo Aplicado (aurora-calc)** · Carpeta única `~/labs/calculo/aurora-calc` · Archivo que creas o editas ahora: `docs/mapa-calculo-ingenieria.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/calculo/aurora-calc`: `docs/calculo-vectorial.md` · Comando para probarlo: `test -f docs/mapa-calculo-ingenieria.md && echo "Mapa calculo ingenieria listo"`.

Asegúrate de estar dentro de `~/labs/calculo/aurora-calc` y crea o actualiza `docs/mapa-calculo-ingenieria.md`:

```markdown
# Mapa de Cálculo en Ingeniería — aurora-calc
- **M00-M02:** Funciones, crecimiento asintótico, límites y bisección (`src/01..08`).
- **M03-M04:** Derivadas, cadena, optimización, Newton y Taylor (`src/09..14`).
- **M05-M06:** Integrales Trapecio/Simpson y Descenso de Gradiente ML (`src/15..17`).
- **M07-M08:** EDOs (Euler vs RK4), probabilidad normal y Fourier DFT (`src/18..19`).
```

Ejecuta en tu terminal dentro de `~/labs/calculo/aurora-calc`:

```bash
test -f docs/mapa-calculo-ingenieria.md && echo "Mapa calculo ingenieria listo"
```

Todo el recorrido de Cálculo queda conectado directamente a problemas de ingeniería reales.

> **Salida esperada:**
> ```text
> Mapa calculo ingenieria listo
> ```

> **Trampa común:** Creer que «los programadores nunca usan Cálculo»: cada motor 3D, modelo de IA, compresor de audio, sistema de control, simulación financiera y análisis de rendimiento vive sobre estos cimientos.

> **Si algo falla:**
> - **Nota:** Mantén esta carpeta `~/labs/calculo/aurora-calc` como caja de herramientas numérica personal.

> **Dudas frecuentes:**
> - *¿Qué librería usar en Python profesional?* **NumPy**, **SciPy** (integración, optimización, FFT, RK45), **SymPy** (cálculo simbólico exacto) y **PyTorch/JAX** (diferenciación automática).

#### Ejercicio verificable 1
¿Qué librería de Python realiza diferenciación automática exacta (Autograd) a gran escala para modelos de Inteligencia Artificial?

**Respuesta esperada:** PyTorch o JAX (y TensorFlow)

</details>

### Tema 2: Suite científica verificadora de los 19 laboratorios de Cálculo · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir `scripts/verificar_calculo_master.sh`: Validación científica reproducible
- ejecutar `bash scripts/verificar_calculo_master.sh`: Comprueba los 19 scripts en cadena
- confirmar código de salida `0`: Proyecto Master de Cálculo aprobado

> **Antes de empezar:** Creamos `scripts/verificar_calculo_master.sh` para comprobar en 1 segundo los resultados numéricos exactos de todos los módulos desde `f(x)=2x+1` hasta RK4, Gradient Descent y Fourier.

> **Problema real:** Dejar resultados matemáticos sin una verificación automatizada contra los valores analíticos exactos.

> **Modelo mental:** Cada script se ejecuta y su salida numérica se contrasta con los valores exactos teóricos (`1.414214`, `12.000000`, `2.718280`, `68.27%`, `Mag 3Hz: 1.00`).

#### Cómo funciona

```mermaid
flowchart LR
  Test["scripts/verificar_calculo_master.sh"] --> Ok["19 laboratorios numéricos verificados en verde"]
```

1. **Escribir `scripts/verificar_calculo_master.sh`:** Validación científica reproducible.
2. **Ejecutar `bash scripts/verificar_calculo_master.sh`:** Comprueba los 19 scripts en cadena.
3. **Confirmar código de salida `0`:** Proyecto Master de Cálculo aprobado.

#### Glosario del tema
- **Verificación numérica:** Comprobación de algoritmos aproximados frente a soluciones analíticas conocidas para garantizar precisión y estabilidad.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cálculo Aplicado (aurora-calc)** · Carpeta única `~/labs/calculo/aurora-calc` · Archivo que creas o editas ahora: `scripts/verificar_calculo_master.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/calculo/aurora-calc`: `src/01_funciones.mjs`, `src/02_dominio_composicion.mjs`, `src/03_tasa_cambio.mjs`, `src/04_familias_funciones.mjs`, `src/05_exp_log.mjs`, `src/06_trigonometria.mjs`, `src/07_limites.mjs`, `src/08_biseccion.mjs`, `src/09_derivada.mjs`, `src/10_reglas_derivacion.mjs`, `src/11_regla_cadena.mjs`, `src/12_optimizacion.mjs`, `src/13_newton.mjs`, `src/14_taylor.mjs`, `src/15_integral.mjs`, `src/16_simpson.mjs`, `src/17_gradient_descent.mjs`, `src/18_edo_rk4.mjs`, `src/19_fourier_prob.mjs`, `docs/mapa-calculo-ingenieria.md` · Comando para probarlo: `bash scripts/verificar_calculo_master.sh`.

Asegúrate de estar dentro de `~/labs/calculo/aurora-calc` y crea o actualiza `scripts/verificar_calculo_master.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
node src/01_funciones.mjs | grep -q "f(x)=9"
node src/02_dominio_composicion.mjs | grep -q "FUERA_DE_DOMINIO"
node src/03_tasa_cambio.mjs | grep -q "4.0001"
node src/04_familias_funciones.mjs | grep -q "1000000"
node src/05_exp_log.mjs | grep -q "2.71828"
node src/06_trigonometria.mjs | grep -q "1.000"
node src/07_limites.mjs | grep -q "1.000000"
node src/08_biseccion.mjs | grep -q "1.414214"
node src/09_derivada.mjs | grep -q "12.000000"
node src/10_reglas_derivacion.mjs | grep -q "8.154845"
node src/11_regla_cadena.mjs | grep -q "-1.884528"
node src/12_optimizacion.mjs | grep -q "Ganancia: $1600"
node src/13_newton.mjs | grep -q "1.414213562373"
node src/14_taylor.mjs | grep -q "2.7182815"
node src/15_integral.mjs | grep -q "0.333334"
node src/16_simpson.mjs | grep -q "0.886227"
node src/17_gradient_descent.mjs | grep -q "w=2.000"
node src/18_edo_rk4.mjs | grep -q "RK4: 2.718280"
node src/19_fourier_prob.mjs | grep -q "Mag 3Hz: 1.00"
echo "=== PROYECTO MASTER CALCULO AURORA-CALC: 19/19 EN VERDE ==="
```

Ejecuta en tu terminal dentro de `~/labs/calculo/aurora-calc`:

```bash
bash scripts/verificar_calculo_master.sh
```

Los 19 scripts científicos verifican cada teorema del curso en menos de 1 segundo.

> **Salida esperada:**
> ```text
> === PROYECTO MASTER CALCULO AURORA-CALC: 19/19 EN VERDE ===
> ```

> **Trampa común:** Comparar números de punto flotante con igualdad exacta (`a === b`) en vez de una tolerancia (`Math.abs(a - b) < 1e-6`).

> **Si algo falla:**
> - **Regla de cálculo numérico:** Siempre evalúa precisión con tolerancia relativa/absoluta (`eps`) por la aritmética IEEE-754.

> **Dudas frecuentes:**
> - *¿Cómo verificas una derivada nueva que escribiste a mano para ML?* Con *Gradient Checking*: comparas tu derivada analítica contra la diferencia centrada `derivarNum(f, x)` y exiges error `< 1e-6`.

#### Ejercicio verificable 2
¿Qué técnica práctica se usa en Machine Learning para verificar que tu implementación manual de un gradiente no tiene errores de signo o álgebra?

**Respuesta esperada:** Gradient Checking: comparar el gradiente analítico contra la derivada numérica por diferencia centrada exigiendo un error menor a 1e-6

</details>

### Tema 3: Cierre del curso: README.md y camino hacia Ingeniería de Control y Ciencia de Datos · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir `readme.md` en `~/labs/calculo/aurora-calc`: Portada limpia de tu laboratorio científico
- ejecutar la verificación final en verde: 19/19 confirmados
- continuar con ingeniería de control, fundamentos o arquitectura: Formación matemática sólida para toda tu carrera

> **Antes de empezar:** Documenta tu laboratorio completo en `README.md` y ejecuta la verificación final en verde.

> **Problema real:** Dejar el conocimiento matemático sin conectar con los cursos de ingeniería que lo explotan.

> **Modelo mental:** Empezaste entendiendo `f(x) = 2x + 1` como una máquina de jugo y llegaste a programar Newton-Raphson, Series de Taylor, Integración de Simpson, Descenso de Gradiente, Runge-Kutta 4 y Transformada de Fourier.

#### Cómo funciona

```mermaid
flowchart LR
  M00["M00: ¿Qué es f(x)?"] --> M09["M09: Cálculo Científico Master (ML + RK4 + Fourier)"]
```

1. **Escribir `README.md` en `~/labs/calculo/aurora-calc`:** Portada limpia de tu laboratorio científico.
2. **Ejecutar la verificación final en verde:** 19/19 confirmados.
3. **Continuar con Ingeniería de Control, Fundamentos o Arquitectura:** Formación matemática sólida para toda tu carrera.

#### Glosario del tema
- **Pensamiento cuantitativo:** Capacidad de modelar problemas reales mediante funciones, tasas de cambio, acumulación y optimización verificable.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cálculo Aplicado (aurora-calc)** · Carpeta única `~/labs/calculo/aurora-calc` · Archivo que creas o editas ahora: `README.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/calculo/aurora-calc`: `scripts/verificar_calculo_master.sh` · Comando para probarlo: `test -f README.md && bash scripts/verificar_calculo_master.sh`.

Asegúrate de estar dentro de `~/labs/calculo/aurora-calc` y crea o actualiza `README.md`:

```markdown
# Cálculo Aplicado (aurora-calc) — Cero a Master
- **Suite científica verificable (19 módulos):** `bash scripts/verificar_calculo_master.sh`
- **Mapa completo:** `docs/mapa-calculo-ingenieria.md`
- **Temas:** Funciones, Límites, Bisección, Derivadas, Cadena, Optimización, Newton, Taylor, Integrales, Simpson, Gradient Descent, EDOs/RK4, Probabilidad Normal y Fourier DFT.
```

Ejecuta en tu terminal dentro de `~/labs/calculo/aurora-calc`:

```bash
test -f README.md && bash scripts/verificar_calculo_master.sh
```

Completaste el curso de Cálculo de cero absoluto hasta nivel Master aplicado.

> **Salida esperada:**
> ```text
> === PROYECTO MASTER CALCULO AURORA-CALC: 19/19 EN VERDE ===
> ```

> **Trampa común:** Separar «la matemática del papel» del «código de la computadora»: cuando las combinas, entiendes el doble en la mitad de tiempo.

> **Si algo falla:**
> - **Siguientes cursos recomendados:** [Ingeniería de Control](/curso/control-1/0), [Fundamentos](/curso/foundations/0) y [SQL](/curso/sql/0).

> **Dudas frecuentes:**
> - *¿Qué rama matemática sigue naturalmente después del Cálculo?* Álgebra Lineal (vectores, matrices y autovalores) y Probabilidad/Estadística.

#### Ejercicio verificable 3
¿Cuáles son las dos grandes operaciones inversas unidas por el Teorema Fundamental del Cálculo?

**Respuesta esperada:** La derivación (tasa de cambio instantánea) y la integración (acumulación / área bajo la curva)

</details>

> **Hacia dónde vamos:** Completaste el recorrido de cero a master de **Cálculo Aplicado (aurora-calc)** dentro de `~/labs/calculo/aurora-calc` con *Verificador integral scripts/verificar_calculo_master.sh y README.md completo* verificado y listo para portafolio o producción.
