# Módulo 10: Números complejos, forma polar y fórmula de Euler e^(jθ)

> **De dónde venimos:** Dominas trigonometría y ondas. Ahora combinas dos números reales en un plano 2D con la fórmula de Euler: la llave maestra de AC, Fourier y Control.

## Objetivos de aprendizaje
- Operar números complejos en forma rectangular \(a + jb\) (suma, resta, multiplicación, división con conjugado).
- Convertir con soltura entre forma rectangular y forma polar \(r\angle\theta = r e^{j\theta}\).
- Evaluar magnitud y fase de funciones de transferencia \(G(j\omega)\).

## Aprende construyendo

### Tema 1: Rectangular, polar, fórmula de Euler y evaluación de G(jω) · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** En electricidad y control se multiplican y dividen impedancias complejas todo el tiempo; hacerlo solo en rectangular es largo, pero en forma polar toma 3 segundos.

> **Modelo mental:** Un número complejo \(a + jb\) es un **vector en el plano**: sumar complejos suma sus coordenadas; multiplicar complejos **multiplica sus longitudes y suma sus ángulos**.

#### Cómo funciona

En ingeniería usamos \(j = \sqrt{-1}\) (para no confundirlo con la corriente \(i\)), donde \(j^2 = -1\). La **fórmula de Euler** \(e^{j\theta} = \cos\theta + j\sin\theta\) une exponenciales con ondas. Regla de oro: **suma/resta en rectangular**; **multiplica/divide en polar** (\(\frac{r_1\angle\theta_1}{r_2\angle\theta_2} = \frac{r_1}{r_2}\angle(\theta_1 - \theta_2)\)).

\[
e^{j\theta} = \cos\theta + j\sin\theta, \qquad \frac{r_1\angle\theta_1}{r_2\angle\theta_2} = \frac{r_1}{r_2}\angle(\theta_1 - \theta_2)
\]

```mermaid
flowchart LR
  Rect["Rectangular: 3 + j4"] --> Polar["Polar: 5 ∠ 53.13° = 5·e^(j·0.927)"]
  Polar --> Mul["Multiplicar: r1·r2 y θ1+θ2"]
  Polar --> Div["Dividir: r1/r2 y θ1-θ2"]
```

> **En 60 segundos:** Suma/resta en rectangular; multiplica/divide en polar. En \(G(j\omega)\): módulo total = producto de módulos del numerador dividido entre módulos del denominador; ángulo = ángulos arriba menos ángulos abajo.

> **Sí vs No:**
> - **Sí:** Usar el conjugado del denominador \((a - jb)\) cuando dividas en forma rectangular.
> - **No:** Olvidar que \(j^2 = -1\) (por ejemplo, \((2j)(3j) = -6\), no \(+6\)).

> **Predice antes de ejecutar:** Si \(G(j\omega) = \frac{10}{j\omega + 3}\), ¿cuánto valen su magnitud \(|G(j4)|\) y su ángulo en grados?
>
> **Respuesta:** Denominador \(3 + j4 = 5\angle 53.13^\circ\). Entonces \(|G(j4)| = 10/5 = 2\) y ángulo \(0^\circ - 53.13^\circ = -53.13^\circ\).

> **Trampa común:** Olvidar restar los ángulos del denominador al calcular la fase de una función de transferencia.

#### Glosario del tema
- **Conjugado complejo:** Si \(z = a + jb\), su conjugado es \(z^* = a - jb\); cumple \(z \cdot z^* = a^2 + b^2\) (siempre real).
- **Forma polar:** Representación mediante módulo \(r = \sqrt{a^2+b^2}\) y argumento \(\theta = \text{atan2}(b, a)\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Math Lab (aurora-math)** · Carpeta única `~/labs/matematicas-base/aurora-math` · Archivo que creas ahora: `src/11_complejos.py` · Comando de verificación: `python3 src/11_complejos.py`.

**Paso 1 — Crea la carpeta viva y escribe `src/11_complejos.py`:**
```bash
mkdir -p ~/labs/matematicas-base/aurora-math/{src,scripts}
cd ~/labs/matematicas-base/aurora-math
cat << 'EOF' > src/11_complejos.py
import cmath, math
z1, z2 = 3 - 2j, 4 + 1j
print("(3-2j)(4+j) =", z1 * z2)
G = 10 / (3 + 4j)
r, ang = cmath.polar(G)
print(f"G(j4) = {G} -> |G| = {r:.2f}, ángulo = {math.degrees(ang):.2f}°")
EOF
python3 src/11_complejos.py
```

#### Ejercicio verificable 1

Calcula \((3 - 2j)(4 + j)\) a mano y halla la forma polar de \(G(j4) = \frac{10}{3 + j4}\).

**Respuesta esperada:** \(14 - 5j\) y \(2\angle -53.13^\circ\).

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
| **1** | \(j^2, j^3, j^4\) | \(-1, -j, +1\) |
| **2** | \((2 + 3j) + (4 - 5j)\) | \(6 - 2j\) |
| **3** | \(\frac{10}{1 + j}\) en rectangular | \(5 - 5j\) |
| **4** | \((4\angle 30^\circ)(2\angle 45^\circ)\) | \(8\angle 75^\circ\) |
| **5** | \(e^{j\pi}\) por Euler | \(\cos\pi + j\sin\pi = -1\) |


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
printf -- "- [Módulo 10] %s | Batería 5/5 verificada\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-agilidad.md
tail -n 5 docs/bitacora-agilidad.md
```

#### Ejercicio verificable 2

¿Cuánto vale \(1/j\) en forma rectangular?

**Respuesta esperada:** \(-j\) (multiplicando arriba y abajo por \(j\): \(j/j^2 = -j\)).

</details>

## Bibliografía recomendada para profundizar
- **Precálculo (7ª ed.)** — James Stewart, Cap. 8.3 (Forma polar y teorema de De Moivre).
- **Variable Compleja (Serie Schaum)** — Murray R. Spiegel, Cap. 1 (Números complejos).

> **Hacia dónde vamos:** Ahora pasarás de una ecuación a sistemas de múltiples variables en el [Módulo 11: Vectores y Gauss-Jordan](/curso/matematicas-base/11).
