import { LiveCodeConfig } from './codigo-vivo-model';

// Capítulo 22 de Angular: pruebas unitarias con Vitest. Probado el 8 dic 2026 con Angular 22.3.2
// y Vitest 4.1.12 (el que tenía instalado el laboratorio): cada .spec.ts de estas animaciones se
// ejecutó con ng test --watch=false y las salidas son las reales, sin las líneas de compilación,
// hora y duración (en los fallos se dejaron solo las líneas principales).

export const A22_VITEST: LiveCodeConfig = {
  "title": "Vitest: el runner que trae ng new",
  "steps": [
    {
      "caption": "package.json de un proyecto nuevo: ng new ya instaló vitest (corre las pruebas) y jsdom (el navegador de mentira). ng test --watch=false ya funciona: 2 pruebas pasan.",
      "files": [
        {
          "name": "package.json",
          "code": "  \"devDependencies\": {\n    \"@angular/build\": \"^22.3.0\",\n    \"@angular/cli\": \"^22.3.0\",\n    \"@angular/compiler-cli\": \"^22.3.0\",\n    \"jsdom\": \"^31.0.0\",\n    \"prettier\": \"^3.8.1\",\n    \"typescript\": \"~6.0.2\",\n    \"vitest\": \"^5.0.0\"\n  }"
        }
      ],
      "active": "package.json",
      "highlight": [
        4,
        7
      ],
      "output": {
        "cmd": "ng test --watch=false",
        "lines": [
          " Test Files  1 passed (1)",
          "      Tests  2 passed (2)"
        ]
      }
    },
    {
      "caption": "angular.json: ng test usa el builder unit-test, que es el que llama a Vitest. No hay que cambiar nada; la salida es la misma.",
      "files": [
        {
          "name": "package.json",
          "code": "  \"devDependencies\": {\n    \"@angular/build\": \"^22.3.0\",\n    \"@angular/cli\": \"^22.3.0\",\n    \"@angular/compiler-cli\": \"^22.3.0\",\n    \"jsdom\": \"^31.0.0\",\n    \"prettier\": \"^3.8.1\",\n    \"typescript\": \"~6.0.2\",\n    \"vitest\": \"^5.0.0\"\n  }"
        },
        {
          "name": "angular.json",
          "code": "        \"test\": {\n          \"builder\": \"@angular/build:unit-test\"\n        }"
        }
      ],
      "active": "angular.json",
      "highlight": [
        1
      ],
      "output": {
        "cmd": "ng test --watch=false",
        "lines": [
          " Test Files  1 passed (1)",
          "      Tests  2 passed (2)"
        ]
      }
    },
    {
      "caption": "Las 2 pruebas viven en app.spec.ts. Con --reporters=verbose la terminal muestra el nombre de cada una: los dos it del archivo.",
      "files": [
        {
          "name": "package.json",
          "code": "  \"devDependencies\": {\n    \"@angular/build\": \"^22.3.0\",\n    \"@angular/cli\": \"^22.3.0\",\n    \"@angular/compiler-cli\": \"^22.3.0\",\n    \"jsdom\": \"^31.0.0\",\n    \"prettier\": \"^3.8.1\",\n    \"typescript\": \"~6.0.2\",\n    \"vitest\": \"^5.0.0\"\n  }"
        },
        {
          "name": "angular.json",
          "code": "        \"test\": {\n          \"builder\": \"@angular/build:unit-test\"\n        }"
        },
        {
          "name": "app.spec.ts",
          "code": "import { TestBed } from '@angular/core/testing';\nimport { App } from './app';\n\ndescribe('App', () => {\n  beforeEach(async () => {\n    await TestBed.configureTestingModule({\n      imports: [App],\n    })\n      .compileComponents();\n  });\n\n  it('should create the app', () => {\n    const fixture = TestBed.createComponent(App);\n    const app = fixture.componentInstance;\n    expect(app).toBeTruthy();\n  });\n\n  it('should render title', async () => {\n    const fixture = TestBed.createComponent(App);\n    await fixture.whenStable();\n    const compiled = fixture.nativeElement as HTMLElement;\n    expect(compiled.querySelector('h1')?.textContent).toContain('Hello, mi-primera-app');\n  });\n});"
        }
      ],
      "active": "app.spec.ts",
      "highlight": [
        11,
        17
      ],
      "output": {
        "cmd": "ng test --watch=false --reporters=verbose",
        "lines": [
          " ✓  mi-primera-app  src/app/app.spec.ts > App > should create the app 156ms",
          " ✓  mi-primera-app  src/app/app.spec.ts > App > should render title 89ms",
          "",
          " Test Files  1 passed (1)",
          "      Tests  2 passed (2)"
        ]
      }
    }
  ]
};

export const A22_DESCRIBE: LiveCodeConfig = {
  "title": "describe, it y expect",
  "steps": [
    {
      "caption": "Una prueba completa: describe agrupa, it es la prueba y expect revisa que sumar(2500, 2200) dé 4700. Pasa.",
      "files": [
        {
          "name": "suma.spec.ts",
          "code": "function sumar(a: number, b: number) {\n  return a + b;\n}\n\ndescribe('sumar', () => {\n  it('suma dos precios', () => {\n    expect(sumar(2500, 2200)).toBe(4700);\n  });\n});"
        }
      ],
      "active": "suma.spec.ts",
      "highlight": [
        4,
        5,
        6
      ],
      "output": {
        "cmd": "ng test --watch=false --reporters=verbose",
        "lines": [
          " ✓  mi-primera-app  src/app/suma.spec.ts > sumar > suma dos precios 15ms",
          "",
          " Test Files  1 passed (1)",
          "      Tests  1 passed (1)"
        ]
      }
    },
    {
      "caption": "Línea 7: toBe(4700) pasa a toBe(4800). La prueba falla: esperaba 4800 (Expected) y recibió 4700 (Received).",
      "files": [
        {
          "name": "suma.spec.ts",
          "code": "function sumar(a: number, b: number) {\n  return a + b;\n}\n\ndescribe('sumar', () => {\n  it('suma dos precios', () => {\n    expect(sumar(2500, 2200)).toBe(4800);\n  });\n});"
        }
      ],
      "active": "suma.spec.ts",
      "output": {
        "cmd": "ng test --watch=false",
        "lines": [
          " FAIL   mi-primera-app  src/app/suma.spec.ts > sumar > suma dos precios",
          "AssertionError: expected 4700 to be 4800 // Object.is equality",
          "",
          "- Expected",
          "+ Received",
          "",
          "- 4800",
          "+ 4700",
          "",
          " Test Files  1 failed (1)",
          "      Tests  1 failed (1)"
        ]
      }
    },
    {
      "caption": "Línea 7 vuelve a toBe(4700): la prueba pasa otra vez. Un expect falla solo cuando el resultado no es el esperado.",
      "files": [
        {
          "name": "suma.spec.ts",
          "code": "function sumar(a: number, b: number) {\n  return a + b;\n}\n\ndescribe('sumar', () => {\n  it('suma dos precios', () => {\n    expect(sumar(2500, 2200)).toBe(4700);\n  });\n});"
        }
      ],
      "active": "suma.spec.ts",
      "output": {
        "cmd": "ng test --watch=false --reporters=verbose",
        "lines": [
          " ✓  mi-primera-app  src/app/suma.spec.ts > sumar > suma dos precios 15ms",
          "",
          " Test Files  1 passed (1)",
          "      Tests  1 passed (1)"
        ]
      }
    }
  ]
};

