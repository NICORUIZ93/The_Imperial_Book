# Módulo 15: Taller de agilidad matemática pre-Cálculo y pre-Ogata (Capstone)

> **De dónde venimos:** Recorriste paso a paso desde aritmética de signos hasta autovalores y residuos. En este Capstone integras todas las piezas para entrar a Cálculo y Circuitos sin frenos.

## Objetivos de aprendizaje
- Reconocer en menos de 5 segundos qué herramienta algebraica resuelve cada expresión.
- Ejecutar tu suite verificadora completa en `~/labs/matematicas-base/aurora-math`.
- Dejar listo el puente directo hacia Cálculo y Circuitos y Electrónica.

## Aprende construyendo

### Tema 1: Protocolo de diagnóstico rápido y suite verificadora Capstone · Experto · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Muchos estudiantes saben resolver ejercicios cuando el capítulo les dice el título ("usa fracciones parciales"), pero dudan cuando el problema viene mezclado en un examen real.

> **Modelo mental:** Entrena el ojo como un ajedrecista que ve patrones: \(s^2+6s+25\) → completar cuadrado; \(s^3+5s^2+6s\) → factor común; \(\frac{N(s)}{(s+a)(s+b)}\) → tapado; \(\det(\lambda I-A)\) → traza y determinante.

#### Cómo funciona

El protocolo de agilidad tiene tres pasos: **1) Clasifica la forma en 5 segundos** (potencia, trinomio, fracción racional, complejo o matriz), **2) Aplica el atajo mecánico** y **3) Verifica con una prueba rápida de cordura** (sustituir \(s=1\), multiplicar factores o revisar la traza).

\[
\text{Velocidad} + \text{Verificación rápida} = \text{Agilidad real en Cálculo y Ogata}
\]

```mermaid
flowchart LR
  Prob["Problema mixto"] --> Pat{"Identificar patrón (5s)"}
  Pat --> Alg["Álgebra / Factorización / Cuadrado"]
  Pat --> Cplx["Complejos / Euler / Residuos"]
  Pat --> Lin["Gauss / Matrices / Autovalores"]
  Alg & Cplx & Lin --> Ver["Prueba rápida + Script Python"]
```

> **En 60 segundos:** Clasifica el patrón primero, ejecuta el atajo sin dudar y haz una prueba rápida de cordura (sustituir un punto o revisar traza/det).

> **Sí vs No:**
> - **Sí:** Cronometrar esta batería integradora y repetir los ejercicios donde dudaste más de 30 segundos.
> - **No:** Pasar a Cálculo dejando lagunas en exponentes negativos, factorización o completar el cuadrado.

> **Predice antes de ejecutar:** Te piden hallar los polos de \(G(s) = \frac{5}{s(s^2 + 6s + 25)}\). ¿Cuánto tardas en escribirlos todos?
>
> **Respuesta:** Menos de 10 segundos: \(s = 0\) y de \((s+3)^2 + 4^2 = 0\) salen \(s = -3 \pm 4j\).

> **Trampa común:** Saltarse la comprobación rápida por prisa: 5 segundos de sustitución numérica detectan el 90 % de errores de signo.

#### Glosario del tema
- **Prueba de cordura:** Verificación rápida (evaluar en \(s=0\) o \(s=1\), revisar unidades o signos) para confirmar un cálculo manual.
- **Suite verificadora:** Script automatizado que ejecuta todas tus comprobaciones del curso de una sola vez.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Math Lab (aurora-math)** · Carpeta única `~/labs/matematicas-base/aurora-math` · Archivo que creas ahora: `scripts/verificar_matematicas_base.py` · Comando de verificación: `python3 scripts/verificar_matematicas_base.py`.

**Paso 1 — Crea la carpeta viva y escribe `scripts/verificar_matematicas_base.py`:**
```bash
mkdir -p ~/labs/matematicas-base/aurora-math/{src,scripts}
cd ~/labs/matematicas-base/aurora-math
cat << 'EOF' > scripts/verificar_matematicas_base.py
import cmath, math
from fractions import Fraction

assert (-3)**2 == 9 and -(3**2) == -9
assert Fraction(2, 3) - Fraction(5, 6) + Fraction(1, 4) == Fraction(1, 12)
assert abs(20 * math.log10(10) - 20.0) < 1e-9
assert abs(abs(10 / (3 + 4j)) - 2.0) < 1e-9
# Polos de s^2 + 6s + 25 = 0
r1 = (-6 + cmath.sqrt(36 - 100)) / 2
assert r1 == complex(-3, 4)
print("CAPSTONE MATEMÁTICAS BASE: 100% VERIFICADO — Listo para Cálculo y Circuitos.")
EOF
python3 scripts/verificar_matematicas_base.py
```

#### Ejercicio verificable 1

Ejecuta `python3 scripts/verificar_matematicas_base.py` y confirma que imprime `100% VERIFICADO`.

**Respuesta esperada:** `CAPSTONE MATEMÁTICAS BASE: 100% VERIFICADO — Listo para Cálculo y Circuitos.`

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
| **1** | Reescribir \(\frac{3}{\sqrt{x}}\) como potencia | \(3x^{-1/2}\) |
| **2** | Factorizar \(s^3 + 7s^2 + 12s\) | \(s(s+3)(s+4)\) |
| **3** | Polos de \(s^2 + 10s + 34 = 0\) | \((s+5)^2 + 3^2 = 0 \implies -5 \pm 3j\) |
| **4** | Polar de \(G(j3) = \frac{15}{4 + j3}\) | \(3\angle -36.87^\circ\) |
| **5** | Residuos de \(\frac{12}{s(s+4)}\) | \(\frac{3}{s} - \frac{3}{s+4}\) |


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
printf -- "- [Módulo 15] %s | Batería 5/5 verificada\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-agilidad.md
tail -n 5 docs/bitacora-agilidad.md
```

#### Ejercicio verificable 2

¿Cuál es el siguiente curso lineal en tu ruta **Ingeniería: De cero a Ogata**?

**Respuesta esperada:** [Cálculo — de cero a experto](/curso/calculo/0) (14 módulos con derivadas, técnicas completas de integración y EDOs).

</details>

## Bibliografía recomendada para profundizar
- **Precálculo: Matemáticas para el Cálculo (7ª ed.)** — James Stewart (Repaso integral Caps. 1–8).
- **Álgebra Lineal y sus Aplicaciones (4ª ed.)** — David C. Lay (Caps. 1, 2, 5).

> **Hacia dónde vamos:** ¡Completaste **Matemáticas Base para Ingeniería**! Sigue ahora de forma lineal hacia [Cálculo — de cero a experto](/curso/calculo/0) y luego [Circuitos y Electrónica](/curso/circuitos-electronica/0).
