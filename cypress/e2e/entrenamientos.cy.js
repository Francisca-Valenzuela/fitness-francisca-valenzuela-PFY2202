describe('FitTrack Pro - Flujos E2E', () => {
  beforeEach(() => {
    cy.visit('http://localhost:5173');
  });

  it('1. Carga y visualiza el listado inicial de entrenamientos desde REST', () => {
    cy.contains('h1', 'Planes de Entrenamiento').should('be.visible');
    cy.contains('Cardio Quemagrasas Express').should('be.visible');
    cy.contains('Fuerza Tren Superior').should('be.visible');
  });

  it('2. Filtra entrenamientos por categoría y búsqueda por texto', () => {
    cy.get('#filtro-categoria').select('HIIT');
    cy.contains('Circuito HIIT Tabata').should('be.visible');
    cy.contains('Cardio Quemagrasas Express').should('not.exist');

    cy.contains('button', 'Limpiar filtros').click();
    cy.contains('Cardio Quemagrasas Express').should('be.visible');
  });

  it('3. Registra un nuevo plan de entrenamiento y actualiza el estado a completado', () => {
    cy.contains('button', 'Nuevo entrenamiento').click();
    cy.get('#ent-titulo').type('Resistencia Core E2E');
    cy.get('#ent-categoria').select('Fuerza');
    cy.get('#ent-duracion').type('35');
    cy.get('#ent-calorias').type('280');
    cy.contains('button', 'Guardar plan').click();

    cy.contains('Resistencia Core E2E').should('be.visible');
    cy.contains('article', 'Resistencia Core E2E')
      .contains('button', 'Completar')
      .click();
    cy.contains('article', 'Resistencia Core E2E')
      .contains('Completado')
      .should('be.visible');
  });

  it('4. Navega al detalle de un entrenamiento y consulta ejercicios y calorías vía GraphQL', () => {
    cy.contains('article', 'Fuerza Tren Superior')
      .contains('a', 'Ver detalle')
      .click();

    cy.url().should('include', '/entrenamiento/2');
    cy.contains('410 kcal').should('be.visible');
    cy.contains('Flexiones de pecho').should('be.visible');
    cy.contains('4 series × 15 reps').should('be.visible');

    cy.contains('a', 'Volver a entrenamientos').click();
    cy.contains('h1', 'Planes de Entrenamiento').should('be.visible');
  });
});