# Módulo 9: Círculo unitario, ondas senoidales, fase e identidades trigonométricas

> **De dónde venimos:** Dominas triángulos rectángulos y radianes. Ahora ves cómo el giro uniforme genera las ondas senoidales de electricidad, sonido y vibraciones.

## Objetivos de aprendizaje
- Relacionar un punto girando en el círculo unitario con \(\cos\theta\) y \(\sin\theta\).
- Leer amplitud \(A\), frecuencia \(f\), frecuencia angular \(\omega = 2\pi f\) y fase \(\phi\) en \(A\sin(\omega t + \phi)\).
- Usar las identidades pitagóricas y de suma de ángulos en AC, integrales y Fourier.

## Aprende construyendo

### Tema 1: Ondas A·sin(ωt + φ), desfase e identidades esenciales · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** En circuitos AC y señales, las ondas casi nunca empiezan en 0 ni tienen frecuencia 1: llegan desplazadas en fase y giran a \(\omega = 2\pi f\) rad/s.

> **Modelo mental:** Imagina un punto girando en una rueda de radio \(A\) a velocidad \(\omega\): su sombra vertical es \(A\sin(\omega t + \phi)\) y su sombra horizontal es \(A\cos(\omega t + \phi)\).

#### Cómo funciona

El periodo \(T = 1/f\) es el tiempo de una vuelta completa (\(2\pi\) rad), por eso \(\omega = 2\pi f = 2\pi/T\). Además, \(\cos(\omega t) = \sin(\omega t + 90^\circ)\): el coseno siempre adelanta \(90^\circ\) al seno. Tres identidades resuelven el 90 % de los ejercicios de ingeniería: pitagórica, ángulo doble y suma de ángulos.

\[
\omega = 2\pi f = \frac{2\pi}{T}, \qquad \sin^2\theta + \cos^2\theta = 1, \qquad \cos(2\theta) = 2\cos^2\theta - 1
\]

```mermaid
flowchart LR
  f["Frecuencia f = 60 Hz"] --> T["Periodo T = 1/60 = 16.67 ms"]
  f --> W["Frecuencia angular ω = 2π·60 ≈ 377 rad/s"]
```

> **En 60 segundos:** \(\omega = 2\pi f\). El coseno adelanta \(90^\circ\) al seno. \(\sin^2\theta + \cos^2\theta = 1\).

> **Sí vs No:**
> - **Sí:** Convertir siempre senos a cosenos (o viceversa) antes de comparar desfases entre dos ondas AC.
> - **No:** Comparar fases mezclando \(\sin\) en una onda y \(\cos\) en la otra sin ajustar los \(90^\circ\).

> **Predice antes de ejecutar:** Para la tensión de red en América \(v(t) = 170\sin(377t)\), ¿cuál es aproximadamente la frecuencia \(f\) en Hz?
>
> **Respuesta:** \(f = \frac{377}{2\pi} \approx 60\text{ Hz}\).

> **Trampa común:** Confundir frecuencia \(f\) (en Hz = ciclos/s) con frecuencia angular \(\omega\) (en rad/s).

#### Glosario del tema
- **Frecuencia angular (ω):** Velocidad de giro en radianes por segundo: \(\omega = 2\pi f\).
- **Desfase (φ):** Diferencia angular entre dos ondas de la misma frecuencia.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Math Lab (aurora-math)** · Carpeta única `~/labs/matematicas-base/aurora-math` · Archivo que creas ahora: `src/10_ondas.py` · Comando de verificación: `python3 src/10_ondas.py`.

**Paso 1 — Crea la carpeta viva y escribe `src/10_ondas.py`:**
```bash
mkdir -p ~/labs/matematicas-base/aurora-math/{src,scripts}
cd ~/labs/matematicas-base/aurora-math
cat << 'EOF' > src/10_ondas.py
import math
f = 60.0
T = 1 / f
w = 2 * math.pi * f
print(f"Red 60 Hz -> T = {T*1000:.2f} ms | ω = {w:.2f} rad/s")
for th in [0.3, 1.1, 2.5]:
    assert abs(math.sin(th)**2 + math.cos(th)**2 - 1.0) < 1e-12
print("Identidad pitagórica verificada.")
EOF
python3 src/10_ondas.py
```

#### Ejercicio verificable 1

Dada \(v(t) = 12\cos(100\pi t - 30^\circ)\), halla amplitud, frecuencia \(f\), periodo \(T\) y fase.

**Respuesta esperada:** Amplitud \(12\text{ V}\), \(f = 50\text{ Hz}\), \(T = 20\text{ ms}\), fase \(-30^\circ\).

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
| **1** | \(f = 50\text{ Hz} \implies \omega\) | \(100\pi \approx 314.16\text{ rad/s}\) |
| **2** | Escribir \(\sin(\omega t)\) como coseno | \(\cos(\omega t - 90^\circ)\) |
| **3** | \(\sin^2(37^\circ) + \cos^2(37^\circ)\) | \(1\) |
| **4** | \(\cos^2(\theta)\) en función de \(\cos(2\theta)\) | \(\frac{1 + \cos(2\theta)}{2}\) (clave en potencia AC) |
| **5** | Desfase entre \(\cos(\omega t + 20^\circ)\) y \(\cos(\omega t - 10^\circ)\) | \(30^\circ\) (la primera adelanta) |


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
printf -- "- [Módulo 9] %s | Batería 5/5 verificada\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-agilidad.md
tail -n 5 docs/bitacora-agilidad.md
```

#### Ejercicio verificable 2

¿Por qué la identidad \(\cos^2(\omega t) = \frac{1 + \cos(2\omega t)}{2}\) hace que el valor promedio de \(\cos^2\) sea \(1/2\)?

**Respuesta esperada:** Porque el promedio temporal de \(\cos(2\omega t)\) en un periodo completo es cero, quedando solo \(1/2\).

</details>

## Bibliografía recomendada para profundizar
- **Precálculo (7ª ed.)** — James Stewart, Cap. 5.1–5.3 y 7.1–7.3 (Círculo unitario e identidades).

> **Hacia dónde vamos:** Ahora darás el salto más potente de las matemáticas de ingeniería: [Módulo 10: Números complejos y Euler](/curso/matematicas-base/10).
