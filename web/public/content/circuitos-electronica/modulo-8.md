# Módulo 8: Fasores e impedancia compleja Z(jω)

> **De dónde venimos:** Dominas ondas AC y complejos. Ahora juntas ambos mundos: el análisis fasorial convierte circuitos RLC en simples divisores de impedancia.

## Objetivos de aprendizaje
- Transformar senoidales \(A\cos(\omega t + \phi)\) a fasores \(A\angle\phi\).
- Calcular impedancias \(Z_R = R\), \(Z_L = j\omega L\) y \(Z_C = \frac{1}{j\omega C} = -\frac{j}{\omega C}\).
- Aplicar Ley de Ohm fasorial \(\mathbf{V} = \mathbf{I}\cdot\mathbf{Z}\) y verificar en el simulador RLC.

## Aprende construyendo

### Tema 1: Fasores, impedancias R / jωL / 1/(jωC) y Ohm complejo · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Resolver un circuito RLC excitado por una senoidal usando ecuaciones diferenciales lleva páginas; con fasores se resuelve en 4 líneas de álgebra compleja.

> **Modelo mental:** El fasor congela la foto de una onda que gira a frecuencia \(\omega\) guardando solo su **amplitud** y su **ángulo**. Las reactancias \(X_L = \omega L\) y \(X_C = 1/(\omega C)\) son resistencias imaginarias que dependen de la frecuencia.

#### Cómo funciona

Regla nemotécnica clásica **"ELI the ICE man"**: en un inductor (L), el voltaje **E** adelanta a la corriente **I** (+90°); en un capacitor (C), la corriente **I** adelanta al voltaje **E** (−90° en la impedancia). Todas las reglas de serie, paralelo, nodos y mallas de DC funcionan idénticas reemplazando \(R\) por \(Z\).

\[
Z_R = R, \qquad Z_L = j\omega L, \qquad Z_C = \frac{1}{j\omega C} = -j\frac{1}{\omega C}, \qquad \mathbf{I} = \frac{\mathbf{V}}{\mathbf{Z}}
\]

```mermaid
flowchart LR
  Time["Tiempo: 10·cos(100t + 30°)"] --> Phas["Fasor: 10 ∠ 30°"]
  Phas --> Ohm["I = V / (R + jωL - j/(ωC))"]
  Ohm --> Back["Volver al tiempo: |I|·cos(100t + ∠I)"]
```

[Simulador Interactivo: Impedancia y Resonancia RLC (Pestaña 4)](/visuals/temas/ingenieria/circuitos-dc-ac-lab.html)

> **En 60 segundos:** \(Z_L = +j\omega L\) (sube con \(\omega\)); \(Z_C = -j/(\omega C)\) (baja con \(\omega\)). Toda la ley de Ohm y Kirchhoff aplica tal cual con complejos.

> **Sí vs No:**
> - **Sí:** Comprobar que todas las fuentes del circuito tengan la **misma frecuencia \(\omega\)** antes de sumar fasores.
> - **No:** Sumar en el mismo diagrama fasorial una fuente de 50 Hz con otra de 100 Hz (para frecuencias distintas se usa superposición en el tiempo).

> **Predice antes de ejecutar:** Para \(R=30\,\Omega\), \(X_L = 70\,\Omega\) y \(X_C = 30\,\Omega\) en serie, ¿cuánto vale la impedancia total \(Z\) en rectangular y polar?
>
> **Respuesta:** \(Z = 30 + j(70 - 30) = 30 + j40\,\Omega = 50\angle 53.13^\circ\,\Omega\) (carga inductiva).

> **Trampa común:** Olvidar el signo negativo al subir \(j\) del denominador en \(Z_C = \frac{1}{j\omega C} = -\frac{j}{\omega C}\).

#### Glosario del tema
- **Fasor:** Número complejo que representa amplitud y fase de una onda senoidal a frecuencia fija \(\omega\).
- **Reactancia (X):** Parte imaginaria de la impedancia debida a inductores (\(+\omega L\)) o capacitores (\(-1/(\omega C)\)).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Electrónica Lab (aurora-elec)** · Carpeta única `~/labs/circuitos-electronica/aurora-elec` · Archivo que creas ahora: `src/09_fasores.py` · Comando de verificación: `python3 src/09_fasores.py`.

