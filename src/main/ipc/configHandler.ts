import { ipcMain, BrowserWindow } from 'electron';
import {
  getConfig,
  setConfig,
  getAllConfig,
  getRecentFiles,
  getRecentFolders,
  addRecentFile,
  addRecentFolder,
} from '../config/store';

export function setupConfigHandlers(): void {
  // 获取配置项
  ipcMain.handle('config:get', (_event, key: string) => {
    try {
      const value = getConfig(key);
      return { success: true, data: value };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  });

  // 设置配置项
  ipcMain.handle('config:set', (_event, key: string, value: unknown) => {
    try {
      setConfig(key, value);
      // 通知所有窗口配置变更
      notifyConfigChange(key, value);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  });

  // 获取所有配置
  ipcMain.handle('config:getAll', () => {
    try {
      const config = getAllConfig();
      return { success: true, data: config };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  });

  // 获取最近文件列表
  ipcMain.handle('config:getRecentFiles', () => {
    try {
      const files = getRecentFiles();
      return { success: true, data: files };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  });

  // 获取最近文件夹列表
  ipcMain.handle('config:getRecentFolders', () => {
    try {
      const folders = getRecentFolders();
      return { success: true, data: folders };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  });

  // 添加最近文件
  ipcMain.handle('config:addRecentFile', (_event, filePath: string) => {
    try {
      addRecentFile(filePath);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  });

  // 添加最近文件夹
  ipcMain.handle('config:addRecentFolder', (_event, folderPath: string) => {
    try {
      addRecentFolder(folderPath);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  });
}

// 通知所有窗口配置变更
function notifyConfigChange(key: string, value: unknown): void {
  const windows = BrowserWindow.getAllWindows();
  windows.forEach((win) => {
    win.webContents.send('config:changed', { key, value });
  });
}
