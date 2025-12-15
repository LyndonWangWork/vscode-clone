import { useLayout } from '../../../contexts/LayoutContext';
import WelcomePage from './WelcomePage';
import EditorTabs from './EditorTabs';
import MonacoEditor from '../../Editor/MonacoEditor';
import './styles.css';

export function EditorArea() {
  const { state, dispatch } = useLayout();

  const activeFile = state.openFiles.find((f) => f.id === state.activeFileId);

  const handleEditorChange = (value: string | undefined) => {
    if (activeFile && value !== undefined) {
      dispatch({
        type: 'UPDATE_FILE_CONTENT',
        payload: { id: activeFile.id, content: value },
      });
    }
  };

  // If no files are open, show welcome page
  if (state.openFiles.length === 0) {
    return (
      <div className="editor-area">
        <WelcomePage />
      </div>
    );
  }

  // Show tabs and editor
  return (
    <div className="editor-area">
      <EditorTabs />
      <div className="editor-container">
        {activeFile ? (
          <MonacoEditor
            value={activeFile.content}
            language={activeFile.language || 'plaintext'}
            onChange={handleEditorChange}
          />
        ) : (
          <div className="no-editor-placeholder">
            <p>没有打开的编辑器</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default EditorArea;
