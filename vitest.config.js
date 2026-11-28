const { defineConfig } = require('vitest/config');

module.exports = defineConfig({
  test: {
    environment: 'node',
    setupFiles: ['./tests/setup/test-setup.js'],
    clearMocks: true,
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      include: [
        'controllers/**/*.js',
        'middlewares/**/*.js',
        'services/**/*.js',
        'utils/**/*.js',
        'routes/**/*.js'
      ],
      exclude: ['node_modules/**', 'migrations/**', 'seeders/**', 'views/**']
    }
  },
});