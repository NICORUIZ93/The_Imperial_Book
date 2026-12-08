import { LiveCodeConfig } from './codigo-vivo-model';

// Capítulo 23 de Angular: pruebas de punta a punta (E2E) con Playwright. Probado el 8 dic 2026
// con Angular 22.3.2 y Playwright 1.58.2 (Chromium): la tienda se compiló con ng build y se sirvió en
// el laboratorio; cada archivo de e2e/ se corrió con playwright test y las salidas son las reales (en
// los fallos se dejaron las líneas principales; los tiempos cambian en cada corrida). Cypress no se
// ejecutó: su paso muestra la página que revisa, comprobada con Playwright.

export const A23_E2E: LiveCodeConfig = {
  "title": "Una prueba E2E: un robot usa la tienda",
  "steps": [
    {
      "caption": "La tienda: los tres productos llegan un segundo después de abrir. Cada botón agrega uno al carrito y el total sube.",
      "files": [
        {
          "name": "app.ts",
          "code": "import { Component, computed, signal } from '@angular/core';\n\ninterface Producto {\n  id: number;\n  nombre: string;\n  precio: number;\n}\n\n@Component({\n  selector: 'app-root',\n  templateUrl: './app.html',\n})\nexport class App {\n  productos = signal<Producto[]>([]);\n  carrito = signal<Producto[]>([]);\n  total = computed(() => this.carrito().reduce((suma, p) => suma + p.precio, 0));\n\n  constructor() {\n    // Simula un servidor lento: los productos llegan después de 1 segundo.\n    setTimeout(() => this.productos.set([\n      { id: 1, nombre: 'Pan de bono', precio: 2500 },\n      { id: 2, nombre: 'Almojábana', precio: 2200 },\n      { id: 3, nombre: 'Mantecada', precio: 3000 },\n    ]), 1000);\n  }\n\n  agregar(p: Producto) {\n    this.carrito.update((lista) => [...lista, p]);\n  }\n}"
        },
        {
          "name": "app.html",
          "code": "<h1>Panadería La Espiga</h1>\n@if (productos().length === 0) {\n  <p>Cargando productos…</p>\n}\n<ul>\n  @for (p of productos(); track p.id) {\n    <li>\n      {{ p.nombre }}: {{ p.precio }}\n      <button class=\"boton-azul\" (click)=\"agregar(p)\">Agregar {{ p.nombre }}</button>\n    </li>\n  }\n</ul>\n<p>En el carrito: {{ carrito().length }}</p>\n<p>Total: {{ total() }}</p>"
        }
      ],
      "active": "app.html",
      "highlight": [
        8,
        13
      ],
      "preview": "<h1>Panadería La Espiga</h1><ul><li>Pan de bono: 2500 <span class=\"cv-btn-falso\">Agregar Pan de bono</span></li><li>Almojábana: 2200 <span class=\"cv-btn-falso\">Agregar Almojábana</span></li><li>Mantecada: 3000 <span class=\"cv-btn-falso\">Agregar Mantecada</span></li></ul><p>En el carrito: 0</p><p>Total: 0</p>"
    },
    {
      "caption": "Una prueba E2E abre la tienda en un navegador de verdad, toca dos botones y lee el total. Así queda la página al terminar: Total: 5500.",
      "files": [
        {
          "name": "app.ts",
          "code": "import { Component, computed, signal } from '@angular/core';\n\ninterface Producto {\n  id: number;\n  nombre: string;\n  precio: number;\n}\n\n@Component({\n  selector: 'app-root',\n  templateUrl: './app.html',\n})\nexport class App {\n  productos = signal<Producto[]>([]);\n  carrito = signal<Producto[]>([]);\n  total = computed(() => this.carrito().reduce((suma, p) => suma + p.precio, 0));\n\n  constructor() {\n    // Simula un servidor lento: los productos llegan después de 1 segundo.\n    setTimeout(() => this.productos.set([\n      { id: 1, nombre: 'Pan de bono', precio: 2500 },\n      { id: 2, nombre: 'Almojábana', precio: 2200 },\n      { id: 3, nombre: 'Mantecada', precio: 3000 },\n    ]), 1000);\n  }\n\n  agregar(p: Producto) {\n    this.carrito.update((lista) => [...lista, p]);\n  }\n}"
        },
        {
          "name": "app.html",
          "code": "<h1>Panadería La Espiga</h1>\n@if (productos().length === 0) {\n  <p>Cargando productos…</p>\n}\n<ul>\n  @for (p of productos(); track p.id) {\n    <li>\n      {{ p.nombre }}: {{ p.precio }}\n      <button class=\"boton-azul\" (click)=\"agregar(p)\">Agregar {{ p.nombre }}</button>\n    </li>\n  }\n</ul>\n<p>En el carrito: {{ carrito().length }}</p>\n<p>Total: {{ total() }}</p>"
        },
        {
          "name": "e2e/tienda.spec.ts",
          "code": "import { test, expect } from '@playwright/test';\n\ntest('agregar dos productos y ver el total', async ({ page }) => {\n  await page.goto('/');\n  await expect(page.getByRole('heading', { name: 'Panadería La Espiga' })).toBeVisible();\n\n  await page.getByRole('button', { name: 'Agregar Pan de bono' }).click();\n  await page.getByRole('button', { name: 'Agregar Mantecada' }).click();\n\n  await expect(page.getByText('En el carrito: 2')).toBeVisible();\n  await expect(page.getByText('Total: 5500')).toBeVisible();\n});"
        }
      ],
      "active": "e2e/tienda.spec.ts",
      "highlight": [
        3,
        6,
        7,
        10
      ],
      "preview": "<h1>Panadería La Espiga</h1><ul><li>Pan de bono: 2500 <span class=\"cv-btn-falso\">Agregar Pan de bono</span></li><li>Almojábana: 2200 <span class=\"cv-btn-falso\">Agregar Almojábana</span></li><li>Mantecada: 3000 <span class=\"cv-btn-falso\">Agregar Mantecada</span></li></ul><p>En el carrito: 2</p><p>Total: 5500</p>"
    },
    {
      "caption": "Y esto dice la terminal al correrla: 1 passed. La prueba hizo lo mismo que haría una persona.",
      "files": [
        {
          "name": "app.ts",
          "code": "import { Component, computed, signal } from '@angular/core';\n\ninterface Producto {\n  id: number;\n  nombre: string;\n  precio: number;\n}\n\n@Component({\n  selector: 'app-root',\n  templateUrl: './app.html',\n})\nexport class App {\n  productos = signal<Producto[]>([]);\n  carrito = signal<Producto[]>([]);\n  total = computed(() => this.carrito().reduce((suma, p) => suma + p.precio, 0));\n\n  constructor() {\n    // Simula un servidor lento: los productos llegan después de 1 segundo.\n    setTimeout(() => this.productos.set([\n      { id: 1, nombre: 'Pan de bono', precio: 2500 },\n      { id: 2, nombre: 'Almojábana', precio: 2200 },\n      { id: 3, nombre: 'Mantecada', precio: 3000 },\n    ]), 1000);\n  }\n\n  agregar(p: Producto) {\n    this.carrito.update((lista) => [...lista, p]);\n  }\n}"
        },
        {
          "name": "app.html",
          "code": "<h1>Panadería La Espiga</h1>\n@if (productos().length === 0) {\n  <p>Cargando productos…</p>\n}\n<ul>\n  @for (p of productos(); track p.id) {\n    <li>\n      {{ p.nombre }}: {{ p.precio }}\n      <button class=\"boton-azul\" (click)=\"agregar(p)\">Agregar {{ p.nombre }}</button>\n    </li>\n  }\n</ul>\n<p>En el carrito: {{ carrito().length }}</p>\n<p>Total: {{ total() }}</p>"
        },
        {
          "name": "e2e/tienda.spec.ts",
          "code": "import { test, expect } from '@playwright/test';\n\ntest('agregar dos productos y ver el total', async ({ page }) => {\n  await page.goto('/');\n  await expect(page.getByRole('heading', { name: 'Panadería La Espiga' })).toBeVisible();\n\n  await page.getByRole('button', { name: 'Agregar Pan de bono' }).click();\n  await page.getByRole('button', { name: 'Agregar Mantecada' }).click();\n\n  await expect(page.getByText('En el carrito: 2')).toBeVisible();\n  await expect(page.getByText('Total: 5500')).toBeVisible();\n});"
        }
      ],
      "active": "e2e/tienda.spec.ts",
      "output": {
        "cmd": "npx playwright test",
        "lines": [
          "Running 1 test using 1 worker",
          "",
          "  ✓  1 e2e/tienda.spec.ts:3:5 › agregar dos productos y ver el total (2.2s)",
          "",
          "  1 passed (5.1s)"
        ]
      }
    },
    {
      "caption": "Tu turno: haz lo mismo que la prueba. Cada pan de bono que agregas sube el total en 2500.",
      "files": [
        {
          "name": "app.ts",
          "code": "import { Component, computed, signal } from '@angular/core';\n\ninterface Producto {\n  id: number;\n  nombre: string;\n  precio: number;\n}\n\n@Component({\n  selector: 'app-root',\n  templateUrl: './app.html',\n})\nexport class App {\n  productos = signal<Producto[]>([]);\n  carrito = signal<Producto[]>([]);\n  total = computed(() => this.carrito().reduce((suma, p) => suma + p.precio, 0));\n\n  constructor() {\n    // Simula un servidor lento: los productos llegan después de 1 segundo.\n    setTimeout(() => this.productos.set([\n      { id: 1, nombre: 'Pan de bono', precio: 2500 },\n      { id: 2, nombre: 'Almojábana', precio: 2200 },\n      { id: 3, nombre: 'Mantecada', precio: 3000 },\n    ]), 1000);\n  }\n\n  agregar(p: Producto) {\n    this.carrito.update((lista) => [...lista, p]);\n  }\n}"
        },
        {
          "name": "app.html",
          "code": "<h1>Panadería La Espiga</h1>\n@if (productos().length === 0) {\n  <p>Cargando productos…</p>\n}\n<ul>\n  @for (p of productos(); track p.id) {\n    <li>\n      {{ p.nombre }}: {{ p.precio }}\n      <button class=\"boton-azul\" (click)=\"agregar(p)\">Agregar {{ p.nombre }}</button>\n    </li>\n  }\n</ul>\n<p>En el carrito: {{ carrito().length }}</p>\n<p>Total: {{ total() }}</p>"
        },
        {
          "name": "e2e/tienda.spec.ts",
          "code": "import { test, expect } from '@playwright/test';\n\ntest('agregar dos productos y ver el total', async ({ page }) => {\n  await page.goto('/');\n  await expect(page.getByRole('heading', { name: 'Panadería La Espiga' })).toBeVisible();\n\n  await page.getByRole('button', { name: 'Agregar Pan de bono' }).click();\n  await page.getByRole('button', { name: 'Agregar Mantecada' }).click();\n\n  await expect(page.getByText('En el carrito: 2')).toBeVisible();\n  await expect(page.getByText('Total: 5500')).toBeVisible();\n});"
        }
      ],
      "active": "app.html",
      "preview": "<h1>Panadería La Espiga</h1>%controles%<p>En el carrito: %n%</p><p>Total: %n*2500%</p>",
      "controls": [
        {
          "kind": "boton",
          "text": "Agregar Pan de bono",
          "op": "sumar"
        }
      ],
      "start": 0
    }
  ]
};

