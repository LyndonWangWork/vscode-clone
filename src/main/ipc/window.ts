import { ipcMain, BrowserWindow } from 'electron';

const isDev = process.env.NODE_ENV !== 'production';

/**
 * 注册窗口控制相关的 IPC handlers
 * @param mainWindow 主窗口实例
 */
export function registerWindowIPC(mainWindow: BrowserWindow) {
  // 最小化窗口
  ipcMain.handle('window.minimize', () => {
    mainWindow.minimize();
  });

  // 最大化/还原窗口（切换）
  ipcMain.handle('window.maximize', () => {
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize();
    } else {
      mainWindow.maximize();
    }
  });

  // 还原窗口
  ipcMain.handle('window.unmaximize', () => {
    mainWindow.unmaximize();
  });

  // 关闭窗口
  ipcMain.handle('window.close', () => {
    mainWindow.close();
  });

  // 查询窗口是否最大化
  ipcMain.handle('window.isMaximized', () => {
    return mainWindow.isMaximized();
  });

  // 监听窗口最大化事件
  mainWindow.on('maximize', () => {
    mainWindow.webContents.send('window.maximized');
  });

  // 监听窗口还原事件
  mainWindow.on('unmaximize', () => {
    mainWindow.webContents.send('window.unmaximized');
  });

  // 切换开发者工具
  ipcMain.handle('window.toggleDevTools', () => {
    if (isDev) {
      mainWindow.webContents.toggleDevTools();
    }
  });

  // 查询是否为开发环境
  ipcMain.handle('window.isDev', () => {
    return isDev;
  });
}
