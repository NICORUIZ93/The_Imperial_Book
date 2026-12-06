# Módulo 2: Factorización ágil y simplificación de expresiones racionales

> **De dónde venimos:** Sabes multiplicar y dividir polinomios. Ahora harás el camino inverso: factorizar al instante para hallar raíces, simplificar límites \(0/0\) y descomponer denominadores en Laplace.

## Objetivos de aprendizaje
- Aplicar en orden los 6 patrones de factorización sin adivinar.
- Simplificar y sumar fracciones algebraicas encontrando el mínimo común denominador.
- Respetar restricciones de dominio al cancelar factores comunes.

## Aprende construyendo

### Tema 1: Los 6 patrones de factorización y fracciones algebraicas · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Cuando un límite da \(0/0\) o un denominador de Laplace dice \(s^3 + 5s^2 + 6s\), si no factorizas en 10 segundos te quedas bloqueado desde la línea 1.

> **Modelo mental:** Factorizar es desmontar un motor en sus piezas fundamentales: \(s^3 + 5s^2 + 6s = s(s+2)(s+3)\) revela de inmediato sus tres polos: \(0, -2, -3\).

#### Cómo funciona

Sigue siempre este orden de diagnóstico: **1) Factor común**, **2) Diferencia de cuadrados** (\(a^2-b^2\)), **3) Trinomio cuadrado perfecto**, **4) Trinomio \(x^2+bx+c\)** (dos números que suman \(b\) y multiplican \(c\)), **5) Trinomio \(ax^2+bx+c\)** (aspa o fórmula) y **6) Agrupación / Ruffini**.

\[
s^3 + 5s^2 + 6s = s(s^2 + 5s + 6) = s(s+2)(s+3)
\]

```mermaid
flowchart TD
  Start["Polinomio a factorizar"] --> FC["1. ¿Hay factor común?"]
  FC --> T2{"¿2 términos?"}
  T2 -->|Sí| DC["Diferencia de cuadrados / cubos"]
  T2 -->|No| T3["Trinomio (x+p)(x+q) o Ruffini"]
```

> **En 60 segundos:** Empieza SIEMPRE sacando factor común; después reconoce diferencia de cuadrados o trinomio \((s+p)(s+q)\).

> **Sí vs No:**
> - **Sí:** Comprobar tu factorización multiplicando mentalmente los factores para verificar que recuperas el polinomio original.
> - **No:** Sumar fracciones sumando numeradores y denominadores por separado: \(\frac{1}{s} + \frac{1}{s+2} \neq \frac{2}{2s+2}\).

> **Predice antes de ejecutar:** Al factorizar \(2x^2 - 7x + 5\) (que aparece en el límite real de Cálculo M2), ¿qué par de factores lineales obtienes?
>
> **Respuesta:** \((2x - 5)(x - 1)\). Comprueba: \(2x^2 - 2x - 5x + 5 = 2x^2 - 7x + 5\).

> **Trampa común:** Olvidar que al cancelar \((x-1)\) en \(\frac{(x-1)(x+3)}{x-1}\), la igualdad vale solo para \(x \neq 1\).

#### Glosario del tema
- **Factor común:** Máximo divisor presente en todos los términos de un polinomio.
- **Mínimo común denominador:** Polinomio de menor grado divisible por todos los denominadores de una suma de fracciones.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Math Lab (aurora-math)** · Carpeta única `~/labs/matematicas-base/aurora-math` · Archivo que creas ahora: `src/03_factorizacion.py` · Comando de verificación: `python3 src/03_factorizacion.py`.

**Paso 1 — Crea la carpeta viva y escribe `src/03_factorizacion.py`:**
```bash
mkdir -p ~/labs/matematicas-base/aurora-math/{src,scripts}
cd ~/labs/matematicas-base/aurora-math
cat << 'EOF' > src/03_factorizacion.py
# Verificación numérica de identidad de factorización
for x in [-2, 0, 2, 4]:
    izq = 2*x**2 - 7*x + 5
    der = (2*x - 5)*(x - 1)
    assert izq == der
print("Factorización verificada: 2x^2 - 7x + 5 == (2x - 5)(x - 1)")
EOF
python3 src/03_factorizacion.py
```

#### Ejercicio verificable 1

Factoriza completamente \(s^3 - 4s\) y suma \(\frac{2}{s} + \frac{3}{s+2}\).

**Respuesta esperada:** \(s(s-2)(s+2)\) y \(\frac{5s + 4}{s(s+2)}\).

</details>

### Tema 2: Batería de agilidad graduada (5 problemas con solución paso a paso) · Aplicación · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** En Cálculo, Circuitos y Control (Ogata) no te frenan los conceptos profundos, sino dudar 40 segundos en un signo, un despeje o un complejo. La agilidad mecánica libera tu mente para el problema de ingeniería.

> **Modelo mental:** Practicar matemáticas es como tocar escalas musicales: primero despacio y exacto, luego a velocidad fluida sin mirar las notas.

#### Cómo funciona

Resuelve primero los 5 problemas en papel sin mirar la columna derecha; luego comprueba cada respuesta y anota en tu cuaderno de errores cualquier fallo de signo o despeje para repetirlo en 48 horas.

| # | Problema de agilidad | Resultado exacto y clave rápida |
|---|---|---|
| **1** | \(s^2 + 7s + 12\) | \((s+3)(s+4)\) |
| **2** | \(4x^2 - 9\) | \((2x-3)(2x+3)\) |
| **3** | \(s^3 + 6s^2 + 9s\) | \(s(s+3)^2\) |
| **4** | \(2x^2 - 7x + 5\) | \((2x-5)(x-1)\) |
| **5** | \(\frac{1}{s+1} - \frac{1}{s+4}\) | \(\frac{3}{(s+1)(s+4)}\) |


> **En 60 segundos:** Completa la batería de 5 ejercicios en menos de 8 minutos con 100 % de precisión antes de avanzar al siguiente módulo.

> **Trampa común:** Leer la solución creyendo que "ya la entendiste" sin haber resuelto el ejercicio a mano con lápiz y papel.

#### Glosario del tema
- **Agilidad algebraica:** Capacidad de transformar expresiones matemáticas sin errores de signo en pocos segundos.
- **Verificación simbólica:** Comprobación de tu resultado manual usando Python/SymPy para detectar fallos ocultos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Math Lab (aurora-math)** · Carpeta única `~/labs/matematicas-base/aurora-math` · Archivo que actualizas ahora: `docs/bitacora-agilidad.md` · Comando de verificación: `tail -n 5 docs/bitacora-agilidad.md`.

**Paso 1 — Registra tu tiempo y precisión en la batería de agilidad:**
```bash
mkdir -p ~/labs/matematicas-base/aurora-math/docs
cd ~/labs/matematicas-base/aurora-math
printf -- "- [Módulo 2] %s | Batería 5/5 verificada\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-agilidad.md
tail -n 5 docs/bitacora-agilidad.md
```

#### Ejercicio verificable 2

Factoriza \(3s^2 + 12s + 12\) completamente.

**Respuesta esperada:** \(3(s+2)^2\).

</details>

## Bibliografía recomendada para profundizar
- **Precálculo (7ª ed.)** — James Stewart, Cap. 1.3–1.4 (Factorización y expresiones racionales).
- **Álgebra Superior (Schaum)** — Murray R. Spiegel, Cap. 5–6 (Factorización y fracciones).

> **Hacia dónde vamos:** Ahora usarás factorización y fracciones para despejar cualquier variable en el [Módulo 3: Despejes y ecuaciones](/curso/matematicas-base/3).