export const A23_PLAYWRIGHT: LiveCodeConfig = {
  "title": "Playwright: la configuración y la primera corrida",
  "steps": [
    {
      "caption": "playwright.config.ts dice dónde están las pruebas (testDir) y dónde está la aplicación (baseURL). La prueba abre la tienda y busca el título: pasa.",
      "files": [
        {
          "name": "playwright.config.ts",
          "code": "import { defineConfig } from '@playwright/test';\n\nexport default defineConfig({\n  testDir: './e2e',\n  use: { baseURL: 'http://localhost:4200' },\n});"
        },
        {
          "name": "e2e/tienda.spec.ts",
          "code": "import { test, expect } from '@playwright/test';\n\ntest('la tienda abre', async ({ page }) => {\n  await page.goto('/');\n  await expect(page.getByRole('heading', { name: 'Panadería La Espiga' })).toBeVisible();\n});"
        }
      ],
      "active": "e2e/tienda.spec.ts",
      "highlight": [
        2,
        3,
        4
      ],
      "output": {
        "cmd": "npx playwright test",
        "lines": [
          "Running 1 test using 1 worker",
          "",
          "  ✓  1 e2e/tienda.spec.ts:3:5 › la tienda abre (667ms)",
          "",
          "  1 passed (2.7s)"
        ]
      }
    },
    {
      "caption": "Líneas 7 a 11: la prueba toca dos botones y revisa el carrito y el total. Sigue pasando, y tarda más: hizo más cosas.",
      "files": [
        {
          "name": "playwright.config.ts",
          "code": "import { defineConfig } from '@playwright/test';\n\nexport default defineConfig({\n  testDir: './e2e',\n  use: { baseURL: 'http://localhost:4200' },\n});"
        },
        {
          "name": "e2e/tienda.spec.ts",
          "code": "import { test, expect } from '@playwright/test';\n\ntest('agregar dos productos y ver el total', async ({ page }) => {\n  await page.goto('/');\n  await expect(page.getByRole('heading', { name: 'Panadería La Espiga' })).toBeVisible();\n\n  await page.getByRole('button', { name: 'Agregar Pan de bono' }).click();\n  await page.getByRole('button', { name: 'Agregar Mantecada' }).click();\n\n  await expect(page.getByText('En el carrito: 2')).toBeVisible();\n  await expect(page.getByText('Total: 5500')).toBeVisible();\n});"
        }
      ],
      "active": "e2e/tienda.spec.ts",
      "output": {
        "cmd": "npx playwright test",
        "lines": [
          "Running 1 test using 1 worker",
          "",
          "  ✓  1 e2e/tienda.spec.ts:3:5 › agregar dos productos y ver el total (2.2s)",
          "",
          "  1 passed (5.1s)"
        ]
      }
    },
    {
      "caption": "Línea 11: el total esperado pasa a 5000. Falla: Playwright esperó 5 s el texto «Total: 5000» y no apareció (element(s) not found).",
      "files": [
        {
          "name": "playwright.config.ts",
          "code": "import { defineConfig } from '@playwright/test';\n\nexport default defineConfig({\n  testDir: './e2e',\n  use: { baseURL: 'http://localhost:4200' },\n});"
        },
        {
          "name": "e2e/tienda.spec.ts",
          "code": "import { test, expect } from '@playwright/test';\n\ntest('agregar dos productos y ver el total', async ({ page }) => {\n  await page.goto('/');\n  await expect(page.getByRole('heading', { name: 'Panadería La Espiga' })).toBeVisible();\n\n  await page.getByRole('button', { name: 'Agregar Pan de bono' }).click();\n  await page.getByRole('button', { name: 'Agregar Mantecada' }).click();\n\n  await expect(page.getByText('En el carrito: 2')).toBeVisible();\n  await expect(page.getByText('Total: 5000')).toBeVisible();\n});"
        }
      ],
      "active": "e2e/tienda.spec.ts",
      "output": {
        "cmd": "npx playwright test",
        "lines": [
          "Running 1 test using 1 worker",
          "",
          "  ✘  1 e2e/tienda.spec.ts:3:5 › agregar dos productos y ver el total (6.9s)",
          "",
          "    Error: expect(locator).toBeVisible() failed",
          "",
          "    Locator: getByText('Total: 5000')",
          "    Expected: visible",
          "    Error: element(s) not found",
          "",
          "      - waiting for getByText('Total: 5000')",
          "",
          "  1 failed"
        ]
      }
    }
  ]
};

