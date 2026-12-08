# Módulo 2: Estructuras de datos: listas, diccionarios, tuplas y sets

**Objetivo:** Indexación, slicing, comprehensions, tablas hash (`dict` y `set`) e inmutabilidad (`tuple`).

#### Problema de apertura
Tienes un log con 10 000 IPs repetidas y debes contar cuántas veces aparece cada IP única.

#### Marco teórico y modelo mental
Elegir la estructura adecuada cambia la velocidad de O(n) a O(1): usa `list` para orden secuencial, `tuple` para registros inmutables, `set` para pertenencia única sin duplicados y `dict` para búsquedas rápidas por clave.

### Tema 1: Estructuras de datos: listas, diccionarios, tuplas y sets · Fundamentos · 2 h

Elegir la estructura adecuada cambia la velocidad de O(n) a O(1): usa `list` para orden secuencial, `tuple` para registros inmutables, `set` para pertenencia única sin duplicados y `dict` para búsquedas rápidas por clave.

#### Procedimiento y ejemplo resuelto paso a paso

```python
ips = ['10.0.0.1', '10.0.0.2', '10.0.0.1']
conteo = {}
for ip in ips:
    conteo[ip] = conteo.get(ip, 0) + 1
print(conteo)  # {'10.0.0.1': 2, '10.0.0.2': 1}
```
Paso 1: `dict.get(ip, 0)` evita `KeyError`. Paso 2: la complejidad es lineal O(n).

#### Práctica guiada (predice antes de desplegar)
¿Qué devuelve `len({1, 2, 2, 3})`?

<details>
<summary>Comprobar predicción</summary>

Devuelve `3` porque un `set` elimina duplicados automáticamente.

</details>

#### Detecta el error
Un estudiante copia una lista haciendo `b = a` y al modificar `b.append(9)` altera `a`. Usa `b = a.copy()`.

