import { app } from 'electron';
import * as fs from 'fs';
import * as path from 'path';

// 日志级别
export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
}

// 日志级别名称
const LogLevelNames: Record<LogLevel, string> = {
  [LogLevel.DEBUG]: 'DEBUG',
  [LogLevel.INFO]: 'INFO',
  [LogLevel.WARN]: 'WARN',
  [LogLevel.ERROR]: 'ERROR',
};

// 日志配置
interface LoggerConfig {
  level: LogLevel;
  enableConsole: boolean;
  enableFile: boolean;
  maxFileSize: number; // 字节
  maxFiles: number;
}

const defaultConfig: LoggerConfig = {
  level: process.env.NODE_ENV === 'production' ? LogLevel.INFO : LogLevel.DEBUG,
  enableConsole: true,
  enableFile: process.env.NODE_ENV === 'production',
  maxFileSize: 5 * 1024 * 1024, // 5MB
  maxFiles: 5,
};

class Logger {
  private config: LoggerConfig;
  private logDir: string;
  private currentLogFile: string;

  constructor(config: Partial<LoggerConfig> = {}) {
    this.config = { ...defaultConfig, ...config };
    this.logDir = path.join(app.getPath('userData'), 'logs');
    this.currentLogFile = this.getLogFileName();
    this.ensureLogDirectory();
  }

  private ensureLogDirectory(): void {
    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }
  }

  private getLogFileName(): string {
    const date = new Date().toISOString().split('T')[0];
    return path.join(this.logDir, `app-${date}.log`);
  }

  private formatMessage(level: LogLevel, message: string, ...args: unknown[]): string {
    const timestamp = new Date().toISOString();
    const levelName = LogLevelNames[level];
    const formattedArgs = args.length > 0 ? ' ' + args.map((a) => JSON.stringify(a)).join(' ') : '';
    return `[${timestamp}] [${levelName}] ${message}${formattedArgs}`;
  }

  private writeToConsole(level: LogLevel, formattedMessage: string): void {
    if (!this.config.enableConsole) return;

    switch (level) {
      case LogLevel.DEBUG:
        console.debug(formattedMessage);
        break;
      case LogLevel.INFO:
        console.info(formattedMessage);
        break;
      case LogLevel.WARN:
        console.warn(formattedMessage);
        break;
      case LogLevel.ERROR:
        console.error(formattedMessage);
        break;
    }
  }

  private writeToFile(formattedMessage: string): void {
    if (!this.config.enableFile) return;

    try {
      // 检查是否需要轮转日志
      const newLogFile = this.getLogFileName();
      if (newLogFile !== this.currentLogFile) {
        this.currentLogFile = newLogFile;
        this.rotateLogsIfNeeded();
      }

      fs.appendFileSync(this.currentLogFile, formattedMessage + '\n');
    } catch (error) {
      console.error('Failed to write to log file:', error);
    }
  }

  private rotateLogsIfNeeded(): void {
    try {
      const files = fs.readdirSync(this.logDir).filter((f) => f.startsWith('app-') && f.endsWith('.log'));
      files.sort().reverse();

      // 删除超出数量的旧日志
      if (files.length > this.config.maxFiles) {
        for (let i = this.config.maxFiles; i < files.length; i++) {
          fs.unlinkSync(path.join(this.logDir, files[i]));
        }
      }
    } catch (error) {
      console.error('Failed to rotate logs:', error);
    }
  }

  private log(level: LogLevel, message: string, ...args: unknown[]): void {
    if (level < this.config.level) return;

    const formattedMessage = this.formatMessage(level, message, ...args);
    this.writeToConsole(level, formattedMessage);
    this.writeToFile(formattedMessage);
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
}

// 导出单例
export const logger = new Logger();
export default logger;
