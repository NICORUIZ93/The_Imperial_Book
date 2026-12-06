# Módulo 24: Compensación en el dominio de la frecuencia

En el módulo 19 diseñaste adelantos y atrasos con el lugar de las raíces, a partir de polos deseados. Aquí los diseñas con el diagrama de Bode, a partir de dos números que se leen directamente: la constante de error y el margen de fase. Es el método que pide la unidad 5 del programa de Control I.

**Al terminar podrás:**

- Diseñar un compensador de adelanto que cumpla \(K_v\) y un margen de fase mínimo.
- Diseñar un compensador de atraso y un atraso-adelanto con el mismo procedimiento.
- Medir la robustez con el pico de sensibilidad \(M_s\) y elegir el tipo de compensador.

> **De dónde venimos:** En el [Módulo 23: Nyquist](/curso/control-1/23) cerraste *Práctica verificable de Nyquist*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)**) para dar el siguiente paso lógico: **Compensación en el dominio de la frecuencia**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/control-1/aurora-control`.

## Aprende construyendo

### Tema 1: Compensador de adelanto por margen de fase · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Determinar la ganancia \(K\) requerida para cumplir una especificación de error estacionario \(K_v\) y medir el déficit de margen de fase del sistema sin compensar.
- Calcular los parámetros \(\phi_m\), \(\alpha\), \(\omega_m\) y \(T\) de un compensador de adelanto \(G_c(s) = K_c \dfrac{Ts+1}{\alpha Ts+1}\) (\(0 < \alpha < 1\)) para ubicar el pico de fase justo en la nueva frecuencia de cruce de ganancia.
- Verificar en simulación la reducción del sobreimpulso \(M_p\) y del tiempo de asentamiento \(t_s\) frente al sistema solo con ganancia.

> **Problema real:** Un telescopio robótico o un brazo industrial de seguimiento debe perseguir rampas de posición con error mínimo (alta \(K_v\)) y responder rápido sin vibrar al detenerse. Subir la ganancia proporcional reduce el error estacionario, pero destruye el margen de fase y dispara el sobreimpulso por encima del \(60\%\); un compensador de adelanto inyecta fase positiva alrededor del cruce de ganancia para recuperar amortiguamiento y acelerar el lazo.

> **Modelo mental:** Un compensador de adelanto actúa como un «impulsor de fase» localizado en una banda de frecuencias. Su cero está a menor frecuencia que su polo (\(1/T < 1/(\alpha T)\)), lo que genera una joroba positiva de fase cuyo máximo \(\phi_m\) aparece en la media geométrica \(\omega_m = 1/(T\sqrt{\alpha})\). Sin embargo, el adelanto también sube la magnitud en \(10\log_{10}(1/\alpha)\text{ dB}\) en \(\omega_m\), desplazando el cruce de ganancia hacia la derecha donde la planta ya tiene más retardo; por eso elegimos \(\omega_m\) donde \(|KG(j\omega_m)| = \sqrt{\alpha}\) y añadimos \(5^\circ\text{--}12^\circ\) extra de margen.

#### CÓMO FUNCIONA
En la planta \(G(s) = \dfrac{4}{s(s+2)}\), fijar \(K_v = 20\text{ s}^{-1}\) obliga a \(K = 10\), dejando un margen de fase insuficiente (\(18^\circ\)). El adelanto de fase aporta \(\sin\phi_m = \dfrac{1-\alpha}{1+\alpha}\), de donde \(\alpha = \dfrac{1-\sin\phi_m}{1+\sin\phi_m}\). Al colocar \(\omega_m\) exactamente donde \(|KG(j\omega)|\) cae a \(-10\log_{10}(1/\alpha)\text{ dB}\) (equivalente a \(|KG(j\omega_m)| = \sqrt{\alpha}\)), la subida de ganancia del compensador hace que el nuevo cruce de \(0\text{ dB}\) coincida con el máximo de fase \(\phi_m\).

![Bode del lazo antes y después del adelanto](content/figures/control-1/adelanto-bode.svg)

#### Glosario del tema
- **Compensador de adelanto de fase (lead compensator)**
  - **Definición técnica:** Red dinámica de primer orden \(G_c(s) = K_c \dfrac{Ts + 1}{\alpha Ts + 1}\) con \(0 < \alpha < 1\) que aporta fase positiva máxima \(\phi_m = \arcsin\!\left(\frac{1-\alpha}{1+\alpha}\right)\) en \(\omega_m = \frac{1}{T\sqrt{\alpha}}\).
  - **En palabras sencillas:** Un filtro que «adelanta» la señal en la frecuencia de cruce, similar a una acción derivativa filtrada que frena las oscilaciones y acelera la respuesta.
  - **Ejemplo:** Con \(\phi_m = 40^\circ\) se obtiene \(\alpha \approx 0.217\); el cero se sitúa a \(4.27\text{ rad/s}\) y el polo a \(19.7\text{ rad/s}\).
  - **Error típico:** Colocar \(\omega_m\) en la frecuencia de cruce original \(\omega_{c0}\) en vez de recalcular el nuevo cruce; al subir la magnitud en \(\omega_m\), el cruce real se desplaza a la derecha y se pierde parte de la fase aportada.
- **Factor de atenuación \(\alpha\)**
  - **Definición técnica:** Relación entre las frecuencias del cero y del polo del compensador de adelanto (\(\alpha = z/p < 1\)), que controla tanto el pico máximo de fase como la amplificación en alta frecuencia \(1/\alpha\).
  - **En palabras sencillas:** Mide cuán agresivo es el adelanto: cuanto más pequeño es \(\alpha\), más fase positiva ganas, pero más amplificas el ruido de alta frecuencia.
  - **Ejemplo:** Para \(\alpha = 0.1\) la fase máxima es \(54.9^\circ\) y la ganancia en alta frecuencia aumenta \(20\text{ dB}\) (\(10\) veces).
  - **Error típico:** Diseñar un único adelanto con \(\alpha < 0.05\) (\(\phi_m > 65^\circ\)), lo que amplifica el ruido del sensor y satura el actuador; en esos casos se prefieren dos etapas en cascada o un atraso-adelanto.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```python
