/** @type {import('jest').Config} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'jsdom',
  roots: ['<rootDir>/uploader2', '<rootDir>/tests'],
  testMatch: ['**/__tests__/**/*.ts', '**/*.test.ts'],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx'],
  collectCoverageFrom: [
    'uploader2/**/*.ts',
    '!uploader2/**/*.test.ts',
    '!uploader2/generated/**',
    '!uploader2/**/*.d.ts'
  ],
  coverageThreshold: {
    global: {
      branches: 35,
      functions: 40,
      lines: 60,
      statements: 60
    }
  },
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  transform: {
    '^.+\\.tsx?$': ['ts-jest', {
      tsconfig: {
        esModuleInterop: true,
        allowSyntheticDefaultImports: true
      }
    }]
  },
  coverageReporters: ['text', 'lcov', 'html'],
  verbose: true
};