export const A22_TESTBED: LiveCodeConfig = {
  "title": "TestBed y TestBed.inject: pedir un servicio en la prueba",
  "steps": [
    {
      "caption": "TestBed.inject(Carrito) pide el servicio, como inject() en un componente. La prueba revisa que empieza vacío: pasa.",
      "files": [
        {
          "name": "carrito.ts",
          "code": "import { computed, Injectable, signal } from '@angular/core';\n\nexport interface Producto {\n  nombre: string;\n  precio: number;\n}\n\n@Injectable({ providedIn: 'root' })\nexport class Carrito {\n  private readonly lista = signal<Producto[]>([]);\n  readonly items = this.lista.asReadonly();\n  readonly total = computed(() => this.lista().reduce((suma, p) => suma + p.precio, 0));\n\n  agregar(p: Producto) {\n    this.lista.update((lista) => [...lista, p]);\n  }\n}"
        },
        {
          "name": "carrito.spec.ts",
          "code": "import { TestBed } from '@angular/core/testing';\nimport { Carrito } from './carrito';\n\ndescribe('Carrito', () => {\n  it('empieza vacío', () => {\n    const carrito = TestBed.inject(Carrito);\n    expect(carrito.items()).toEqual([]);\n  });\n});"
        }
      ],
      "active": "carrito.spec.ts",
      "highlight": [
        5,
        6
      ],
      "output": {
        "cmd": "ng test --watch=false --reporters=verbose",
        "lines": [
          " ✓  mi-primera-app  src/app/carrito.spec.ts > Carrito > empieza vacío 15ms",
          "",
          " Test Files  1 passed (1)",
          "      Tests  1 passed (1)"
        ]
      }
    },
    {
      "caption": "Líneas 10 a 14: una segunda prueba agrega un pan de bono y revisa la lista con toEqual. Ahora pasan 2.",
      "files": [
        {
          "name": "carrito.ts",
          "code": "import { computed, Injectable, signal } from '@angular/core';\n\nexport interface Producto {\n  nombre: string;\n  precio: number;\n}\n\n@Injectable({ providedIn: 'root' })\nexport class Carrito {\n  private readonly lista = signal<Producto[]>([]);\n  readonly items = this.lista.asReadonly();\n  readonly total = computed(() => this.lista().reduce((suma, p) => suma + p.precio, 0));\n\n  agregar(p: Producto) {\n    this.lista.update((lista) => [...lista, p]);\n  }\n}"
        },
        {
          "name": "carrito.spec.ts",
          "code": "import { TestBed } from '@angular/core/testing';\nimport { Carrito } from './carrito';\n\ndescribe('Carrito', () => {\n  it('empieza vacío', () => {\n    const carrito = TestBed.inject(Carrito);\n    expect(carrito.items()).toEqual([]);\n  });\n\n  it('agregar guarda el producto', () => {\n    const carrito = TestBed.inject(Carrito);\n    carrito.agregar({ nombre: 'Pan de bono', precio: 2500 });\n    expect(carrito.items()).toEqual([{ nombre: 'Pan de bono', precio: 2500 }]);\n  });\n});"
        }
      ],
      "active": "carrito.spec.ts",
      "output": {
        "cmd": "ng test --watch=false --reporters=verbose",
        "lines": [
          " ✓  mi-primera-app  src/app/carrito.spec.ts > Carrito > empieza vacío 51ms",
          " ✓  mi-primera-app  src/app/carrito.spec.ts > Carrito > agregar guarda el producto 13ms",
          "",
          " Test Files  1 passed (1)",
          "      Tests  2 passed (2)"
        ]
      }
    },
    {
      "caption": "El carrito se pide una vez, en beforeEach (corre antes de cada it). La segunda prueba encuentra un carrito nuevo y vacío.",
      "files": [
        {
          "name": "carrito.ts",
          "code": "import { computed, Injectable, signal } from '@angular/core';\n\nexport interface Producto {\n  nombre: string;\n  precio: number;\n}\n\n@Injectable({ providedIn: 'root' })\nexport class Carrito {\n  private readonly lista = signal<Producto[]>([]);\n  readonly items = this.lista.asReadonly();\n  readonly total = computed(() => this.lista().reduce((suma, p) => suma + p.precio, 0));\n\n  agregar(p: Producto) {\n    this.lista.update((lista) => [...lista, p]);\n  }\n}"
        },
        {
          "name": "carrito.spec.ts",
          "code": "import { TestBed } from '@angular/core/testing';\nimport { Carrito } from './carrito';\n\ndescribe('Carrito', () => {\n  let carrito: Carrito;\n\n  beforeEach(() => {\n    carrito = TestBed.inject(Carrito);\n  });\n\n  it('agregar guarda el producto', () => {\n    carrito.agregar({ nombre: 'Pan de bono', precio: 2500 });\n    expect(carrito.items()).toEqual([{ nombre: 'Pan de bono', precio: 2500 }]);\n  });\n\n  it('la prueba siguiente empieza con un carrito nuevo', () => {\n    expect(carrito.items()).toEqual([]);\n  });\n});"
        }
      ],
      "active": "carrito.spec.ts",
      "output": {
        "cmd": "ng test --watch=false --reporters=verbose",
        "lines": [
          " ✓  mi-primera-app  src/app/carrito.spec.ts > Carrito > agregar guarda el producto 127ms",
          " ✓  mi-primera-app  src/app/carrito.spec.ts > Carrito > la prueba siguiente empieza con un carrito nuevo 30ms",
          "",
          " Test Files  1 passed (1)",
          "      Tests  2 passed (2)"
        ]
      }
    }
  ]
};

