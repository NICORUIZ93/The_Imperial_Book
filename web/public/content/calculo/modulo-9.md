# Módulo 9: Ecuaciones diferenciales de 1.º orden: separables, lineales y circuitos RC/RL

> **De dónde venimos:** Ya dominas derivadas, todas las técnicas de integración y multivariable. Ahora resuelves analíticamente las ecuaciones diferenciales de primer orden que gobiernan circuitos RC/RL, tanques y enfriamiento.

## Objetivos de aprendizaje
- Resolver EDOs separables dejando cada variable con su diferencial e integrando.
- Aplicar el método del factor integrante \(\mu(t) = e^{\int P(t)dt}\) a EDOs lineales de 1.º orden.
- Deducir analíticamente la carga de un capacitor RC y la descarga de un tanque con condición inicial.

## Aprende construyendo

### Tema 1: EDOs separables, factor integrante y deducción exacta de circuitos RC/RL · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** La fórmula universal de un circuito RC no cayó del cielo: es la solución exacta de una EDO lineal de primer orden. Saber resolverla te permite modelar cualquier sistema con entradas variables.

> **Modelo mental:** En una EDO de primer orden, la incógnita no es un número sino una **función completa \(y(t)\)** cuya velocidad de cambio depende de su propio valor actual.

#### Cómo funciona

1) **Separables** \(\frac{dy}{dt} = g(t)h(y)\): agrupa \(\frac{dy}{h(y)} = g(t)\,dt\) e integra ambos lados. 2) **Lineales** \(y' + P(t)y = Q(t)\): multiplica toda la ecuación por el **factor integrante** \(\mu(t) = e^{\int P(t)\,dt}\), convierte la izquierda en \(\frac{d}{dt}[\mu y]\) e integra. Para un RC con escalón \(V_0\): \(RC\,v' + v = V_0 \implies v(t) = V_0(1 - e^{-t/(RC)})\).

\[
y' + P(t)y = Q(t) \implies \mu(t) = e^{\int P(t)\,dt}, \qquad y(t) = \frac{1}{\mu(t)}\left(\int \mu(t)Q(t)\,dt + C\right)
\]

```mermaid
flowchart LR
  EDO["EDO 1.º orden"] --> Sep{"¿Separable?"}
  Sep -->|Sí| S1["Separar dy/h(y) = g(t)dt e integrar"]
  Sep -->|No| Lin["Factor integrante μ(t) = e^(∫P dt)"]
  S1 & Lin --> PVI["Aplicar y(0) = y0 para hallar C"]
```

> **En 60 segundos:** Separables → agrupa variables e integra; Lineales \(y'+Py=Q\) → multiplica por \(\mu = e^{\int P dt}\); usa \(y(0)\) al final para fijar \(C\).

> **Sí vs No:**
> - **Sí:** Sustituir tu función solución \(y(t)\) y su derivada \(y'(t)\) de vuelta en la EDO original para comprobarla al 100 %.
> - **No:** Olvidar la constante \(+C\) antes de dividir por \(\mu(t)\): el término \(C/\mu(t) = C e^{-at}\) ES precisamente la respuesta transitoria.

> **Predice antes de ejecutar:** Resuelve el problema de valor inicial \(y' + 3y = 6\) con \(y(0) = 0\) usando el factor integrante.
>
> **Respuesta:** \(\mu(t) = e^{3t}\). Entonces \((e^{3t}y)' = 6e^{3t} \implies e^{3t}y = 2e^{3t} + C \implies y(t) = 2 + Ce^{-3t}\). Con \(y(0)=0\), \(C = -2\), dando **\(y(t) = 2(1 - e^{-3t})\)**.

> **Trampa común:** Evaluar la constante \(C\) antes de despejar \(y(t)\) o asumir siempre que \(C = y(0)\) (en el ejemplo anterior \(y(0) = 0\), pero \(C = -2\)!).

#### Glosario del tema
- **Factor integrante:** Función \(\mu(t) = e^{\int P(t)dt}\) que convierte el lado izquierdo de una EDO lineal en una derivada exacta de producto.
- **Problema de Valor Inicial (PVI):** EDO acompañada de la condición \(y(t_0) = y_0\) que fija una única solución física.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Cálculo (aurora-calc)** · Carpeta única `~/labs/calculo/aurora-calc` · Archivo que creas ahora: `src/17b_edo_orden1.mjs` · Comando de verificación: `node src/17b_edo_orden1.mjs`.

**Paso 1 — Crea y ejecuta `src/17b_edo_orden1.mjs`:**
```bash
mkdir -p ~/labs/calculo/aurora-calc/src
cd ~/labs/calculo/aurora-calc
cat << 'EOF' > src/17b_edo_orden1.mjs
// Comparación de solución analítica exacta y(t) = 2(1 - e^(-3t)) de y' + 3y = 6, y(0)=0
for (const t of [0, 0.333, 0.5, 1.0, 2.0]) {
  const y = 2 * (1 - Math.exp(-3 * t));
  const dy = 6 * Math.exp(-3 * t);
  console.log(`t=${t.toFixed(3)} | y=${y.toFixed(4)} | y'+3y=${(dy + 3*y).toFixed(4)} (debe ser 6.0000)`);
}
EOF
node src/17b_edo_orden1.mjs
```

#### Ejercicio verificable 1

Ejecuta `node src/17b_edo_orden1.mjs` y resuelve a mano \(y' + 5y = 15\) con \(y(0) = 1\).

**Respuesta esperada:** \(y(t) = 3 - 2e^{-5t}\) (comprueba: \(y(0) = 3-2 = 1\) y \(y(\infty) = 3\)).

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
| **1** | \(y' = -2y, y(0) = 5\) | \(y(t) = 5e^{-2t}\) |
| **2** | Factor integrante de \(y' + 4y = 8\) | \(\mu(t) = e^{4t}\) |
| **3** | Solución de \(y' + 4y = 8, y(0) = 0\) | \(y(t) = 2(1 - e^{-4t})\) |
| **4** | Separable \(y' = 2t/y, y(0) = 3\) | \(y^2 = 2t^2 + 9 \implies y = \sqrt{2t^2 + 9}\) |
| **5** | Constante de tiempo \(\tau\) de \(5\dot{y} + y = 3\) | \(\tau = 5\text{ s}\) |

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
printf -- "- [Módulo 9] %s | src/17b_edo_orden1.mjs verificado\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-calculo.md
tail -n 5 docs/bitacora-calculo.md
```

#### Ejercicio verificable 2

¿Por qué la solución de \(y' + ay = b\) siempre tiene dos piezas: una constante \(b/a\) más un decaimiento \(C e^{-at}\)?

**Respuesta esperada:** Porque \(b/a\) es la solución particular de estado estacionario (cuando \(y'=0\)) y \(Ce^{-at}\) es la solución homogénea transitoria.

</details>

## Bibliografía recomendada para profundizar
- **Ecuaciones Diferenciales con Aplicaciones de Modelado (9ª ed.)** — Dennis G. Zill, Cap. 2.2–2.3 (Separables y lineales).

> **Hacia dónde vamos:** Ahora pasas a las ecuaciones de segundo orden y simulación numérica en el [Módulo 10: EDOs de 2.º orden y RK4](/curso/calculo/10).
