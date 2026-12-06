# Módulo 1: Álgebra elemental: expresiones, polinomios y productos notables

> **De dónde venimos:** Dominas signos, fracciones y exponentes. Ahora reemplazas números concretos por letras (\(x, s, t\)) para manipular polinomios con seguridad total.

## Objetivos de aprendizaje
- Sumar, restar y multiplicar polinomios aplicando la propiedad distributiva sin olvidar ningún término.
- Aplicar de memoria los productos notables clave: \((a\pm b)^2\), \((a+b)(a-b)\) y \((a\pm b)^3\).
- Ejecutar división polinómica larga para convertir fracciones impropias antes de aplicar Laplace.

## Aprende construyendo

### Tema 1: Polinomios, productos notables y división polinómica · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** En Control (Ogata), las funciones de transferencia son cocientes de polinomios \(N(s)/D(s)\). Un fallo al expandir \((s+3)^2\) arruina todos los polos del ejercicio.

> **Modelo mental:** Un polinomio es una suma ordenada de potencias de una variable, como un número decimal donde las columnas son \(s^3, s^2, s^1, s^0\) en vez de miles, centenas, decenas y unidades.

#### Cómo funciona

Memoriza tres patrones de oro que aparecen cientos de veces: el cuadrado de un binomio siempre produce el doble producto \(2ab\); suma por diferencia elimina el término cruzado (\(a^2 - b^2\)); y si el grado del numerador es mayor o igual al del denominador, primero divides los polinomios.

\[
(a \pm b)^2 = a^2 \pm 2ab + b^2, \qquad (a+b)(a-b) = a^2 - b^2
\]

```mermaid
flowchart LR
  Expr["(s + 3)² + (s - 2)(s + 2)"] --> Exp["s² + 6s + 9 + s² - 4"]
  Exp --> Red["Agrupar términos semejantes: 2s² + 6s + 5"]
```

> **En 60 segundos:** Siempre incluye el término \(2ab\) al elevar un binomio al cuadrado y agrupa por grado descendente.

> **Sí vs No:**
> - **Sí:** Ordenar polinomios de mayor a menor potencia (\(s^3, s^2, s, 1\)) antes de operar o dividir.
> - **No:** Escribir \((s+4)^2 = s^2 + 16\) olvidando el término central \(8s\).

> **Predice antes de ejecutar:** Al multiplicar \((s + 2 - 3j)(s + 2 + 3j)\) usando diferencia de cuadrados, ¿qué polinomio real se obtiene?
>
> **Respuesta:** \((s+2)^2 - (3j)^2 = (s^2+4s+4) - (-9) = s^2 + 4s + 13\). ¡Así se forman los denominadores con polos complejos en Control!

> **Trampa común:** Olvidar el signo menos al restar un polinomio entero: \(-(2x - 5) = -2x + 5\).

#### Glosario del tema
- **Grado de un polinomio:** El mayor exponente de la variable con coeficiente distinto de cero.
- **Fracción impropia:** Cociente polinómico donde \(\text{grado}(N) \ge \text{grado}(D)\), que requiere división previa.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Math Lab (aurora-math)** · Carpeta única `~/labs/matematicas-base/aurora-math` · Archivo que creas ahora: `src/02_polinomios.py` · Comando de verificación: `python3 src/02_polinomios.py`.

**Paso 1 — Crea la carpeta viva y escribe `src/02_polinomios.py`:**
```bash
mkdir -p ~/labs/matematicas-base/aurora-math/{src,scripts}
cd ~/labs/matematicas-base/aurora-math
cat << 'EOF' > src/02_polinomios.py
# Verificación algebraica pura (sin librerías externas obligatorias)
def poly_mul(a, b):
    res = [0] * (len(a) + len(b) - 1)
    for i, ca in enumerate(a):
        for j, cb in enumerate(b):
            res[i + j] += ca * cb
    return res

# (s + 3)^2 -> [1, 3] * [1, 3] = [1, 6, 9]
print("(s+3)^2 coeficientes (s^2, s, 1):", poly_mul([1, 3], [1, 3]))
print("(s+2)(s+5) coeficientes:", poly_mul([1, 2], [1, 5]))
EOF
python3 src/02_polinomios.py
```

#### Ejercicio verificable 1

Expande y simplifica \((2s - 3)^2 - (s + 1)(s - 1)\).

**Respuesta esperada:** \(3s^2 - 12s + 10\).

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
| **1** | \((x + 5)^2\) | \(x^2 + 10x + 25\) |
| **2** | \((3s - 2)^2\) | \(9s^2 - 12s + 4\) |
| **3** | \((s + 4)(s - 4)\) | \(s^2 - 16\) |
| **4** | \((s + 1)(s^2 - s + 1)\) | \(s^3 + 1\) |
| **5** | Dividir \((s^2 + 5s + 8) \div (s + 2)\) | Cociente \(s + 3\), residuo \(2\) |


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
printf -- "- [Módulo 1] %s | Batería 5/5 verificada\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-agilidad.md
tail -n 5 docs/bitacora-agilidad.md
```

#### Ejercicio verificable 2

¿Cuál es el cociente y el residuo de dividir \(s^2 + 4s + 7\) entre \(s + 1\)?

**Respuesta esperada:** Cociente \(s + 3\) y residuo \(4\), es decir \(s + 3 + \frac{4}{s+1}\).

</details>

## Bibliografía recomendada para profundizar
- **Precálculo (7ª ed.)** — James Stewart, Cap. 1.3 (Expresiones algebraicas y polinomios).
- **Álgebra Superior (Schaum)** — Murray R. Spiegel, Cap. 3–4 (Productos notables y división).

> **Hacia dónde vamos:** Ya sabes expandir; ahora aprenderás la operación inversa, todavía más importante: [Módulo 2: Factorización ágil](/curso/matematicas-base/2).