# adelanto.py
import numpy as np
import control as ct

G = ct.tf([4], [1, 2, 0])                # 4/(s(s+2))
K = 20 / 2                               # Kv = 2K
KG = K * G
gm, pm0, w_pc, wc0 = ct.margin(KG)
print("K =", K)
print("MF sin compensar =", round(pm0, 1), "grados en wc =", round(wc0, 2))
```

```python
extra = 8                                # grados de corrección
phi_m = 50 - pm0 + extra
alpha = (1 - np.sin(np.radians(phi_m))) / (1 + np.sin(np.radians(phi_m)))
# nuevo cruce: donde |KG(jw)| = sqrt(alpha), es decir 40/(w*sqrt(w^2+4)) = sqrt(alpha)
x = (-4 + np.sqrt(16 + 4 * 1600 / alpha)) / 2
wm = np.sqrt(x)
print("phi_m =", round(phi_m, 1), "alpha =", round(alpha, 3))
print("ganancia del adelanto en wm =", round(10 * np.log10(1 / alpha), 2), "dB")
print("nuevo cruce wm =", round(wm, 2))
```

```python
T = 1 / (wm * np.sqrt(alpha))
cero, polo, Kc = 1 / T, 1 / (alpha * T), K / alpha
print("cero =", round(cero, 2), "polo =", round(polo, 2), "Kc =", round(Kc, 1))

Gc = 46.1 * ct.tf([1, 4.27], [1, 19.7])  # valores redondeados
L = Gc * G
gm, pm, w_pc, wc = ct.margin(L)
print("MF compensado =", round(pm, 1), "en wc =", round(wc, 2))
for nombre, lazo in (("sin", KG), ("con", L)):
    info = ct.step_info(ct.feedback(lazo, 1))
    print(nombre, "compensador: Mp =", round(info["Overshoot"], 1), "% ts =", round(info["SettlingTime"], 2), "s")
