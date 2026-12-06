# Módulo 14: Variable compleja, polos, ceros y teorema de residuos para Laplace

> **De dónde venimos:** Con complejos y autovalores claros, ahora aprendes el truco que multiplica por 3 tu velocidad resolviendo transformadas inversas de Laplace: residuos y método del tapado.

## Objetivos de aprendizaje
- Identificar ceros y polos de cualquier función racional \(F(s) = N(s)/D(s)\).
- Aplicar el método del tapado (residuos de Heaviside) para descomponer polos simples en segundos.
- Visualizar polos en el plano \(s\) con el simulador interactivo de Control.

## Aprende construyendo

### Tema 1: Polos, ceros y método del tapado (residuos de Heaviside) · Experto · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Descomponer \(\frac{6s + 12}{s(s+2)(s+3)}\) montando un sistema de 3 ecuaciones con 3 incógnitas toma 5 minutos y invita a equivocarse; con residuos toma 15 segundos.

> **Modelo mental:** Para hallar el coeficiente \(A\) sobre el polo \((s + a)\), **tapa con el dedo** el factor \((s + a)\) en el denominador original y evalúa todo lo que queda en \(s = -a\).

#### Cómo funciona

Dada una función racional propia con polos simples \(F(s) = \frac{N(s)}{(s-p_1)(s-p_2)\cdots}\), el residuo en \(p_k\) es \(R_k = \lim_{s\to p_k} (s - p_k)F(s)\). Si hay polos repetidos \((s+a)^2\), el residuo de la potencia más alta sale directo tapando y el otro derivando o evaluando un valor fácil como \(s = 1\).

\[
F(s) = \frac{A}{s+a} + \frac{B}{s+b}, \qquad A = \left.(s+a)F(s)\right|_{s=-a}, \qquad B = \left.(s+b)F(s)\right|_{s=-b}
\]

```mermaid
flowchart LR
  F["F(s) = 12 / [s(s+3)]"] --> TapA["Tapar s y evaluar en s=0 -> A = 12/3 = 4"]
  F --> TapB["Tapar (s+3) y evaluar en s=-3 -> B = 12/(-3) = -4"]
  TapA & TapB --> Res["4/s - 4/(s+3) -> f(t) = 4(1 - e^-3t)"]
```

> **En 60 segundos:** Ceros = raíces del numerador; polos = raíces del denominador. Tapa el factor y evalúa en el polo para obtener su residuo al instante.

> **Sí vs No:**
> - **Sí:** Comprobar tus residuos sustituyendo un valor numérico sencillo (ej. \(s = 1\)) en ambos lados de la igualdad.
> - **No:** Aplicar el método del tapado cuando el grado del numerador es mayor o igual que el del denominador (divide primero).

> **Predice antes de ejecutar:** Usando el método del tapado en \(\frac{10}{(s+1)(s+6)}\), ¿cuánto valen los residuos \(A\) y \(B\)?
>
> **Respuesta:** En \(s=-1\): \(A = 10/5 = +2\). En \(s=-6\): \(B = 10/(-5) = -2\). Resultado: \(\frac{2}{s+1} - \frac{2}{s+6}\).

> **Trampa común:** Evaluar el polo en \(+a\) en lugar de \(-a\): la raíz de \((s+3)=0\) es \(s = -3\).

#### Glosario del tema
- **Polo:** Valor de \(s\) que anula el denominador y gobierna la dinámica exponencial/oscilatoria natural.
- **Residuo:** Coeficiente exacto de cada fracción simple en la expansión de Heaviside.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Math Lab (aurora-math)** · Carpeta única `~/labs/matematicas-base/aurora-math` · Archivo que creas ahora: `src/15_residuos.py` · Comando de verificación: `python3 src/15_residuos.py`.

**Paso 1 — Crea la carpeta viva y escribe `src/15_residuos.py`:**
```bash
mkdir -p ~/labs/matematicas-base/aurora-math/{src,scripts}
cd ~/labs/matematicas-base/aurora-math
cat << 'EOF' > src/15_residuos.py
# Verificación de descomposición 10/((s+1)(s+6)) = 2/(s+1) - 2/(s+6)
for s in [0, 1, 2, 5]:
    orig = 10 / ((s + 1) * (s + 6))
    parc = 2 / (s + 1) - 2 / (s + 6)
    assert abs(orig - parc) < 1e-12
print("Residuos verificados con error < 1e-12.")
EOF
python3 src/15_residuos.py
```

#### Ejercicio verificable 1

Descompón \(\frac{15}{s(s+5)}\) y \(\frac{4s + 10}{(s+1)(s+3)}\) por el método del tapado.

**Respuesta esperada:** \(\frac{3}{s} - \frac{3}{s+5}\) y \(\frac{3}{s+1} + \frac{1}{s+3}\).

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
| **1** | Ceros y polos de \(\frac{s+2}{(s+1)(s+4)}\) | Cero \(-2\); polos \(-1, -4\) |
| **2** | Tapado en \(\frac{6}{s(s+3)}\) | \(\frac{2}{s} - \frac{2}{s+3}\) |
| **3** | Tapado en \(\frac{8}{(s+2)(s+6)}\) | \(\frac{2}{s+2} - \frac{2}{s+6}\) |
| **4** | Tapado en \(\frac{5s+14}{(s+2)(s+4)}\) | \(\frac{2}{s+2} + \frac{3}{s+4}\) |
| **5** | ¿Qué fracción parcial falta dividir antes en \(\frac{s^2+1}{s(s+1)}\)? | Es impropia (grado 2/2): primero dividir \(1 + \frac{-s+1}{s(s+1)}\) |

[Simulador Interactivo: Plano s y ubicación de polos en vivo](/visuals/temas/ingenieria/control-lab.html)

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
printf -- "- [Módulo 14] %s | Batería 5/5 verificada\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-agilidad.md
tail -n 5 docs/bitacora-agilidad.md
```

#### Ejercicio verificable 2

Comprueba en \(s = 1\) que \(\frac{5s+14}{(s+2)(s+4)} = \frac{2}{s+2} + \frac{3}{s+4}\).

**Respuesta esperada:** Izquierda: \(19/15\). Derecha: \(2/3 + 3/5 = (10+9)/15 = 19/15\). Exacto.

</details>

## Bibliografía recomendada para profundizar
- **Variable Compleja (Serie Schaum)** — Murray R. Spiegel, Cap. 7 (Teorema de residuos).
- **Ingeniería de Control Moderna (5ª ed.)** — Katsuhiko Ogata, Cap. 2 (Expansión en fracciones parciales).

> **Hacia dónde vamos:** Llega la prueba final de velocidad y soltura: el [Módulo 15: Taller de agilidad Capstone](/curso/matematicas-base/15).
