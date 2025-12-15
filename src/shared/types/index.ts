// 文件操作相关类型
export interface FileInfo {
  name: string;
  path: string;
  size: number;
  modified: Date;
  created: Date;
}

export interface FileResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface FileReadResult {
  success: boolean;
  content?: string;
  filePath?: string;
  error?: string;
}

export interface FileSaveResult {
  success: boolean;
  filePath?: string;
  error?: string;
}

export interface FileItem {
  name: string;
  path: string;
  type: 'file' | 'folder';
}

export interface FolderReadResult {
  success: boolean;
  items?: FileItem[];
  error?: string;
}

// 配置 API 接口
export interface ConfigAPI {
  get: <T = unknown>(key: string) => Promise<T>;
  set: (key: string, value: unknown) => Promise<boolean>;
  getAll: () => Promise<import('./config').AppConfig>;
  getRecentFiles: () => Promise<string[]>;
  getRecentFolders: () => Promise<string[]>;
  addRecentFile: (filePath: string) => Promise<boolean>;
  addRecentFolder: (folderPath: string) => Promise<boolean>;
  onConfigChange: (callback: (key: string, value: unknown) => void) => void;
}

// Electron API 暴露的接口
export interface ElectronAPI {
  file: {
    open: () => Promise<string | null>;
    read: (filePath: string) => Promise<FileReadResult>;
    save: (filePath: string, content: string) => Promise<FileSaveResult>;
    saveAs: (defaultPath: string, content: string) => Promise<FileSaveResult>;
    getInfo: (filePath: string) => Promise<FileResult<FileInfo>>;
    openFolder: () => Promise<string | null>;
    readFolder: (folderPath: string) => Promise<FolderReadResult>;
  };
  window: {
    minimize: () => Promise<void>;
    maximize: () => Promise<void>;
    unmaximize: () => Promise<void>;
    close: () => Promise<void>;
    isMaximized: () => Promise<boolean>;
    onMaximize: (callback: () => void) => void;
    onUnmaximize: (callback: () => void) => void;
    toggleDevTools: () => Promise<void>;
    isDev: () => Promise<boolean>;
  };
  config: ConfigAPI;
}

// 扩展 Window 接口
declare global {
  interface Window {
    electron: ElectronAPI;
  }
}

export {};
