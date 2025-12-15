import { app, BrowserWindow } from 'electron';
import { createMainWindow } from './window';
import { setupFileHandlers } from './ipc/fileHandler';
import { registerWindowIPC } from './ipc/window';
import { setupConfigHandlers } from './ipc/configHandler';

// 环境变量
const isDev = process.env.NODE_ENV !== 'production';

// 开发模式配置
if (isDev) {
  process.env.NODE_ENV = 'development';
}

// 当 Electron 完成初始化时
app.whenReady().then(() => {
  // 创建主窗口
  const mainWindow = createMainWindow();

  // 设置 IPC 处理器
  setupFileHandlers();
  setupConfigHandlers();
  registerWindowIPC(mainWindow);

  // macOS 特殊处理：点击 dock 图标时重新创建窗口
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

// 所有窗口关闭时退出应用（macOS 除外）
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// 错误处理
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
});

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Rejection:', reason);
});

// 退出前清理
app.on('before-quit', () => {
  // 清理资源
});

// 开发模式下的额外配置
if (isDev) {
  // 禁用硬件加速可以避免某些开发环境下的问题
  // app.disableHardwareAcceleration();
}