```

```text
cero = 4.27 polo = 19.66 Kc = 46.1
MF compensado = 52.4 en wc = 9.15
sin compensador: Mp = 60.3 % ts = 3.69 s
con compensador: Mp = 19.8 % ts = 0.63 s
```

> **Trampa común:** Olvidar dividir la ganancia de baja frecuencia \(K\) por \(\alpha\) al escribir el compensador en forma polo-cero \(K_c \dfrac{s + 1/T}{s + 1/(\alpha T)}\). En forma de constantes de tiempo \(K \dfrac{Ts + 1}{\alpha Ts + 1}\) la ganancia DC es \(K\), pero al factorizar \(T\) y \(\alpha T\) aparece \(K_c = K/\alpha\); omitir el factor \(1/\alpha\) reduce \(K_v\) drásticamente y arruina el diseño.

#### Ejercicio verificable 1
Un compensador de adelanto debe aportar una fase máxima \(\phi_m = 45^\circ\) a la frecuencia \(\omega_m = 10\text{ rad/s}\). Calcula \(\alpha\), el aumento de magnitud en \(\omega_m\) (en \(\text{dB}\)), y las frecuencias exactas del cero \(z = 1/T\) y del polo \(p = 1/(\alpha T)\).

<details>
<summary>Ver solución comentada</summary>

1. Calculamos \(\alpha = \dfrac{1 - \sin 45^\circ}{1 + \sin 45^\circ} = \dfrac{1 - 0.7071}{1 + 0.7071} \approx 0.1716\).
2. La ganancia que suma el compensador en \(\omega_m\) es \(10\log_{10}(1/\alpha) = 10\log_{10}(5.828) \approx 7.66\text{ dB}\).
3. La constante de tiempo es \(T = \dfrac{1}{\omega_m\sqrt{\alpha}} = \dfrac{1}{10\sqrt{0.1716}} \approx 0.2414\text{ s}\).
4. El cero queda en \(z = 1/T \approx 4.14\text{ rad/s}\) y el polo en \(p = 1/(\alpha T) \approx 24.14\text{ rad/s}\) (comprobación: \(\sqrt{4.14 \times 24.14} = 10\text{ rad/s}\)).

**Respuesta esperada:** \(\alpha \approx 0.172\), ganancia en \(\omega_m \approx 7.66\text{ dB}\), cero en \(4.14\text{ rad/s}\) y polo en \(24.14\text{ rad/s}\).

</details>

</details>

### Tema 2: Compensador de atraso por margen de fase · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Diseñar un compensador de atraso \(G_c(s) = K \dfrac{Ts+1}{\beta Ts+1}\) (\(\beta > 1\)) encontrando la frecuencia \(\omega_1\) donde la planta ya posee el margen de fase deseado más un resguardo de \(5^\circ\text{--}12^\circ\).
- Ubicar el cero del atraso aproximadamente una década por debajo de \(\omega_1\) para atenuar la magnitud en \(20\log_{10}(\beta)\text{ dB}\) sin degradar significativamente la fase en el nuevo cruce.
- Comparar el ancho de banda y la velocidad de respuesta entre un compensador de adelanto y uno de atraso.

> **Problema real:** En un proceso térmico o en una planta con ruido de medición elevado, aumentar el ancho de banda con un compensador de adelanto amplificaría el ruido de alta frecuencia y desgastaría la válvula o el actuador. Si la velocidad natural del sistema ya es aceptable y solo necesitas eliminar error estacionario sin perder estabilidad, el compensador de atraso atenúa las frecuencias medias y altas preservando la ganancia DC.

> **Modelo mental:** A diferencia del adelanto (que intenta levantar la curva de fase en la zona de cruce), el compensador de atraso NO usa su fase negativa para estabilizar —de hecho, esconde su fase negativa una década más abajo—. Su verdadero truco es la **atenuación en alta frecuencia**: baja la curva de magnitud \(20\log_{10}(\beta)\text{ dB}\) para empujar la frecuencia de cruce \(\omega_c\) hacia la izquierda, hasta una zona tranquila \(\omega_1\) donde la propia planta ya tenía un margen de fase saludable. El precio es un lazo cerrado más lento (menor ancho de banda).

#### CÓMO FUNCIONA
Para \(G(s) = \dfrac{1}{s(s+1)(0.5s+1)}\) con \(K = 5\) (\(K_v = 5\)), el lazo sin compensar resulta inestable o con margen negativo. Buscamos \(\omega_1\) tal que \(\angle KG(j\omega_1) = -180^\circ + MF_{\text{des}} + \Delta\phi\), donde \(\Delta\phi \approx 5^\circ\text{--}12^\circ\) compensa el pequeño retraso residual que aún introduce el polo-cero del atraso. Luego fijamos \(\beta = |KG(j\omega_1)|\) para bajar la magnitud exactamente a \(0\text{ dB}\) en \(\omega_1\), y situamos el cero en \(1/T \approx \omega_1/10\) y el polo en \(1/(\beta T)\).

#### Glosario del tema
- **Compensador de atraso de fase (lag compensator)**
  - **Definición técnica:** Red de primer orden \(G_c(s) = K \dfrac{Ts+1}{\beta Ts+1}\) con \(\beta > 1\), cuyo polo \(1/(\beta T)\) está a menor frecuencia que su cero \(1/T\), proporcionando ganancia unitaria en DC y atenuación \(1/\beta\) para \(\omega \gg 1/T\).
  - **En palabras sencillas:** Un filtro pasa-bajos controlado que mantiene alta la ganancia en baja frecuencia (poco error estacionario) pero baja el volumen en frecuencias medias para que el lazo cruce \(0\text{ dB}\) antes de volverse inestable.
  - **Ejemplo:** Con \(1/T = 0.05\text{ rad/s}\) y \(\beta = 10\), el polo queda en \(0.005\text{ rad/s}\) y la magnitud se atenúa \(20\text{ dB}\) en \(\omega_1 \approx 0.5\text{ rad/s}\).
  - **Error típico:** Colocar el cero demasiado cerca de \(\omega_1\) (por ejemplo en \(\omega_1/2\)), lo que introduce más de \(25^\circ\) de atraso de fase justo en el cruce y destruye el margen de fase calculado.
- **Ancho de banda en lazo cerrado (\(\omega_{BW}\))**
  - **Definición técnica:** Frecuencia a la cual la magnitud de la función de transferencia en lazo cerrado \(|T(j\omega)|\) cae \(3\text{ dB}\) por debajo de su valor en baja frecuencia \(|T(j0)|\).
  - **En palabras sencillas:** Qué tan rápido puede seguir el sistema a una referencia cambiante; a mayor ancho de banda, menor tiempo de subida pero mayor sensibilidad al ruido.
  - **Ejemplo:** El adelanto suele duplicar o triplicar \(\omega_{BW}\), mientras que el atraso lo reduce significativamente al desplazar \(\omega_c\) a la izquierda.
  - **Error típico:** Elegir un compensador de atraso cuando las especificaciones exigen simultáneamente reducir \(t_s\) (acelerar la respuesta transitoria).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```python
