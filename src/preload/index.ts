import { contextBridge, ipcRenderer } from 'electron';
import type { ElectronAPI } from '../shared/types';

// 暴露安全的 API 到渲染进程
const electronAPI: ElectronAPI = {
  file: {
    open: () => ipcRenderer.invoke('file:open'),
    read: (filePath: string) => ipcRenderer.invoke('file:read', filePath),
    save: (filePath: string, content: string) =>
      ipcRenderer.invoke('file:save', filePath, content),
    saveAs: (defaultPath: string, content: string) =>
      ipcRenderer.invoke('file:saveAs', defaultPath, content),
    getInfo: (filePath: string) => ipcRenderer.invoke('file:info', filePath),
    openFolder: () => ipcRenderer.invoke('file:openFolder'),
    readFolder: (folderPath: string) =>
      ipcRenderer.invoke('file:readFolder', folderPath),
  },
  window: {
    minimize: () => ipcRenderer.invoke('window.minimize'),
    maximize: () => ipcRenderer.invoke('window.maximize'),
    unmaximize: () => ipcRenderer.invoke('window.unmaximize'),
    close: () => ipcRenderer.invoke('window.close'),
    isMaximized: () => ipcRenderer.invoke('window.isMaximized'),
    onMaximize: (callback: () => void) => {
      ipcRenderer.on('window.maximized', callback);
    },
    onUnmaximize: (callback: () => void) => {
      ipcRenderer.on('window.unmaximized', callback);
    },
    toggleDevTools: () => ipcRenderer.invoke('window.toggleDevTools'),
    isDev: () => ipcRenderer.invoke('window.isDev'),
  },
  config: {
    get: <T = unknown>(key: string) =>
      ipcRenderer.invoke('config:get', key).then((result) => result.data as T),
    set: (key: string, value: unknown) =>
      ipcRenderer.invoke('config:set', key, value).then((result) => result.success),
    getAll: () =>
      ipcRenderer.invoke('config:getAll').then((result) => result.data),
    getRecentFiles: () =>
      ipcRenderer.invoke('config:getRecentFiles').then((result) => result.data),
    getRecentFolders: () =>
      ipcRenderer.invoke('config:getRecentFolders').then((result) => result.data),
    addRecentFile: (filePath: string) =>
      ipcRenderer.invoke('config:addRecentFile', filePath).then((result) => result.success),
    addRecentFolder: (folderPath: string) =>
      ipcRenderer.invoke('config:addRecentFolder', folderPath).then((result) => result.success),
    onConfigChange: (callback: (key: string, value: unknown) => void) => {
      ipcRenderer.on('config:changed', (_event, data: { key: string; value: unknown }) => {
        callback(data.key, data.value);
      });
    },
  },
};

// 通过 contextBridge 安全地暴露 API
try {
  contextBridge.exposeInMainWorld('electron', electronAPI);
} catch (error) {
  console.error('Failed to expose Electron API:', error);
}
