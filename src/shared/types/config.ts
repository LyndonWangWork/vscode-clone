// 编辑器配置
export interface EditorConfig {
  fontSize: number;
  tabSize: number;
  autoSave: boolean;
  autoSaveDelay: number;
  wordWrap: 'on' | 'off' | 'wordWrapColumn';
  minimap: boolean;
}

// 窗口配置
export interface WindowConfig {
  width: number;
  height: number;
  x?: number;
  y?: number;
  isMaximized: boolean;
}

// 应用配置
export interface AppConfig {
  theme: 'light' | 'dark';
  editor: EditorConfig;
  window: WindowConfig;
  recentFiles: string[];
  recentFolders: string[];
}

// 配置默认值
export const defaultConfig: AppConfig = {
  theme: 'dark',
  editor: {
    fontSize: 14,
    tabSize: 2,
    autoSave: false,
    autoSaveDelay: 1000,
    wordWrap: 'on',
    minimap: true,
  },
  window: {
    width: 1200,
    height: 800,
    isMaximized: false,
  },
  recentFiles: [],
  recentFolders: [],
};

// 配置 API 接口
export interface ConfigAPI {
  get: <T = unknown>(key: string) => Promise<T>;
  set: (key: string, value: unknown) => Promise<boolean>;
  getAll: () => Promise<AppConfig>;
  onConfigChange: (callback: (key: string, value: unknown) => void) => void;
}

// 配置操作结果
export interface ConfigResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