export const A22_FIXTURE: LiveCodeConfig = {
  "title": "ComponentFixture y whenStable: probar un componente",
  "steps": [
    {
      "caption": "El componente que se va a probar: un botón que agrega un pan de bono al carrito. Al abrir, la página dice Total: 0.",
      "files": [
        {
          "name": "carrito.ts",
          "code": "import { computed, Injectable, signal } from '@angular/core';\n\nexport interface Producto {\n  nombre: string;\n  precio: number;\n}\n\n@Injectable({ providedIn: 'root' })\nexport class Carrito {\n  private readonly lista = signal<Producto[]>([]);\n  readonly items = this.lista.asReadonly();\n  readonly total = computed(() => this.lista().reduce((suma, p) => suma + p.precio, 0));\n\n  agregar(p: Producto) {\n    this.lista.update((lista) => [...lista, p]);\n  }\n}"
        },
        {
          "name": "app.ts",
          "code": "import { Component, inject } from '@angular/core';\nimport { Carrito } from './carrito';\n\n@Component({\n  selector: 'app-root',\n  templateUrl: './app.html',\n})\nexport class App {\n  carrito = inject(Carrito);\n}"
        },
        {
          "name": "app.html",
          "code": "<button (click)=\"carrito.agregar({ nombre: 'Pan de bono', precio: 2500 })\">Agregar pan de bono</button>\n<p>Productos: {{ carrito.items().length }}</p>\n<p>Total: {{ carrito.total() }}</p>"
        }
      ],
      "active": "app.html",
      "highlight": [
        0,
        2
      ],
      "preview": "<span class=\"cv-btn-falso\">Agregar pan de bono</span><p>Productos: 0</p><p>Total: 0</p>"
    },
    {
      "caption": "createComponent crea el componente; whenStable espera a que se pinte; nativeElement es su HTML. La prueba encuentra Total: 0.",
      "files": [
        {
          "name": "carrito.ts",
          "code": "import { computed, Injectable, signal } from '@angular/core';\n\nexport interface Producto {\n  nombre: string;\n  precio: number;\n}\n\n@Injectable({ providedIn: 'root' })\nexport class Carrito {\n  private readonly lista = signal<Producto[]>([]);\n  readonly items = this.lista.asReadonly();\n  readonly total = computed(() => this.lista().reduce((suma, p) => suma + p.precio, 0));\n\n  agregar(p: Producto) {\n    this.lista.update((lista) => [...lista, p]);\n  }\n}"
        },
        {
          "name": "app.ts",
          "code": "import { Component, inject } from '@angular/core';\nimport { Carrito } from './carrito';\n\n@Component({\n  selector: 'app-root',\n  templateUrl: './app.html',\n})\nexport class App {\n  carrito = inject(Carrito);\n}"
        },
        {
          "name": "app.html",
          "code": "<button (click)=\"carrito.agregar({ nombre: 'Pan de bono', precio: 2500 })\">Agregar pan de bono</button>\n<p>Productos: {{ carrito.items().length }}</p>\n<p>Total: {{ carrito.total() }}</p>"
        },
        {
          "name": "app.spec.ts",
          "code": "import { TestBed } from '@angular/core/testing';\nimport { App } from './app';\n\ndescribe('App', () => {\n  it('muestra el total en 0', async () => {\n    const fixture = TestBed.createComponent(App);\n    await fixture.whenStable();\n    const pagina = fixture.nativeElement as HTMLElement;\n    expect(pagina.textContent).toContain('Total: 0');\n  });\n});"
        }
      ],
      "active": "app.spec.ts",
      "highlight": [
        5,
        6,
        7
      ],
      "output": {
        "cmd": "ng test --watch=false --reporters=verbose",
        "lines": [
          " ✓  mi-primera-app  src/app/app.spec.ts > App > muestra el total en 0 241ms",
          "",
          " Test Files  1 passed (1)",
          "      Tests  1 passed (1)"
        ]
      }
    },
    {
      "caption": "Líneas 9 y 10: la prueba toca el botón con click() y vuelve a esperar. Ahora revisa Total: 2500, y pasa.",
      "files": [
        {
          "name": "carrito.ts",
          "code": "import { computed, Injectable, signal } from '@angular/core';\n\nexport interface Producto {\n  nombre: string;\n  precio: number;\n}\n\n@Injectable({ providedIn: 'root' })\nexport class Carrito {\n  private readonly lista = signal<Producto[]>([]);\n  readonly items = this.lista.asReadonly();\n  readonly total = computed(() => this.lista().reduce((suma, p) => suma + p.precio, 0));\n\n  agregar(p: Producto) {\n    this.lista.update((lista) => [...lista, p]);\n  }\n}"
        },
        {
          "name": "app.ts",
          "code": "import { Component, inject } from '@angular/core';\nimport { Carrito } from './carrito';\n\n@Component({\n  selector: 'app-root',\n  templateUrl: './app.html',\n})\nexport class App {\n  carrito = inject(Carrito);\n}"
        },
        {
          "name": "app.html",
          "code": "<button (click)=\"carrito.agregar({ nombre: 'Pan de bono', precio: 2500 })\">Agregar pan de bono</button>\n<p>Productos: {{ carrito.items().length }}</p>\n<p>Total: {{ carrito.total() }}</p>"
        },
        {
          "name": "app.spec.ts",
          "code": "import { TestBed } from '@angular/core/testing';\nimport { App } from './app';\n\ndescribe('App', () => {\n  it('al tocar el botón el total sube a 2500', async () => {\n    const fixture = TestBed.createComponent(App);\n    await fixture.whenStable();\n    const pagina = fixture.nativeElement as HTMLElement;\n    pagina.querySelector('button')!.click();\n    await fixture.whenStable();\n    expect(pagina.textContent).toContain('Total: 2500');\n  });\n});"
        }
      ],
      "active": "app.spec.ts",
      "output": {
        "cmd": "ng test --watch=false --reporters=verbose",
        "lines": [
          " ✓  mi-primera-app  src/app/app.spec.ts > App > al tocar el botón el total sube a 2500 178ms",
          "",
          " Test Files  1 passed (1)",
          "      Tests  1 passed (1)"
        ]
      }
    }
  ]
};

