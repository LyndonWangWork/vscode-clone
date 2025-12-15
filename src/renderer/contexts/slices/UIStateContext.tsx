/**
 * UIStateContext - 界面状态管理
 * 管理侧边栏、面板、当前文件夹路径等 UI 相关状态
 */
import { createContext, useContext, useReducer, ReactNode } from 'react';
import type { SidebarState, PanelState, SidebarView, PanelTab } from '../types/layout';

// ============================================
// State 接口
// ============================================

export interface UIState {
  sidebar: SidebarState;
  panel: PanelState;
  currentFolderPath: string | null;
}

// ============================================
// Action 类型
// ============================================

export type UIStateAction =
  | { type: 'TOGGLE_SIDEBAR' }
  | { type: 'SET_SIDEBAR_VISIBLE'; payload: boolean }
  | { type: 'SET_SIDEBAR_VIEW'; payload: SidebarView }
  | { type: 'SET_SIDEBAR_WIDTH'; payload: number }
  | { type: 'TOGGLE_PANEL' }
  | { type: 'SET_PANEL_VISIBLE'; payload: boolean }
  | { type: 'SET_PANEL_TAB'; payload: PanelTab }
  | { type: 'SET_PANEL_HEIGHT'; payload: number }
  | { type: 'SET_CURRENT_FOLDER'; payload: string | null };

// ============================================
// 初始状态
// ============================================

const initialUIState: UIState = {
  sidebar: {
    visible: true,
    width: 300,
    activeView: 'explorer',
  },
  panel: {
    visible: false,
    height: 200,
    activeTab: 'terminal',
  },
  currentFolderPath: null,
};

// ============================================
// Reducer
// ============================================

function uiStateReducer(state: UIState, action: UIStateAction): UIState {
  switch (action.type) {
    case 'TOGGLE_SIDEBAR':
      return {
        ...state,
        sidebar: {
          ...state.sidebar,
          visible: !state.sidebar.visible,
        },
      };

    case 'SET_SIDEBAR_VISIBLE':
      return {
        ...state,
        sidebar: {
          ...state.sidebar,
          visible: action.payload,
        },
      };

    case 'SET_SIDEBAR_VIEW':
      return {
        ...state,
        sidebar: {
          ...state.sidebar,
          activeView: action.payload,
        },
      };

    case 'SET_SIDEBAR_WIDTH':
      return {
        ...state,
        sidebar: {
          ...state.sidebar,
          width: Math.max(170, Math.min(800, action.payload)),
        },
      };

    case 'TOGGLE_PANEL':
      return {
        ...state,
        panel: {
          ...state.panel,
          visible: !state.panel.visible,
        },
      };

    case 'SET_PANEL_VISIBLE':
      return {
        ...state,
        panel: {
          ...state.panel,
          visible: action.payload,
        },
      };

    case 'SET_PANEL_TAB':
      return {
        ...state,
        panel: {
          ...state.panel,
          activeTab: action.payload,
        },
      };

    case 'SET_PANEL_HEIGHT':
      return {
        ...state,
        panel: {
          ...state.panel,
          height: Math.max(100, Math.min(600, action.payload)),
        },
      };

    case 'SET_CURRENT_FOLDER':
      return {
        ...state,
        currentFolderPath: action.payload,
      };

    default:
      return state;
  }
}

// ============================================
// Context
// ============================================

interface UIStateContextType {
  state: UIState;
  dispatch: React.Dispatch<UIStateAction>;
}

const UIStateContext = createContext<UIStateContextType | undefined>(undefined);

// ============================================
// Provider
// ============================================

interface UIStateProviderProps {
  children: ReactNode;
}

export function UIStateProvider({ children }: UIStateProviderProps) {
  const [state, dispatch] = useReducer(uiStateReducer, initialUIState);

  return (
    <UIStateContext.Provider value={{ state, dispatch }}>
      {children}
    </UIStateContext.Provider>
  );
}

// ============================================
// Hook
// ============================================

export function useUIState() {
  const context = useContext(UIStateContext);
  if (context === undefined) {
    throw new Error('useUIState must be used within a UIStateProvider');
  }
  return context;
}

// 导出初始状态供测试使用
export { initialUIState };