# atraso.py
import numpy as np
import control as ct
from scipy.optimize import brentq

G = ct.tf([1], np.polymul([1, 1, 0], [0.5, 1]))   # 1/(s(s+1)(0.5s+1))
K = 5
KG = K * G
gm, pm0, w_pc, wc0 = ct.margin(KG)
print("MF sin compensar =", round(pm0, 1))

objetivo = -180 + 40 + 12
w1 = brentq(lambda w: np.degrees(np.angle(KG(1j * w))) - objetivo, 0.05, 1.4)
beta = abs(KG(1j * w1))
print("nuevo cruce w1 =", round(w1, 3), "|KG(j w1)| =", round(beta, 2))
```

```python
T = 1 / 0.05                             # cero en 0.05 rad/s (cerca de w1/10)
Gc = K * ct.tf([T, 1], [10 * T, 1])      # beta = 10
L = Gc * G
gm, pm, w_pc, wc = ct.margin(L)
info = ct.step_info(ct.feedback(L, 1))
print("Gc =", Gc)
print("MF =", round(pm, 1), "MG =", round(20 * np.log10(gm), 1), "dB en wc =", round(wc, 3))
print("Mp =", round(info["Overshoot"], 1), "% ts =", round(info["SettlingTime"], 1), "s")
```

```python
# comparar.py
import control as ct

