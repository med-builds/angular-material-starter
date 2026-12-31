import { Component } from '@angular/core';
import { AccountControl } from '../../../../src/app/layout/account/account-control';

@Component({
  selector: 'app-demo-account',
  imports: [AccountControl],
  host: { class: 'block min-w-0' },
  template: `
    <div class="space-y-1">
      <p class="type-label-sm text-right text-on-surface-variant">Demo auth · no real account</p>
      <app-account-control />
    </div>
  `,
})
export class DemoAccount {}