export const A22_TESTING_LIBRARY: LiveCodeConfig = {
  "title": "Angular Testing Library: probar como lo usa una persona",
  "steps": [
    {
      "caption": "render(App) crea el componente y espera a que se pinte. screen.getByText busca el texto «Total: 0» como lo leería una persona.",
      "files": [
        {
          "name": "carrito.ts",
          "code": "import { computed, Injectable, signal } from '@angular/core';\n\nexport interface Producto {\n  nombre: string;\n  precio: number;\n}\n\n@Injectable({ providedIn: 'root' })\nexport class Carrito {\n  private readonly lista = signal<Producto[]>([]);\n  readonly items = this.lista.asReadonly();\n  readonly total = computed(() => this.lista().reduce((suma, p) => suma + p.precio, 0));\n\n  agregar(p: Producto) {\n    this.lista.update((lista) => [...lista, p]);\n  }\n}"
        },
        {
          "name": "app.ts",
          "code": "import { Component, inject } from '@angular/core';\nimport { Carrito } from './carrito';\n\n@Component({\n  selector: 'app-root',\n  templateUrl: './app.html',\n})\nexport class App {\n  carrito = inject(Carrito);\n}"
        },
        {
          "name": "app.html",
          "code": "<button (click)=\"carrito.agregar({ nombre: 'Pan de bono', precio: 2500 })\">Agregar pan de bono</button>\n<p>Productos: {{ carrito.items().length }}</p>\n<p>Total: {{ carrito.total() }}</p>"
        },
        {
          "name": "app.spec.ts",
          "code": "import { render, screen } from '@testing-library/angular';\nimport { App } from './app';\n\ndescribe('App con Testing Library', () => {\n  it('muestra el total en 0', async () => {\n    await render(App);\n    expect(screen.getByText('Total: 0')).toBeTruthy();\n  });\n});"
        }
      ],
      "active": "app.spec.ts",
      "highlight": [
        5,
        6
      ],
      "output": {
        "cmd": "ng test --watch=false --reporters=verbose",
        "lines": [
          " ✓  mi-primera-app  src/app/app.spec.ts > App con Testing Library > muestra el total en 0 147ms",
          "",
          " Test Files  1 passed (1)",
          "      Tests  1 passed (1)"
        ]
      }
    },
    {
      "caption": "Línea 7: getByRole busca «el botón que dice Agregar pan de bono» y fireEvent.click lo toca. Línea 8: findByText espera el Total: 2500.",
      "files": [
        {
          "name": "carrito.ts",
          "code": "import { computed, Injectable, signal } from '@angular/core';\n\nexport interface Producto {\n  nombre: string;\n  precio: number;\n}\n\n@Injectable({ providedIn: 'root' })\nexport class Carrito {\n  private readonly lista = signal<Producto[]>([]);\n  readonly items = this.lista.asReadonly();\n  readonly total = computed(() => this.lista().reduce((suma, p) => suma + p.precio, 0));\n\n  agregar(p: Producto) {\n    this.lista.update((lista) => [...lista, p]);\n  }\n}"
        },
        {
          "name": "app.ts",
          "code": "import { Component, inject } from '@angular/core';\nimport { Carrito } from './carrito';\n\n@Component({\n  selector: 'app-root',\n  templateUrl: './app.html',\n})\nexport class App {\n  carrito = inject(Carrito);\n}"
        },
        {
          "name": "app.html",
          "code": "<button (click)=\"carrito.agregar({ nombre: 'Pan de bono', precio: 2500 })\">Agregar pan de bono</button>\n<p>Productos: {{ carrito.items().length }}</p>\n<p>Total: {{ carrito.total() }}</p>"
        },
        {
          "name": "app.spec.ts",
          "code": "import { fireEvent, render, screen } from '@testing-library/angular';\nimport { App } from './app';\n\ndescribe('App con Testing Library', () => {\n  it('agrega un pan de bono', async () => {\n    await render(App);\n    fireEvent.click(screen.getByRole('button', { name: 'Agregar pan de bono' }));\n    expect(await screen.findByText('Total: 2500')).toBeTruthy();\n  });\n});"
        }
      ],
      "active": "app.spec.ts",
      "output": {
        "cmd": "ng test --watch=false --reporters=verbose",
        "lines": [
          " ✓  mi-primera-app  src/app/app.spec.ts > App con Testing Library > agrega un pan de bono 1152ms",
          "",
          " Test Files  1 passed (1)",
          "      Tests  1 passed (1)"
        ]
      }
    },
    {
      "caption": "Línea 7: el nombre pasa a «Agregar pan». Falla: no hay un botón con ese nombre exacto. Debajo, la librería lista el que sí hay.",
      "files": [
        {
          "name": "carrito.ts",
          "code": "import { computed, Injectable, signal } from '@angular/core';\n\nexport interface Producto {\n  nombre: string;\n  precio: number;\n}\n\n@Injectable({ providedIn: 'root' })\nexport class Carrito {\n  private readonly lista = signal<Producto[]>([]);\n  readonly items = this.lista.asReadonly();\n  readonly total = computed(() => this.lista().reduce((suma, p) => suma + p.precio, 0));\n\n  agregar(p: Producto) {\n    this.lista.update((lista) => [...lista, p]);\n  }\n}"
        },
        {
          "name": "app.ts",
          "code": "import { Component, inject } from '@angular/core';\nimport { Carrito } from './carrito';\n\n@Component({\n  selector: 'app-root',\n  templateUrl: './app.html',\n})\nexport class App {\n  carrito = inject(Carrito);\n}"
        },
        {
          "name": "app.html",
          "code": "<button (click)=\"carrito.agregar({ nombre: 'Pan de bono', precio: 2500 })\">Agregar pan de bono</button>\n<p>Productos: {{ carrito.items().length }}</p>\n<p>Total: {{ carrito.total() }}</p>"
        },
        {
          "name": "app.spec.ts",
          "code": "import { fireEvent, render, screen } from '@testing-library/angular';\nimport { App } from './app';\n\ndescribe('App con Testing Library', () => {\n  it('agrega un pan de bono', async () => {\n    await render(App);\n    fireEvent.click(screen.getByRole('button', { name: 'Agregar pan' }));\n    expect(await screen.findByText('Total: 2500')).toBeTruthy();\n  });\n});"
        }
      ],
      "active": "app.spec.ts",
      "output": {
        "cmd": "ng test --watch=false",
        "lines": [
          " FAIL   mi-primera-app  src/app/app.spec.ts > App con Testing Library > agrega un pan de bono",
          "TestingLibraryElementError: Unable to find an accessible element with the role \"button\" and name \"Agregar pan\"",
          "",
          "  button:",
          "",
          "  Name \"Agregar pan de bono\":",
          "",
          " Test Files  1 failed (1)",
          "      Tests  1 failed (1)"
        ]
      }
    }
  ]
};

