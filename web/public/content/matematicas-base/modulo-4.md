# Módulo 4: Ecuaciones cuadráticas, completar el cuadrado y raíces complejas

> **De dónde venimos:** Sabes despejar ecuaciones lineales y radicales. Ahora dominas los polinomios de segundo grado \(as^2 + bs + c = 0\), que describen todos los sistemas RLC y mecánicos de 2.º orden.

## Objetivos de aprendizaje
- Clasificar raíces al instante con el discriminante \(\Delta = b^2 - 4ac\).
- Completar el cuadrado en 3 pasos mecánicos para Laplace inverso.
- Hallar raíces complejas conjugadas \(\sigma \pm j\omega_d\) sin errores de signo.

## Aprende construyendo

### Tema 1: Discriminante, completar el cuadrado y polos complejos · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Al invertir \(\frac{20}{s^2 + 4s + 20}\) en Control 1 o resolver un circuito RLC subamortiguado, si no completas el cuadrado en 15 segundos te atascas.

> **Modelo mental:** Completar el cuadrado reescribe \(s^2 + bs + c\) como \((s + \frac{b}{2})^2 + \omega_d^2\): el número dentro del paréntesis te da el centro real \(-b/2\) y la raíz del sobrante te da la frecuencia de oscilación \(\omega_d\).

#### Cómo funciona

Dada \(s^2 + bs + c\): 1) toma la mitad de \(b\) (\(b/2\)), 2) escribe \((s + b/2)^2\), 3) resta \((b/2)^2\) y suma \(c\). Si el sobrante es positivo (\(+\omega_d^2\)), las raíces son **complejas conjugadas** \(s = -\frac{b}{2} \pm j\omega_d\).

\[
s^2 + bs + c = \left(s + \frac{b}{2}\right)^2 + \left(c - \frac{b^2}{4}\right) \implies s = -\frac{b}{2} \pm j\sqrt{c - \frac{b^2}{4}}
\]

```mermaid
flowchart LR
  Q["s² + 6s + 25"] --> Half["Mitad de 6 = 3"]
  Half --> Sq["(s + 3)² + (25 - 9)"]
  Sq --> Res["(s + 3)² + 4² -> Polos: -3 ± 4j"]
```

> **En 60 segundos:** Mitad de \(b\) al cuadrado y ajusta el sobrante: \(s^2+6s+25 = (s+3)^2 + 4^2\) revela polos en \(-3 \pm 4j\) al instante.

> **Sí vs No:**
> - **Sí:** Dividir primero por \(a\) si el coeficiente principal no es 1 antes de completar el cuadrado.
> - **No:** Olvidar el signo negativo al pasar del factor \((s+3)^2\) a la raíz \(s = -3\).

> **Predice antes de ejecutar:** Al completar el cuadrado en \(s^2 + 4s + 20\), ¿cuáles son exactamente los dos polos?
>
> **Respuesta:** \((s+2)^2 + 16 = (s+2)^2 + 4^2 = 0 \implies s = -2 \pm 4j\).

> **Trampa común:** Restar mal el cuadrado de la mitad: en \(s^2 + 6s + 25\), debes restar \(3^2 = 9\) (dando 16), no restar 3.

#### Glosario del tema
- **Discriminante (Δ):** Expresión \(b^2 - 4ac\) que determina si las raíces son reales distintas (\(>0\)), repetidas (\(=0\)) o complejas conjugadas (\(<0\)).
- **Polos conjugados:** Par de raíces \(\sigma + j\omega_d\) y \(\sigma - j\omega_d\) con igual parte real y parte imaginaria opuesta.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Math Lab (aurora-math)** · Carpeta única `~/labs/matematicas-base/aurora-math` · Archivo que creas ahora: `src/05_cuadraticas.py` · Comando de verificación: `python3 src/05_cuadraticas.py`.

**Paso 1 — Crea la carpeta viva y escribe `src/05_cuadraticas.py`:**
```bash
mkdir -p ~/labs/matematicas-base/aurora-math/{src,scripts}
cd ~/labs/matematicas-base/aurora-math
cat << 'EOF' > src/05_cuadraticas.py
import cmath

def raices_cuadratica(a, b, c):
    disc = b**2 - 4*a*c
    r1 = (-b + cmath.sqrt(disc)) / (2*a)
    r2 = (-b - cmath.sqrt(disc)) / (2*a)
    return disc, r1, r2

for coefs in [(1, 5, 6), (1, 6, 9), (1, 6, 25), (1, 4, 20)]:
    d, r1, r2 = raices_cuadratica(*coefs)
    print(f"s^2+{coefs[1]}s+{coefs[2]}=0 | Δ={d:3d} -> {r1}, {r2}")
EOF
python3 src/05_cuadraticas.py
```

#### Ejercicio verificable 1

Completa el cuadrado y halla las raíces de \(s^2 + 8s + 25 = 0\).

**Respuesta esperada:** \((s+4)^2 + 3^2 = 0 \implies s = -4 \pm 3j\).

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
| **1** | \(s^2 + 6s + 25\) | \((s+3)^2 + 4^2 \implies -3 \pm 4j\) |
| **2** | \(s^2 + 4s + 20\) | \((s+2)^2 + 4^2 \implies -2 \pm 4j\) |
| **3** | \(s^2 + 10s + 25 = 0\) | \((s+5)^2 = 0 \implies s = -5\) (doble) |
| **4** | \(s^2 - 2s + 5 = 0\) | \((s-1)^2 + 2^2 = 0 \implies 1 \pm 2j\) (inestable) |
| **5** | \(2s^2 + 8s + 26 = 0\) | \(2[(s+2)^2 + 3^2] = 0 \implies -2 \pm 3j\) |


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
printf -- "- [Módulo 4] %s | Batería 5/5 verificada\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-agilidad.md
tail -n 5 docs/bitacora-agilidad.md
```

#### Ejercicio verificable 2

¿Qué signo tiene la parte real de los polos de \(s^2 - 2s + 5 = 0\) y qué implica para estabilidad?

**Respuesta esperada:** Parte real positiva (\(+1\)), por lo tanto el sistema sería **inestable**.

</details>

## Bibliografía recomendada para profundizar
- **Precálculo (7ª ed.)** — James Stewart, Cap. 1.5–3.5 (Cuadráticas y ceros complejos).
- **Ingeniería de Control Moderna (5ª ed.)** — Katsuhiko Ogata, Cap. 2 (Polinomios característicos de 2.º orden).

> **Hacia dónde vamos:** Ahora visualizarás estas ecuaciones en el plano cartesiano en el [Módulo 5: Rectas y parábolas](/curso/matematicas-base/5).
