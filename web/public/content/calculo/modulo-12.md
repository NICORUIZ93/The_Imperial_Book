# Módulo 12: Taller de agilidad de Cálculo para Ingeniería y Control

> **De dónde venimos:** Has completado límites, derivadas, integración completa, multivariable, EDOs de 1.º y 2.º orden y Fourier. Este taller integra todas las herramientas a velocidad de ingeniería.

## Objetivos de aprendizaje
- Elegir sin dudar la técnica exacta frente a límites, derivadas, integrales y EDOs mezclados.
- Resolver una batería mixta cronometrada de 5 problemas tipo examen de ingeniería y control.
- Preparar la suite científica final antes del Capstone de Cálculo.

## Aprende construyendo

### Tema 1: Diagnóstico rápido de Cálculo aplicado a Circuitos, Señales y Ogata · Experto · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** En un problema de Control o Circuitos aparecen en la misma hoja un límite (Valor Final), una derivada (máximo sobreimpulso), una integral (Laplace/RMS) y una EDO de 2.º orden.

> **Modelo mental:** Piensa en tu caja de herramientas con cuatro etiquetas claras: **Límite** (¿a qué valor tiende?), **Derivada** (¿dónde está el pico o la pendiente?), **Integral** (¿cuánto se acumula o cuál es el RMS?) y **EDO** (¿cómo evoluciona la planta en el tiempo?).

#### Cómo funciona

En el punto pico \(t_p\) de una respuesta subamortiguada \(y(t)\), la velocidad se anula: **\(\dot{y}(t_p) = 0\)** (¡cálculo diferencial puro para hallar \(M_p\) en el Ogata!). En el Teorema del Valor Final evalúas **\(\lim_{s\to 0} sY(s)\)** (límites). Y en energía o RMS evalúas integrales impropias o sobre un periodo.

\[
\dot{y}(t_p) = 0 \implies t_p = \frac{\pi}{\omega_d}, \qquad M_p = e^{-\pi\zeta / \sqrt{1-\zeta^2}}
\]

```mermaid
flowchart LR
  Eng["Problema de Ingeniería"] --> L["Límite -> Valor final / Asíntotas"]
  Eng --> D["Derivada -> Pico Mp / Optimización"]
  Eng --> I["Integral -> Laplace / RMS / Energía"]
  Eng --> E["EDO -> Dinámica RC / RLC / Planta"]
```

> **En 60 segundos:** Cada fórmula famosa del libro de Ogata (\(t_p, M_p\), Valor Final, estabilidad) es una aplicación directa de límites, derivadas, integrales y EDOs.

> **Sí vs No:**
> - **Sí:** Verificar cada ejercicio analítico con una comprobación rápida en Node.js o Python.
> - **No:** Memorizar fórmulas de ingeniería sin recordar qué derivada o integral las origina.

> **Predice antes de ejecutar:** Para \(y(t) = 1 - e^{-2t}(\cos 4t + \frac{1}{2}\sin 4t)\), ¿en qué primer instante \(t_p > 0\) se anula \(\dot{y}(t)\)?
>
> **Respuesta:** Al derivar se cancela el coseno y queda \(\dot{y}(t) = 5e^{-2t}\sin(4t) = 0 \implies 4t_p = \pi \implies t_p = \frac{\pi}{4} \approx 0.785\text{ s}\).

> **Trampa común:** Confundir el primer máximo (\(\omega_d t = \pi\)) con el primer mínimo (\(\omega_d t = 2\pi\)).

#### Glosario del tema
- **Tiempo pico (tp):** Primer instante donde una respuesta subamortiguada alcanza su valor máximo (\(\dot{y}(t_p) = 0\)).
- **Agilidad de cálculo:** Capacidad de pasar del enunciado físico a la ecuación resuelta y verificada sin frenos algebraicos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Cálculo (aurora-calc)** · Carpeta única `~/labs/calculo/aurora-calc` · Archivo que creas ahora: `src/19b_taller_agilidad_calc.mjs` · Comando de verificación: `node src/19b_taller_agilidad_calc.mjs`.

