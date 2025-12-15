import Store from 'electron-store';
import { AppConfig, defaultConfig } from '../../shared/types/config';

// 创建 electron-store 实例
// electron-store v11+ 使用 ESM，需要使用类型断言
const configStore = new Store({
  name: 'config',
  defaults: defaultConfig,
}) as Store<AppConfig> & {
  get<K extends keyof AppConfig>(key: K): AppConfig[K];
  get<K extends keyof AppConfig>(key: K, defaultValue: AppConfig[K]): AppConfig[K];
  get(key: string, defaultValue?: unknown): unknown;
  set<K extends keyof AppConfig>(key: K, value: AppConfig[K]): void;
  set(key: string, value: unknown): void;
  store: AppConfig;
  clear(): void;
};

// 导出配置存储实例
export { configStore };

// 便捷方法：获取配置
export function getConfig<T>(key: string): T {
  return configStore.get(key) as T;
}

// 便捷方法：设置配置
export function setConfig(key: string, value: unknown): void {
  configStore.set(key, value);
}

// 便捷方法：获取所有配置
export function getAllConfig(): AppConfig {
  return configStore.store;
}

// 便捷方法：重置配置
export function resetConfig(): void {
  configStore.clear();
}

// 最近文件管理
const MAX_RECENT_FILES = 10;
const MAX_RECENT_FOLDERS = 5;

export function addRecentFile(filePath: string): void {
  const recentFiles = configStore.get('recentFiles', [] as string[]);
  // 移除已存在的相同路径
  const filtered = recentFiles.filter((f: string) => f !== filePath);
  // 添加到开头
  filtered.unshift(filePath);
  // 限制数量
  configStore.set('recentFiles', filtered.slice(0, MAX_RECENT_FILES));
}

export function addRecentFolder(folderPath: string): void {
  const recentFolders = configStore.get('recentFolders', [] as string[]);
  // 移除已存在的相同路径
  const filtered = recentFolders.filter((f: string) => f !== folderPath);
  // 添加到开头
  filtered.unshift(folderPath);
  // 限制数量
  configStore.set('recentFolders', filtered.slice(0, MAX_RECENT_FOLDERS));
}

export function getRecentFiles(): string[] {
  return configStore.get('recentFiles', [] as string[]);
}

export function getRecentFolders(): string[] {
  return configStore.get('recentFolders', [] as string[]);
}