export const A23_GETBYROLE: LiveCodeConfig = {
  "title": "Selectores por rol: getByRole",
  "steps": [
    {
      "caption": "getByRole busca por rol y nombre: el <h1> tiene rol heading y su nombre es «Panadería La Espiga». La prueba lo encuentra.",
      "files": [
        {
          "name": "app.html",
          "code": "<h1>Panadería La Espiga</h1>\n@if (productos().length === 0) {\n  <p>Cargando productos…</p>\n}\n<ul>\n  @for (p of productos(); track p.id) {\n    <li>\n      {{ p.nombre }}: {{ p.precio }}\n      <button class=\"boton-azul\" (click)=\"agregar(p)\">Agregar {{ p.nombre }}</button>\n    </li>\n  }\n</ul>\n<p>En el carrito: {{ carrito().length }}</p>\n<p>Total: {{ total() }}</p>"
        },
        {
          "name": "e2e/tienda.spec.ts",
          "code": "import { test, expect } from '@playwright/test';\n\ntest('la tienda abre', async ({ page }) => {\n  await page.goto('/');\n  await expect(page.getByRole('heading', { name: 'Panadería La Espiga' })).toBeVisible();\n});"
        }
      ],
      "active": "e2e/tienda.spec.ts",
      "highlight": [
        4
      ],
      "output": {
        "cmd": "npx playwright test",
        "lines": [
          "Running 1 test using 1 worker",
          "",
          "  ✓  1 e2e/tienda.spec.ts:3:5 › la tienda abre (667ms)",
          "",
          "  1 passed (2.7s)"
        ]
      }
    },
    {
      "caption": "Línea 6: un <button> tiene rol button y su nombre es el texto que se ve. Línea 7: getByText lee «Total: 2500». Pasa.",
      "files": [
        {
          "name": "app.html",
          "code": "<h1>Panadería La Espiga</h1>\n@if (productos().length === 0) {\n  <p>Cargando productos…</p>\n}\n<ul>\n  @for (p of productos(); track p.id) {\n    <li>\n      {{ p.nombre }}: {{ p.precio }}\n      <button class=\"boton-azul\" (click)=\"agregar(p)\">Agregar {{ p.nombre }}</button>\n    </li>\n  }\n</ul>\n<p>En el carrito: {{ carrito().length }}</p>\n<p>Total: {{ total() }}</p>"
        },
        {
          "name": "e2e/tienda.spec.ts",
          "code": "import { test, expect } from '@playwright/test';\n\ntest('agregar un pan de bono', async ({ page }) => {\n  await page.goto('/');\n  await expect(page.getByRole('heading', { name: 'Panadería La Espiga' })).toBeVisible();\n  await page.getByRole('button', { name: 'Agregar Pan de bono' }).click();\n  await expect(page.getByText('Total: 2500')).toBeVisible();\n});"
        }
      ],
      "active": "e2e/tienda.spec.ts",
      "output": {
        "cmd": "npx playwright test",
        "lines": [
          "Running 1 test using 1 worker",
          "",
          "  ✓  1 e2e/tienda.spec.ts:3:5 › agregar un pan de bono (1.7s)",
          "",
          "  1 passed (4.6s)"
        ]
      }
    },
    {
      "caption": "Línea 6: el nombre pasa a «Agregar». Falla: coincide con los tres botones y Playwright no adivina cuál tocar.",
      "files": [
        {
          "name": "app.html",
          "code": "<h1>Panadería La Espiga</h1>\n@if (productos().length === 0) {\n  <p>Cargando productos…</p>\n}\n<ul>\n  @for (p of productos(); track p.id) {\n    <li>\n      {{ p.nombre }}: {{ p.precio }}\n      <button class=\"boton-azul\" (click)=\"agregar(p)\">Agregar {{ p.nombre }}</button>\n    </li>\n  }\n</ul>\n<p>En el carrito: {{ carrito().length }}</p>\n<p>Total: {{ total() }}</p>"
        },
        {
          "name": "e2e/tienda.spec.ts",
          "code": "import { test, expect } from '@playwright/test';\n\ntest('agregar un pan de bono', async ({ page }) => {\n  await page.goto('/');\n  await expect(page.getByRole('heading', { name: 'Panadería La Espiga' })).toBeVisible();\n  await page.getByRole('button', { name: 'Agregar' }).click();\n  await expect(page.getByText('Total: 2500')).toBeVisible();\n});"
        }
      ],
      "active": "e2e/tienda.spec.ts",
      "output": {
        "cmd": "npx playwright test",
        "lines": [
          "Running 1 test using 1 worker",
          "",
          "  ✘  1 e2e/tienda.spec.ts:3:5 › agregar un pan de bono (1.4s)",
          "",
          "    Error: locator.click: Error: strict mode violation: getByRole('button', { name: 'Agregar' }) resolved to 3 elements:",
          "        1) <button class=\"boton-azul\">Agregar Pan de bono</button> aka getByRole('button', { name: 'Agregar Pan de bono' })",
          "        2) <button class=\"boton-azul\">Agregar Almojábana</button> aka getByRole('button', { name: 'Agregar Almojábana' })",
          "        3) <button class=\"boton-azul\">Agregar Mantecada</button> aka getByRole('button', { name: 'Agregar Mantecada' })",
          "",
          "      - waiting for getByRole('button', { name: 'Agregar' })",
          "",
          "  1 failed"
        ]
      }
    }
  ]
};