export const A22_SIGNALS: LiveCodeConfig = {
  "title": "Probar signals y computed",
  "steps": [
    {
      "caption": "total() es un computed: se lee llamándolo, igual que en la aplicación. Después de agregar un pan de bono ya vale 2500.",
      "files": [
        {
          "name": "carrito.ts",
          "code": "import { computed, Injectable, signal } from '@angular/core';\n\nexport interface Producto {\n  nombre: string;\n  precio: number;\n}\n\n@Injectable({ providedIn: 'root' })\nexport class Carrito {\n  private readonly lista = signal<Producto[]>([]);\n  readonly items = this.lista.asReadonly();\n  readonly total = computed(() => this.lista().reduce((suma, p) => suma + p.precio, 0));\n\n  agregar(p: Producto) {\n    this.lista.update((lista) => [...lista, p]);\n  }\n}"
        },
        {
          "name": "carrito.spec.ts",
          "code": "import { TestBed } from '@angular/core/testing';\nimport { Carrito } from './carrito';\n\ndescribe('Carrito', () => {\n  it('el total (computed) sigue a los productos', () => {\n    const carrito = TestBed.inject(Carrito);\n    carrito.agregar({ nombre: 'Pan de bono', precio: 2500 });\n    expect(carrito.total()).toBe(2500);\n  });\n});"
        }
      ],
      "active": "carrito.spec.ts",
      "highlight": [
        6,
        7
      ],
      "output": {
        "cmd": "ng test --watch=false --reporters=verbose",
        "lines": [
          " ✓  mi-primera-app  src/app/carrito.spec.ts > Carrito > el total (computed) sigue a los productos 56ms",
          "",
          " Test Files  1 passed (1)",
          "      Tests  1 passed (1)"
        ]
      }
    },
    {
      "caption": "Líneas 9 y 10: se agrega una almojábana y el total ya es 4700. No hay que esperar nada.",
      "files": [
        {
          "name": "carrito.ts",
          "code": "import { computed, Injectable, signal } from '@angular/core';\n\nexport interface Producto {\n  nombre: string;\n  precio: number;\n}\n\n@Injectable({ providedIn: 'root' })\nexport class Carrito {\n  private readonly lista = signal<Producto[]>([]);\n  readonly items = this.lista.asReadonly();\n  readonly total = computed(() => this.lista().reduce((suma, p) => suma + p.precio, 0));\n\n  agregar(p: Producto) {\n    this.lista.update((lista) => [...lista, p]);\n  }\n}"
        },
        {
          "name": "carrito.spec.ts",
          "code": "import { TestBed } from '@angular/core/testing';\nimport { Carrito } from './carrito';\n\ndescribe('Carrito', () => {\n  it('el total (computed) sigue a los productos', () => {\n    const carrito = TestBed.inject(Carrito);\n    carrito.agregar({ nombre: 'Pan de bono', precio: 2500 });\n    expect(carrito.total()).toBe(2500);\n    carrito.agregar({ nombre: 'Almojábana', precio: 2200 });\n    expect(carrito.total()).toBe(4700);\n  });\n});"
        }
      ],
      "active": "carrito.spec.ts",
      "output": {
        "cmd": "ng test --watch=false --reporters=verbose",
        "lines": [
          " ✓  mi-primera-app  src/app/carrito.spec.ts > Carrito > el total (computed) sigue a los productos 116ms",
          "",
          " Test Files  1 passed (1)",
          "      Tests  1 passed (1)"
        ]
      }
    },
    {
      "caption": "Otro archivo: un signal y un computed sueltos, sin TestBed ni servicio. cantidad.set(5) y doble() ya da 10.",
      "files": [
        {
          "name": "carrito.ts",
          "code": "import { computed, Injectable, signal } from '@angular/core';\n\nexport interface Producto {\n  nombre: string;\n  precio: number;\n}\n\n@Injectable({ providedIn: 'root' })\nexport class Carrito {\n  private readonly lista = signal<Producto[]>([]);\n  readonly items = this.lista.asReadonly();\n  readonly total = computed(() => this.lista().reduce((suma, p) => suma + p.precio, 0));\n\n  agregar(p: Producto) {\n    this.lista.update((lista) => [...lista, p]);\n  }\n}"
        },
        {
          "name": "carrito.spec.ts",
          "code": "import { TestBed } from '@angular/core/testing';\nimport { Carrito } from './carrito';\n\ndescribe('Carrito', () => {\n  it('el total (computed) sigue a los productos', () => {\n    const carrito = TestBed.inject(Carrito);\n    carrito.agregar({ nombre: 'Pan de bono', precio: 2500 });\n    expect(carrito.total()).toBe(2500);\n    carrito.agregar({ nombre: 'Almojábana', precio: 2200 });\n    expect(carrito.total()).toBe(4700);\n  });\n});"
        },
        {
          "name": "doble.spec.ts",
          "code": "import { computed, signal } from '@angular/core';\n\ndescribe('signal y computed', () => {\n  it('el computed se recalcula solo', () => {\n    const cantidad = signal(1);\n    const doble = computed(() => cantidad() * 2);\n    cantidad.set(5);\n    expect(doble()).toBe(10);\n  });\n});"
        }
      ],
      "active": "doble.spec.ts",
      "highlight": [
        4,
        5,
        6,
        7
      ],
      "output": {
        "cmd": "ng test --watch=false --reporters=verbose",
        "lines": [
          " ✓  mi-primera-app  src/app/doble.spec.ts > signal y computed > el computed se recalcula solo 6ms",
          "",
          " Test Files  1 passed (1)",
          "      Tests  1 passed (1)"
        ]
      }
    }
  ]
};

