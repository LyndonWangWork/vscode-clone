import { Button, Toolbar } from '@fluentui/react-components';
import { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import MonacoEditor from '../components/Editor/MonacoEditor';

function EditorPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [content, setContent] = useState('');
  const [filePath, setFilePath] = useState<string | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [language, setLanguage] = useState('c');

  // 从文件路径获取语言
  const getLanguageFromPath = (path: string): string => {
    const ext = path.split('.').pop()?.toLowerCase();
    const langMap: Record<string, string> = {
      c: 'c',
      cpp: 'cpp',
      cc: 'cpp',
      cxx: 'cpp',
      h: 'c',
      hpp: 'cpp',
      hxx: 'cpp',
      js: 'javascript',
      jsx: 'javascript',
      ts: 'typescript',
      tsx: 'typescript',
      py: 'python',
      json: 'json',
      md: 'markdown',
      txt: 'plaintext',
    };
    return langMap[ext || ''] || 'plaintext';
  };

  // 加载文件
  const loadFile = useCallback(async (path: string) => {
    const result = await window.electron.file.read(path);
    if (result.success && result.content) {
      setContent(result.content);
      setFilePath(path);
      setLanguage(getLanguageFromPath(path));
      setIsDirty(false);
    } else {
      console.error('Failed to load file:', result.error);
    }
  }, []);

  // 保存文件
  const handleSave = useCallback(async () => {
    if (!filePath) return;
    const result = await window.electron.file.save(filePath, content);
    if (result.success) {
      setIsDirty(false);
    } else {
      console.error('Failed to save file:', result.error);
    }
  }, [filePath, content]);

  // 初始化加载
  useEffect(() => {
    const state = location.state as { filePath?: string };
    if (state?.filePath) {
      loadFile(state.filePath);
    }
  }, [location.state, loadFile]);

  // 键盘快捷键
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 's') {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleSave]);

  const handleContentChange = (value: string | undefined) => {
    setContent(value || '');
    setIsDirty(true);
  };

  return (
    <div className="flex flex-col h-full">
      {/* 工具栏 */}
      <Toolbar className="border-b">
        <Button onClick={() => navigate('/home')}>返回</Button>
        <Button appearance="primary" onClick={handleSave} disabled={!isDirty}>
          保存 {isDirty && '*'}
        </Button>
        <div className="flex-1" />
        <span className="text-sm opacity-70">
          {filePath || '未打开文件'} {language && `(${language})`}
        </span>
      </Toolbar>

      {/* 编辑器 */}
      <div className="flex-1 overflow-hidden">
        <MonacoEditor
          value={content}
          onChange={handleContentChange}
          language={language}
        />
      </div>
    </div>
  );
}

export default EditorPage;
