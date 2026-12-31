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

export default {
  ignoreFiles: ['src/_theme-colors.scss'],
  plugins: [sassColors],
  overrides: [{ files: ['**/*.scss'], customSyntax: 'postcss-scss' }],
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