export const A22_HTTP: LiveCodeConfig = {
  "title": "Probar HTTP con HttpTestingController",
  "steps": [
    {
      "caption": "provideHttpClientTesting cambia el servidor por uno de mentira. expectOne busca la petición y flush la responde con una mantecada.",
      "files": [
        {
          "name": "catalogo.ts",
          "code": "import { inject, Injectable } from '@angular/core';\nimport { HttpClient } from '@angular/common/http';\n\nexport interface Producto {\n  nombre: string;\n  precio: number;\n}\n\n@Injectable({ providedIn: 'root' })\nexport class Catalogo {\n  private http = inject(HttpClient);\n\n  productos() {\n    return this.http.get<Producto[]>('/api/productos');\n  }\n}"
        },
        {
          "name": "catalogo.spec.ts",
          "code": "import { TestBed } from '@angular/core/testing';\nimport { provideHttpClient } from '@angular/common/http';\nimport { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';\nimport { Catalogo, Producto } from './catalogo';\n\ndescribe('Catalogo', () => {\n  it('pide /api/productos y entrega lo que responde el servidor', () => {\n    TestBed.configureTestingModule({\n      providers: [provideHttpClient(), provideHttpClientTesting()],\n    });\n    const http = TestBed.inject(HttpTestingController);\n    let recibidos: Producto[] = [];\n    TestBed.inject(Catalogo).productos().subscribe((lista) => (recibidos = lista));\n    http.expectOne('/api/productos').flush([{ nombre: 'Mantecada', precio: 3000 }]);\n    expect(recibidos).toEqual([{ nombre: 'Mantecada', precio: 3000 }]);\n  });\n});"
        }
      ],
      "active": "catalogo.spec.ts",
      "highlight": [
        8,
        13,
        14
      ],
      "output": {
        "cmd": "ng test --watch=false --reporters=verbose",
        "lines": [
          " ✓  mi-primera-app  src/app/catalogo.spec.ts > Catalogo > pide /api/productos y entrega lo que responde el servidor 46ms",
          "",
          " Test Files  1 passed (1)",
          "      Tests  1 passed (1)"
        ]
      }
    },
    {
      "caption": "La preparación pasa a beforeEach, y afterEach llama verify() después de cada prueba. La prueba sigue pasando.",
      "files": [
        {
          "name": "catalogo.ts",
          "code": "import { inject, Injectable } from '@angular/core';\nimport { HttpClient } from '@angular/common/http';\n\nexport interface Producto {\n  nombre: string;\n  precio: number;\n}\n\n@Injectable({ providedIn: 'root' })\nexport class Catalogo {\n  private http = inject(HttpClient);\n\n  productos() {\n    return this.http.get<Producto[]>('/api/productos');\n  }\n}"
        },
        {
          "name": "catalogo.spec.ts",
          "code": "import { TestBed } from '@angular/core/testing';\nimport { provideHttpClient } from '@angular/common/http';\nimport { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';\nimport { Catalogo, Producto } from './catalogo';\n\ndescribe('Catalogo', () => {\n  let http: HttpTestingController;\n\n  beforeEach(() => {\n    TestBed.configureTestingModule({\n      providers: [provideHttpClient(), provideHttpClientTesting()],\n    });\n    http = TestBed.inject(HttpTestingController);\n  });\n\n  afterEach(() => http.verify());\n\n  it('pide /api/productos y entrega lo que responde el servidor', () => {\n    let recibidos: Producto[] = [];\n    TestBed.inject(Catalogo).productos().subscribe((lista) => (recibidos = lista));\n    http.expectOne('/api/productos').flush([{ nombre: 'Mantecada', precio: 3000 }]);\n    expect(recibidos).toEqual([{ nombre: 'Mantecada', precio: 3000 }]);\n  });\n});"
        }
      ],
      "active": "catalogo.spec.ts",
      "output": {
        "cmd": "ng test --watch=false --reporters=verbose",
        "lines": [
          " ✓  mi-primera-app  src/app/catalogo.spec.ts > Catalogo > pide /api/productos y entrega lo que responde el servidor 169ms",
          "",
          " Test Files  1 passed (1)",
          "      Tests  1 passed (1)"
        ]
      }
    },
    {
      "caption": "Líneas 25 a 27: una prueba pide los productos y no responde. verify() la hace fallar: quedó un GET /api/productos abierto.",
      "files": [
        {
          "name": "catalogo.ts",
          "code": "import { inject, Injectable } from '@angular/core';\nimport { HttpClient } from '@angular/common/http';\n\nexport interface Producto {\n  nombre: string;\n  precio: number;\n}\n\n@Injectable({ providedIn: 'root' })\nexport class Catalogo {\n  private http = inject(HttpClient);\n\n  productos() {\n    return this.http.get<Producto[]>('/api/productos');\n  }\n}"
        },
        {
          "name": "catalogo.spec.ts",
          "code": "import { TestBed } from '@angular/core/testing';\nimport { provideHttpClient } from '@angular/common/http';\nimport { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';\nimport { Catalogo, Producto } from './catalogo';\n\ndescribe('Catalogo', () => {\n  let http: HttpTestingController;\n\n  beforeEach(() => {\n    TestBed.configureTestingModule({\n      providers: [provideHttpClient(), provideHttpClientTesting()],\n    });\n    http = TestBed.inject(HttpTestingController);\n  });\n\n  afterEach(() => http.verify());\n\n  it('pide /api/productos y entrega lo que responde el servidor', () => {\n    let recibidos: Producto[] = [];\n    TestBed.inject(Catalogo).productos().subscribe((lista) => (recibidos = lista));\n    http.expectOne('/api/productos').flush([{ nombre: 'Mantecada', precio: 3000 }]);\n    expect(recibidos).toEqual([{ nombre: 'Mantecada', precio: 3000 }]);\n  });\n\n  it('olvida responder la petición', () => {\n    TestBed.inject(Catalogo).productos().subscribe();\n  });\n});"
        }
      ],
      "active": "catalogo.spec.ts",
      "output": {
        "cmd": "ng test --watch=false",
        "lines": [
          " FAIL   mi-primera-app  src/app/catalogo.spec.ts > Catalogo > olvida responder la petición",
          "Error: Expected no open requests, found 1: GET /api/productos",
          "",
          " Test Files  1 failed (1)",
          "      Tests  1 failed | 1 passed (2)"
        ]
      }
    }
  ]
};

