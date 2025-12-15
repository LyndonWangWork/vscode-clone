import { memo, useRef, useState, useEffect } from 'react';
import { useLayout } from '../../../contexts/LayoutContext';
import { logger } from '../../../utils/logger';
import './welcome.css';

// 获取文件语言模式
function getLanguageFromExt(ext: string | undefined): string {
  if (!ext) return 'plaintext';
  const langMap: Record<string, string> = {
    ts: 'typescript',
    tsx: 'typescript',
    js: 'javascript',
    jsx: 'javascript',
    json: 'json',
    css: 'css',
    md: 'markdown',
    c: 'c',
    cpp: 'cpp',
    h: 'c',
    hpp: 'cpp',
  };
  return langMap[ext.toLowerCase()] || 'plaintext';
}

// 缩短路径显示
function shortenPath(path: string): string {
  const maxLength = 50;
  if (path.length <= maxLength) return path;

  const parts = path.split(/[\\/]/);
  if (parts.length <= 3) return path;

  return `${parts[0]}/.../${parts.slice(-2).join('/')}`;
}

export const WelcomePage = memo(function WelcomePage() {
  const { dispatch } = useLayout();
  const untitledCounterRef = useRef(1);
  const [recentFiles, setRecentFiles] = useState<string[]>([]);
  const [recentFolders, setRecentFolders] = useState<string[]>([]);

  // 加载最近文件和文件夹
  useEffect(() => {
    const loadRecent = async () => {
      try {
        const files = await window.electron.config.getRecentFiles();
        const folders = await window.electron.config.getRecentFolders();
        setRecentFiles(files || []);
        setRecentFolders(folders || []);
      } catch (error) {
        logger.error('Failed to load recent files:', error);
      }
    };
    loadRecent();
  }, []);

  const handleOpenFile = async () => {
    try {
      const filePath = await window.electron.file.open();
      if (!filePath) return;

      await openFileByPath(filePath);
    } catch (error) {
      logger.error('Failed to open file:', error);
    }
  };

  const openFileByPath = async (filePath: string) => {
    try {
      // 读取文件内容
      const result = await window.electron.file.read(filePath);
      if (!result.success) {
        logger.error('Failed to read file:', result.error);
        return;
      }

      // 确定语言模式
      const fileName = filePath.split(/[/\\]/).pop() || '';
      const ext = fileName.split('.').pop();
      const language = getLanguageFromExt(ext);

      // 打开文件到编辑器
      dispatch({
        type: 'OPEN_FILE',
        payload: {
          id: filePath,
          path: filePath,
          name: fileName,
          content: result.content || '',
          language,
          isDirty: false,
        },
      });

      // 添加到最近文件
      await window.electron.config.addRecentFile(filePath);
    } catch (error) {
      logger.error('Failed to open file:', error);
    }
  };

  const handleOpenFolder = async () => {
    try {
      const folderPath = await window.electron.file.openFolder();
      if (!folderPath) return;

      await openFolderByPath(folderPath);
    } catch (error) {
      logger.error('Failed to open folder:', error);
    }
  };

  const openFolderByPath = async (folderPath: string) => {
    try {
      // 设置当前文件夹
      dispatch({ type: 'SET_CURRENT_FOLDER', payload: folderPath });

      // 切换到 FileExplorer 视图
      dispatch({ type: 'SET_SIDEBAR_VIEW', payload: 'explorer' });
      dispatch({ type: 'SET_SIDEBAR_VISIBLE', payload: true });

      // 添加到最近文件夹
      await window.electron.config.addRecentFolder(folderPath);
    } catch (error) {
      logger.error('Failed to open folder:', error);
    }
  };

  const handleNewFile = () => {
    const untitledId = `untitled-${untitledCounterRef.current}`;
    const untitledName = `Untitled-${untitledCounterRef.current}`;
    untitledCounterRef.current += 1;

    dispatch({
      type: 'OPEN_FILE',
      payload: {
        id: untitledId,
        path: untitledId,
        name: untitledName,
        content: '',
        language: 'plaintext',
        isDirty: true,
      },
    });
  };

  return (
    <div className="welcome-page">
      <div className="welcome-content">
        <h1 className="welcome-title">DRIVER IDE</h1>
        <p className="welcome-subtitle pt-4 ">设备驱动程序开发集成环境</p>

        <section className="welcome-section">
          <h2>开始</h2>
          <ul className="welcome-list">
            <li className="welcome-list-item" onClick={handleOpenFile}>
              <span className="welcome-icon">📄</span>
              <div className="welcome-item-content">
                <span className="welcome-item-title">打开文件...</span>
                <span className="welcome-item-shortcut">Ctrl+O</span>
              </div>
            </li>
            <li className="welcome-list-item" onClick={handleOpenFolder}>
              <span className="welcome-icon">📁</span>
              <div className="welcome-item-content">
                <span className="welcome-item-title">打开文件夹...</span>
                <span className="welcome-item-shortcut">Ctrl+K Ctrl+O</span>
              </div>
            </li>
            <li className="welcome-list-item" onClick={handleNewFile}>
              <span className="welcome-icon">📝</span>
              <div className="welcome-item-content">
                <span className="welcome-item-title">新建文件</span>
                <span className="welcome-item-shortcut">Ctrl+N</span>
              </div>
            </li>
          </ul>
        </section>

        {(recentFiles.length > 0 || recentFolders.length > 0) && (
          <section className="welcome-section">
            <h2>最近使用</h2>
            <ul className="welcome-list">
              {recentFolders.slice(0, 3).map((folderPath) => {
                const folderName = folderPath.split(/[/\\]/).pop() || folderPath;
                return (
                  <li
                    key={folderPath}
                    className="welcome-list-item recent-item"
                    onClick={() => openFolderByPath(folderPath)}
                  >
                    <span className="welcome-icon">📁</span>
                    <div className="welcome-item-content">
                      <span className="welcome-item-title">{folderName}</span>
                      <span className="welcome-item-path">{shortenPath(folderPath)}</span>
                    </div>
                  </li>
                );
              })}
              {recentFiles.slice(0, 5).map((filePath) => {
                const fileName = filePath.split(/[/\\]/).pop() || filePath;
                return (
                  <li
                    key={filePath}
                    className="welcome-list-item recent-item"
                    onClick={() => openFileByPath(filePath)}
                  >
                    <span className="welcome-icon">📄</span>
                    <div className="welcome-item-content">
                      <span className="welcome-item-title">{fileName}</span>
                      <span className="welcome-item-path">{shortenPath(filePath)}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <section className="welcome-section">
          <h2>帮助</h2>
          <ul className="welcome-list">
            <li className="welcome-link-item">
              <a href="#" onClick={(e) => e.preventDefault()}>
                ⌨️ 快捷键参考
              </a>
            </li>
            <li className="welcome-link-item">
              <a href="#" onClick={(e) => e.preventDefault()}>
                📖 文档
              </a>
            </li>
            <li className="welcome-link-item">
              <a href="#" onClick={(e) => e.preventDefault()}>
                🎉 发布说明
              </a>
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
});

export default WelcomePage;
