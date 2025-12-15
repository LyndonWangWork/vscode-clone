/**
 * FileContext - 文件操作管理
 * 管理打开的文件列表、活动文件、文件内容更新等
 */
import { createContext, useContext, useReducer, ReactNode } from 'react';
import type { OpenFile } from '../types/layout';

// ============================================
// State 接口
// ============================================

export interface FileState {
  openFiles: OpenFile[];
  activeFileId: string | null;
}

// ============================================
// Action 类型
// ============================================

export type FileAction =
  | { type: 'OPEN_FILE'; payload: OpenFile }
  | { type: 'CLOSE_FILE'; payload: string }
  | { type: 'SET_ACTIVE_FILE'; payload: string | null }
  | { type: 'UPDATE_FILE_CONTENT'; payload: { id: string; content: string } }
  | { type: 'SET_FILE_DIRTY'; payload: { id: string; isDirty: boolean } }
  | { type: 'UPDATE_FILE'; payload: { id: string; path?: string; name?: string; isDirty?: boolean; eol?: 'LF' | 'CRLF' } };

// ============================================
// 初始状态
// ============================================

const initialFileState: FileState = {
  openFiles: [],
  activeFileId: null,
};

// ============================================
// Reducer
// ============================================

function fileReducer(state: FileState, action: FileAction): FileState {
  switch (action.type) {
    case 'OPEN_FILE': {
      const existingFile = state.openFiles.find((f) => f.id === action.payload.id);
      if (existingFile) {
        return {
          ...state,
          activeFileId: action.payload.id,
        };
      }
      return {
        ...state,
        openFiles: [...state.openFiles, action.payload],
        activeFileId: action.payload.id,
      };
    }

    case 'CLOSE_FILE': {
      const newOpenFiles = state.openFiles.filter((f) => f.id !== action.payload);
      let newActiveFileId = state.activeFileId;

      if (state.activeFileId === action.payload) {
        const closedIndex = state.openFiles.findIndex((f) => f.id === action.payload);
        if (newOpenFiles.length > 0) {
          const nextIndex = closedIndex >= newOpenFiles.length ? closedIndex - 1 : closedIndex;
          newActiveFileId = newOpenFiles[nextIndex]?.id || null;
        } else {
          newActiveFileId = null;
        }
      }

      return {
        ...state,
        openFiles: newOpenFiles,
        activeFileId: newActiveFileId,
      };
    }

    case 'SET_ACTIVE_FILE':
      return {
        ...state,
        activeFileId: action.payload,
      };

    case 'UPDATE_FILE_CONTENT':
      return {
        ...state,
        openFiles: state.openFiles.map((file) =>
          file.id === action.payload.id
            ? { ...file, content: action.payload.content, isDirty: true }
            : file
        ),
      };

    case 'SET_FILE_DIRTY':
      return {
        ...state,
        openFiles: state.openFiles.map((file) =>
          file.id === action.payload.id
            ? { ...file, isDirty: action.payload.isDirty }
            : file
        ),
      };

    case 'UPDATE_FILE': {
      const updatedFiles = state.openFiles.map((file) =>
        file.id === action.payload.id
          ? {
              ...file,
              ...(action.payload.path !== undefined && { path: action.payload.path }),
              ...(action.payload.name !== undefined && { name: action.payload.name }),
              ...(action.payload.isDirty !== undefined && { isDirty: action.payload.isDirty }),
              ...(action.payload.eol !== undefined && { eol: action.payload.eol }),
            }
          : file
      );

      // 如果更新了 path，同时更新文件的 id 和 activeFileId
      let newActiveFileId = state.activeFileId;
      if (action.payload.path && state.activeFileId === action.payload.id) {
        newActiveFileId = action.payload.path;
        return {
          ...state,
          openFiles: updatedFiles.map((file) =>
            file.id === action.payload.id
              ? { ...file, id: action.payload.path! }
              : file
          ),
          activeFileId: newActiveFileId,
        };
      }

      return {
        ...state,
        openFiles: updatedFiles,
      };
    }

    default:
      return state;
  }
}

// ============================================
// Context
// ============================================

interface FileContextType {
  state: FileState;
  dispatch: React.Dispatch<FileAction>;
}

const FileContext = createContext<FileContextType | undefined>(undefined);

// ============================================
// Provider
// ============================================

interface FileProviderProps {
  children: ReactNode;
}

export function FileProvider({ children }: FileProviderProps) {
  const [state, dispatch] = useReducer(fileReducer, initialFileState);

  return (
    <FileContext.Provider value={{ state, dispatch }}>
      {children}
    </FileContext.Provider>
  );
}

// ============================================
// Hook
// ============================================

export function useFile() {
  const context = useContext(FileContext);
  if (context === undefined) {
    throw new Error('useFile must be used within a FileProvider');
  }
  return context;
}

// 导出初始状态供测试使用
export { initialFileState };
