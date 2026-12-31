import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';
import { App } from './app';
import { routes } from './app.routes';
import { provideDesignSystem } from './core/design-system';

describe('Starter', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes), provideDesignSystem()],
    }).compileComponents();
  });

  it('renders the shell and lazy Home page', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    expect(await TestBed.inject(Router).navigateByUrl('/')).toBe(true);
    await fixture.whenStable();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('app-shell mat-toolbar')?.textContent).toContain('Starter');
    expect(
      root.querySelector('app-shell main app-home-page h1.type-headline-md-emphasized')
        ?.textContent,
    ).toContain('Home');
    expect(root.querySelector('mat-form-field input')).not.toBeNull();
    expect(root.querySelector('app-home-page button')?.textContent).toContain('Save');
  });

  it('provides outlined and dynamic form field defaults at the root', () => {
    expect(TestBed.inject(MAT_FORM_FIELD_DEFAULT_OPTIONS)).toEqual({
      appearance: 'outline',
      subscriptSizing: 'dynamic',
    });
  });
});
