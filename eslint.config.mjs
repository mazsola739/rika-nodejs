import js from '@eslint/js'
import prettier from 'eslint-config-prettier'
import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'
import tseslint from 'typescript-eslint'

// Lint rules only: Prettier does the formatting (eslint-config-prettier turns off the rules that
// would fight it).
export default defineConfig([
	globalIgnores(['dist', 'coverage', 'module-7/migrations']),
	{
		files: ['**/*.ts'],
		extends: [js.configs.recommended, tseslint.configs.recommended, prettier],
		languageOptions: { globals: { ...globals.node, ...globals.jest } },
		rules: {
			// A leading underscore marks a parameter that is there only for its position.
			'@typescript-eslint/no-unused-vars': [
				'error',
				{ argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
			],
		},
	},
	{
		// The project page runs in the browser.
		files: ['site/**/*.ts'],
		languageOptions: { globals: globals.browser },
	},
	{
		// The config files of Jest are CommonJS.
		files: ['*.config.js'],
		languageOptions: { sourceType: 'commonjs', globals: globals.node },
	},
])
