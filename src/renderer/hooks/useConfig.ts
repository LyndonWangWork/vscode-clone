import { useState, useEffect, useCallback } from 'react';
import { AppConfig } from '../../shared/types/config';

// 获取配置值
export function useConfigValue<T>(key: string, defaultValue: T): [T, (value: T) => Promise<boolean>] {
  const [value, setValue] = useState<T>(defaultValue);

  useEffect(() => {
    // 初始加载配置
    window.electron.config.get<T>(key).then((result) => {
      if (result !== undefined) {
        setValue(result);
      }
    });

    // 监听配置变化
    window.electron.config.onConfigChange((changedKey, newValue) => {
      if (changedKey === key) {
        setValue(newValue as T);
      }
    });
  }, [key]);

  const updateValue = useCallback(
    async (newValue: T): Promise<boolean> => {
      const success = await window.electron.config.set(key, newValue);
      if (success) {
        setValue(newValue);
      }
      return success;
    },
    [key]
  );

  return [value, updateValue];
}

// 获取所有配置
export function useAllConfig(): AppConfig | null {
  const [config, setConfig] = useState<AppConfig | null>(null);

  useEffect(() => {
    window.electron.config.getAll().then(setConfig);

    // 监听任何配置变化
    window.electron.config.onConfigChange(() => {
      window.electron.config.getAll().then(setConfig);
    });
  }, []);

  return config;
}

// 主题配置 Hook
export function useThemeConfig(): ['light' | 'dark', (theme: 'light' | 'dark') => Promise<boolean>] {
  return useConfigValue<'light' | 'dark'>('theme', 'dark');
}

// 编辑器配置 Hook
export function useEditorConfig() {
  const [config, setConfig] = useConfigValue('editor', {
    fontSize: 14,
    tabSize: 2,
    autoSave: false,
    autoSaveDelay: 1000,
    wordWrap: 'on' as const,
    minimap: true,
  });

  const updateEditorConfig = useCallback(
    async <K extends keyof typeof config>(key: K, value: (typeof config)[K]): Promise<boolean> => {
      const newConfig = { ...config, [key]: value };
      return setConfig(newConfig);
    },
    [config, setConfig]
  );

  return { config, updateEditorConfig };
}

export default useConfigValue;
