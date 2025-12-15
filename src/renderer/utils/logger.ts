// 渲染进程日志工具
// 使用简化版本，主要用于控制台输出和调试

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
}

const LogLevelNames: Record<LogLevel, string> = {
  [LogLevel.DEBUG]: 'DEBUG',
  [LogLevel.INFO]: 'INFO',
  [LogLevel.WARN]: 'WARN',
  [LogLevel.ERROR]: 'ERROR',
};

interface LoggerConfig {
  level: LogLevel;
  prefix: string;
}

// 检测是否为开发环境
// 注意：在 Vite 中 import.meta.env.DEV 会被静态替换
// 在 Jest 测试环境中使用 process.env.NODE_ENV
declare const __DEV__: boolean | undefined;
const IS_DEV: boolean = typeof __DEV__ !== 'undefined'
  ? __DEV__
  : (typeof process !== 'undefined' ? process.env.NODE_ENV !== 'production' : true);

class RendererLogger {
  private config: LoggerConfig;

  constructor(prefix = 'Renderer') {
    this.config = {
      level: IS_DEV ? LogLevel.DEBUG : LogLevel.INFO,
      prefix,
    };
  }

  private formatMessage(level: LogLevel, message: string): string {
    const timestamp = new Date().toISOString().split('T')[1].split('.')[0];
    const levelName = LogLevelNames[level];
    return `[${timestamp}] [${this.config.prefix}] [${levelName}] ${message}`;
  }

  private log(level: LogLevel, message: string, ...args: unknown[]): void {
    if (level < this.config.level) return;

    const formattedMessage = this.formatMessage(level, message);

    switch (level) {
      case LogLevel.DEBUG:
        console.debug(formattedMessage, ...args);
        break;
      case LogLevel.INFO:
        console.info(formattedMessage, ...args);
        break;
      case LogLevel.WARN:
        console.warn(formattedMessage, ...args);
        break;
      case LogLevel.ERROR:
        console.error(formattedMessage, ...args);
        break;
    }
  }

  debug(message: string, ...args: unknown[]): void {
    this.log(LogLevel.DEBUG, message, ...args);
  }

  info(message: string, ...args: unknown[]): void {
    this.log(LogLevel.INFO, message, ...args);
  }

  warn(message: string, ...args: unknown[]): void {
    this.log(LogLevel.WARN, message, ...args);
  }

  error(message: string, ...args: unknown[]): void {
    this.log(LogLevel.ERROR, message, ...args);
  }

  setLevel(level: LogLevel): void {
    this.config.level = level;
  }

  createChild(prefix: string): RendererLogger {
    const child = new RendererLogger(`${this.config.prefix}:${prefix}`);
    child.config.level = this.config.level;
    return child;
  }
}

// 导出单例
export const logger = new RendererLogger();
export default logger;
