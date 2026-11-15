// eslint.config.js
// Minimal flat config: JS/TS recommended rules + Svelte support, with
// eslint-config-prettier turning off anything that'd fight prettier
// (formatting is prettier's job, not eslint's).
import js from '@eslint/js';
import ts from 'typescript-eslint';
import svelte from 'eslint-plugin-svelte';
import prettier from 'eslint-config-prettier';
import globals from 'globals';

export default ts.config(
  js.configs.recommended,
  ...ts.configs.recommended,
  ...svelte.configs['flat/recommended'],
  prettier,
  ...svelte.configs['flat/prettier'],
  {
    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.browser
      }
    }
  },
  {
    files: ['**/*.svelte'],
    languageOptions: {
      parserOptions: {
        parser: ts.parser
      }
    },
    // TypeScript (svelte-check) already catches undefined names, and no-undef
    // can't see a component's `generics="T"` (typescript-eslint's advice)
    rules: {
      'no-undef': 'off'
    }
  },
  {
    ignores: [
      'build/',
      '.svelte-kit/',
      'dist/',
      'node_modules/',
      'docs/',
      'tokens/',
      'icons/',
      'src/lib/icons/',
      // Plugin API code: a function body with a top-level return
      'scripts/figma/'
    ]
  }
);