**Paso 1 — Crea y ejecuta `src/19b_taller_agilidad_calc.mjs`:**
```bash
mkdir -p ~/labs/calculo/aurora-calc/src
cd ~/labs/calculo/aurora-calc
cat << 'EOF' > src/19b_taller_agilidad_calc.mjs
// Verificación del tiempo pico tp = pi/4 de y(t) = 1 - e^(-2t)(cos 4t + 0.5 sin 4t)
const y = t => 1 - Math.exp(-2 * t) * (Math.cos(4 * t) + 0.5 * Math.sin(4 * t));
const tp = Math.PI / 4;
const dy_tp = (y(tp + 1e-6) - y(tp - 1e-6)) / 2e-6;
console.log(`tp = ${tp.toFixed(4)} s | y(tp) = ${y(tp).toFixed(4)} (Mp=${((y(tp)-1)*100).toFixed(2)}%) | y'(tp) ≈ ${dy_tp.toFixed(6)}`);
EOF
node src/19b_taller_agilidad_calc.mjs
```

#### Ejercicio verificable 1

Ejecuta `node src/19b_taller_agilidad_calc.mjs` y comprueba que la derivada en `tp` es `0.000000` y el sobreimpulso coincide con \(e^{-\pi/2} \approx 20.79\%\).

**Respuesta esperada:** `tp = 0.7854 s | y(tp) = 1.2079 (Mp=20.79%) | y'(tp) ≈ 0.000000`.

</details>

### Tema 2: Batería de agilidad graduada · Aplicación · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Integrar o resolver una EDO lentamente en un parcial de ingeniería te deja sin tiempo para analizar el comportamiento físico del sistema.

> **Modelo mental:** Reconocer el patrón en 5 segundos (sustitución, partes, fracciones parciales o EDO separable/lineal) reduce el tiempo de resolución a la mitad.

#### Cómo funciona

Resuelve primero en papel estos 5 problemas de agilidad y comprueba tus resultados exactos.

| # | Problema | Solución verificada |
|---|---|---|
| **1** | \(\lim_{x\to 1}\frac{\sin(x-1)}{2x^2-7x+5}\) | \(-1/3\) |
| **2** | Derivada de \(e^{-2t}\sin(4t)\) | \(e^{-2t}(4\cos 4t - 2\sin 4t)\) |
| **3** | \(\int (\sqrt{5x} + 5/\sqrt{5x})\,dx\) | \(\frac{2\sqrt{5}}{3}x^{3/2} + 2\sqrt{5}x^{1/2} + C\) |
| **4** | \(\int_0^\infty 4e^{-2t}\,dt\) | \(2\) |
| **5** | Solución de \(y' + 2y = 10, y(0) = 0\) | \(5(1 - e^{-2t})\) |

> **En 60 segundos:** Siempre deriva tu primitiva al terminar una integral (o sustituye tu solución en la EDO): si recuperas la expresión original, tienes certeza del 100 %.

> **Trampa común:** Olvidar la constante \(+C\) en integrales indefinidas o saltarse el factor \(du\) al hacer cambio de variable.

#### Glosario del tema
- **Verificación por derivación:** Derivar el resultado de una integral indefinida para confirmar que coincide exactamente con el integrando.
- **Condición inicial:** Valor conocido en \(t = 0\) que determina de manera única la constante \(C\) de una EDO.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Cálculo (aurora-calc)** · Carpeta única `~/labs/calculo/aurora-calc` · Archivo que actualizas ahora: `docs/bitacora-calculo.md` · Comando de verificación: `tail -n 5 docs/bitacora-calculo.md`.

**Paso 1 — Registra el avance del módulo:**
```bash
mkdir -p ~/labs/calculo/aurora-calc/docs
cd ~/labs/calculo/aurora-calc
printf -- "- [Módulo 12] %s | src/19b_taller_agilidad_calc.mjs verificado\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-calculo.md
tail -n 5 docs/bitacora-calculo.md
```

#### Ejercicio verificable 2

¿Por qué dominar este taller garantiza fluidez al entrar a Circuitos, Señales y Control 1?

**Respuesta esperada:** Porque cubre exactamente las 5 operaciones que aparecen en el 95 % de los problemas de electricidad, Laplace y Ogata.

</details>

## Bibliografía recomendada para profundizar
- **Cálculo de una Variable (7ª ed.)** — James Stewart (Repaso integral).
- **Ecuaciones Diferenciales (9ª ed.)** — Dennis G. Zill, Cap. 1–4.

> **Hacia dónde vamos:** Solo falta el broche de oro: el [Módulo 13: Proyecto final Master de Cálculo Aplicado](/curso/calculo/13).
