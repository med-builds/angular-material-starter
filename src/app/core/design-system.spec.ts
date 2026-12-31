import { TestBed } from '@angular/core/testing';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';
import { provideDesignSystem } from './design-system';

describe('Material defaults', () => {
  it('provides outlined fields with dynamic subscript sizing', () => {
    TestBed.configureTestingModule({ providers: [provideDesignSystem()] });
    expect(TestBed.inject(MAT_FORM_FIELD_DEFAULT_OPTIONS)).toEqual({
      appearance: 'outline',
      subscriptSizing: 'dynamic',
    });
  });
});
