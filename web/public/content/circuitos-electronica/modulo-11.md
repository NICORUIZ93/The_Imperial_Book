# Módulo 11: Semiconductores, diodos, rectificadores y regulador Zener

> **De dónde venimos:** Dominas circuitos pasivos DC/AC. Ahora inicias la electrónica activa con el semiconductor fundamental: el diodo de unión PN.

## Objetivos de aprendizaje
- Analizar circuitos con diodos de silicio usando el modelo práctico de caída \(0.7\text{ V}\).
- Comprender la conversión AC → DC con puente rectificador de 4 diodos y capacitor de filtro.
- Diseñar un regulador de tensión básico con diodo Zener y resistencia limitadora.

## Aprende construyendo

### Tema 1: Diodo silicio (0.7 V), puente rectificador y regulador Zener · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Todos los circuitos digitales y microcontroladores necesitan DC estable (5 V o 3.3 V), pero la pared entrega AC alterna; el diodo es el primer eslabón que lo resuelve.

> **Modelo mental:** Un diodo es una **válvula antirretorno** con un resorte de \(0.7\text{ V}\): en sentido directo abre al superar \(0.7\text{ V}\); en sentido inverso bloquea. El **Zener** es una válvula de alivio diseñada para operar en inversa fijando un voltaje exacto \(V_Z\).

#### Cómo funciona

Para calcular la resistencia serie de un LED o diodo: \(R = \frac{V_s - V_D}{I_D}\) (silicio \(0.7\text{ V}\), LED rojo \(\approx 2.0\text{ V}\)). En un puente rectificador de onda completa, dos diodos conducen en cada semiciclo (\(V_{p,out} = V_{p,in} - 1.4\text{ V}\)) y el capacitor reduce el rizado \(V_r \approx \frac{I_{carga}}{2 f C}\).

\[
I_D = \frac{V_s - V_D}{R}, \qquad V_r \approx \frac{I_L}{2 f C}
\]

```mermaid
flowchart LR
  AC["AC 12 Vrms"] --> Br["Puente 4 diodos (onda completa)"]
  Br --> Cap["Capacitor filtro (reduce rizado)"]
  Cap --> Zen["Regulador Zener -> DC estable 5.1 V"]
```

[Simulador Interactivo: Diodo de Silicio en vivo (Pestaña 3)](/visuals/temas/ingenieria/electronica-lab.html)

> **En 60 segundos:** Diodo silicio = 0.7 V en directa, abierto en inversa. LED siempre lleva resistencia serie. Zener trabaja en inversa fijando \(V_Z\).

> **Sí vs No:**
> - **Sí:** Verificar tanto la corriente mínima \(I_{Z,min}\) como la potencia máxima \(P_Z = V_Z I_Z\) de un diodo Zener.
> - **No:** Conectar un LED directamente a una batería de 5 V o 9 V sin resistencia limitadora.

> **Predice antes de ejecutar:** Quieres encender un LED rojo (\(V_F = 2.0\text{ V}\)) a \(15\text{ mA}\) desde una fuente de \(5\text{ V}\). ¿Qué resistencia necesitas?
>
> **Respuesta:** \(R = \frac{5 - 2}{0.015} = 200\,\Omega\) (valor comercial estándar: \(220\,\Omega\)).

> **Trampa común:** Conectar un diodo Zener en polarización directa esperando que regule a 5.1 V: en directa se comporta como un diodo normal de 0.7 V.

#### Glosario del tema
- **Tensión umbral (Vf):** Caída mínima necesaria para que un diodo conduzca (\(\approx 0.7\text{ V}\) en silicio).
- **Voltaje de rizado (Vr):** Pequeña ondulación residual sobre el voltaje DC tras rectificar y filtrar.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Electrónica Lab (aurora-elec)** · Carpeta única `~/labs/circuitos-electronica/aurora-elec` · Archivo que creas ahora: `src/12_diodos.py` · Comando de verificación: `python3 src/12_diodos.py`.

**Paso 1 — Crea y ejecuta `src/12_diodos.py` dentro de tu carpeta viva:**
```bash
mkdir -p ~/labs/circuitos-electronica/aurora-elec/{src,scripts,docs}
cd ~/labs/circuitos-electronica/aurora-elec
cat << 'EOF' > src/12_diodos.py
Vs, Vz, R, RL = 12.0, 5.1, 220.0, 510.0
Is = (Vs - Vz) / R
IL = Vz / RL
Iz = Is - IL
print(f"Regulador Zener 5.1V -> Is={Is*1e3:.1f} mA, IL={IL*1e3:.1f} mA, Iz={Iz*1e3:.1f} mA, Pz={Vz*Iz*1e3:.1f} mW")
EOF
python3 src/12_diodos.py
```

#### Ejercicio verificable 1

Ejecuta `src/12_diodos.py`. ¿Qué sucede con \(I_Z\) y \(P_Z\) si se desconecta la carga (\(R_L \to \infty\))?

**Respuesta esperada:** Toda la corriente \(I_s = 31.4\text{ mA}\) pasa por el Zener, disipando \(P_Z = 160\text{ mW}\) (debe soportarlo sin quemarse).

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
| **1** | LED \(V_F=2\text{ V}, I=10\text{ mA}\) desde \(12\text{ V} \implies R\) | \(1\text{ k}\Omega\) |
| **2** | Diodo silicio en directa con \(V_s=5\text{ V}, R=430\,\Omega \implies I_D\) | \(10\text{ mA}\) |
| **3** | Diodo conectado al revés con \(5\text{ V} \implies I_D\) | \(0\text{ mA}\) |
| **4** | Caída total de diodos en un puente de 4 diodos por semiciclo | \(2 \times 0.7 = 1.4\text{ V}\) |
| **5** | Frecuencia del rizado en onda completa con red de 60 Hz | \(120\text{ Hz}\) |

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
printf -- "- [Módulo 11] %s | Script: src/12_diodos.py | Batería 5/5 OK\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-circuitos.md
tail -n 5 docs/bitacora-circuitos.md
```

#### Ejercicio verificable 2

¿Por qué un puente de onda completa requiere un capacitor la mitad de grande que un rectificador de media onda para el mismo rizado?

**Respuesta esperada:** Porque recarga el capacitor dos veces por ciclo (120 Hz en lugar de 60 Hz), reduciendo a la mitad el tiempo de descarga.

</details>

## Bibliografía recomendada para profundizar
- **Principios de Electrónica (7ª ed.)** — Albert Malvino & David Bates, Cap. 3–5.
- **Dispositivos Electrónicos (8ª ed.)** — Thomas L. Floyd, Cap. 2–3.

> **Hacia dónde vamos:** Ahora llega el corazón de la amplificación con tus 4 ejercicios reales resueltos: [Módulo 12: Transistor BJT y Punto Q](/curso/circuitos-electronica/12).