adelanto = 46.1 * ct.tf([1, 4.27], [1, 19.7]) * ct.tf([4], [1, 2, 0])
atraso = 5 * ct.tf([20, 1], [200, 1]) * ct.tf([1], [0.5, 1.5, 1, 0])
for nombre, L in (("adelanto", adelanto), ("atraso", atraso)):
    T = ct.feedback(L, 1)
    print(nombre, "ancho de banda =", round(ct.bandwidth(T), 2), "rad/s")
```

> **Trampa común:** Ubicar el cero del compensador de atraso demasiado bajo (por ejemplo \(\omega_1/100\)) para reducir aún más el atraso de fase en \(\omega_1\). Aunque el margen de fase en Bode luzca perfecto, el polo muy cercano al origen crea una «cola larga» en la respuesta al escalón que dispara enormemente el tiempo de asentamiento \(t_s\).

#### Ejercicio verificable 2
Supón que para cierta planta \(KG(s)\) encuentras que en \(\omega_1 = 0.8\text{ rad/s}\) la fase es \(-130^\circ\) y la magnitud es \(|KG(j0.8)| = 8\) (\(18.06\text{ dB}\)). Diseña los parámetros \(\beta\), cero \(z = 1/T\) y polo \(p = 1/(\beta T)\) de un compensador de atraso que cruce \(0\text{ dB}\) en \(\omega_1\), y estima el atraso de fase residual que aporta el compensador exactamente en \(\omega_1\).

<details>
<summary>Ver solución comentada</summary>

1. Para llevar la magnitud a \(1\) (\(0\text{ dB}\)) en \(\omega_1 = 0.8\text{ rad/s}\), se elige \(\beta = |KG(j0.8)| = 8\).
2. Colocando el cero una década por debajo de \(\omega_1\): \(z = 1/T = 0.8 / 10 = 0.08\text{ rad/s} \implies T = 12.5\text{ s}\).
3. El polo se ubica en \(p = z / \beta = 0.08 / 8 = 0.01\text{ rad/s}\).
4. La fase residual del compensador en \(\omega_1 = 0.8\) es \(\arctan(0.8/0.08) - \arctan(0.8/0.01) = \arctan(10) - \arctan(80) \approx 84.29^\circ - 89.28^\circ = -5.0^\circ\). El margen de fase resultante será aproximadamente \(180^\circ - 130^\circ - 5^\circ = 45^\circ\).

**Respuesta esperada:** \(\beta = 8\), cero en \(0.08\text{ rad/s}\), polo en \(0.01\text{ rad/s}\) y atraso residual de \(-5.0^\circ\) en \(\omega_1\).

</details>

</details>

### Tema 3: Atraso-adelanto y sensibilidad · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Combinar una etapa de atraso y una de adelanto cuando una sola red no basta para satisfacer simultáneamente una \(K_v\) elevada, un margen de fase alto y un tiempo de respuesta razonable.
- Calcular el pico de sensibilidad \(M_s = \max_\omega |S(j\omega)|\) con \(S(s) = \dfrac{1}{1+L(s)}\) para cuantificar la robustez real del lazo cerrado.
- Seleccionar justificadamente entre adelanto, atraso y atraso-adelanto a partir del déficit de fase y las restricciones de velocidad y ruido.

> **Problema real:** En un sistema de tercer orden con alta ganancia (como \(G(s) = 1/(s(s+1)(s+2))\) con \(K = 20\)), el déficit de fase supera los \(80^\circ\). Un adelanto puro requeriría un \(\alpha\) irrealizable y amplificaría demasiado el ruido, mientras que un atraso puro volvería el sistema exasperantemente lento. La arquitectura atraso-adelanto divide el trabajo: el atraso baja la ganancia en frecuencias medias y el adelanto recupera fase y velocidad cerca del cruce.

> **Modelo mental:** La función de sensibilidad \(S(s) = \dfrac{1}{1 + L(s)}\) es el recíproco exacto de la distancia de \(L(j\omega)\) al punto crítico \(-1\). Por eso su pico máximo \(M_s = \max_\omega |S(j\omega)|\) es el indicador más honesto de robustez: un \(M_s\) entre \(1.2\) y \(2.0\) (\(1.6\text{--}6\text{ dB}\)) garantiza que el lazo tolerará variaciones de planta sin resonar, mientras que un \(M_s > 2.5\) advierte fragilidad aunque \(MG\) o \(MF\) parezcan aceptables por separado.

#### CÓMO FUNCIONA
Un compensador atraso-adelanto tiene la estructura \(G_c(s) = K \left(\dfrac{T_1 s + 1}{\alpha T_1 s + 1}\right)\left(\dfrac{T_2 s + 1}{\beta T_2 s + 1}\right)\) con \(\alpha < 1\) y \(\beta > 1\) (frecuentemente \(\beta = 1/\alpha\) en redes pasivas, o independientes en implementaciones digitales). La sección de atraso actúa en baja frecuencia atenuando la ganancia para acercar el cruce a una región manejable, y la sección de adelanto aporta \(40^\circ\text{--}55^\circ\) de fase positiva en la frecuencia de cruce objetivo. Finalmente, evaluar \(S(j\omega) = 1/(1 + L(j\omega))\) sobre una malla logarítmica fina confirma si la robustez global cumple el criterio \(M_s \le 2.0\).

#### Glosario del tema
- **Función de sensibilidad (\(S(s)\))**
  - **Definición técnica:** Transferencia en lazo cerrado \(S(s) = \dfrac{1}{1 + L(s)}\) que relaciona perturbaciones a la salida con la salida medida y cuantifica la sensibilidad relativa de \(T(s)\) frente a variaciones paramétricas de la planta \(G(s)\).
  - **En palabras sencillas:** Mide cuánto se deja empujar el sistema por perturbaciones externas o errores de modelado en cada frecuencia.
  - **Ejemplo:** En bajas frecuencias \(|L(j\omega)| \gg 1\), así que \(|S(j\omega)| \ll 1\) (buen rechazo a perturbaciones); cerca del cruce de ganancia, \(|S(j\omega)|\) presenta un pico \(M_s\).
  - **Error típico:** Confundir la función de sensibilidad \(S = 1/(1+L)\) con la sensibilidad complementaria \(T = L/(1+L)\); siempre satisfacen \(S(s) + T(s) = 1\).
- **Pico de sensibilidad (\(M_s\))**
  - **Definición técnica:** Norma \(\mathcal{H}_\infty\) de la función de sensibilidad, \(M_s = \max_{\omega \ge 0} |S(j\omega)| = 1 / d_{\min}\), que garantiza cotas inferiores simultáneas \(MG \ge \dfrac{M_s}{M_s - 1}\) y \(MF \ge 2\arcsin\!\left(\dfrac{1}{2M_s}\right)\).
  - **En palabras sencillas:** Un único número de robustez: si \(M_s \le 2\), tienes asegurado automáticamente un margen de ganancia mínimo de \(2\) (\(6\text{ dB}\)) y un margen de fase mínimo de \(29^\circ\).
  - **Ejemplo:** El sistema solo con ganancia del código tiene un \(M_s\) muy alto (pobre robustez), mientras que al añadir el adelanto \(M_s\) cae por debajo de \(1.5\).
  - **Error típico:** Evaluar \(M_s\) con muy pocos puntos en el barrido de frecuencia y perderse un pico estrecho de resonancia.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```python
