import test from 'node:test';
import assert from 'node:assert/strict';
import stylelint from 'stylelint';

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
];

for (const [name, code, expected] of samples) {
  test(name, async () => {
    const result = await stylelint.lint({
      code,
      codeFilename: 'src/probe.scss',
      configFile: 'stylelint.config.mjs',
    });
    assert.equal(result.errored, expected, JSON.stringify(result.results[0].warnings));
  });
}
