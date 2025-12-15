/**
 * EditorStateContext - 编辑器状态管理
 * 管理光标位置、选中文本等编辑器相关状态
 */
import { createContext, useContext, useReducer, ReactNode } from 'react';
import type { CursorPosition, Selection } from '../types/layout';

// ============================================
// State 接口
// ============================================

export interface EditorState {
  cursorPosition: CursorPosition | null;
  selection: Selection | null;
}

// ============================================
// Action 类型
// ============================================

export type EditorStateAction =
  | { type: 'SET_CURSOR_POSITION'; payload: CursorPosition | null }
  | { type: 'SET_SELECTION'; payload: Selection | null };

// ============================================
// 初始状态
// ============================================

const initialEditorState: EditorState = {
  cursorPosition: null,
  selection: null,
};

// ============================================
// Reducer
// ============================================

function editorStateReducer(state: EditorState, action: EditorStateAction): EditorState {
  switch (action.type) {
    case 'SET_CURSOR_POSITION':
      return {
        ...state,
        cursorPosition: action.payload,
      };

    case 'SET_SELECTION':
      return {
        ...state,
        selection: action.payload,
      };

    default:
      return state;
  }
}

// ============================================
// Context
// ============================================

interface EditorStateContextType {
  state: EditorState;
  dispatch: React.Dispatch<EditorStateAction>;
}

const EditorStateContext = createContext<EditorStateContextType | undefined>(undefined);

// ============================================
// Provider
// ============================================

interface EditorStateProviderProps {
  children: ReactNode;
}

export function EditorStateProvider({ children }: EditorStateProviderProps) {
  const [state, dispatch] = useReducer(editorStateReducer, initialEditorState);

  return (
    <EditorStateContext.Provider value={{ state, dispatch }}>
      {children}
    </EditorStateContext.Provider>
  );
}

// ============================================
// Hook
// ============================================

export function useEditorState() {
  const context = useContext(EditorStateContext);
  if (context === undefined) {
    throw new Error('useEditorState must be used within an EditorStateProvider');
  }
  return context;
}

// 导出初始状态供测试使用
export { initialEditorState };
