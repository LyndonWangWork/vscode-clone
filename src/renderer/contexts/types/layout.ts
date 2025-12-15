/**
 * Layout Context 共享类型定义
 * 所有 Context Slice 的公共类型
 */

// ============================================
// 文件相关类型
// ============================================

export interface OpenFile {
  id: string;
  path: string;
  name: string;
  content: string;
  language?: string;
  isDirty?: boolean;
  eol?: 'LF' | 'CRLF';
}

// ============================================
// UI 状态相关类型
// ============================================

export type SidebarView = 'explorer' | 'search' | 'scm' | 'extensions';

export interface SidebarState {
  visible: boolean;
  width: number;
  activeView: SidebarView;
}

export type PanelTab = 'terminal' | 'output' | 'problems';

export interface PanelState {
  visible: boolean;
  height: number;
  activeTab: PanelTab;
}

// ============================================
// 编辑器状态相关类型
// ============================================

export interface CursorPosition {
  line: number;
  column: number;
}

export interface Selection {
  charCount: number;
  lineCount: number;
}

// ============================================
// 组合状态类型（向后兼容）
// ============================================

export interface LayoutState {
  // UI 状态
  sidebar: SidebarState;
  panel: PanelState;
  currentFolderPath: string | null;
  // 文件状态
  openFiles: OpenFile[];
  activeFileId: string | null;
  // 编辑器状态
  cursorPosition: CursorPosition | null;
  selection: Selection | null;
}
