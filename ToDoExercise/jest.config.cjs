module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/src/test/setupTests.ts'],
  moduleNameMapper: {
    '\\.(css|scss)$': '<rootDir>/src/test/styleMock.ts',
    '\\.(svg|png|jpe?g)$': '<rootDir>/src/test/fileMock.ts',
  },
};
