import { ipcMain, dialog } from 'electron';
import fs from 'fs/promises';
import path from 'path';
import { getMainWindow } from '../window';

export function setupFileHandlers(): void {
  // 打开文件对话框
  ipcMain.handle('file:open', async () => {
    const mainWindow = getMainWindow();
    if (!mainWindow) return null;

    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ['openFile'],
      filters: [
        { name: 'All Files', extensions: ['*'] },
        { name: 'C/C++ Files', extensions: ['c', 'cpp', 'h', 'hpp'] },
        { name: 'Text Files', extensions: ['txt', 'md', 'json'] },
      ],
    });

    if (result.canceled || result.filePaths.length === 0) {
      return null;
    }

    return result.filePaths[0];
  });

  // 读取文件内容
  ipcMain.handle('file:read', async (_event, filePath: string) => {
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      return { success: true, content, filePath };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  });

  // 保存文件
  ipcMain.handle('file:save', async (_event, filePath: string, content: string) => {
    try {
      await fs.writeFile(filePath, content, 'utf-8');
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  });

  // 另存为
  ipcMain.handle('file:saveAs', async (_event, defaultPath: string, content: string) => {
    const mainWindow = getMainWindow();
    if (!mainWindow) return { success: false, error: 'No main window' };

    const result = await dialog.showSaveDialog(mainWindow, {
      defaultPath,
      filters: [
        { name: 'All Files', extensions: ['*'] },
        { name: 'C/C++ Files', extensions: ['c', 'cpp', 'h', 'hpp'] },
      ],
    });

    if (result.canceled || !result.filePath) {
      return { success: false, error: 'Cancelled' };
    }

    try {
      await fs.writeFile(result.filePath, content, 'utf-8');
      return { success: true, filePath: result.filePath };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  });

  // 获取文件信息
  ipcMain.handle('file:info', async (_event, filePath: string) => {
    try {
      const stats = await fs.stat(filePath);
      return {
        success: true,
        info: {
          name: path.basename(filePath),
          path: filePath,
          size: stats.size,
          modified: stats.mtime,
          created: stats.birthtime,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  });

  // 打开文件夹对话框
  ipcMain.handle('file:openFolder', async () => {
    const mainWindow = getMainWindow();
    if (!mainWindow) return null;

    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ['openDirectory'],
    });

    if (result.canceled || result.filePaths.length === 0) {
      return null;
    }

    return result.filePaths[0];
  });

  // 读取文件夹内容
  ipcMain.handle('file:readFolder', async (_event, folderPath: string) => {
    try {
      const entries = await fs.readdir(folderPath, { withFileTypes: true });

      const items = await Promise.all(
        entries.map(async (entry) => {
          const itemPath = path.join(folderPath, entry.name);
          return {
            name: entry.name,
            path: itemPath,
            type: entry.isDirectory() ? 'folder' : 'file',
          };
        })
      );

      return { success: true, items };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  });
}
