# Módulo 4: Transformadas de Clarke (αβ) y Park (dq0) para motores AC

**Objetivo:** Transformar magnitudes trifásicas alternas \(abc\) al marco estacionario bifásico \(\alpha\beta\) (Clarke) y al marco síncrono rotativo \(dq0\) (Park), distinguiendo la convención invariante en amplitud de la invariante en potencia, para desacoplar flujo (\(I_d\)) y par (\(I_q\)).

#### Problema de apertura
Un controlador PI clásico no puede seguir sin error de fase una referencia sinusoidal de \(50\text{ Hz}\) o \(200\text{ Hz}\) en las tres fases \(i_a, i_b, i_c\). ¿Cómo logran los variadores vectoriales modernos convertir esas tres ondas senoidales acopladas en dos señales constantes en estado estacionario (\(I_d\) e \(I_q\)) que un PI controla con error cero?

---

### Marco teórico

```mermaid
flowchart LR
    ABC["Corrientes abc (3 fases AC)"] -->|"Clarke (theta_e)"| AB["Marco estacionario alpha-beta (2 ejes AC)"]
    AB -->|"Park (angulo theta_e)"| DQ["Marco rotativo dq (2 ejes DC: flujo Id y par Iq)"]
```

#### 1. Transformada de Clarke (\(abc \to \alpha\beta\))
Proyecta un sistema trifásico balanceado (\(i_a + i_b + i_c = 0\)) sobre dos ejes estacionarios ortogonales (\(\alpha\) alineado con la fase \(a\), \(\beta\) adelantado \(90^\circ\)). En la convención **invariante en amplitud** (la más usada en DSPs de control de motores):

$$\begin{bmatrix} i_\alpha \\ i_\beta \end{bmatrix} = \frac{2}{3} \begin{bmatrix} 1 & -\frac{1}{2} & -\frac{1}{2} \\ 0 & \frac{\sqrt{3}}{2} & -\frac{\sqrt{3}}{2} \end{bmatrix} \begin{bmatrix} i_a \\ i_b \\ i_c \end{bmatrix}$$

Dado que \(i_c = -(i_a + i_b)\), se simplifica a solo dos mediciones de corriente:

$$i_\alpha = i_a, \qquad i_\beta = \frac{i_a + 2 i_b}{\sqrt{3}}$$

La **transformada inversa de Clarke** recupera las tres fases:

$$i_a = i_\alpha, \qquad i_b = -\frac{1}{2}i_\alpha + \frac{\sqrt{3}}{2}i_\beta, \qquad i_c = -\frac{1}{2}i_\alpha - \frac{\sqrt{3}}{2}i_\beta$$

*(En la convención **invariante en potencia**, el factor frontal es \(\sqrt{2/3}\) en lugar de \(2/3\), de modo que \(p = v_\alpha i_\alpha + v_\beta i_\beta\) sin el factor \(\frac{3}{2}\)).*

#### 2. Transformada de Park (\(\alpha\beta \to dq\))
Rota el marco \(\alpha\beta\) a la velocidad síncrona \(\omega_e\) siguiendo el ángulo eléctrico del flujo rotórico \(\theta_e\) (\(\text{rad}\)):

$$\begin{bmatrix} i_d \\ i_q \end{bmatrix} = \begin{bmatrix} \cos\theta_e & \sin\theta_e \\ -\sin\theta_e & \cos\theta_e \end{bmatrix} \begin{bmatrix} i_\alpha \\ i_\beta \end{bmatrix}$$

Y su **inversa (\(dq \to \alpha\beta\))** para generar las consignas de tensión al modulador SVPWM:

$$\begin{bmatrix} v_\alpha \\ v_\beta \end{bmatrix} = \begin{bmatrix} \cos\theta_e & -\sin\theta_e \\ \sin\theta_e & \cos\theta_e \end{bmatrix} \begin{bmatrix} v_d \\ v_q \end{bmatrix}$$

En régimen permanente, \(i_d\) (componente de magnetización/flujo) e \(i_q\) (componente productora de par) son **cantidades constantes (DC)**.

---

### Ejemplo resuelto

En cierto instante, un motor trifásico equilibrado tiene corrientes \(i_a = 10{,}0\text{ A}\), \(i_b = -5{,}0\text{ A}\), \(i_c = -5{,}0\text{ A}\), y el ángulo eléctrico del rotor es \(\theta_e = 30^\circ\). Usando la convención invariante en amplitud, calcula:
a) Las componentes \(i_\alpha\) e \(i_\beta\) (Clarke).  
b) Las componentes \(i_d\) e \(i_q\) (Park).

**Solución paso a paso:**

