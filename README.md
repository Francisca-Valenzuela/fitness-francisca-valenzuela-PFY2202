# FitTrack Pro

Aplicación web para registrar y hacer seguimiento de planes de entrenamiento. Proyecto de la Semana 8 de Desarrollo Frontend II (PFY2202).

**Autora:** Francisca Valenzuela

## Funcionalidades

- Listado de entrenamientos con título, duración, categoría y estado.
- Búsqueda por texto y filtro por categoría (Cardio, Fuerza, Flexibilidad, HIIT).
- Registro de nuevos planes y eliminación de los existentes.
- Marcado de entrenamientos como completados o pendientes.
- Detalle con ejercicios, series, repeticiones, nivel y calorías.
- Estados de carga, error (con reintento), sin resultados y página 404.

## Tecnologías

| Área | Herramientas |
|---|---|
| Interfaz | React 19, React Router 7, Tailwind CSS 4 |
| Entorno | Vite 8 |
| APIs simuladas | MSW 2 (REST y GraphQL) |
| Pruebas unitarias y de integración | Jest 30, React Testing Library |
| Pruebas E2E | Cypress 16 |
| Linting | ESLint 10 |

## Instalación y ejecución

Requiere Node.js 22.19 o superior de la rama 22, o 24.11 o superior.

```bash
npm install
npm run dev
```

La aplicación queda disponible en `http://localhost:5173`.

## APIs simuladas

No se necesita un backend. MSW intercepta las peticiones y los datos se guardan en memoria, por lo que los cambios se pierden al recargar la página.

### REST

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/entrenamientos` | Lista los entrenamientos (parámetros opcionales `texto` y `categoria`) |
| POST | `/api/entrenamientos` | Registra un plan |
| PATCH | `/api/entrenamientos/:id/completar` | Alterna el estado completado |
| DELETE | `/api/entrenamientos/:id` | Elimina un plan |

### GraphQL

La consulta `ObtenerDetalleEntrenamiento` se envía a `/graphql` mediante `fetch` y entrega los ejercicios, las repeticiones y las calorías quemadas.

Para probar el estado de error, escribe `error500` en el buscador.

## Rutas

| Ruta | Vista |
|---|---|
| `/` | Listado y registro de entrenamientos |
| `/entrenamiento/:id` | Detalle del entrenamiento |
| Cualquier otra | Página 404 |

## Estructura del proyecto

```
src/
├── components/   # Estados de carga, error y vacío
├── hooks/        # Lógica de consultas REST y GraphQL
├── mocks/        # Handlers y datos de MSW
├── pages/        # Inicio y DetalleEntrenamiento
├── services/     # Clientes REST y GraphQL
├── App.jsx       # Navegación y rutas
└── main.jsx      # Punto de entrada
cypress/e2e/      # Pruebas E2E
```

## Calidad del código

### Linting

```bash
npm run lint
```

### Pruebas unitarias y de integración

```bash
npm run test:coverage
```

- `src/App.test.jsx` (7 pruebas): flujos principales de la aplicación.
- `src/cobertura.test.jsx` (16 pruebas): casos borde y manejo de errores.

Cobertura obtenida (el mínimo exigido es 70%):

| Sentencias | Ramas | Funciones | Líneas |
|---|---|---|---|
| 100% | 100% | 100% | 100% |

La medición excluye `src/main.jsx` y `src/mocks/`.

### Pruebas E2E

Con `npm run dev` activo, en otra terminal:

```bash
npx cypress run     # ejecución en consola
npx cypress open    # interfaz gráfica
```

El archivo `cypress/e2e/entrenamientos.cy.js` contiene 4 pruebas:

1. Carga del listado inicial.
2. Filtro por categoría y limpieza de filtros.
3. Registro de un plan y marcado como completado.
4. Navegación al detalle y regreso al listado.