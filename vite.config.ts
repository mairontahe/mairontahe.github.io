import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite-plus';

// Hotjar (Contentsquare tag). Added to production builds only, so local development is not
// recorded. The container's Content Security Policy in config/container/Caddyfile allows it.
const hotjarTagId = 'dd814810dcfc1';

function hotjar(): Plugin {
  return {
    name: 'hotjar',
    apply: 'build',
    transformIndexHtml: () => [
      {
        tag: 'script',
        attrs: { async: true, src: `https://t.contentsquare.net/uxa/${hotjarTagId}.js` },
        injectTo: 'head',
      },
    ],
  };
}

export default defineConfig({
  plugins: [react(), hotjar()],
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
    plugins: ['react', 'typescript', 'oxc'],
    jsPlugins: [{ name: 'vite-plus', specifier: 'vite-plus/oxlint-plugin' }],
    rules: {
      'react/rules-of-hooks': 'error',
      'react/only-export-components': ['warn', { allowConstantExport: true }],
      'vite-plus/prefer-vite-plus-imports': 'error',
    },
    options: { typeAware: true, typeCheck: true },
  },
});