export const A22_HTTP_RESOURCE: LiveCodeConfig = {
  "title": "Probar httpResource",
  "steps": [
    {
      "caption": "TestBed.tick() hace que el httpResource envíe la petición; flush la responde y whenStable espera. value() ya tiene la lista.",
      "files": [
        {
          "name": "productos.ts",
          "code": "import { Injectable } from '@angular/core';\nimport { httpResource } from '@angular/common/http';\n\nexport interface Producto {\n  nombre: string;\n  precio: number;\n}\n\n@Injectable({ providedIn: 'root' })\nexport class Productos {\n  lista = httpResource<Producto[]>(() => '/api/productos');\n}"
        },
        {
          "name": "productos.spec.ts",
          "code": "import { ApplicationRef } from '@angular/core';\nimport { TestBed } from '@angular/core/testing';\nimport { provideHttpClient } from '@angular/common/http';\nimport { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';\nimport { Productos } from './productos';\n\ndescribe('Productos', () => {\n  it('httpResource guarda la respuesta en value()', async () => {\n    TestBed.configureTestingModule({\n      providers: [provideHttpClient(), provideHttpClientTesting()],\n    });\n    const http = TestBed.inject(HttpTestingController);\n    const productos = TestBed.inject(Productos);\n    TestBed.tick();\n    http.expectOne('/api/productos').flush([{ nombre: 'Mantecada', precio: 3000 }]);\n    await TestBed.inject(ApplicationRef).whenStable();\n    expect(productos.lista.value()).toEqual([{ nombre: 'Mantecada', precio: 3000 }]);\n  });\n});"
        }
      ],
      "active": "productos.spec.ts",
      "highlight": [
        7,
        13,
        14,
        15,
        16
      ],
      "output": {
        "cmd": "ng test --watch=false --reporters=verbose",
        "lines": [
          " ✓  mi-primera-app  src/app/productos.spec.ts > Productos > httpResource guarda la respuesta en value() 76ms",
          "",
          " Test Files  1 passed (1)",
          "      Tests  1 passed (1)"
        ]
      }
    },
    {
      "caption": "Línea 15: justo después de tick(), isLoading() es true: la petición salió y todavía no hay respuesta. Pasa.",
      "files": [
        {
          "name": "productos.ts",
          "code": "import { Injectable } from '@angular/core';\nimport { httpResource } from '@angular/common/http';\n\nexport interface Producto {\n  nombre: string;\n  precio: number;\n}\n\n@Injectable({ providedIn: 'root' })\nexport class Productos {\n  lista = httpResource<Producto[]>(() => '/api/productos');\n}"
        },
        {
          "name": "productos.spec.ts",
          "code": "import { ApplicationRef } from '@angular/core';\nimport { TestBed } from '@angular/core/testing';\nimport { provideHttpClient } from '@angular/common/http';\nimport { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';\nimport { Productos } from './productos';\n\ndescribe('Productos', () => {\n  it('httpResource guarda la respuesta en value()', async () => {\n    TestBed.configureTestingModule({\n      providers: [provideHttpClient(), provideHttpClientTesting()],\n    });\n    const http = TestBed.inject(HttpTestingController);\n    const productos = TestBed.inject(Productos);\n    TestBed.tick();\n    expect(productos.lista.isLoading()).toBe(true);\n    http.expectOne('/api/productos').flush([{ nombre: 'Mantecada', precio: 3000 }]);\n    await TestBed.inject(ApplicationRef).whenStable();\n    expect(productos.lista.value()).toEqual([{ nombre: 'Mantecada', precio: 3000 }]);\n  });\n});"
        }
      ],
      "active": "productos.spec.ts",
      "output": {
        "cmd": "ng test --watch=false --reporters=verbose",
        "lines": [
          " ✓  mi-primera-app  src/app/productos.spec.ts > Productos > httpResource guarda la respuesta en value() 85ms",
          "",
          " Test Files  1 passed (1)",
          "      Tests  1 passed (1)"
        ]
      }
    },
    {
      "caption": "Sin la línea TestBed.tick(), falla en expectOne: el recurso todavía no había pedido nada (\"found none\").",
      "files": [
        {
          "name": "productos.ts",
          "code": "import { Injectable } from '@angular/core';\nimport { httpResource } from '@angular/common/http';\n\nexport interface Producto {\n  nombre: string;\n  precio: number;\n}\n\n@Injectable({ providedIn: 'root' })\nexport class Productos {\n  lista = httpResource<Producto[]>(() => '/api/productos');\n}"
        },
        {
          "name": "productos.spec.ts",
          "code": "import { ApplicationRef } from '@angular/core';\nimport { TestBed } from '@angular/core/testing';\nimport { provideHttpClient } from '@angular/common/http';\nimport { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';\nimport { Productos } from './productos';\n\ndescribe('Productos', () => {\n  it('httpResource guarda la respuesta en value()', async () => {\n    TestBed.configureTestingModule({\n      providers: [provideHttpClient(), provideHttpClientTesting()],\n    });\n    const http = TestBed.inject(HttpTestingController);\n    const productos = TestBed.inject(Productos);\n    http.expectOne('/api/productos').flush([{ nombre: 'Mantecada', precio: 3000 }]);\n    await TestBed.inject(ApplicationRef).whenStable();\n    expect(productos.lista.value()).toEqual([{ nombre: 'Mantecada', precio: 3000 }]);\n  });\n});"
        }
      ],
      "active": "productos.spec.ts",
      "highlight": [
        13
      ],
      "output": {
        "cmd": "ng test --watch=false",
        "lines": [
          " FAIL   mi-primera-app  src/app/productos.spec.ts > Productos > httpResource guarda la respuesta en value()",
          "Error: Expected one matching request for criteria \"Match URL: /api/productos\", found none.",
          "",
          " Test Files  1 failed (1)",
          "      Tests  1 failed (1)"
        ]
      }
    }
  ]
};

