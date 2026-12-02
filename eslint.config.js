const globals = require('globals');
module.exports = [{
  files: ['dist/*.js'],
  languageOptions: { ecmaVersion: 2023, sourceType: 'script', globals: { ...globals.browser, grist: 'readonly' } },
  rules: {
    'no-undef': 'error', 'no-unused-vars': ['warn', { args: 'none', caughtErrors: 'none' }], 'no-dupe-keys': 'error', 'no-redeclare': 'error',
    'no-func-assign': 'off', 'no-unreachable': 'error', 'no-dupe-else-if': 'error', 'no-self-assign': 'error', 'no-self-compare': 'error',
    'no-constant-condition': 'warn', 'no-duplicate-case': 'error', 'no-empty': ['warn', { allowEmptyCatch: true }], 'no-shadow': 'off',
    'use-isnan': 'error', 'valid-typeof': 'error', 'no-unsafe-optional-chaining': 'error', 'no-loss-of-precision': 'error', 'no-useless-escape': 'warn',
    'no-const-assign': 'error', 'no-cond-assign': 'error', 'no-sparse-arrays': 'warn', 'no-prototype-builtins': 'off', 'no-constant-binary-expression': 'error', 'array-callback-return': 'warn',
  },
}];
