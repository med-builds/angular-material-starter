import { TestBed } from '@angular/core/testing';
import { InteractionState, type InteractionKind } from './interaction-state';

describe('InteractionState', () => {
  it.each<InteractionKind>(['loading', 'empty', 'error', 'offline', 'reconnecting'])(
    'announces %s and only shows progress for pending operations',
    async (kind) => {
      const fixture = TestBed.createComponent(InteractionState);
      fixture.componentRef.setInput('kind', kind);
      fixture.componentRef.setInput('title', 'Sample state');
      fixture.componentRef.setInput('description', 'Sample description');
      await fixture.whenStable();
      const host: HTMLElement = fixture.nativeElement;
      const announced = host.querySelector(kind === 'error' ? '[role="alert"]' : '[role="status"]');
      expect(announced?.textContent).toContain('Sample state');
      expect(announced?.textContent).toContain('Sample description');
      expect(!!host.querySelector('[role="progressbar"]')).toBe(
        kind === 'loading' || kind === 'reconnecting',
      );
    },
  );
});