export const A23_ESPERAR: LiveCodeConfig = {
  "title": "Esperar sin sleeps",
  "steps": [
    {
      "caption": "Los productos llegan un segundo después. await expect(...).toHaveCount(3) vuelve a contar hasta que haya 3: pasa.",
      "files": [
        {
          "name": "app.ts",
          "code": "import { Component, computed, signal } from '@angular/core';\n\ninterface Producto {\n  id: number;\n  nombre: string;\n  precio: number;\n}\n\n@Component({\n  selector: 'app-root',\n  templateUrl: './app.html',\n})\nexport class App {\n  productos = signal<Producto[]>([]);\n  carrito = signal<Producto[]>([]);\n  total = computed(() => this.carrito().reduce((suma, p) => suma + p.precio, 0));\n\n  constructor() {\n    // Simula un servidor lento: los productos llegan después de 1 segundo.\n    setTimeout(() => this.productos.set([\n      { id: 1, nombre: 'Pan de bono', precio: 2500 },\n      { id: 2, nombre: 'Almojábana', precio: 2200 },\n      { id: 3, nombre: 'Mantecada', precio: 3000 },\n    ]), 1000);\n  }\n\n  agregar(p: Producto) {\n    this.carrito.update((lista) => [...lista, p]);\n  }\n}"
        },
        {
          "name": "e2e/espera.spec.ts",
          "code": "import { test, expect } from '@playwright/test';\n\ntest('cuenta los productos', async ({ page }) => {\n  await page.goto('/');\n  await expect(page.getByRole('listitem')).toHaveCount(3);\n});"
        }
      ],
      "active": "e2e/espera.spec.ts",
      "highlight": [
        4
      ],
      "output": {
        "cmd": "npx playwright test",
        "lines": [
          "Running 1 test using 1 worker",
          "",
          "  ✓  1 e2e/espera.spec.ts:3:5 › cuenta los productos (2.4s)",
          "",
          "  1 passed (4.2s)"
        ]
      }
    },
    {
      "caption": "Líneas 5 y 6: count() cuenta lo que hay en ese instante y expect revisa ese número. Falla: recibió 0, los productos aún no llegaban.",
      "files": [
        {
          "name": "app.ts",
          "code": "import { Component, computed, signal } from '@angular/core';\n\ninterface Producto {\n  id: number;\n  nombre: string;\n  precio: number;\n}\n\n@Component({\n  selector: 'app-root',\n  templateUrl: './app.html',\n})\nexport class App {\n  productos = signal<Producto[]>([]);\n  carrito = signal<Producto[]>([]);\n  total = computed(() => this.carrito().reduce((suma, p) => suma + p.precio, 0));\n\n  constructor() {\n    // Simula un servidor lento: los productos llegan después de 1 segundo.\n    setTimeout(() => this.productos.set([\n      { id: 1, nombre: 'Pan de bono', precio: 2500 },\n      { id: 2, nombre: 'Almojábana', precio: 2200 },\n      { id: 3, nombre: 'Mantecada', precio: 3000 },\n    ]), 1000);\n  }\n\n  agregar(p: Producto) {\n    this.carrito.update((lista) => [...lista, p]);\n  }\n}"
        },
        {
          "name": "e2e/espera.spec.ts",
          "code": "import { test, expect } from '@playwright/test';\n\ntest('cuenta los productos', async ({ page }) => {\n  await page.goto('/');\n  const cuantos = await page.getByRole('listitem').count();\n  expect(cuantos).toBe(3);\n});"
        }
      ],
      "active": "e2e/espera.spec.ts",
      "output": {
        "cmd": "npx playwright test",
        "lines": [
          "Running 1 test using 1 worker",
          "",
          "  ✘  1 e2e/espera.spec.ts:3:5 › cuenta los productos (674ms)",
          "",
          "    Error: expect(received).toBe(expected) // Object.is equality",
          "",
          "    Expected: 3",
          "    Received: 0",
          "",
          "  1 failed"
        ]
      }
    },
    {
      "caption": "Línea 5: un sleep de 2 segundos antes de contar. Pasa, pero siempre espera 2 s; si el servidor tarda 3, vuelve a fallar.",
      "files": [
        {
          "name": "app.ts",
          "code": "import { Component, computed, signal } from '@angular/core';\n\ninterface Producto {\n  id: number;\n  nombre: string;\n  precio: number;\n}\n\n@Component({\n  selector: 'app-root',\n  templateUrl: './app.html',\n})\nexport class App {\n  productos = signal<Producto[]>([]);\n  carrito = signal<Producto[]>([]);\n  total = computed(() => this.carrito().reduce((suma, p) => suma + p.precio, 0));\n\n  constructor() {\n    // Simula un servidor lento: los productos llegan después de 1 segundo.\n    setTimeout(() => this.productos.set([\n      { id: 1, nombre: 'Pan de bono', precio: 2500 },\n      { id: 2, nombre: 'Almojábana', precio: 2200 },\n      { id: 3, nombre: 'Mantecada', precio: 3000 },\n    ]), 1000);\n  }\n\n  agregar(p: Producto) {\n    this.carrito.update((lista) => [...lista, p]);\n  }\n}"
        },
        {
          "name": "e2e/espera.spec.ts",
          "code": "import { test, expect } from '@playwright/test';\n\ntest('cuenta los productos', async ({ page }) => {\n  await page.goto('/');\n  await page.waitForTimeout(2000);\n  const cuantos = await page.getByRole('listitem').count();\n  expect(cuantos).toBe(3);\n});"
        }
      ],
      "active": "e2e/espera.spec.ts",
      "output": {
        "cmd": "npx playwright test",
        "lines": [
          "Running 1 test using 1 worker",
          "",
          "  ✓  1 e2e/espera.spec.ts:3:5 › cuenta los productos (2.7s)",
          "",
          "  1 passed (6.8s)"
        ]
      }
    }
  ]
};