1. **Transformada de Clarke:**
   $$i_\alpha = i_a = 10{,}0\text{ A}$$
   $$i_\beta = \frac{10{,}0 + 2(-5{,}0)}{\sqrt{3}} = 0{,}0\text{ A}$$

2. **Transformada de Park (\(\theta_e = 30^\circ \implies \cos 30^\circ = 0{,}8660,\ \sin 30^\circ = 0{,}50\)):**
   $$i_d = i_\alpha \cos(30^\circ) + i_\beta \sin(30^\circ) = 10{,}0 \cdot 0{,}8660 + 0 = 8{,}66\text{ A}$$
   $$i_q = -i_\alpha \sin(30^\circ) + i_\beta \cos(30^\circ) = -10{,}0 \cdot 0{,}50 + 0 = -5{,}00\text{ A}$$

3. **Comprobación de invariancia de norma:**
   $$\sqrt{i_d^2 + i_q^2} = \sqrt{8{,}660^2 + (-5{,}00)^2} = \sqrt{75 + 25} = 10{,}0\text{ A} = \sqrt{i_\alpha^2 + i_\beta^2}$$

---

### Práctica guiada (predice antes de desplegar)

Si un motor trifásico equilibrado gira con amplitud de corriente constante \(I_{\text{pico}} = 12\text{ A}\) y ángulo eléctrico \(\theta_e(t) = \omega_e t\), ¿qué forma de onda tienen \(i_\alpha(t)\) e \(i_\beta(t)\) frente a \(i_d(t)\) e \(i_q(t)\)?

<details>
<summary>Comprobar predicción</summary>

- **\(i_\alpha(t)\) e \(i_\beta(t)\) son senoidales** de amplitud \(12\text{ A}\) y frecuencia \(\omega_e\), desfasadas \(90^\circ\) entre sí (porque el marco \(\alpha\beta\) está fijo en el estator).
- **\(i_d(t)\) e \(i_q(t)\) son constantes (DC)** en régimen permanente, porque el marco \(dq\) gira sincronizado a la misma velocidad \(\omega_e\) que el vector de corriente.

</details>

---

### Detecta el error

Al programar la transformada de Park en un microcontrolador, un ingeniero olvida convertir \(\theta_e\) de grados a radianes y pasa \(\theta_e = 30\) directamente a las funciones `cos()` y `sin()` de C. ¿Qué efecto tiene sobre el control del motor?

- **Diagnóstico del error:** Las funciones trigonométricas estándar (`cos`, `sin` en C/Python) esperan **radianes**, no grados. Pasar `30` radianes equivale a \(\approx 1718{,}9^\circ\) (\(278{,}9^\circ\) módulo \(360^\circ\)), desorientando por completo el vector de corriente respecto al flujo del rotor y destruyendo el desacoplamiento \(I_d/I_q\).

---

### Ejercicios propuestos

#### Ejercicio 1 (Nivel 1 · Transformada de Clarke)
En un instante dado, las corrientes medidas en dos fases son \(i_a = 12{,}0\text{ A}\) e \(i_b = -2{,}0\text{ A}\) (sistema equilibrado sin neutro). Calcula \(i_c\), las componentes \(i_\alpha\) e \(i_\beta\) (invariante en amplitud) y la magnitud del vector espacial \(|I|\).

<details>
<summary>Ver solución y comprobación</summary>

- **Corriente de fase \(c\):** \(i_c = -(i_a + i_b) = -(12{,}0 - 2{,}0) = -10{,}0\text{ A}\).
- **Componentes \(\alpha\beta\):**
  $$i_\alpha = 12{,}0\text{ A}, \qquad i_\beta = \frac{12{,}0 + 2(-2{,}0)}{\sqrt{3}} = \frac{8{,}0}{\sqrt{3}} = 4{,}62\text{ A}$$
- **Magnitud del vector espacial:**
  $$|I| = \sqrt{12{,}0^2 + 4{,}619^2} = 12{,}86\text{ A}$$
- **Comprobación:** Usando la matriz completa con \(i_c = -10{,}0\text{ A}\): \(i_\beta = \frac{2}{3}\left(\frac{\sqrt{3}}{2}(-2{,}0) - \frac{\sqrt{3}}{2}(-10{,}0)\right) = \frac{1}{\sqrt{3}}(8{,}0) = 4{,}62\text{ A}\).

</details>

#### Ejercicio 2 (Nivel 2 · Transformada inversa de Park y Clarke)
Un controlador FOC comanda \(i_d^* = 0\text{ A}\) e \(i_q^* = 16{,}0\text{ A}\) cuando el rotor está en \(\theta_e = 60^\circ\). Calcula las referencias en \(\alpha\beta\) (\(i_\alpha^*, i_\beta^*\)) y las tres corrientes de fase resultantes (\(i_a^*, i_b^*, i_c^*\)).

