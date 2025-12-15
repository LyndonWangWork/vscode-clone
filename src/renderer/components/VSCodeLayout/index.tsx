import { useMemo } from 'react';
import { LayoutProvider, useLayout } from '../../contexts/LayoutContext';
import { useKeyboardShortcuts, useFileSave, useAutoSave } from '../../hooks';
import MenuBar from './MenuBar';
import ActivityBar from './ActivityBar';
import Sidebar from './Sidebar';
import EditorArea from './EditorArea';
import Panel from './Panel';
import StatusBar from './StatusBar';
import './layout.css';

function VSCodeLayoutContent() {
  const { state, dispatch } = useLayout();
  const { saveFile } = useFileSave();

  // 启用自动保存
  useAutoSave();

  // 定义快捷键
  const shortcuts = useMemo(
    () => [
      {
        key: 'b',
        ctrl: true,
        action: () => dispatch({ type: 'TOGGLE_SIDEBAR' }),
      },
      {
        key: 'j',
        ctrl: true,
        action: () => dispatch({ type: 'TOGGLE_PANEL' }),
      },
      {
        key: 'w',
        ctrl: true,
        action: () => {
          if (state.activeFileId) {
            dispatch({ type: 'CLOSE_FILE', payload: state.activeFileId });
          }
        },
      },
      {
        key: 's',
        ctrl: true,
        action: () => saveFile(),
      },
    ],
    [dispatch, state.activeFileId, saveFile]
  );

  // 注册快捷键
  useKeyboardShortcuts(shortcuts);

  return (
    <div className="vscode-layout">
      <MenuBar />
      <div className="vscode-body">
        <ActivityBar />
        <div className="vscode-main">
          <Sidebar />
          <div className="vscode-center">
            <EditorArea />
            <Panel />
          </div>
        </div>
      </div>
      <StatusBar />
    </div>
  );
}

export function VSCodeLayout() {
  return (
    <LayoutProvider>
      <VSCodeLayoutContent />
    </LayoutProvider>
  );
}

export default VSCodeLayout;
