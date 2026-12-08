# FitTrack Pro

Aplicación de seguimiento de entrenamientos creada con React y Vite.

## Funcionalidades
- Listado, búsqueda y filtro de entrenamientos (API REST mock).
- Registro, eliminación y marcado de entrenamientos como completados.
- Detalle con ejercicios, repeticiones y calorías (API GraphQL mock).

## Instalación
```bash
npm install
npm run dev
```

## Calidad
```bash
npm run lint            # análisis con ESLint
npm run test:coverage   # Jest, React Testing Library y MSW
npx cypress run         # 4 pruebas E2E (requiere npm run dev en otra terminal)
```

## Estructura de pruebas
- `src/App.test.jsx`: pruebas de componentes y flujos.
- `src/mocks/`: respuestas simuladas con MSW.
- `cypress/e2e/entrenamientos.cy.js`: pruebas E2E.