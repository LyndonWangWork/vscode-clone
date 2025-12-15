/**
 * LayoutContext - 组合 Provider（向后兼容层）
 *
 * 此文件将三个独立的 Context Slice 组合在一起，提供向后兼容的 API。
 * 新代码建议直接使用细粒度的 Hook：useUIState, useFile, useEditorState
 */
import { ReactNode, useCallback, useMemo } from 'react';

// 导入 Slice Providers 和 Hooks
import { UIStateProvider, useUIState } from './slices/UIStateContext';
import { FileProvider, useFile } from './slices/FileContext';
import { EditorStateProvider, useEditorState } from './slices/EditorStateContext';

// 导入类型
import type { UIStateAction } from './slices/UIStateContext';
import type { FileAction } from './slices/FileContext';
import type { EditorStateAction } from './slices/EditorStateContext';
import type { LayoutState, OpenFile } from './types/layout';

// ============================================
// 重新导出类型（向后兼容）
// ============================================

export type { OpenFile, LayoutState };
export type { SidebarView, PanelTab, CursorPosition, Selection } from './types/layout';

// 组合 Action 类型
export type LayoutAction = UIStateAction | FileAction | EditorStateAction;

// ============================================
// 组合 Provider
// ============================================

interface LayoutProviderProps {
  children: ReactNode;
}

/**
 * LayoutProvider - 组合所有 Context Slice
 * Provider 嵌套顺序：UIState(外) -> File -> EditorState(内)
 * 按变化频率从低到高排列，优化渲染性能
 */
export function LayoutProvider({ children }: LayoutProviderProps) {
  return (
    <UIStateProvider>
      <FileProvider>
        <EditorStateProvider>
          {children}
        </EditorStateProvider>
      </FileProvider>
    </UIStateProvider>
  );
}

// ============================================
// Action 类型判断辅助函数
// ============================================

const UI_ACTION_TYPES = new Set([
  'TOGGLE_SIDEBAR',
  'SET_SIDEBAR_VISIBLE',
  'SET_SIDEBAR_VIEW',
  'SET_SIDEBAR_WIDTH',
  'TOGGLE_PANEL',
  'SET_PANEL_VISIBLE',
  'SET_PANEL_TAB',
  'SET_PANEL_HEIGHT',
  'SET_CURRENT_FOLDER',
]);

const FILE_ACTION_TYPES = new Set([
  'OPEN_FILE',
  'CLOSE_FILE',
  'SET_ACTIVE_FILE',
  'UPDATE_FILE_CONTENT',
  'SET_FILE_DIRTY',
  'UPDATE_FILE',
]);

const EDITOR_ACTION_TYPES = new Set([
  'SET_CURSOR_POSITION',
  'SET_SELECTION',
]);

function isUIAction(action: LayoutAction): action is UIStateAction {
  return UI_ACTION_TYPES.has(action.type);
}

function isFileAction(action: LayoutAction): action is FileAction {
  return FILE_ACTION_TYPES.has(action.type);
}

function isEditorAction(action: LayoutAction): action is EditorStateAction {
  return EDITOR_ACTION_TYPES.has(action.type);
}

// ============================================
// 组合 Hook（向后兼容）
// ============================================

interface LayoutContextType {
  state: LayoutState;
  dispatch: React.Dispatch<LayoutAction>;
}

/**
 * useLayout - 向后兼容的组合 Hook
 *
 * 注意：此 Hook 聚合了所有状态，任何状态变化都会触发重渲染。
 * 如需更好的性能，请使用细粒度的 Hook：
 * - useUIState() - 界面状态
 * - useFile() - 文件操作
 * - useEditorState() - 编辑器状态
 */
export function useLayout(): LayoutContextType {
  const ui = useUIState();
  const file = useFile();
  const editor = useEditorState();

  // 组合状态
  const state = useMemo<LayoutState>(() => ({
    // UI 状态
    sidebar: ui.state.sidebar,
    panel: ui.state.panel,
    currentFolderPath: ui.state.currentFolderPath,
    // 文件状态
    openFiles: file.state.openFiles,
    activeFileId: file.state.activeFileId,
    // 编辑器状态
    cursorPosition: editor.state.cursorPosition,
    selection: editor.state.selection,
  }), [ui.state, file.state, editor.state]);

  // 组合 dispatch - 根据 action 类型路由到对应的 dispatch
  const dispatch = useCallback((action: LayoutAction) => {
    if (isUIAction(action)) {
      ui.dispatch(action);
    } else if (isFileAction(action)) {
      file.dispatch(action);
    } else if (isEditorAction(action)) {
      editor.dispatch(action);
    } else {
      console.warn('Unknown action type:', (action as { type: string }).type);
    }
  }, [ui.dispatch, file.dispatch, editor.dispatch]);

  return { state, dispatch };
}

// ============================================
// 重新导出细粒度 Hook
// ============================================

export { useUIState } from './slices/UIStateContext';
export { useFile } from './slices/FileContext';
export { useEditorState } from './slices/EditorStateContext';
