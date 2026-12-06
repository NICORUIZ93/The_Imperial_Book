# Módulo 8: Trigonometría del triángulo rectángulo y leyes de senos y cosenos

> **De dónde venimos:** Dominas exponenciales y decibelios. Ahora construyes la base geométrica para fasores, impedancias, fuerzas y ángulos de polos en el plano \(s\).

## Objetivos de aprendizaje
- Convertir ángulos entre grados y radianes al instante.
- Aplicar SOH-CAH-TOA, Pitágoras y triángulos notables (30°, 45°, 60°).
- Resolver triángulos oblicuángulos con las leyes de senos y cosenos.

## Aprende construyendo

### Tema 1: Radianes, SOH-CAH-TOA y triángulos de impedancia/potencia · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** En Cálculo y Control TODAS las fórmulas de derivadas y frecuencias angulares (\(\omega\) en rad/s) exigen radianes; dejar la calculadora en grados provoca errores silenciosos.

> **Modelo mental:** Un **radián** es el ángulo que abre un arco igual al radio; media vuelta (\(180^\circ\)) mide exactamente \(\pi\) radianes. Y el triángulo rectángulo es el mapa exacto de cualquier número complejo \(R + jX\).

#### Cómo funciona

Recuerda **SOH-CAH-TOA**: \(\sin\theta = \text{Op}/\text{Hip}\), \(\cos\theta = \text{Ady}/\text{Hip}\), \(\tan\theta = \text{Op}/\text{Ady}\). Para convertir grados a radianes multiplica por \(\pi/180\). En un triángulo de impedancia (base \(R\), altura \(X\), hipotenusa \(|Z|\)), se cumple \(|Z| = \sqrt{R^2+X^2}\) y \(\theta = \arctan(X/R)\).

\[
\theta_{\text{rad}} = \theta_{\text{deg}} \cdot \frac{\pi}{180}, \qquad |Z| = \sqrt{R^2 + X^2}, \qquad \cos\theta = \frac{R}{|Z|}
\]

```mermaid
flowchart LR
  Deg["Grados (ej. 60°)"] -->|"× π / 180"| Rad["Radianes (π/3 ≈ 1.047 rad)"]
  Tri["Triángulo R=3, X=4"] --> Hyp["Hipotenusa |Z|=5 · θ=53.13°"]
```

> **En 60 segundos:** \(180^\circ = \pi\text{ rad}\). En cualquier triángulo rectángulo \(R, X, Z\): \(\cos\theta = R/Z\) (factor de potencia) y \(\tan\theta = X/R\).

> **Sí vs No:**
> - **Sí:** Verificar siempre si tu problema y calculadora están en `RAD` o `DEG` antes de pulsar `sin`/`cos`.
> - **No:** Usar \(\arctan(y/x)\) sin mirar el cuadrante: si \(x < 0\) debes sumar \(180^\circ\) (en Python usa siempre `math.atan2(y, x)`).

> **Predice antes de ejecutar:** Un polo de control está en \(s = -3 + 4j\) (segundo cuadrante). ¿Qué ángulo respecto al eje real positivo devuelve `atan2(4, -3)`?
>
> **Respuesta:** \(126.87^\circ\) (no \(-53.13^\circ\) como daría un `atan(4/-3)` ingenuo).

> **Trampa común:** Olvidar el cuadrante al calcular el ángulo de un polo en el semiplano izquierdo (donde la parte real es negativa).

#### Glosario del tema
- **Radián:** Unidad natural de ángulo en SI: \(2\pi\text{ rad} = 360^\circ\).
- **atan2(y, x):** Función arcotangente de dos argumentos que devuelve el ángulo exacto en los 4 cuadrantes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Math Lab (aurora-math)** · Carpeta única `~/labs/matematicas-base/aurora-math` · Archivo que creas ahora: `src/09_trigonometria.py` · Comando de verificación: `python3 src/09_trigonometria.py`.

**Paso 1 — Crea la carpeta viva y escribe `src/09_trigonometria.py`:**
```bash
mkdir -p ~/labs/matematicas-base/aurora-math/{src,scripts}
cd ~/labs/matematicas-base/aurora-math
cat << 'EOF' > src/09_trigonometria.py
import math
R, X = 3.0, 4.0
Z = math.hypot(R, X)
ang = math.degrees(math.atan2(X, R))
print(f"Triángulo R={R}, X={X} -> |Z|={Z}, ángulo={ang:.2f}°, FP=cos(θ)={R/Z:.2f}")
print("Polo (-3, +4) ángulo exacto:", round(math.degrees(math.atan2(4, -3)), 2), "°")
EOF
python3 src/09_trigonometria.py
```

#### Ejercicio verificable 1

Convierte \(45^\circ, 90^\circ, 120^\circ\) a radianes exactos y calcula el módulo y ángulo de \(R=6, X=8\).

**Respuesta esperada:** \(\frac{\pi}{4}, \frac{\pi}{2}, \frac{2\pi}{3}\); \(|Z| = 10\) y \(\theta = 53.13^\circ\).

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
| **1** | \(30^\circ\) en radianes y \(\sin(30^\circ)\) | \(\pi/6\) rad y \(1/2\) |
| **2** | \(\cos(60^\circ)\) y \(\tan(45^\circ)\) | \(1/2\) y \(1\) |
| **3** | Catetos 5 y 12 → hipotenusa | \(\sqrt{25+144} = 13\) |
| **4** | Ángulo de \((-1, 1)\) con `atan2` | \(135^\circ\) (\(3\pi/4\) rad) |
| **5** | Si \(\cos\theta = 0.8\) en el 1.º cuadrante, hallar \(\sin\theta\) | \(\sqrt{1 - 0.64} = 0.6\) |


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
printf -- "- [Módulo 8] %s | Batería 5/5 verificada\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-agilidad.md
tail -n 5 docs/bitacora-agilidad.md
```

#### Ejercicio verificable 2

¿Qué valor exacto tienen \(\sin(\pi/4)\) y \(\cos(\pi/4)\)?

**Respuesta esperada:** Ambos valen \(\frac{\sqrt{2}}{2} \approx 0.7071\).

</details>

## Bibliografía recomendada para profundizar
- **Precálculo (7ª ed.)** — James Stewart, Cap. 6.1–6.6 (Trigonometría de triángulos y leyes de senos/cosenos).

> **Hacia dónde vamos:** Ahora harás girar ese triángulo en el tiempo para entender ondas AC en el [Módulo 9: Círculo unitario e identidades](/curso/matematicas-base/9).