export const A22_SIN_WHENSTABLE: LiveCodeConfig = {
  "title": "El error de revisar antes de whenStable",
  "steps": [
    {
      "caption": "La prueba del tema 4 completa: clic, await fixture.whenStable() y revisión. Pasa.",
      "files": [
        {
          "name": "carrito.ts",
          "code": "import { computed, Injectable, signal } from '@angular/core';\n\nexport interface Producto {\n  nombre: string;\n  precio: number;\n}\n\n@Injectable({ providedIn: 'root' })\nexport class Carrito {\n  private readonly lista = signal<Producto[]>([]);\n  readonly items = this.lista.asReadonly();\n  readonly total = computed(() => this.lista().reduce((suma, p) => suma + p.precio, 0));\n\n  agregar(p: Producto) {\n    this.lista.update((lista) => [...lista, p]);\n  }\n}"
        },
        {
          "name": "app.ts",
          "code": "import { Component, inject } from '@angular/core';\nimport { Carrito } from './carrito';\n\n@Component({\n  selector: 'app-root',\n  templateUrl: './app.html',\n})\nexport class App {\n  carrito = inject(Carrito);\n}"
        },
        {
          "name": "app.html",
          "code": "<button (click)=\"carrito.agregar({ nombre: 'Pan de bono', precio: 2500 })\">Agregar pan de bono</button>\n<p>Productos: {{ carrito.items().length }}</p>\n<p>Total: {{ carrito.total() }}</p>"
        },
        {
          "name": "app.spec.ts",
          "code": "import { TestBed } from '@angular/core/testing';\nimport { App } from './app';\n\ndescribe('App', () => {\n  it('al tocar el botón el total sube a 2500', async () => {\n    const fixture = TestBed.createComponent(App);\n    await fixture.whenStable();\n    const pagina = fixture.nativeElement as HTMLElement;\n    pagina.querySelector('button')!.click();\n    await fixture.whenStable();\n    expect(pagina.textContent).toContain('Total: 2500');\n  });\n});"
        }
      ],
      "active": "app.spec.ts",
      "highlight": [
        6,
        8,
        9,
        10
      ],
      "output": {
        "cmd": "ng test --watch=false --reporters=verbose",
        "lines": [
          " ✓  mi-primera-app  src/app/app.spec.ts > App > al tocar el botón el total sube a 2500 52ms",
          "",
          " Test Files  1 passed (1)",
          "      Tests  1 passed (1)"
        ]
      }
    },
    {
      "caption": "Se borra el whenStable de después del clic. Falla: Received dice «Total: 0» porque la página todavía no se había pintado.",
      "files": [
        {
          "name": "carrito.ts",
          "code": "import { computed, Injectable, signal } from '@angular/core';\n\nexport interface Producto {\n  nombre: string;\n  precio: number;\n}\n\n@Injectable({ providedIn: 'root' })\nexport class Carrito {\n  private readonly lista = signal<Producto[]>([]);\n  readonly items = this.lista.asReadonly();\n  readonly total = computed(() => this.lista().reduce((suma, p) => suma + p.precio, 0));\n\n  agregar(p: Producto) {\n    this.lista.update((lista) => [...lista, p]);\n  }\n}"
        },
        {
          "name": "app.ts",
          "code": "import { Component, inject } from '@angular/core';\nimport { Carrito } from './carrito';\n\n@Component({\n  selector: 'app-root',\n  templateUrl: './app.html',\n})\nexport class App {\n  carrito = inject(Carrito);\n}"
        },
        {
          "name": "app.html",
          "code": "<button (click)=\"carrito.agregar({ nombre: 'Pan de bono', precio: 2500 })\">Agregar pan de bono</button>\n<p>Productos: {{ carrito.items().length }}</p>\n<p>Total: {{ carrito.total() }}</p>"
        },
        {
          "name": "app.spec.ts",
          "code": "import { TestBed } from '@angular/core/testing';\nimport { App } from './app';\n\ndescribe('App', () => {\n  it('al tocar el botón el total sube a 2500', async () => {\n    const fixture = TestBed.createComponent(App);\n    await fixture.whenStable();\n    const pagina = fixture.nativeElement as HTMLElement;\n    pagina.querySelector('button')!.click();\n    expect(pagina.textContent).toContain('Total: 2500');\n  });\n});"
        }
      ],
      "active": "app.spec.ts",
      "highlight": [
        8
      ],
      "output": {
        "cmd": "ng test --watch=false",
        "lines": [
          " FAIL   mi-primera-app  src/app/app.spec.ts > App > al tocar el botón el total sube a 2500",
          "AssertionError: expected 'Agregar pan de bonoProductos: 0Total:…' to contain 'Total: 2500'",
          "",
          "Expected: \"Total: 2500\"",
          "Received: \"Agregar pan de bonoProductos: 0Total: 0\"",
          "",
          " Test Files  1 failed (1)",
          "      Tests  1 failed (1)"
        ]
      }
    },
    {
      "caption": "Línea 10: vuelve el await fixture.whenStable(). La prueba lee la página ya actualizada y pasa.",
      "files": [
        {
          "name": "carrito.ts",
          "code": "import { computed, Injectable, signal } from '@angular/core';\n\nexport interface Producto {\n  nombre: string;\n  precio: number;\n}\n\n@Injectable({ providedIn: 'root' })\nexport class Carrito {\n  private readonly lista = signal<Producto[]>([]);\n  readonly items = this.lista.asReadonly();\n  readonly total = computed(() => this.lista().reduce((suma, p) => suma + p.precio, 0));\n\n  agregar(p: Producto) {\n    this.lista.update((lista) => [...lista, p]);\n  }\n}"
        },
        {
          "name": "app.ts",
          "code": "import { Component, inject } from '@angular/core';\nimport { Carrito } from './carrito';\n\n@Component({\n  selector: 'app-root',\n  templateUrl: './app.html',\n})\nexport class App {\n  carrito = inject(Carrito);\n}"
        },
        {
          "name": "app.html",
          "code": "<button (click)=\"carrito.agregar({ nombre: 'Pan de bono', precio: 2500 })\">Agregar pan de bono</button>\n<p>Productos: {{ carrito.items().length }}</p>\n<p>Total: {{ carrito.total() }}</p>"
        },
        {
          "name": "app.spec.ts",
          "code": "import { TestBed } from '@angular/core/testing';\nimport { App } from './app';\n\ndescribe('App', () => {\n  it('al tocar el botón el total sube a 2500', async () => {\n    const fixture = TestBed.createComponent(App);\n    await fixture.whenStable();\n    const pagina = fixture.nativeElement as HTMLElement;\n    pagina.querySelector('button')!.click();\n    await fixture.whenStable();\n    expect(pagina.textContent).toContain('Total: 2500');\n  });\n});"
        }
      ],
      "active": "app.spec.ts",
      "output": {
        "cmd": "ng test --watch=false --reporters=verbose",
        "lines": [
          " ✓  mi-primera-app  src/app/app.spec.ts > App > al tocar el botón el total sube a 2500 52ms",
          "",
          " Test Files  1 passed (1)",
          "      Tests  1 passed (1)"
        ]
      }
    }
  ]
};
