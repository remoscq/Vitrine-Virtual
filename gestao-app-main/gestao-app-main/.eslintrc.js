module.exports = {
  env: {
    es6: true
  },
  extends: [
    'plugin:react/recommended',
    'plugin:react-hooks/recommended',
    'standard'
  ],
  globals: {
    Atomics: 'readonly',
    SharedArrayBuffer: 'readonly'
  },
  parserOptions: {
    ecmaFeatures: {
      jsx: true
    },
    ecmaVersion: 2021,
    sourceType: 'module'
  },
  plugins: ['unused-imports', 'react', '@react-native'],
  rules: {
    camelcase: 'off',
    // Strict API (RN 0.87+): impede deep imports de react-native/Libraries/...
    // Habilitar autofix com: npx eslint . --fix
    '@react-native/no-deep-imports': 'error',
    eqeqeq: 'warn',
    'react/prop-types': 'warn',
    'dot-notation': 'off',
    'multiline-ternary': 'off',
    'react-hooks/exhaustive-deps': 'error',
    'no-unused-vars': 'off',
    'unused-imports/no-unused-imports': 'error',
    'unused-imports/no-unused-vars': [
      'warn',
      {
        vars: 'all',
        varsIgnorePattern: '^_',
        args: 'after-used',
        argsIgnorePattern: '^_'
      }
    ]
  }
}
