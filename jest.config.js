/**
 * Every test of the modules; the live API tests of module 4 only run with `npm run test:e2e`.
 * With a database (DATABASE_URL), the test files run one after the other: they share it.
 */
module.exports = {
	preset: 'ts-jest',
	testEnvironment: 'node',
	roots: [
		'<rootDir>/module-1',
		'<rootDir>/module-2',
		'<rootDir>/module-3',
		'<rootDir>/module-4',
		'<rootDir>/module-5',
		'<rootDir>/module-6',
		'<rootDir>/module-7',
	],
	testPathIgnorePatterns: ['/node_modules/', '\\.e2e\\.test\\.ts$'],
	...(process.env.DATABASE_URL && { maxWorkers: 1 }),
	transform: { '^.+\\.ts$': ['ts-jest', { isolatedModules: true }] },
}
