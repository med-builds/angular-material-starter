import postcss from 'postcss';
import valueParser from 'postcss-value-parser';
import stylelint from 'stylelint';

const colorRules = {
  'color-no-hex': true,
  'color-named': 'never',
  'function-disallowed-list': [
    'rgb',
    'rgba',
    'hsl',
    'hsla',
    'hwb',
    'lab',
    'lch',
    'oklab',
    'oklch',
    'color',
    'device-cmyk',
  ],
};

// CSS declaration rules do not inspect Sass @include arguments. Reuse the very
// same rules against those values, instead of maintaining a second color parser.
const sassRule = 'starter/no-literal-colors-in-includes';
const sassColors = stylelint.createPlugin(sassRule, (enabled) => async (root, result) => {
  if (!enabled) return;
  const includes = [];
  root.walkAtRules('include', (node) => includes.push(node));
  for (const node of includes) {
    const probe = postcss.parse(`a { color: ${node.params}; }`);
    // The named-color rule ignores arbitrary Sass map functions; check individual
    // bare map values using the same rule. Keys and quoted strings are not values.
    const names = new Set();
    valueParser(node.params).walk((value, index, siblings) => {
      if (
        value.type === 'word' &&
        /^[a-z]+$/i.test(value.value) &&
        siblings[index + 1]?.value !== ':'
      )
        names.add(value.value);
    });
    for (const name of names) {
      await stylelint.utils.checkAgainstRule(
        {
          ruleName: 'color-named',
          ruleSettings: 'never',
          root: postcss.parse(`a { color: ${name}; }`),
        },
        () =>
          stylelint.utils.report({
            ruleName: sassRule,
            result,
            node,
            message: `Use a Material token instead of the named color "${name}".`,
          }),
      );
    }
    for (const [ruleName, ruleSettings] of Object.entries(colorRules)) {
      await stylelint.utils.checkAgainstRule({ ruleName, ruleSettings, root: probe }, (warning) => {
        stylelint.utils.report({
          ruleName: sassRule,
          result,
          node,
          message: `Use Material system tokens in Sass includes: ${warning.text}`,
        });
      });
    }
  }
});

const materialTokenNamespace =
  '/^--(?:mat-|mdc-|app-expressive-|app-motion-|app-energy-|app-symbol-)/';

export default {
  ignoreFiles: [
    'src/_theme-colors.scss',
    'src/styles/palettes/essential/_theme-colors.scss',
    'src/styles/palettes/business/_theme-colors.scss',
    'src/styles/palettes/content/_theme-colors.scss',
    'src/styles/palettes/intelligence/_theme-colors.scss',
  ],
  plugins: [sassColors],
  overrides: [
    { files: ['**/*.scss'], customSyntax: 'postcss-scss' },
    {
      // Tailwind consumes design tokens; it never defines Material/app token values.
      files: ['src/**/*.css', 'src/app/**/*.scss', 'tests/fixtures/**/*.css'],
      rules: {
        'property-disallowed-list': [
          [materialTokenNamespace],
          { message: 'Define design token values only in the central Material theme.' },
        ],
      },
    },
    {
      files: ['src/styles.css', 'src/styles/**/*.css'],
      rules: {
        'declaration-property-value-allowed-list': [
          {
            '/^--(?:color-|radius-|shadow-|text-|ease-|duration-|font-|tracking-|leading-)/': [
              'initial',
              '/^var\\(\\s*--(?:mat-sys-|app-expressive-|app-motion-|app-energy-|app-symbol-)/',
            ],
          },
          { message: 'Visual Tailwind tokens must reference the central Material theme.' },
        ],
      },
    },
    {
      // Feature-local CSS can solve layout, but must not declare a second theme.
      files: ['src/app/**/*.{css,scss}', 'tests/fixtures/**/*.css'],
      rules: {
        'property-disallowed-list': [
          [
            materialTokenNamespace,
            '/^--(?:color-|radius-|shadow-|text-|breakpoint-|font-|tracking-|leading-|ease-|duration-|spacing(?:$|-))/',
          ],
          { message: 'Use the centralized design system instead of redefining its tokens.' },
        ],
        'at-rule-disallowed-list': [
          ['theme', 'utility', 'custom-variant', 'include'],
          { message: 'Global utilities and Sass overrides belong in the central theme files.' },
        ],
      },
    },
  ],
  rules: {
    'selector-class-pattern': [
      '^(?!mat-mdc-).+$',
      { message: 'Use public Material override mixins, not private mat-mdc selectors.' },
    ],
    'selector-pseudo-element-disallowed-list': ['ng-deep'],
    'selector-pseudo-class-disallowed-list': ['ng-deep'],
    ...colorRules,
    [sassRule]: true,
  },
};