<details>
<summary>Ver solución y comprobación</summary>

- **Park inversa (\(\theta_e = 60^\circ \implies \cos 60^\circ = 0{,}5,\ \sin 60^\circ = 0{,}8660\)):**
  $$i_\alpha^* = 0\cos(60^\circ) - 16{,}0\sin(60^\circ) = -13{,}86\text{ A}$$
  $$i_\beta^* = 0\sin(60^\circ) + 16{,}0\cos(60^\circ) = 8{,}00\text{ A}$$
- **Clarke inversa:**
  $$i_a^* = i_\alpha^* = -13{,}86\text{ A}$$
  $$i_b^* = -\frac{1}{2}(-13{,}86) + \frac{\sqrt{3}}{2}(8{,}00) = 6{,}93 + 6{,}93 = 13{,}86\text{ A}$$
  $$i_c^* = -\frac{1}{2}(-13{,}86) - \frac{\sqrt{3}}{2}(8{,}00) = 6{,}93 - 6{,}93 = 0{,}00\text{ A}$$
- **Comprobación:** \(i_a^* + i_b^* + i_c^* = -13{,}86 + 13{,}86 + 0 = 0\text{ A}\), y \(\sqrt{(-13{,}86)^2 + 8{,}00^2} = 16{,}0\text{ A}\).

</details>

#### Ejercicio 3 (Nivel 3 · Invariancia en amplitud vs. invariancia en potencia)
Para un sistema trifásico con \(v_a = 200\text{ V}\), \(v_b = -100\text{ V}\), \(v_c = -100\text{ V}\) e \(i_a = 10\text{ A}\), \(i_b = -5\text{ A}\), \(i_c = -5\text{ A}\), calcula la potencia instantánea \(p = v_a i_a + v_b i_b + v_c i_c\) y verifica que coincide tanto en Clarke invariante en amplitud como en Clarke invariante en potencia.

<details>
<summary>Ver solución y comprobación</summary>

- **En \(abc\):** \(p = 200(10) + (-100)(-5) + (-100)(-5) = 2000 + 500 + 500 = 3000\text{ W}\).
- **Invariante en amplitud:** \(v_\alpha = 200\text{ V}\), \(v_\beta = 0\), \(i_\alpha = 10\text{ A}\), \(i_\beta = 0\):
  $$p = \frac{3}{2}(v_\alpha i_\alpha + v_\beta i_\beta) = 1{,}5 \cdot 200 \cdot 10 = 3000\text{ W}$$
- **Invariante en potencia (factor \(\sqrt{2/3}\), es decir \(\sqrt{3/2}\) veces la componente anterior):**
  $$v_{\alpha,P} = \sqrt{\frac{3}{2}}\cdot 200 = 244{,}95\text{ V}, \qquad i_{\alpha,P} = \sqrt{\frac{3}{2}}\cdot 10 = 12{,}247\text{ A}$$
  $$p = v_{\alpha,P} i_{\alpha,P} + v_{\beta,P} i_{\beta,P} = 244{,}95 \cdot 12{,}247 = 3000\text{ W}$$
- **Comprobación:** Ambas convenciones son matemáticamente equivalentes siempre que se respete el factor \(\frac{3}{2}\) en las ecuaciones de potencia y par cuando se usa la forma invariante en amplitud.

</details>

---

### Resumen de fórmulas

| Transformada | Ecuaciones (invariante en amplitud) | Notas |
|---|---|---|
| Clarke (\(abc \to \alpha\beta\)) | \(i_\alpha = i_a,\quad i_\beta = \dfrac{i_a + 2i_b}{\sqrt{3}}\) | Válida si \(i_a+i_b+i_c=0\) |
| Park (\(\alpha\beta \to dq\)) | \(i_d = i_\alpha\cos\theta_e + i_\beta\sin\theta_e\)<br>\(i_q = -i_\alpha\sin\theta_e + i_\beta\cos\theta_e\) | \(\theta_e\) en radianes |
| Potencia instantánea | \(p = \frac{3}{2}(v_d i_d + v_q i_q)\) | Factor \(\frac{3}{2}\) por invariancia en amplitud |

### Bibliografía
- Krause, P. C., Wasynczuk, O., & Sudhoff, S. D. *Analysis of Electric Machinery and Drive Systems* (3.ª ed.), Cap. 3: Reference-Frame Theory.
- Mohan, N. *Electric Machines and Drives: A First Course*, Cap. 10.

#### Puente al siguiente módulo
Con las corrientes transformadas en valores continuos \(I_d\) e \(I_q\), en el [Módulo 5: Control Vectorial Orientado al Campo (FOC) en PMSM e inducción](/curso/accionamientos-electricos/5) cerraremos los lazos PI en cascada para controlar par, velocidad y posición con máxima precisión.
