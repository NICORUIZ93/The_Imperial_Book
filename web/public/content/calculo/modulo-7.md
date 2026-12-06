# Módulo 7: Técnicas de integración II: fracciones parciales, impropias y valor medio/RMS

> **De dónde venimos:** Dominas sustitución y partes. Ahora completas tu arsenal de integración con fracciones parciales, integrales impropias (¡la base exacta de Laplace!) y cálculo formal de RMS.

## Objetivos de aprendizaje
- Integrar funciones racionales mediante descomposición en fracciones parciales.
- Evaluar integrales impropias \(\int_0^{\infty} f(t)\,dt\) analizando convergencia.
- Deducir el valor medio y el valor eficaz (RMS) de una señal por integración directa.

## Aprende construyendo

### Tema 1: Fracciones parciales, integrales impropias ∫₀^∞ y valor RMS exacto · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** La Transformada de Laplace es literalmente una integral impropia hasta infinito (\(\int_0^\infty f(t)e^{-st}dt\)); sin dominar convergencia impropia, Laplace parece magia negra.

> **Modelo mental:** Una integral impropia \(\int_0^{\infty} f(t)\,dt\) es el límite del área hasta \(b\) cuando empujas el muro \(b \to \infty\): si el área se estanca en un número finito, **converge**.

#### Cómo funciona

1) **Fracciones parciales**: descompón \(\frac{1}{(x-a)(x-b)}\) con el método del tapado y cada término integra directo a \(\ln|x-a|\). 2) **Impropia clave de ingeniería**: \(\int_0^{\infty} e^{-at}\,dt = \lim_{b\to\infty}\left[-\frac{1}{a}e^{-at}\right]_0^b = \frac{1}{a}\) si y solo si **\(a > 0\)**. 3) **Valor RMS**: \(V_{\text{rms}} = \sqrt{\frac{1}{T}\int_0^T [v(t)]^2\,dt}\).

\[
\int_0^{\infty} e^{-at}\,dt = \frac{1}{a} \; (a > 0), \qquad V_{\text{rms}} = \sqrt{\frac{1}{T}\int_0^T v(t)^2\,dt}
\]

```mermaid
flowchart LR
  Imp["∫_0^∞ e^(-at) dt"] --> Cond{"¿a > 0?"}
  Cond -->|Sí| Conv["Converge exactamente a 1/a (base de Laplace)"]
  Cond -->|No| Div["Diverge a infinito"]
```

> **En 60 segundos:** Fracciones parciales → logaritmos; \(\int_0^{\infty} e^{-at}dt = 1/a\) solo si \(a > 0\); el valor RMS viene de integrar el cuadrado de la onda y sacar raíz.

> **Sí vs No:**
> - **Sí:** Comprobar siempre el signo del exponente antes de evaluar una integral impropia en infinito.
> - **No:** Evaluar directamente \(e^{-a\cdot\infty} = 0\) cuando \(a < 0\) (si \(a < 0\), \(e^{-at} \to +\infty\) y la integral diverge).

> **Predice antes de ejecutar:** Usando la definición integral de RMS, ¿por qué el RMS de \(v(t) = V_p\sin(\omega t)\) vale exactamente \(V_p/\sqrt{2}\)?
>
> **Respuesta:** Porque el promedio de \(\sin^2(\omega t)\) en un periodo es \(1/2\), así que \(\sqrt{V_p^2 \cdot \frac{1}{2}} = \frac{V_p}{\sqrt{2}}\).

> **Trampa común:** Aplicar fracciones parciales sin dividir primero cuando el grado del numerador es mayor o igual al del denominador.

#### Glosario del tema
- **Integral impropia:** Integral con al menos un límite infinito o una discontinuidad infinita evaluada mediante límite.
- **Convergencia:** Propiedad de una integral impropia de aproximarse a un valor numérico finito.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Cálculo (aurora-calc)** · Carpeta única `~/labs/calculo/aurora-calc` · Archivo que creas ahora: `src/16b_impropias_rms.mjs` · Comando de verificación: `node src/16b_impropias_rms.mjs`.

**Paso 1 — Crea y ejecuta `src/16b_impropias_rms.mjs`:**
```bash
mkdir -p ~/labs/calculo/aurora-calc/src
cd ~/labs/calculo/aurora-calc
cat << 'EOF' > src/16b_impropias_rms.mjs
// Comprobación numérica de ∫_0^∞ e^(-3t) dt = 1/3 y RMS de Vp=10*sin(t)
const dt = 0.001;
let area = 0;
for (let t = 0; t < 20; t += dt) area += Math.exp(-3 * t) * dt;
let sumSq = 0, N = 10000, T = 2 * Math.PI;
for (let i = 0; i < N; i++) { const v = 10 * Math.sin((i / N) * T); sumSq += v * v; }
const rms = Math.sqrt(sumSq / N);
console.log('∫ e^(-3t) dt ≈', area.toFixed(4), '(exacto 0.3333) | RMS ≈', rms.toFixed(4), '(10/√2 =', (10/Math.SQRT2).toFixed(4) + ')');
EOF
node src/16b_impropias_rms.mjs
```

#### Ejercicio verificable 1

Evalúa \(\int_0^{\infty} 5e^{-2t}\,dt\) y descompón e integra \(\int \frac{2}{x^2 - 1}\,dx\).

**Respuesta esperada:** \(\frac{5}{2} = 2.5\) y \(\ln\left|\frac{x-1}{x+1}\right| + C\).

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
| **1** | \(\int_0^\infty e^{-4t}\,dt\) | \(1/4 = 0.25\) |
| **2** | \(\int_1^\infty \frac{1}{x^2}\,dx\) | \([-1/x]_1^\infty = 1\) |
| **3** | \(\int_1^\infty \frac{1}{x}\,dx\) | Diverge (\(\ln(\infty) = \infty\)) |
| **4** | \(\int \frac{1}{x(x+1)}\,dx\) | \(\ln|x| - \ln|x+1| + C\) |
| **5** | Valor medio de \(f(x) = x^2\) en \([0, 3]\) | \(\frac{1}{3}\int_0^3 x^2 dx = 3\) |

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
printf -- "- [Módulo 7] %s | src/16b_impropias_rms.mjs verificado\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-calculo.md
tail -n 5 docs/bitacora-calculo.md
```

#### Ejercicio verificable 2

¿Qué condición debe cumplir \(s\) para que la integral de Laplace \(\int_0^{\infty} e^{2t}e^{-st}\,dt\) converja?

**Respuesta esperada:** El exponente neto es \(-(s-2)t\), por lo tanto converge si y solo si **\(\text{Re}(s) > 2\)**.

</details>

## Bibliografía recomendada para profundizar
- **Cálculo de una Variable (7ª ed.)** — James Stewart, Cap. 7.4 y 7.8 (Fracciones parciales e integrales impropias).

> **Hacia dónde vamos:** Con integración dominada, pasa a varias variables en el [Módulo 8: Multivariable y Gradiente](/curso/calculo/8).
