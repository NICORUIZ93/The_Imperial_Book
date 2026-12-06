# Módulo 14: Amplificadores operacionales ideales y controladores analógicos P/PI/PD

> **De dónde venimos:** Con transistores claros, pasas al circuito integrado que permite diseñar amplificadores, sumadores e integradores exactos con dos simples reglas: el Op-Amp.

## Objetivos de aprendizaje
- Aplicar las dos reglas de oro del Op-Amp ideal con realimentación negativa.
- Resolver paso a paso el ejercicio real de tu captura: inversor con carga \(R_L = 25\text{ k}\Omega\) (\(V_o = -10\text{ V}, I_L = 0.4\text{ mA}, I_o = 0.5\text{ mA}\)).
- Reconocer bloques analógicos P, I, D y PI con Op-Amps usados en Control 1 (Módulo 7).

## Aprende construyendo

### Tema 1: Las 2 reglas de oro, Op-Amp inversor con carga y bloques PID · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Muchos estudiantes saben \(V_o = -\frac{R_f}{R_{in}} V_{in}\), pero fallan cuando les preguntan cuánta corriente total \(I_o\) entrega la salida del Op-Amp con una carga \(R_L\) conectada.

> **Modelo mental:** Con realimentación negativa, el Op-Amp ajusta su salida como un servo obediente hasta lograr que sus dos entradas tengan el mismo voltaje (\(v_- = v_+\)), sin tragar corriente por ellas (\(i_- = i_+ = 0\)).

#### Cómo funciona

En el inversor del ejercicio real (\(V_{in} = 1\text{ V}, R_{in} = 10\text{ k}\Omega, R_f = 100\text{ k}\Omega, R_L = 25\text{ k}\Omega\)): por tierra virtual \(v_- = 0\text{ V}\), así que \(I_{in} = 1\text{ V}/10\text{ k}\Omega = 0.1\text{ mA}\), que pasa íntegra por \(R_f\) dando \(V_o = -10\text{ V}\). La corriente en la carga es \(I_L = 10\text{ V}/25\text{ k}\Omega = 0.4\text{ mA}\). Aplicando LKC en el nodo de salida: **\(I_o = I_f + I_L = 0.1 + 0.4 = 0.5\text{ mA}\)**.

\[
v_- = v_+, \quad i_- = i_+ = 0, \qquad V_o = -\frac{R_f}{R_{in}}V_{in}, \qquad H_{\text{PI}}(s) = -\frac{R_f + \frac{1}{sC}}{R_{in}}
\]

```mermaid
flowchart LR
  Vin["Vin = +1 V"] --> Rin["Rin = 10 kΩ (I=0.1 mA)"]
  Rin --> Vm["Nodo v- = 0 V (tierra virtual)"]
  Vm --> Rf["Rf = 100 kΩ"]
  Rf --> Vo["Vo = -10 V (Io = 0.1 + 0.4 = 0.5 mA)"]
  Vo --> RL["Carga RL = 25 kΩ (IL = 0.4 mA)"]
```

[Simulador Interactivo: Amplificador Operacional Inversor en vivo (Pestaña 2)](/visuals/temas/ingenieria/electronica-lab.html)

> **En 60 segundos:** Realimentación negativa → \(v_- = v_+\) y \(i_- = i_+ = 0\). Inversor: \(-R_f/R_{in}\); no inversor: \(1 + R_f/R_1\). La salida nunca supera los rieles de alimentación.

> **Sí vs No:**
> - **Sí:** Aplicar LKC en el nodo de salida del Op-Amp (\(I_o = I_f + I_L\)) y verificar que \(|V_o| < V_{sat}\).
> - **No:** Suponer que la corriente de salida \(I_o\) del Op-Amp es cero (solo las corrientes de *entrada* son cero).

> **Predice antes de ejecutar:** ¿Qué ganancia tiene un Op-Amp **no inversor** con \(R_1 = 10\text{ k}\Omega\) y \(R_f = 90\text{ k}\Omega\)?
>
> **Respuesta:** \(A_v = 1 + \frac{90}{10} = +10\) (sin invertir la fase y con altísima impedancia de entrada).