**Paso 1 — Crea y ejecuta `src/09_fasores.py` dentro de tu carpeta viva:**
```bash
mkdir -p ~/labs/circuitos-electronica/aurora-elec/{src,scripts,docs}
cd ~/labs/circuitos-electronica/aurora-elec
cat << 'EOF' > src/09_fasores.py
import cmath, math
w = 2 * math.pi * 60
R, L, C = 30.0, 0.1, 100e-6
Z = R + 1j*w*L + 1/(1j*w*C)
V = 120.0 + 0j
I = V / Z
print(f"Z = {Z.real:.2f} + j({Z.imag:.2f}) Ω -> |Z|={abs(Z):.2f} Ω ∠{math.degrees(cmath.phase(Z)):.1f}°")
print(f"|I| = {abs(I):.2f} A ∠{math.degrees(cmath.phase(I)):.1f}°")
EOF
python3 src/09_fasores.py
```

#### Ejercicio verificable 1

Calcula \(Z_L\) y \(Z_C\) a \(\omega = 1000\text{ rad/s}\) para \(L = 20\text{ mH}\) y \(C = 50\,\mu\text{F}\).

**Respuesta esperada:** \(Z_L = +j20\,\Omega\) y \(Z_C = -j20\,\Omega\) (¡están en resonancia exacta: su suma es 0!).

</details>

### Tema 2: Batería de agilidad y verificación de ingeniería · Aplicación · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Resolver circuitos y electrónica con fluidez exige dominar unidades (\(\mu\text{A}, \text{mA}, \text{k}\Omega, \mu\text{F}\)) y reconocer la ecuación correcta sin titubear.

> **Modelo mental:** Cada ejercicio resuelto a mano y verificado con Python entrena tu intuición física: antes de mirar el número exacto, estima siempre si debe dar voltios, miliamperios o microamperios.

#### Cómo funciona

Trabaja estos 5 ejercicios graduados a mano y verifica tus resultados. Si fallas en prefijos o signos, anota la causa en tu bitácora y repite el ejercicio al día siguiente.

| # | Problema de agilidad | Solución verificada |
|---|---|---|
| **1** | Fasor de \(12\cos(\omega t - 45^\circ)\) | \(12\angle -45^\circ\) |
| **2** | \(Z_L\) con \(\omega = 500, L = 10\text{ mH}\) | \(j5\,\Omega\) |
| **3** | \(Z_C\) con \(\omega = 500, C = 200\,\mu\text{F}\) | \(-j10\,\Omega\) |
| **4** | Impedancia de \(4\,\Omega\) en serie con \(-j3\,\Omega\) | \(5\angle -36.87^\circ\,\Omega\) |
| **5** | Admitancia \(Y = 1/Z\) de \(Z = 5\angle 30^\circ\,\Omega\) | \(0.2\angle -30^\circ\text{ S}\) |

> **En 60 segundos:** Verifica siempre unidades SI (\(\text{V}, \text{A}, \Omega, \text{F}, \text{H}\)) y haz un balance de potencia o prueba de límites para detectar errores en segundos.

> **Trampa común:** Mezclar \(\text{k}\Omega\) directamente con \(\text{A}\) sin pasar a \(\Omega\) (o recordar el atajo: \(\text{V} / \text{k}\Omega = \text{mA}\)).

#### Glosario del tema
- **Atajo de unidades:** Voltios divididos entre kiloohmios producen directamente miliamperios (\(\text{V}/\text{k}\Omega = \text{mA}\)).
- **Verificación física:** Comprobación de que voltajes y corrientes están dentro de los límites de la fuente de alimentación.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Electrónica Lab (aurora-elec)** · Carpeta única `~/labs/circuitos-electronica/aurora-elec` · Archivo que actualizas ahora: `docs/bitacora-circuitos.md` · Comando de verificación: `tail -n 5 docs/bitacora-circuitos.md`.

**Paso 1 — Registra el cierre verificado de este módulo en tu bitácora:**
```bash
cd ~/labs/circuitos-electronica/aurora-elec
printf -- "- [Módulo 8] %s | Script: src/09_fasores.py | Batería 5/5 OK\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-circuitos.md
tail -n 5 docs/bitacora-circuitos.md
```

#### Ejercicio verificable 2

¿Por qué un capacitor se comporta casi como cortocircuito para señales de muy alta frecuencia?

**Respuesta esperada:** Porque \(|Z_C| = \frac{1}{\omega C} \to 0\) cuando \(\omega \to \infty\).

</details>

## Bibliografía recomendada para profundizar
- **Fundamentos de Circuitos Eléctricos (5ª ed.)** — Alexander & Sadiku, Cap. 9 (Senoides y fasores).

> **Hacia dónde vamos:** Ahora aplicarás fasores a potencia real/reactiva y redes industriales en el [Módulo 9: Potencia AC y trifásica](/curso/circuitos-electronica/9).
