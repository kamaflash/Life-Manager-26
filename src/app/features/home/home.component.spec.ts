/* eslint-disable @typescript-eslint/no-require-imports */
// Minimal mocks for instantiation in Jest
jest.mock('@angular/core', () => ({ Component: (_meta: unknown) => (target: any) => target }));
jest.mock('@angular/common', () => ({ CommonModule: {} }));
jest.mock('@angular/router', () => ({ RouterModule: {} }));

const { HomeComponent } = require('./home.component');

describe('HomeComponent (smoke)', () => {
  it('can be instantiated', () => {
    const c = new HomeComponent();
    expect(c).toBeTruthy();
  });
});
