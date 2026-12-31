import test from 'node:test';
import assert from 'node:assert/strict';
import stylelint from 'stylelint';
import { ESLint } from 'eslint';

const featureCss = 'src/app/features/home/pages/probe.css';
const featureScss = 'src/app/features/home/pages/probe.scss';

const samples = [
  ['public tokens', '.feature { color: var(--mat-sys-primary); }', false],
  ['private Material selector', '.mat-mdc-button { color: var(--mat-sys-primary); }', true],
  ['deep selector', '::ng-deep .foo { color: var(--mat-sys-primary); }', true],
  ['hex color', '.foo { color: #123abc; }', true],
  ['RGB color', '.foo { color: rgb(10 20 30); }', true],
  ['named color', '.foo { background: red; }', true],
  ['Sass override hex', 'html { @include mat.theme-overrides((primary: #123abc)); }', true],
  ['Sass override named', 'html { @include mat.theme-overrides((primary: red)); }', true],
  ['Sass override function', 'html { @include mat.theme-overrides((primary: rgb(0 0 0))); }', true],
  [
    'Sass override token',
    'html { @include mat.theme-overrides((primary: var(--mat-sys-tertiary))); }',
    false,
  ],
  [
    'central Sass owns motion',
    'html { --app-motion-fast-spatial-duration: 350ms; }',
    false,
    'src/styles/_material-expressive.scss',
  ],
  [
    'Tailwind aliases consume Material',
    '@theme inline { --radius-md: var(--mat-sys-corner-medium); }',
    false,
    'src/styles/material-tokens.css',
  ],
  [
    'Tailwind cannot define motion values',
    'html { --app-motion-fast-spatial-duration: 350ms; }',
    true,
    'src/styles/expressive.css',
  ],
  [
    'feature cannot override Material system token',
    '.feature { --mat-sys-primary: var(--mat-sys-error); }',
    true,
    featureCss,
  ],
  [
    'feature cannot override Material component token',
    '.feature { --mat-button-filled-container-color: var(--mat-sys-error); }',
    true,
    featureCss,
  ],
  [
    'feature cannot redefine energy token',
    '.feature { --app-energy-end: var(--mat-sys-error); }',
    true,
    featureCss,
  ],
  [
    'feature cannot redefine symbol token',
    '.feature { --app-symbol-weight: 500; }',
    true,
    featureCss,
  ],
  ['feature cannot redefine Tailwind token', '.feature { --radius-md: 5rem; }', true, featureCss],
  [
    'Tailwind aliases cannot hardcode visual values',
    '@theme inline { --radius-lg: 2rem; }',
    true,
    'src/styles/material-tokens.css',
  ],
  [
    'Tailwind compile-time layout breakpoints allowed',
    '@theme { --breakpoint-medium: 37.5rem; }',
    false,
    'src/styles/material-tokens.css',
  ],
  [
    'feature cannot declare theme',
    '@theme { --color-custom: var(--mat-sys-error); }',
    true,
    featureCss,
  ],
  [
    'feature cannot declare global utility',
    '@utility special { display: grid; }',
    true,
    featureCss,
  ],
  [
    'feature cannot emit Sass overrides',
    'html { @include mat.theme-overrides((primary: var(--mat-sys-error))); }',
    true,
    featureScss,
  ],
  [
    'feature may use local layout variable',
    '.feature { --tile-width: 24rem; width: var(--tile-width); color: var(--mat-sys-primary); }',
    false,
    featureCss,
  ],
];

for (const [name, code, expected, filename = 'src/probe.scss'] of samples) {
  test(name, async () => {
    const result = await stylelint.lint({
      code,
      codeFilename: filename,
      configFile: 'stylelint.config.mjs',
    });
    assert.equal(result.errored, expected, JSON.stringify(result.results[0].warnings));
  });
}

const eslint = new ESLint();
const templatePath = 'src/app/features/home/pages/probe.html';
const componentPath = 'src/app/features/home/pages/probe.ts';
const templateRule = '@angular-eslint/template/no-inline-styles';

for (const [name, code, filename, ruleId, expected] of [
  [
    'template literal styles forbidden',
    '<div style="color:red"></div>',
    templatePath,
    templateRule,
    true,
  ],
  [
    'template constant style binding forbidden',
    `<div [style.color]="'red'"></div>`,
    templatePath,
    templateRule,
    true,
  ],
  [
    'dynamic layout binding allowed',
    '<div [style.width.px]="columnWidth()"></div>',
    templatePath,
    templateRule,
    false,
  ],
  [
    'token-based template allowed',
    '<div class="bg-surface text-on-surface"></div>',
    templatePath,
    templateRule,
    false,
  ],
  [
    'component inline stylesheet forbidden',
    `import { Component } from '@angular/core'; @Component({ selector: 'app-probe', template: '<div></div>', styles: ':host { color: red; }' }) export class Probe {}`,
    componentPath,
    'no-restricted-syntax',
    true,
  ],
]) {
  test(name, async () => {
    const [result] = await eslint.lintText(code, { filePath: filename });
    assert.equal(
      result.messages.some((message) => message.ruleId === ruleId),
      expected,
      JSON.stringify(result.messages),
    );
  });
}