> **Trampa común:** Aplicar \(v_- = v_+\) en un comparador en lazo abierto o con realimentación positiva: las reglas de oro SOLO valen con **realimentación negativa** y sin saturación.

#### Glosario del tema
- **Tierra virtual:** Nodo inversor mantenido a 0 V por la acción de realimentación negativa del Op-Amp aunque no toque tierra física.
- **Seguidor de voltaje (Buffer):** Op-Amp con ganancia +1 que aísla dos etapas eliminando el efecto de carga.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Electrónica Lab (aurora-elec)** · Carpeta única `~/labs/circuitos-electronica/aurora-elec` · Archivo que creas ahora: `src/15_opamps.py` · Comando de verificación: `python3 src/15_opamps.py`.

**Paso 1 — Crea y ejecuta `src/15_opamps.py` dentro de tu carpeta viva:**
```bash
mkdir -p ~/labs/circuitos-electronica/aurora-elec/{src,scripts,docs}
cd ~/labs/circuitos-electronica/aurora-elec
cat << 'EOF' > src/15_opamps.py
# Ejercicio real de captura: Op-Amp inversor con carga RL = 25 kΩ
Vin, Rin, Rf, RL = 1.0, 10e3, 100e3, 25e3
I_in = Vin / Rin
Vo = -I_in * Rf
IL = abs(Vo) / RL
Io = I_in + IL
print(f"Vo = {Vo:.1f} V | I_f = {I_in*1e3:.2f} mA | I_L = {IL*1e3:.2f} mA | I_o = {Io*1e3:.2f} mA")
EOF
python3 src/15_opamps.py
```

#### Ejercicio verificable 1

Ejecuta `src/15_opamps.py` y confirma \(V_o = -10.0\text{ V}\), \(I_L = 0.40\text{ mA}\), \(I_o = 0.50\text{ mA}\).

**Respuesta esperada:** `Vo = -10.0 V | I_f = 0.10 mA | I_L = 0.40 mA | I_o = 0.50 mA`.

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
| **1** | Inversor \(R_{in}=2\text{ k}\Omega, R_f=20\text{ k}\Omega \implies A_v\) | \(-10\) |
| **2** | No inversor \(R_1=5\text{ k}\Omega, R_f=20\text{ k}\Omega \implies A_v\) | \(+5\) |
| **3** | Seguidor de tensión (\(V_o\) conectado directo a \(v_-\)) | \(A_v = +1\) (buffer aislador) |
| **4** | Inversor con \(C\) en realimentación y \(R\) en entrada | Integrador: \(H(s) = -\frac{1}{RCs}\) |
| **5** | ¿Qué pasa si calculas \(V_o = -18\text{ V}\) con alimentación \(\pm 12\text{ V}\)? | Se satura aproximadamente en \(-12\text{ V}\) |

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
printf -- "- [Módulo 14] %s | Script: src/15_opamps.py | Batería 5/5 OK\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-circuitos.md
tail -n 5 docs/bitacora-circuitos.md
```

#### Ejercicio verificable 2

¿Qué impedancia \(Z_f(s)\) en la realimentación de un Op-Amp inversor implementa un controlador Proporcional-Integral (PI)?

**Respuesta esperada:** Una resistencia \(R_f\) en serie con un capacitor \(C\): \(Z_f(s) = R_f + \frac{1}{sC}\).

</details>

## Bibliografía recomendada para profundizar
- **Diseño con Amplificadores Operacionales (3ª ed.)** — Sergio Franco, Cap. 1–2.
- **Ingeniería de Control Moderna (5ª ed.)** — Ogata, Cap. 3 (Controladores con Op-Amps).

> **Hacia dónde vamos:** Ahora combinas Op-Amps, Zener y microcontroladores en el [Módulo 15: Filtros activos, fuentes reguladas y Arduino](/curso/circuitos-electronica/15).
