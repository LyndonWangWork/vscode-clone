import '@testing-library/jest-dom';

// Mock console methods to reduce test noise
const originalConsoleError = console.error;
beforeAll(() => {
  console.error = (...args: unknown[]) => {
    // 过滤掉 React 的 ErrorBoundary 测试日志
    if (typeof args[0] === 'string' && args[0].includes('ErrorBoundary caught')) {
      return;
    }
    originalConsoleError.apply(console, args);
  };
});

afterAll(() => {
  console.error = originalConsoleError;
});

// Mock Electron API
global.window = Object.create(window);
Object.defineProperty(window, 'electron', {
  value: {
    file: {
      open: jest.fn(),
      read: jest.fn(),
      save: jest.fn().mockResolvedValue({ success: true }),
      saveAs: jest.fn().mockResolvedValue({ success: true, filePath: '/path/to/file.txt' }),
      getInfo: jest.fn(),
    },
    config: {
      get: jest.fn().mockResolvedValue(null),
      set: jest.fn().mockResolvedValue(undefined),
      getAll: jest.fn().mockResolvedValue({}),
      addRecentFile: jest.fn().mockResolvedValue(undefined),
      addRecentFolder: jest.fn().mockResolvedValue(undefined),
    },
  },
  writable: true,
});
