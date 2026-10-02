describe('Hypatia Vocabulary App E2E', () => {
  it('Loads the dashboard and navigates appropriately', () => {
    cy.visit('/');
    cy.url().should('include', '/tabs/dashboard');
    cy.contains('Hypatia').should('exist');
  });
});