export const A23_CYPRESS: LiveCodeConfig = {
  "title": "Cypress: la misma prueba con otra herramienta",
  "steps": [
    {
      "caption": "Con Playwright: abrir la tienda, tocar «Agregar Pan de bono» y leer «Total: 2500». Pasa.",
      "files": [
        {
          "name": "e2e/tienda.spec.ts",
          "code": "import { test, expect } from '@playwright/test';\n\ntest('agregar un pan de bono', async ({ page }) => {\n  await page.goto('/');\n  await expect(page.getByRole('heading', { name: 'Panadería La Espiga' })).toBeVisible();\n  await page.getByRole('button', { name: 'Agregar Pan de bono' }).click();\n  await expect(page.getByText('Total: 2500')).toBeVisible();\n});"
        }
      ],
      "active": "e2e/tienda.spec.ts",
      "highlight": [
        3,
        5,
        6
      ],
      "output": {
        "cmd": "npx playwright test",
        "lines": [
          "Running 1 test using 1 worker",
          "",
          "  ✓  1 e2e/tienda.spec.ts:3:5 › agregar un pan de bono (1.7s)",
          "",
          "  1 passed (4.6s)"
        ]
      }
    },
    {
      "caption": "La misma prueba con Cypress: cy.visit abre, cy.contains busca el botón por su texto y lo toca. No se ejecutó en el laboratorio; a la derecha, la página que revisa.",
      "files": [
        {
          "name": "e2e/tienda.spec.ts",
          "code": "import { test, expect } from '@playwright/test';\n\ntest('agregar un pan de bono', async ({ page }) => {\n  await page.goto('/');\n  await expect(page.getByRole('heading', { name: 'Panadería La Espiga' })).toBeVisible();\n  await page.getByRole('button', { name: 'Agregar Pan de bono' }).click();\n  await expect(page.getByText('Total: 2500')).toBeVisible();\n});"
        },
        {
          "name": "cypress/e2e/tienda.cy.ts",
          "code": "describe('tienda', () => {\n  it('agregar un pan de bono', () => {\n    cy.visit('/');\n    cy.contains('button', 'Agregar Pan de bono').click();\n    cy.contains('Total: 2500');\n  });\n});"
        }
      ],
      "active": "cypress/e2e/tienda.cy.ts",
      "highlight": [
        2,
        3,
        4
      ],
      "preview": "<h1>Panadería La Espiga</h1><ul><li>Pan de bono: 2500 <span class=\"cv-btn-falso\">Agregar Pan de bono</span></li><li>Almojábana: 2200 <span class=\"cv-btn-falso\">Agregar Almojábana</span></li><li>Mantecada: 3000 <span class=\"cv-btn-falso\">Agregar Mantecada</span></li></ul><p>En el carrito: 1</p><p>Total: 2500</p>"
    },
    {
      "caption": "Tu turno: toca el botón como lo haría la prueba. Con uno, la página dice lo que revisa la línea 5: «Total: 2500».",
      "files": [
        {
          "name": "e2e/tienda.spec.ts",
          "code": "import { test, expect } from '@playwright/test';\n\ntest('agregar un pan de bono', async ({ page }) => {\n  await page.goto('/');\n  await expect(page.getByRole('heading', { name: 'Panadería La Espiga' })).toBeVisible();\n  await page.getByRole('button', { name: 'Agregar Pan de bono' }).click();\n  await expect(page.getByText('Total: 2500')).toBeVisible();\n});"
        },
        {
          "name": "cypress/e2e/tienda.cy.ts",
          "code": "describe('tienda', () => {\n  it('agregar un pan de bono', () => {\n    cy.visit('/');\n    cy.contains('button', 'Agregar Pan de bono').click();\n    cy.contains('Total: 2500');\n  });\n});"
        }
      ],
      "active": "cypress/e2e/tienda.cy.ts",
      "highlight": [
        4
      ],
      "preview": "<h1>Panadería La Espiga</h1>%controles%<p>En el carrito: %n%</p><p>Total: %n*2500%</p>",
      "controls": [
        {
          "kind": "boton",
          "text": "Agregar Pan de bono",
          "op": "sumar"
        }
      ],
      "start": 0
    }
  ]
};