# atraso_adelanto.py
import numpy as np
import control as ct

G = ct.tf([1], [1, 3, 2, 0])
K = 20
gm0, pm0, _, _ = ct.margin(K * G)
print("sin compensar: MF =", round(pm0, 1), "MG =", round(20 * np.log10(gm0), 1), "dB")

adelanto = ct.tf([1 / 0.5, 1], [1 / 5, 1])        # cero 0.5, polo 5 (alpha = 0.1)
atraso = ct.tf([1 / 0.15, 1], [1 / 0.015, 1])     # cero 0.15, polo 0.015 (beta = 10)
L = K * adelanto * atraso * G
gm, pm, _, wc = ct.margin(L)
info = ct.step_info(ct.feedback(L, 1))
print("compensado: MF =", round(pm, 1), "MG =", round(20 * np.log10(gm), 1), "dB en wc =", round(wc, 2))
print("Mp =", round(info["Overshoot"], 1), "% ts =", round(info["SettlingTime"], 1), "s")
```

```text
sin compensar: MF = -28.1 MG = -10.5 dB
compensado: MF = 50.5 MG = 13.0 dB en wc = 1.38
Mp = 19.1 % ts = 14.7 s
```

```python
# sensibilidad.py
import numpy as np
import control as ct

G = ct.tf([4], [1, 2, 0])
lazos = {
    "solo ganancia": 10 * G,
    "con adelanto": 46.1 * ct.tf([1, 4.27], [1, 19.7]) * G,
}
w = np.logspace(-2, 3, 50000)
for nombre, L in lazos.items():
    S = ct.feedback(1, L)                 # S = 1/(1 + L)
    Ms = np.max(np.abs(S(1j * w)))
    print(nombre, ": Ms =", round(Ms, 2), "=", round(20 * np.log10(Ms), 1), "dB")
