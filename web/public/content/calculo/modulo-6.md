# Módulo 6: Técnicas de integración I: sustitución, integración por partes y trigonométricas

> **De dónde venimos:** Ya entiendes qué es la integral definida y el Teorema Fundamental. Ahora construyes músculo real con las técnicas clásicas de integración que necesitarás para Fourier y Laplace.

## Objetivos de aprendizaje
- Dominar el cambio de variable (\(u\)-sustitución) ajustando límites en integrales definidas.
- Aplicar integración por partes (\(\int u\,dv = uv - \int v\,du\)) con la regla ILATE y método tabular.
- Integrar potencias trigonométricas clave como \(\sin^2(x)\) y \(\cos^2(x)\) usadas en potencia AC y RMS.

## Aprende construyendo

### Tema 1: Sustitución, integración por partes (ILATE / tabular) e integrales trigonométricas · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Las integrales reales de Laplace (\(\int t e^{-st}dt\)) y potencia AC (\(\int \cos^2(\omega t)dt\)) no salen de la tabla directa: requieren sustitución, partes o identidades.

> **Modelo mental:** Sustitución deshace la **regla de la cadena**; integración por partes deshace la **regla del producto**; la regla **ILATE** (Inversas, Logarítmicas, Algebraicas, Trigonométricas, Exponenciales) te dice qué elegir como \(u\).

#### Cómo funciona

En \(\int t e^{-st}\,dt\), eliges \(u = t\) (algebraica) y \(dv = e^{-st}\,dt\) (exponencial). Para integrales con \(\sin^2\theta\) o \(\cos^2\theta\), usa las identidades de ángulo doble \(\cos^2\theta = \frac{1+\cos 2\theta}{2}\), convirtiendo una integral difícil en dos triviales.

\[
\int u\,dv = u v - \int v\,du, \qquad \int \cos^2(\theta)\,d\theta = \frac{\theta}{2} + \frac{\sin(2\theta)}{4} + C
\]

```mermaid
flowchart LR
  Int["Integral a resolver"] --> S1{"¿Ves f(g(x))·g'(x)?"}
  S1 -->|Sí| U["Sustitución u = g(x)"]
  S1 -->|No| S2{"¿Producto tipo t·e^(-st)?"}
  S2 -->|Sí| P["Partes (regla ILATE)"]
  S2 -->|No| T["Identidades trigonométricas"]
```

> **En 60 segundos:** Sustitución = inversa de cadena; Partes = inversa de producto (elige \(u\) con ILATE); \(\cos^2\) sale con ángulo doble.

> **Sí vs No:**
> - **Sí:** Cambiar también los límites de integración al usar \(u\)-sustitución en una integral definida.
> - **No:** Elegir \(u = e^x\) en \(\int x e^x dx\) (complica la integral en vez de simplificarla).

> **Predice antes de ejecutar:** Al calcular \(\int x e^x\,dx\) por partes eligiendo \(u = x\) y \(dv = e^x\,dx\), ¿qué primitiva exacta obtienes?
>
> **Respuesta:** \(x e^x - e^x + C = e^x(x - 1) + C\). Derivando: \(e^x(x-1) + e^x = x e^x\).

> **Trampa común:** Olvidar el signo menos en \(\int u\,dv = uv \mathbf{-} \int v\,du\) o en \(\int \sin(x)dx = -\cos(x)\).

#### Glosario del tema
- **Regla ILATE:** Prioridad heurística para elegir \(u\) en partes: Inversas, Logarítmicas, Algebraicas, Trigonométricas, Exponenciales.
- **Método tabular:** Atajo en dos columnas (derivar \(u\) hasta 0 / integrar \(dv\)) ideal para \(\int t^n e^{-st}dt\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Cálculo (aurora-calc)** · Carpeta única `~/labs/calculo/aurora-calc` · Archivo que creas ahora: `src/16_tecnicas_int_1.mjs` · Comando de verificación: `node src/16_tecnicas_int_1.mjs`.

**Paso 1 — Crea y ejecuta `src/16_tecnicas_int_1.mjs`:**
```bash
mkdir -p ~/labs/calculo/aurora-calc/src
cd ~/labs/calculo/aurora-calc
cat << 'EOF' > src/16_tecnicas_int_1.mjs
// Comprobación numérica (Simpson) de ∫_0^1 x*e^x dx == 1.0 exactamente
const f = x => x * Math.exp(x);
const N = 1000, a = 0, b = 1, h = (b - a) / N;
let sum = f(a) + f(b);
for (let i = 1; i < N; i++) sum += (i % 2 ? 4 : 2) * f(a + i * h);
const num = (h / 3) * sum;
console.log('Numérica:', num.toFixed(8), '| Exacta [e^x(x-1)]_0^1 = 1.00000000');
EOF
node src/16_tecnicas_int_1.mjs
```

#### Ejercicio verificable 1

Calcula a mano \(\int_0^1 x e^x\,dx\) y compruébala ejecutando `node src/16_tecnicas_int_1.mjs`.

**Respuesta esperada:** \([e^x(x-1)]_0^1 = 0 - (-1) = 1\).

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
| **1** | \(\int 2x\cos(x^2)\,dx\) | \(\sin(x^2) + C\) (sustitución \(u=x^2\)) |
| **2** | \(\int e^{3x}\,dx\) | \(\frac{1}{3}e^{3x} + C\) |
| **3** | \(\int x e^{-x}\,dx\) | \(-e^{-x}(x+1) + C\) |
| **4** | \(\int \ln(x)\,dx\) | \(x\ln(x) - x + C\) (partes \(u=\ln x, dv=dx\)) |
| **5** | \(\int_0^{\pi} \sin^2(x)\,dx\) | \(\frac{\pi}{2}\) |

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
printf -- "- [Módulo 6] %s | src/16_tecnicas_int_1.mjs verificado\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-calculo.md
tail -n 5 docs/bitacora-calculo.md
```

#### Ejercicio verificable 2

¿Por qué la integral \(\int_0^T \cos^2(\omega t)\,dt\) en un periodo completo da exactamente \(T/2\)?

**Respuesta esperada:** Porque \(\cos^2(\omega t) = \frac{1}{2} + \frac{1}{2}\cos(2\omega t)\) y el término cosenoidal tiene área neta cero en un periodo completo.

</details>

## Bibliografía recomendada para profundizar
- **Cálculo de una Variable (7ª ed.)** — James Stewart, Cap. 7.1–7.2 (Integración por partes e integrales trigonométricas).
- **Cálculo (9ª ed.)** — Ron Larson, Cap. 8.2–8.3.

> **Hacia dónde vamos:** Continúa en el [Módulo 7: Técnicas de integración II (fracciones parciales, impropias y RMS)](/curso/calculo/7).
