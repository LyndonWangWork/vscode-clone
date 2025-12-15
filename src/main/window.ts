import { BrowserWindow, screen } from 'electron';
import path from 'path';
import { getConfig, setConfig } from './config/store';
import { WindowConfig } from '../shared/types/config';

const isDev = process.env.NODE_ENV !== 'production';

let mainWindow: BrowserWindow | null = null;

// 获取保存的窗口配置
function getWindowConfig(): WindowConfig {
  return getConfig<WindowConfig>('window');
}

// 保存窗口配置
function saveWindowConfig(win: BrowserWindow): void {
  const bounds = win.getBounds();
  const isMaximized = win.isMaximized();

  setConfig('window', {
    width: bounds.width,
    height: bounds.height,
    x: bounds.x,
    y: bounds.y,
    isMaximized,
  });
}

// 验证窗口位置是否在可见区域内
function ensureWindowVisible(config: WindowConfig): WindowConfig {
  const primaryDisplay = screen.getPrimaryDisplay();
  const { width: screenWidth, height: screenHeight } = primaryDisplay.workAreaSize;

  // 如果窗口位置超出屏幕范围，重置到默认位置
  if (
    config.x !== undefined &&
    config.y !== undefined &&
    (config.x < 0 || config.y < 0 || config.x > screenWidth - 100 || config.y > screenHeight - 100)
  ) {
    return { ...config, x: undefined, y: undefined };
  }

  return config;
}

export function createMainWindow(): BrowserWindow {
  // 获取主显示器尺寸
  const primaryDisplay = screen.getPrimaryDisplay();
  const { width: screenWidth, height: screenHeight } = primaryDisplay.workAreaSize;

  // 获取保存的窗口配置
  const savedConfig = ensureWindowVisible(getWindowConfig());

  // 创建浏览器窗口
  mainWindow = new BrowserWindow({
    width: savedConfig.width || Math.min(1400, screenWidth * 0.9),
    height: savedConfig.height || Math.min(900, screenHeight * 0.9),
    x: savedConfig.x,
    y: savedConfig.y,
    minWidth: 1024,
    minHeight: 768,
    show: false, // 初始隐藏，准备好后再显示
    frame: false, // 移除系统标题栏和边框
    backgroundColor: '#1e1e1e',
    webPreferences: {
      // 安全配置
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false, // 需要访问 Node.js API
      preload: path.join(__dirname, '../../preload/preload/index.js'),
    },
  });

  // 加载应用
  if (isDev) {
    mainWindow.loadURL('http://localhost:6173');
    // 开发模式下打开开发者工具
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }

  // 窗口准备好后显示
  mainWindow.once('ready-to-show', () => {
    if (mainWindow) {
      // 如果之前是最大化状态，则最大化窗口
      if (savedConfig.isMaximized) {
        mainWindow.maximize();
      }
      mainWindow.show();
    }
  });

  // 保存窗口状态（节流）
  let saveTimeout: NodeJS.Timeout | null = null;
  const debouncedSave = () => {
    if (saveTimeout) clearTimeout(saveTimeout);
    saveTimeout = setTimeout(() => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        saveWindowConfig(mainWindow);
      }
    }, 500);
  };

  // 监听窗口状态变化
  mainWindow.on('resize', debouncedSave);
  mainWindow.on('move', debouncedSave);
  mainWindow.on('maximize', debouncedSave);
  mainWindow.on('unmaximize', debouncedSave);

  // 窗口关闭前保存状态
  mainWindow.on('close', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      saveWindowConfig(mainWindow);
    }
  });

  // 窗口关闭时清理
  mainWindow.on('closed', () => {
    if (saveTimeout) clearTimeout(saveTimeout);
    mainWindow = null;
  });

  // 错误处理
  mainWindow.webContents.on('did-fail-load', (_event, errorCode, errorDescription) => {
    console.error('Failed to load:', errorCode, errorDescription);
  });

  return mainWindow;
}

export function getMainWindow(): BrowserWindow | null {
  return mainWindow;
}
