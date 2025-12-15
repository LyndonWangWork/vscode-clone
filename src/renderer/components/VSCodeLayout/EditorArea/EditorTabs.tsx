import { useEffect, useRef, useCallback } from 'react';
import { useLayout, OpenFile } from '../../../contexts/LayoutContext';
import { useUnsavedChangesDialog } from '../../../hooks/useUnsavedChangesDialog';
import { UnsavedChangesDialog } from '../UnsavedChangesDialog';
import './tabs.css';

const CloseIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
    <path fillRule="evenodd" clipRule="evenodd" d="M8 8.707l3.646 3.647.708-.707L8.707 8l3.647-3.646-.707-.708L8 7.293 4.354 3.646l-.707.708L7.293 8l-3.646 3.646.707.708L8 8.707z"/>
  </svg>
);

export function EditorTabs() {
  const { state, dispatch } = useLayout();
  const tabRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  const handleSaveFile = useCallback(async (file: OpenFile) => {
    const isUntitled = file.path.startsWith('untitled-');

    if (isUntitled) {
      const result = await window.electron.file.saveAs(file.name, file.content);
      if (result.success && result.filePath) {
        const fileName = result.filePath.split(/[/\\]/).pop() || file.name;
        dispatch({
          type: 'UPDATE_FILE',
          payload: {
            id: file.id,
            path: result.filePath,
            name: fileName,
            isDirty: false,
          },
        });
      }
    } else {
      const result = await window.electron.file.save(file.path, file.content);
      if (result.success) {
        dispatch({
          type: 'SET_FILE_DIRTY',
          payload: { id: file.id, isDirty: false },
        });
      }
    }
  }, [dispatch]);

  const handleCloseFile = useCallback((fileId: string) => {
    dispatch({ type: 'CLOSE_FILE', payload: fileId });
  }, [dispatch]);

  const {
    dialogOpen,
    fileToClose,
    requestClose,
    handleSave,
    handleDiscard,
    handleCancel,
  } = useUnsavedChangesDialog({
    openFiles: state.openFiles,
    onSaveFile: handleSaveFile,
    onCloseFile: handleCloseFile,
  });

  // 当 activeFileId 变化时，滚动对应的 tab 到可见区域
  useEffect(() => {
    if (state.activeFileId) {
      const tabElement = tabRefs.current.get(state.activeFileId);
      if (tabElement) {
        tabElement.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
          inline: 'nearest',
        });
      }
    }
  }, [state.activeFileId]);

  const handleTabClick = (fileId: string) => {
    dispatch({ type: 'SET_ACTIVE_FILE', payload: fileId });
  };

  const handleCloseTab = (fileId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    requestClose(fileId);
  };

  if (state.openFiles.length === 0) {
    return null;
  }

  return (
    <>
      <div className="editor-tabs">
        <div className="tabs-container">
          {state.openFiles.map((file) => (
            <div
              key={file.id}
              ref={(el) => {
                if (el) {
                  tabRefs.current.set(file.id, el);
                } else {
                  tabRefs.current.delete(file.id);
                }
              }}
              className={`tab ${file.id === state.activeFileId ? 'active' : ''}`}
              onClick={() => handleTabClick(file.id)}
            >
              <span className="tab-label">
                {file.isDirty && <span className="tab-dirty-indicator">●</span>}
                {file.name}
              </span>
              <button
                className="tab-close"
                onClick={(e) => handleCloseTab(file.id, e)}
                aria-label="Close"
              >
                <CloseIcon />
              </button>
            </div>
          ))}
        </div>
      </div>
      <UnsavedChangesDialog
        open={dialogOpen}
        fileName={fileToClose?.name || ''}
        onSave={handleSave}
        onDiscard={handleDiscard}
        onCancel={handleCancel}
      />
    </>
  );
}

export default EditorTabs;
