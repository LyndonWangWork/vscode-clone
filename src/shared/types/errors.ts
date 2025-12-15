// 错误码定义
export enum ErrorCode {
  // 文件操作错误 (1xxx)
  FILE_NOT_FOUND = 1001,
  FILE_READ_ERROR = 1002,
  FILE_WRITE_ERROR = 1003,
  FILE_ACCESS_DENIED = 1004,
  FILE_INVALID_PATH = 1005,

  // IPC 通信错误 (2xxx)
  IPC_TIMEOUT = 2001,
  IPC_HANDLER_NOT_FOUND = 2002,
  IPC_INVALID_ARGS = 2003,

  // 配置错误 (3xxx)
  CONFIG_READ_ERROR = 3001,
  CONFIG_WRITE_ERROR = 3002,
  CONFIG_INVALID_KEY = 3003,
  CONFIG_INVALID_VALUE = 3004,

  // 编辑器错误 (4xxx)
  EDITOR_INIT_ERROR = 4001,
  EDITOR_SAVE_ERROR = 4002,
  EDITOR_LOAD_ERROR = 4003,

  // 未知错误
  UNKNOWN = 9999,
}

// 错误码对应的消息
export const ErrorMessages: Record<ErrorCode, string> = {
  [ErrorCode.FILE_NOT_FOUND]: '文件未找到',
  [ErrorCode.FILE_READ_ERROR]: '文件读取失败',
  [ErrorCode.FILE_WRITE_ERROR]: '文件写入失败',
  [ErrorCode.FILE_ACCESS_DENIED]: '文件访问被拒绝',
  [ErrorCode.FILE_INVALID_PATH]: '无效的文件路径',

  [ErrorCode.IPC_TIMEOUT]: 'IPC 通信超时',
  [ErrorCode.IPC_HANDLER_NOT_FOUND]: 'IPC 处理器未找到',
  [ErrorCode.IPC_INVALID_ARGS]: 'IPC 参数无效',

  [ErrorCode.CONFIG_READ_ERROR]: '配置读取失败',
  [ErrorCode.CONFIG_WRITE_ERROR]: '配置写入失败',
  [ErrorCode.CONFIG_INVALID_KEY]: '无效的配置键',
  [ErrorCode.CONFIG_INVALID_VALUE]: '无效的配置值',

  [ErrorCode.EDITOR_INIT_ERROR]: '编辑器初始化失败',
  [ErrorCode.EDITOR_SAVE_ERROR]: '编辑器保存失败',
  [ErrorCode.EDITOR_LOAD_ERROR]: '编辑器加载失败',

  [ErrorCode.UNKNOWN]: '未知错误',
};

// 应用错误类
export class AppError extends Error {
  public readonly code: ErrorCode;
  public readonly details?: unknown;

  constructor(code: ErrorCode, message?: string, details?: unknown) {
    super(message || ErrorMessages[code]);
    this.name = 'AppError';
    this.code = code;
    this.details = details;

    // 确保原型链正确
    Object.setPrototypeOf(this, AppError.prototype);
  }

  toJSON(): { code: ErrorCode; message: string; details?: unknown } {
    return {
      code: this.code,
      message: this.message,
      details: this.details,
    };
  }
}

// 错误工厂函数
export function createError(
  code: ErrorCode,
  message?: string,
  details?: unknown
): AppError {
  return new AppError(code, message, details);
}

// 判断是否为 AppError
export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}
