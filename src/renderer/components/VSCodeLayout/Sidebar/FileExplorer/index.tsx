import { useState, useEffect } from 'react';
import { useLayout } from '../../../../contexts/LayoutContext';
import FileTreeItem, { FileItem } from './FileTreeItem';
import './styles.css';

export function FileExplorer() {
  const { state, dispatch } = useLayout();
  const [files, setFiles] = useState<FileItem[]>([]);

  useEffect(() => {
    if (state.currentFolderPath) {
      loadFolder(state.currentFolderPath);
    }
  }, [state.currentFolderPath]);

  const loadFolder = async (folderPath: string) => {
    try {
      const result = await window.electron.file.readFolder(folderPath);
      if (result.success && result.items) {
        setFiles(result.items);
      } else {
        console.error('Failed to read folder:', result.error);
        setFiles([]);
      }
    } catch (error) {
      console.error('Failed to load folder:', error);
      setFiles([]);
    }
  };

  const handleOpenFolder = async () => {
    try {
      const folderPath = await window.electron.file.openFolder();
      if (!folderPath) return;

      dispatch({ type: 'SET_CURRENT_FOLDER', payload: folderPath });
    } catch (error) {
      console.error('Failed to open folder:', error);
    }
  };

  const handleFileClick = async (item: FileItem) => {
    try {
      // 使用 IPC 读取文件内容
      const result = await window.electron.file.read(item.path);

      if (!result.success) {
        console.error('Failed to read file:', result.error);
        return;
      }

      // 确定语言模式
      const ext = item.name.split('.').pop()?.toLowerCase();
      let language = 'plaintext';
      if (ext === 'ts' || ext === 'tsx') language = 'typescript';
      else if (ext === 'js' || ext === 'jsx') language = 'javascript';
      else if (ext === 'json') language = 'json';
      else if (ext === 'css') language = 'css';
      else if (ext === 'md') language = 'markdown';
      else if (ext === 'c' || ext === 'cpp') language = 'cpp';
      else if (ext === 'h') language = 'c';

      // 打开文件
      dispatch({
        type: 'OPEN_FILE',
        payload: {
          id: item.path,
          path: item.path,
          name: item.name,
          content: result.content || '',
          language,
          isDirty: false,
        },
      });
    } catch (error) {
      console.error('Failed to open file:', error);
    }
  };

  const handleFolderExpand = async (folderPath: string): Promise<FileItem[]> => {
    try {
      const result = await window.electron.file.readFolder(folderPath);
      if (result.success && result.items) {
        return result.items;
      }
      return [];
    } catch (error) {
      console.error('Failed to expand folder:', error);
      return [];
    }
  };

  return (
    <div className="file-explorer">
      <div className="file-explorer-header">
        <span className="file-explorer-title text-base">资源管理器</span>
        <button
          type="button"
          className="file-explorer-open-btn"
          onClick={handleOpenFolder}
          title="打开文件夹"
        >
          📁
        </button>
      </div>
      <div className="file-explorer-content">
        {files.length === 0 && !state.currentFolderPath ? (
          <div className="file-explorer-empty">
            <p>未打开文件夹</p>
            <button type="button" onClick={handleOpenFolder}>
              打开文件夹
            </button>
          </div>
        ) : (
          files.map((item, index) => (
            <FileTreeItem
              key={`${item.path}-${index}`}
              item={item}
              level={0}
              onFileClick={handleFileClick}
              onFolderExpand={handleFolderExpand}
            />
          ))
        )}
      </div>
    </div>
  );
}

export default FileExplorer;
