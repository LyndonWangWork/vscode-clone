import { createContext, useContext, useState, useEffect, ReactNode, useMemo, useCallback } from 'react';

// 主题类型
export type AppTheme = 'light' | 'dark';

interface ThemeContextType {
  // 应用主题（UI 框架主题）
  theme: AppTheme;
  isDarkMode: boolean;
  toggleTheme: () => void;
  setTheme: (theme: AppTheme) => void;

  // 编辑器主题（Monaco 编辑器主题）
  editorTheme: AppTheme;
  isEditorDarkMode: boolean;
  toggleEditorTheme: () => void;
  setEditorTheme: (theme: AppTheme) => void;

  // 同步主题（编辑器跟随应用主题）
  syncThemes: boolean;
  setSyncThemes: (sync: boolean) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
  defaultTheme?: AppTheme;
  defaultSyncThemes?: boolean;
}

export function ThemeProvider({
  children,
  defaultTheme = 'dark',
  defaultSyncThemes = true,
}: ThemeProviderProps) {
  const [theme, setThemeState] = useState<AppTheme>(defaultTheme);
  const [editorTheme, setEditorThemeState] = useState<AppTheme>(defaultTheme);
  const [syncThemes, setSyncThemesState] = useState(defaultSyncThemes);

  // 从配置加载主题
  useEffect(() => {
    window.electron.config.get<AppTheme>('theme').then((savedTheme) => {
      if (savedTheme) {
        setThemeState(savedTheme);
        // 初始加载时同步编辑器主题
        if (defaultSyncThemes) {
          setEditorThemeState(savedTheme);
        }
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 设置应用主题
  const setTheme = useCallback((newTheme: AppTheme) => {
    setThemeState(newTheme);
    window.electron.config.set('theme', newTheme);
  }, []);

  // 设置编辑器主题
  const setEditorTheme = useCallback((newTheme: AppTheme) => {
    setEditorThemeState(newTheme);
  }, []);

  // 同步编辑器主题
  useEffect(() => {
    if (syncThemes) {
      setEditorThemeState(theme);
    }
  }, [theme, syncThemes]);

  // 切换应用主题
  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const newTheme = prev === 'dark' ? 'light' : 'dark';
      window.electron.config.set('theme', newTheme);
      return newTheme;
    });
  }, []);

  // 切换编辑器主题
  const toggleEditorTheme = useCallback(() => {
    setEditorThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  // 设置主题同步
  const setSyncThemes = useCallback((sync: boolean) => {
    setSyncThemesState(sync);
  }, []);

  // 同步 data-theme 属性
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const value = useMemo(
    () => ({
      theme,
      isDarkMode: theme === 'dark',
      toggleTheme,
      setTheme,
      editorTheme,
      isEditorDarkMode: editorTheme === 'dark',
      toggleEditorTheme,
      setEditorTheme,
      syncThemes,
      setSyncThemes,
    }),
    [theme, editorTheme, syncThemes, toggleTheme, setTheme, toggleEditorTheme, setEditorTheme, setSyncThemes]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

// 统一的主题 Hook
export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

// 向后兼容的导出
export { ThemeContext };

// 编辑器主题 Hook（向后兼容）
export function useEditorTheme() {
  const { editorTheme, isEditorDarkMode, toggleEditorTheme, setEditorTheme } = useTheme();
  return {
    editorTheme,
    isEditorDarkMode,
    toggleEditorTheme,
    setEditorTheme,
  };
}
