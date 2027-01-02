import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite-plus';

export default defineConfig({
  plugins: [react()],
  test: {
    include: ['src/**/*.unit.spec.ts'],
    environment: 'node',
  },
  fmt: {
    semi: true,
    singleQuote: true,
    trailingComma: 'all',
    printWidth: 100,
    sortImports: false,
    sortPackageJson: false,
    ignorePatterns: ['dist/**', 'coverage/**', 'package-lock.json'],
  },
  lint: {
    plugins: ['react', 'typescript', 'oxc', 'jsx-a11y'],
    jsPlugins: [{ name: 'vite-plus', specifier: 'vite-plus/oxlint-plugin' }],
    rules: {
      // The page cube is an `application`: focusable, and turned with the arrow keys.
      'jsx-a11y/no-noninteractive-tabindex': ['error', { roles: ['application'] }],
      // The menu links' text sits inside the spans that animate it, four levels down.
      'jsx-a11y/control-has-associated-label': ['warn', { depth: 4 }],
      'react/rules-of-hooks': 'error',
      'react/only-export-components': ['warn', { allowConstantExport: true }],
      'vite-plus/prefer-vite-plus-imports': 'error',
    },
    options: { typeAware: true, typeCheck: true },
  },
});
