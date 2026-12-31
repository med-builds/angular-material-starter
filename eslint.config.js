// @ts-check
const eslint = require('@eslint/js');
const { defineConfig } = require('eslint/config');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');
const boundaries = require('eslint-plugin-boundaries');

module.exports = defineConfig([
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.recommended,
      tseslint.configs.stylistic,
      angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    rules: {
      '@angular-eslint/directive-selector': [
        'error',
        {
          type: 'attribute',
          prefix: 'app',
          style: 'camelCase',
        },
      ],
      '@angular-eslint/component-selector': [
        'error',
        {
          type: 'element',
          prefix: 'app',
          style: 'kebab-case',
        },
      ],
    },
  },
  {
    files: ['src/app/**/*.ts'],
    plugins: { boundaries },
    settings: {
      'import/resolver': { typescript: { project: 'tsconfig.json' } },
      'boundaries/elements': [
        { type: 'core', pattern: 'src/app/core', partialMatch: false },
        { type: 'shared', pattern: 'src/app/shared', partialMatch: false },
        { type: 'layout', pattern: 'src/app/layout', partialMatch: false },
        {
          type: 'feature',
          pattern: 'src/app/features/*',
          capture: ['name'],
          partialMatch: false,
        },
      ],
      'boundaries/files': [
        {
          pattern: [
            'src/app/app.ts',
            'src/app/app.config.ts',
            'src/app/app.routes.ts',
            'src/app/app.spec.ts',
          ],
          category: 'root',
        },
        { pattern: 'src/app/features/*/ui/**/*.ts', category: 'ui' },
        { pattern: 'src/app/features/*/models/**/*.ts', category: 'models' },
        { pattern: 'src/app/features/*/data-access/**/*.ts', category: 'data-access' },
      ],
    },
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector:
            "Decorator[expression.callee.name='Component'] > CallExpression > ObjectExpression > Property[key.name='styles']",
          message:
            'Use Tailwind/token classes. If a local stylesheet is necessary, use styleUrl so Stylelint checks it.',
        },
      ],
      'boundaries/no-unknown-files': 'error',
      'boundaries/no-unknown-dependencies': 'error',
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          checkInternals: true,
          checkUnknownLocals: true,
          policies: [
            {
              from: { file: { categories: 'root' } },
              allow: { to: { element: { type: ['core', 'shared', 'layout', 'feature'] } } },
            },
            {
              from: { file: { categories: 'root' } },
              allow: { to: { file: { categories: 'root' } } },
            },
            { from: { element: { type: 'core' } }, allow: { to: { element: { type: 'core' } } } },
            {
              from: { element: { type: 'shared' } },
              allow: { to: { element: { type: 'shared' } } },
            },
            {
              from: { element: { type: 'layout' } },
              allow: { to: { element: { type: ['core', 'shared', 'layout'] } } },
            },
            {
              from: { element: { type: 'feature' } },
              allow: { to: { element: { type: ['core', 'shared'] } } },
            },
            {
              from: { element: { type: 'feature' } },
              allow: {
                to: {
                  element: {
                    type: 'feature',
                    captured: { name: '{{ from.element.captured.name }}' },
                  },
                },
              },
            },
            {
              from: { file: { categories: 'ui' } },
              disallow: { to: [{ element: { type: 'core' } }, { element: { type: 'feature' } }] },
            },
            {
              from: { file: { categories: 'ui' } },
              allow: {
                to: {
                  element: {
                    type: 'feature',
                    captured: { name: '{{ from.element.captured.name }}' },
                  },
                  file: { categories: { anyOf: ['ui', 'models'] } },
                },
              },
            },
          ],
        },
      ],
    },
  },
  {
    files: ['**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
    rules: {
      '@angular-eslint/template/no-inline-styles': [
        'error',
        { allowBindToStyle: 'dynamic', allowNgStyle: 'dynamic' },
      ],
    },
  },
]);
