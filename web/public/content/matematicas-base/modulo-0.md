# Módulo 0: Aritmética sin huecos: signos, fracciones, potencias y entorno Python/SymPy desde cero

> **De dónde venimos:** Empiezas la ruta **Ingeniería: De cero a Ogata** sin asumir ningún conocimiento previo. Instalarás Python 3 en tu sistema operativo y blindarás signos, fracciones y exponentes desde el día uno.

## Objetivos de aprendizaje
- Instalar Python 3 desde cero en Windows, macOS o Linux y crear la carpeta viva `~/labs/matematicas-base/aurora-math`.
- Dominar signos, jerarquía PEMDAS, suma/producto de fracciones y exponentes negativos/fraccionarios.
- Usar Python (`fractions.Fraction`) para verificar tus operaciones exactas sin redondeos engañosos.

## Aprende construyendo

### Tema 1: Entorno por SO, reglas de signos, fracciones exactas y exponentes negativos · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Casi la mitad de los errores en parciales de Cálculo y Control no vienen de las integrales ni de Laplace, sino de confundir \(-3^2\) con \((-3)^2\), sumar mal fracciones o fallar al pasar una potencia al denominador.

> **Modelo mental:** Piensa en la jerarquía de operaciones como las capas de una cebolla: primero paréntesis internos, luego potencias/raíces, luego multiplicación/división de izquierda a derecha y por último sumas y restas.

#### Cómo funciona

Un exponente negativo NO hace negativo al número: simplemente lo cambia de lado en la fracción (\(a^{-n} = 1/a^n\)). Una raíz es un exponente fraccionario (\(\sqrt[n]{x^m} = x^{m/n}\)). Esa sola regla convierte integrales y derivadas difíciles en reglas de potencia triviales.

\[
a^{-n} = \frac{1}{a^n}, \qquad \sqrt[n]{x^m} = x^{m/n}, \qquad \frac{a}{b} + \frac{c}{d} = \frac{ad + bc}{bd}
\]

```mermaid
flowchart LR
  P["1. Paréntesis ()"] --> E["2. Exponentes y Raíces"]
  E --> MD["3. Multiplicación / División"]
  MD --> AS["4. Suma / Resta"]
```

| Sistema Operativo | Comando oficial de instalación | Verificación inmediata |
|---|---|---|
| **Windows 11/10** (PowerShell) | `winget install -e --id Python.Python.3.12` | `python --version` |
| **macOS** (Terminal + Homebrew) | `brew install python` | `python3 --version` |
| **Linux** (Ubuntu / Debian) | `sudo apt update && sudo apt install -y python3 python3-venv python3-pip` | `python3 --version` |

> **Si la terminal dice "no se reconoce python3":** cierra y abre una terminal nueva; en Windows marca *"Add python.exe to PATH"* o agrega `%LocalAppData%\Programs\Python\Python312` al `PATH`.

> **En 60 segundos:** \((-3)^2 = +9\), pero \(-3^2 = -9\). Exponente negativo = recíproco; raíz = exponente fraccionario.

> **Sí vs No:**
> - **Sí:** Escribir paréntesis explícitos cuando sustituyes números negativos en una fórmula.
> - **No:** Cancelar sumandos en una fracción (\(\frac{a+b}{a} \neq b\)); solo se cancelan **factores** que multiplican todo el numerador y denominador.

> **Predice antes de ejecutar:** ¿Cuánto vale \((-2)^3 + (-3)^2 - 3^2\)?
>
> **Respuesta:** \(-8 + 9 - 9 = -8\). Observa que \((-3)^2 = +9\) y \(-3^2 = -9\) se cancelan entre sí.

> **Trampa común:** Distribuir un exponente sobre una suma: \((3+4)^2 = 49\), nunca \(3^2+4^2 = 25\).

#### Glosario del tema
- **Exponente negativo:** Indica el recíproco de la base elevada al exponente positivo: \(x^{-2} = 1/x^2\).
- **Fracción irreducible:** Fracción simplificada dividiendo numerador y denominador por su máximo común divisor.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Math Lab (aurora-math)** · Carpeta única `~/labs/matematicas-base/aurora-math` · Archivo que creas ahora: `src/01_aritmetica_exacta.py` · Comando de verificación: `python3 src/01_aritmetica_exacta.py`.

**Paso 1 — Crea la carpeta viva y escribe `src/01_aritmetica_exacta.py`:**
```bash
mkdir -p ~/labs/matematicas-base/aurora-math/{src,scripts}
cd ~/labs/matematicas-base/aurora-math
cat << 'EOF' > src/01_aritmetica_exacta.py
from fractions import Fraction

print("(-3)**2 =", (-3)**2, "| -(3**2) =", -(3**2))
f = Fraction(2, 3) - Fraction(5, 6) + Fraction(1, 4)
print("2/3 - 5/6 + 1/4 =", f)
print("8**(-2/3) =", round(8**(-2/3), 6), "(exacto = 1/4)")
EOF
python3 src/01_aritmetica_exacta.py
```

#### Ejercicio verificable 1

Reescribe \(\frac{5}{\sqrt{x^3}}\) en forma de potencia única \(5x^p\) y calcula exactamente \(\frac{2}{3} - \frac{5}{6} + \frac{1}{4}\).

**Respuesta esperada:** \(5x^{-3/2}\) y \(\frac{1}{12}\).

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
| **1** | \(-4^2 + (-4)^2\) | \(-16 + 16 = 0\) |
| **2** | \(\frac{3}{4} + \frac{5}{6}\) | \(\frac{9+10}{12} = \frac{19}{12}\) |
| **3** | \(27^{-2/3}\) | \(\frac{1}{(\sqrt[3]{27})^2} = \frac{1}{9}\) |
| **4** | \(\frac{2^5 \cdot 2^{-2}}{2^4}\) | \(2^{5-2-4} = 2^{-1} = \frac{1}{2}\) |
| **5** | \(\frac{4}{3} \div \frac{8}{9}\) | \(\frac{4}{3} \cdot \frac{9}{8} = \frac{3}{2}\) |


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
printf -- "- [Módulo 0] %s | Batería 5/5 verificada\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-agilidad.md
tail -n 5 docs/bitacora-agilidad.md
```

#### Ejercicio verificable 2

¿Cuál es el valor exacto de \(\frac{1}{2} + \frac{1}{3} + \frac{1}{6}\)?

**Respuesta esperada:** \(1\) (porque \(\frac{3+2+1}{6} = \frac{6}{6} = 1\)).

</details>

## Bibliografía recomendada para profundizar
- **Precálculo: Matemáticas para el Cálculo (7ª ed.)** — James Stewart, Cap. 1.1–1.2 (Números reales, exponentes y radicales).
- **Álgebra Superior (Serie Schaum)** — Murray R. Spiegel, Cap. 1–2 (Operaciones fundamentales y potencias).

> **Hacia dónde vamos:** Con aritmética, signos y Python verificados, en el [Módulo 1: Polinomios y productos notables](/curso/matematicas-base/1) pasarás de números fijos a expresiones algebraicas con variables.