```

```python
# elegir.py
import numpy as np
import control as ct

casos = {
    "4/(s(s+2)), K=10": 10 * ct.tf([4], [1, 2, 0]),
    "1/(s(s+1)(s+2)), K=20": 20 * ct.tf([1], [1, 3, 2, 0]),
}
for nombre, L in casos.items():
    _, pm, _, wc = ct.margin(L)
    deficit = 50 - pm + 5
    print(nombre, ": MF =", round(pm, 1), "deficit =", round(deficit, 1), "grados")
```

> **Trampa común:** Diseñar un compensador atraso-adelanto sin separar suficientemente las frecuencias de ambas secciones. Si el cero del atraso queda demasiado cerca del cero del adelanto, el atraso de fase de la primera sección cancela el adelanto de fase de la segunda y el margen de fase resultante cae muy por debajo de lo esperado.

#### Ejercicio verificable 3
Un lazo de control compensado tiene un pico de sensibilidad medido de \(M_s = 1.6\). Calcula la distancia mínima \(d_{\min}\) de su curva de Nyquist al punto crítico \(-1 + j0\), así como las cotas inferiores garantizadas para el margen de ganancia (\(MG\) en veces y \(\text{dB}\)) y el margen de fase (\(MF\) en grados).

<details>
<summary>Ver solución comentada</summary>

1. La distancia mínima al punto \(-1\) es el inverso de \(M_s\): \(d_{\min} = \dfrac{1}{1.6} = 0.625\).
2. Cota inferior del margen de ganancia: \(MG \ge \dfrac{M_s}{M_s - 1} = \dfrac{1.6}{0.6} \approx 2.67\), equivalente a \(20\log_{10}(2.67) \approx 8.52\text{ dB}\).
3. Cota inferior del margen de fase: \(MF \ge 2\arcsin\!\left(\dfrac{1}{2M_s}\right) = 2\arcsin\!\left(\dfrac{1}{3.2}\right) = 2\arcsin(0.3125) \approx 36.4^\circ\).

**Respuesta esperada:** \(d_{\min} = 0.625\), \(MG \ge 2.67\) (\(8.52\text{ dB}\)) y \(MF \ge 36.4^\circ\).

</details>

</details>

> **Hacia dónde vamos:** En el [Módulo 25: Controlabilidad y polos](/curso/control-1/25) continuarás dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (sin empezar en carpetas desconectadas) para avanzar hacia **Controlabilidad, observabilidad y ubicación de polos**.
