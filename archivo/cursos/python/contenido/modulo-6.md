# Módulo 6: Testing con pytest y proyecto CLI verificable

**Objetivo:** Aserciones limpias con `pytest`, parametrización, mocks simples y empaquetado CLI.

#### Problema de apertura
¿Cómo aseguras que tu parser de logs siga funcionando tras refactorizar las expresiones regulares?

### Tema 1: Testing con pytest y proyecto CLI verificable · Integración · 2 h

En Python, `pytest` detecta archivos `test_*.py` y funciones `test_*` usando `assert` nativo, generando reportes detallados de fallo sin código repetitivo.

#### Procedimiento y ejemplo resuelto paso a paso

```python
# test_parser.py
from parser_ips import extraer_ips
def test_extrae_ips_validas():
    assert extraer_ips('login 10.0.0.5 ok') == ['10.0.0.5']
    assert extraer_ips('sin ip') == []
```
Ejecuta `pytest -q` y verifica `1 passed`.

#### Práctica guiada (predice antes de desplegar)
¿Qué convención de nombres necesita `pytest` para descubrir tus pruebas automáticamente?

<details>
<summary>Comprobar predicción</summary>

Archivos `test_*.py` (o `*_test.py`) y funciones `test_*`.

</details>

#### Detecta el error
Un test hace `assert resultado` sin comparar con el valor esperado y aprueba cuando devuelve una cadena no vacía errónea.

