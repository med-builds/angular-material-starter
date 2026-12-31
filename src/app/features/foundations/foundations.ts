import { Component } from '@angular/core';

@Component({
  selector: 'app-foundations',
  templateUrl: './foundations.html',
})
export class Foundations {
  protected readonly colors = [
    { name: 'Primary', className: 'bg-primary text-on-primary', token: 'primary' },
    {
      name: 'Primary container',
      className: 'bg-primary-container text-on-primary-container',
      token: 'primary-container',
    },
    { name: 'Secondary', className: 'bg-secondary text-on-secondary', token: 'secondary' },
    {
      name: 'Secondary container',
      className: 'bg-secondary-container text-on-secondary-container',
      token: 'secondary-container',
    },
    { name: 'Tertiary', className: 'bg-tertiary text-on-tertiary', token: 'tertiary' },
    {
      name: 'Tertiary container',
      className: 'bg-tertiary-container text-on-tertiary-container',
      token: 'tertiary-container',
    },
    { name: 'Error', className: 'bg-error text-on-error', token: 'error' },
    {
      name: 'Error container',
      className: 'bg-error-container text-on-error-container',
      token: 'error-container',
    },
    { name: 'Surface', className: 'bg-surface text-on-surface', token: 'surface' },
    {
      name: 'Lowest',
      className: 'bg-surface-container-lowest text-on-surface',
      token: 'surface-container-lowest',
    },
    {
      name: 'Low',
      className: 'bg-surface-container-low text-on-surface',
      token: 'surface-container-low',
    },
    {
      name: 'Container',
      className: 'bg-surface-container text-on-surface',
      token: 'surface-container',
    },
    {
      name: 'High',
      className: 'bg-surface-container-high text-on-surface',
      token: 'surface-container-high',
    },
    {
      name: 'Highest',
      className: 'bg-surface-container-highest text-on-surface',
      token: 'surface-container-highest',
    },
  ] as const;
  protected readonly types = [
    'type-display-lg',
    'type-display-md',
    'type-display-sm',
    'type-headline-lg',
    'type-headline-md',
    'type-headline-sm',
    'type-title-lg',
    'type-title-md',
    'type-title-sm',
    'type-body-lg',
    'type-body-md',
    'type-body-sm',
    'type-label-lg',
    'type-label-md',
    'type-label-sm',
  ] as const;
  protected readonly corners = [
    { name: 'None', css: 'rounded-none' },
    { name: 'Extra small', css: 'rounded-xs' },
    { name: 'Small', css: 'rounded-sm' },
    { name: 'Medium', css: 'rounded-md' },
    { name: 'Large', css: 'rounded-lg' },
    { name: 'Extra large', css: 'rounded-xl' },
    { name: 'Full', css: 'rounded-full' },
  ] as const;
  protected readonly levels = [
    'shadow-none',
    'shadow-1',
    'shadow-2',
    'shadow-3',
    'shadow-4',
    'shadow-5',
  ] as const;
}
