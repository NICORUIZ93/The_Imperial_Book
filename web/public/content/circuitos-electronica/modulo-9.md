# Módulo 9: Análisis de redes AC, potencia compleja (P, Q, S) y sistemas trifásicos

> **De dónde venimos:** Dominas fasores e impedancia. Ahora resuelves redes AC completas (incluyendo fuentes dependientes) y dominas el triángulo de potencia P–Q–S usado en toda la industria.

## Objetivos de aprendizaje
- Calcular potencia activa \(P\) (W), reactiva \(Q\) (var) y aparente \(S\) (VA) con \(\mathbf{S} = \mathbf{V}_{rms}\mathbf{I}_{rms}^*\).
- Resolver circuitos AC con fuentes dependientes (potencia promedio en resistencia de \(10\,\Omega\), Enginerdmath #1973).
- Corregir un factor de potencia bajo y comprender relaciones básicas trifásicas Y/Δ.

## Aprende construyendo

### Tema 1: Potencia compleja S = P + jQ, factor de potencia y trifásica · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Un motor consume 10 kW útiles, pero si su factor de potencia es 0.6, los cables deben transportar 16.7 kVA: pagas multas a la eléctrica y recalientas transformadores.

> **Modelo mental:** Piensa en un vaso de cerveza: el líquido útil es la **potencia activa \(P\)** (Watts), la espuma necesaria para crear el campo magnético del motor es la **potencia reactiva \(Q\)** (var) y el tamaño total del vaso que debes pagar es la **potencia aparente \(S\)** (VA).

#### Cómo funciona

Usando valores eficaces (RMS), \(\mathbf{S} = \mathbf{V}_{rms}\mathbf{I}_{rms}^* = P + jQ\), con \(P = |V_{rms}||I_{rms}|\cos\theta\) y **factor de potencia** \(\text{FP} = \cos\theta = P/|S|\). En resistencias puras, \(P = \frac{1}{2}|I_p|^2 R = |I_{rms}|^2 R\). Para corregir un FP inductivo se conecta un **banco de capacitores en paralelo** que aporte \(Q_C = P(\tan\theta_1 - \tan\theta_2)\). En sistemas trifásicos balanceados estrella (Y): \(V_L = \sqrt{3} V_\phi\) y \(P_{3\phi} = \sqrt{3} V_L I_L \cos\theta\).

\[
\mathbf{S} = \mathbf{V}_{\text{rms}}\mathbf{I}_{\text{rms}}^* = P + jQ, \qquad P_R = \frac{1}{2}|I_p|^2 R, \qquad C = \frac{P(\tan\theta_1 - \tan\theta_2)}{\omega V_{\text{rms}}^2}
\]

```mermaid
flowchart LR
  Load["Carga inductiva (FP = 0.75)"] --> Cap["Agregar banco de capacitores en paralelo"]
  Cap --> Good["FP corregido = 0.95 (menor corriente en cable)"]
```


> **En 60 segundos:** \(S = P + jQ\), \(\text{FP} = \cos\theta\). Capacitores en paralelo compensan la \(Q\) inductiva de motores. Trifásica Y: \(V_L = \sqrt{3}V_\phi\).

> **Sí vs No:**
> - **Sí:** Recordar el factor **\(1/2\)** al calcular potencia promedio desde valores **pico** (\(P = \frac{1}{2}|I_p|^2 R\)), y omitirlo cuando uses valores **RMS**.
> - **No:** Olvidar tomar el **conjugado** \(\mathbf{I}^*\) en \(\mathbf{S} = \mathbf{V}_{rms}\mathbf{I}_{rms}^*\), porque te invertiría el signo de \(Q\).

> **Predice antes de ejecutar:** En una resistencia de \(10\,\Omega\) circula una corriente fasorial pico \(I_p = 3.2\angle -20^\circ\text{ A}\). ¿Cuál es la potencia promedio disipada?
>
> **Respuesta:** \(P = \frac{1}{2} (3.2)^2 (10) = 51.2\text{ W}\) (el ángulo no afecta la potencia activa en una resistencia pura).

> **Trampa común:** Mezclar amplitud pico con RMS en la misma fórmula de potencia (error exacto de factor 2).

#### Glosario del tema
- **Factor de potencia (FP):** Cociente \(P/|S| = \cos\theta\) entre potencia útil y aparente (ideal cercano a 1).
- **Potencia reactiva (Q):** Potencia que oscila entre la fuente y los campos magnéticos/eléctricos de motores y capacitores sin realizar trabajo neto.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Electrónica Lab (aurora-elec)** · Carpeta única `~/labs/circuitos-electronica/aurora-elec` · Archivo que creas ahora: `src/10_potencia_ac.py` · Comando de verificación: `python3 src/10_potencia_ac.py`.

**Paso 1 — Crea y ejecuta `src/10_potencia_ac.py` dentro de tu carpeta viva:**
```bash
mkdir -p ~/labs/circuitos-electronica/aurora-elec/{src,scripts,docs}
cd ~/labs/circuitos-electronica/aurora-elec
cat << 'EOF' > src/10_potencia_ac.py
import math
P, Vrms, f = 10000.0, 220.0, 60.0
fp1, fp2 = 0.75, 0.95
th1, th2 = math.acos(fp1), math.acos(fp2)
Qc = P * (math.tan(th1) - math.tan(th2))
C = Qc / (2 * math.pi * f * Vrms**2)
print(f"Para corregir FP {fp1}->{fp2} en {P/1000} kW: Qc={Qc:.1f} var -> C={C*1e6:.1f} µF")
EOF
python3 src/10_potencia_ac.py
```

#### Ejercicio verificable 1

Ejecuta `src/10_potencia_ac.py` y verifica cuántos µF se requieren para elevar el FP de 10 kW a 220 V / 60 Hz de 0.75 a 0.95.

**Respuesta esperada:** \(Q_C \approx 5532.3\text{ var}\) y \(C \approx 303.2\,\mu\text{F}\).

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
| **1** | \(P = 800\text{ W}, Q = 600\text{ var} \implies |S|, \text{FP}\) | \(|S| = 1000\text{ VA}, \text{FP} = 0.8\) atrasado |
| **2** | \(I_p = 4\text{ A}\) en \(R = 10\,\Omega \implies P\) | \(\frac{1}{2}(16)(10) = 80\text{ W}\) |
| **3** | \(I_{rms} = 4\text{ A}\) en \(R = 10\,\Omega \implies P\) | \(16(10) = 160\text{ W}\) |
| **4** | Trifásica Y con \(V_\phi = 127\text{ V} \implies V_L\) | \(127\sqrt{3} \approx 220\text{ V}\) |
| **5** | ¿Qué potencia activa consume un inductor o capacitor ideal? | \(0\text{ W}\) |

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
printf -- "- [Módulo 9] %s | Script: src/10_potencia_ac.py | Batería 5/5 OK\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-circuitos.md
tail -n 5 docs/bitacora-circuitos.md
```

#### Ejercicio verificable 2

¿Por qué la potencia promedio en un inductor ideal es cero aunque circulen 10 A a 120 V?

**Respuesta esperada:** Porque el desfase es \(90^\circ\) y \(\cos(90^\circ) = 0\): la energía que absorbe en un cuarto de ciclo la devuelve íntegra en el siguiente.

</details>

## Bibliografía recomendada para profundizar
- **Fundamentos de Circuitos Eléctricos (5ª ed.)** — Alexander & Sadiku, Cap. 11–12 (Potencia AC y trifásica).

> **Hacia dónde vamos:** Ahora haces el puente directo a Señales y Control en el [Módulo 10: Resonancia, filtros y dominio s](/curso/circuitos-electronica/10).
