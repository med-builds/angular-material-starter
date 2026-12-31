import { NgComponentOutlet, NgTemplateOutlet } from '@angular/common';
import { Component, Injector, afterNextRender, computed, inject, resource } from '@angular/core';
import { Router, RouterLink, RouterOutlet, isActive } from '@angular/router';
import { PRESET_PREVIEW, STARTER_PRESET } from '../../core/presets/starter-preset';
import { SESSION_AUTH_CONFIG } from '../../core/auth/config/session-auth-config';
import { appIdentity, brandName } from '../../core/config/app-identity';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, NgComponentOutlet, NgTemplateOutlet],
  templateUrl: './shell.html',
})
export class Shell {
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  protected readonly authPage = isActive('/auth', this.router, {
    paths: 'subset',
    queryParams: 'ignored',
    fragment: 'ignored',
    matrixParams: 'ignored',
  });
  protected readonly identity = appIdentity;
  protected readonly brandName = brandName();
  protected readonly preset = inject(STARTER_PRESET);
  protected readonly preview = inject(PRESET_PREVIEW);
  protected readonly business = computed(() => this.preset() === 'business' && !this.authPage());
  protected readonly containerWidth = computed(() =>
    this.business()
      ? 'max-w-7xl'
      : this.preset() === 'essential' && !this.authPage()
        ? 'max-w-3xl'
        : 'max-w-6xl',
  );
  private readonly accountLoader = inject(SESSION_AUTH_CONFIG)?.loadAccount;
  protected readonly showAccount = computed(() => {
    const preset = this.preset();
    return (
      !!this.accountLoader &&
      !this.authPage() &&
      (preset === 'business' || preset === 'product' || preset === 'intelligence')
    );
  });
  // Load account UI only when a configured preset actually displays it.
  protected readonly account = resource({
    params: () => (this.showAccount() ? this.accountLoader : undefined),
    loader: ({ params: load }) => load(),
  });

  protected focusPage(main: HTMLElement): void {
    if (this.router.currentNavigation()?.previousNavigation) {
      afterNextRender(
        () => {
          (main.querySelector<HTMLElement>('[data-route-focus]') ?? main).focus({
            preventScroll: true,
          });
        },
        { injector: this.injector },
      );
    }
  }
}
