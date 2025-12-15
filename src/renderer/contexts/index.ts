/**
 * Contexts 统一导出
 */

// 主要导出 - 向后兼容
export {
  LayoutProvider,
  useLayout,
  // 细粒度 Hooks
  useUIState,
  useFile,
  useEditorState,
} from './LayoutContext';

// 类型导出
export type {
  OpenFile,
  LayoutState,
  LayoutAction,
  SidebarView,
  PanelTab,
  CursorPosition,
  Selection,
} from './LayoutContext';

// Slice 类型导出（供高级用户使用）
export type { UIState, UIStateAction } from './slices/UIStateContext';
export type { FileState, FileAction } from './slices/FileContext';
export type { EditorState, EditorStateAction } from './slices/EditorStateContext';

// Theme Context
export { ThemeProvider, useTheme } from './ThemeContext';