export const A23_SELECTOR_FRAGIL: LiveCodeConfig = {
  "title": "El error de un selector frágil",
  "steps": [
    {
      "caption": "Esta prueba busca el botón por su clase de CSS, .boton-azul. Hoy pasa.",
      "files": [
        {
          "name": "app.html",
          "code": "<h1>Panadería La Espiga</h1>\n@if (productos().length === 0) {\n  <p>Cargando productos…</p>\n}\n<ul>\n  @for (p of productos(); track p.id) {\n    <li>\n      {{ p.nombre }}: {{ p.precio }}\n      <button class=\"boton-azul\" (click)=\"agregar(p)\">Agregar {{ p.nombre }}</button>\n    </li>\n  }\n</ul>\n<p>En el carrito: {{ carrito().length }}</p>\n<p>Total: {{ total() }}</p>"
        },
        {
          "name": "e2e/fragil.spec.ts",
          "code": "import { test, expect } from '@playwright/test';\n\ntest('agregar con un selector frágil', async ({ page }) => {\n  await page.goto('/');\n  await page.locator('.boton-azul').first().click();\n  await expect(page.getByText('Total: 2500')).toBeVisible();\n});"
        }
      ],
      "active": "e2e/fragil.spec.ts",
      "highlight": [
        4
      ],
      "output": {
        "cmd": "npx playwright test",
        "lines": [
          "Running 1 test using 1 worker",
          "",
          "  ✓  1 e2e/fragil.spec.ts:3:5 › agregar con un selector frágil (1.7s)",
          "",
          "  1 passed (5.2s)"
        ]
      }
    },
    {
      "caption": "Línea 9 de app.html: la clase pasa a boton-verde para cambiar el color. La tienda se ve y funciona igual.",
      "files": [
        {
          "name": "app.html",
          "code": "<h1>Panadería La Espiga</h1>\n@if (productos().length === 0) {\n  <p>Cargando productos…</p>\n}\n<ul>\n  @for (p of productos(); track p.id) {\n    <li>\n      {{ p.nombre }}: {{ p.precio }}\n      <button class=\"boton-verde\" (click)=\"agregar(p)\">Agregar {{ p.nombre }}</button>\n    </li>\n  }\n</ul>\n<p>En el carrito: {{ carrito().length }}</p>\n<p>Total: {{ total() }}</p>"
        },
        {
          "name": "e2e/fragil.spec.ts",
          "code": "import { test, expect } from '@playwright/test';\n\ntest('agregar con un selector frágil', async ({ page }) => {\n  await page.goto('/');\n  await page.locator('.boton-azul').first().click();\n  await expect(page.getByText('Total: 2500')).toBeVisible();\n});"
        }
      ],
      "active": "app.html",
      "preview": "<h1>Panadería La Espiga</h1><ul><li>Pan de bono: 2500 <span class=\"cv-btn-falso\">Agregar Pan de bono</span></li><li>Almojábana: 2200 <span class=\"cv-btn-falso\">Agregar Almojábana</span></li><li>Mantecada: 3000 <span class=\"cv-btn-falso\">Agregar Mantecada</span></li></ul><p>En el carrito: 0</p><p>Total: 0</p>"
    },
    {
      "caption": "La misma prueba ahora falla: esperó 30 s un .boton-azul que ya no existe. La tienda no tiene ningún error; el selector sí.",
      "files": [
        {
          "name": "app.html",
          "code": "<h1>Panadería La Espiga</h1>\n@if (productos().length === 0) {\n  <p>Cargando productos…</p>\n}\n<ul>\n  @for (p of productos(); track p.id) {\n    <li>\n      {{ p.nombre }}: {{ p.precio }}\n      <button class=\"boton-verde\" (click)=\"agregar(p)\">Agregar {{ p.nombre }}</button>\n    </li>\n  }\n</ul>\n<p>En el carrito: {{ carrito().length }}</p>\n<p>Total: {{ total() }}</p>"
        },
        {
          "name": "e2e/fragil.spec.ts",
          "code": "import { test, expect } from '@playwright/test';\n\ntest('agregar con un selector frágil', async ({ page }) => {\n  await page.goto('/');\n  await page.locator('.boton-azul').first().click();\n  await expect(page.getByText('Total: 2500')).toBeVisible();\n});"
        }
      ],
      "active": "e2e/fragil.spec.ts",
      "output": {
        "cmd": "npx playwright test",
        "lines": [
          "Running 1 test using 1 worker",
          "",
          "  ✘  1 e2e/fragil.spec.ts:3:5 › agregar con un selector frágil (30.1s)",
          "",
          "    Test timeout of 30000ms exceeded.",
          "",
          "    Error: locator.click: Test timeout of 30000ms exceeded.",
          "      - waiting for locator('.boton-azul').first()",
          "",
          "  1 failed"
        ]
      }
    },
    {
      "caption": "Con getByRole, la prueba busca «el botón Agregar Pan de bono», lo que ve la persona. Con boton-verde sigue pasando.",
      "files": [
        {
          "name": "app.html",
          "code": "<h1>Panadería La Espiga</h1>\n@if (productos().length === 0) {\n  <p>Cargando productos…</p>\n}\n<ul>\n  @for (p of productos(); track p.id) {\n    <li>\n      {{ p.nombre }}: {{ p.precio }}\n      <button class=\"boton-verde\" (click)=\"agregar(p)\">Agregar {{ p.nombre }}</button>\n    </li>\n  }\n</ul>\n<p>En el carrito: {{ carrito().length }}</p>\n<p>Total: {{ total() }}</p>"
        },
        {
          "name": "e2e/tienda.spec.ts",
          "code": "import { test, expect } from '@playwright/test';\n\ntest('agregar un pan de bono', async ({ page }) => {\n  await page.goto('/');\n  await expect(page.getByRole('heading', { name: 'Panadería La Espiga' })).toBeVisible();\n  await page.getByRole('button', { name: 'Agregar Pan de bono' }).click();\n  await expect(page.getByText('Total: 2500')).toBeVisible();\n});"
        }
      ],
      "active": "e2e/tienda.spec.ts",
      "highlight": [
        5
      ],
      "output": {
        "cmd": "npx playwright test",
        "lines": [
          "Running 1 test using 1 worker",
          "",
          "  ✓  1 e2e/tienda.spec.ts:3:5 › agregar un pan de bono (2.1s)",
          "",
          "  1 passed (8.6s)"
        ]
      }
    }
  ]
};
