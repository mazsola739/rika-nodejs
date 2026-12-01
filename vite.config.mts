import { defineConfig } from 'vite'

// Vite only bundles the page: plain TypeScript and CSS, and the module files it imports.
export default defineConfig({
	// Relative base: the build works from any sub-path (e.g. GitHub Pages /rika-nodejs/).
	base: './',
})
