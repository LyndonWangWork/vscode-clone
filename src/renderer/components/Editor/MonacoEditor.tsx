import Editor, { OnMount, loader } from '@monaco-editor/react';
import { editor } from 'monaco-editor';
import { useEffect, useRef, useMemo } from 'react';
import { useEditorTheme } from '../../contexts/ThemeContext';
import { useLayout } from '../../contexts/LayoutContext';
import { throttle } from '../../utils/throttle';

// 配置 Monaco Editor 的 TypeScript 编译器选项
loader.init().then((monaco) => {
  // TypeScript 编译器选项
  monaco.languages.typescript.typescriptDefaults.setCompilerOptions({
    target: monaco.languages.typescript.ScriptTarget.ES2020,
    allowNonTsExtensions: true,
    moduleResolution: monaco.languages.typescript.ModuleResolutionKind.NodeJs,
    module: monaco.languages.typescript.ModuleKind.ESNext,
    noEmit: true,
    esModuleInterop: true,
    jsx: monaco.languages.typescript.JsxEmit.React,
    reactNamespace: 'React',
    allowJs: true,
    typeRoots: ['node_modules/@types'],
  });

  // JavaScript 编译器选项
  monaco.languages.typescript.javascriptDefaults.setCompilerOptions({
    target: monaco.languages.typescript.ScriptTarget.ES2020,
    allowNonTsExtensions: true,
    moduleResolution: monaco.languages.typescript.ModuleResolutionKind.NodeJs,
    module: monaco.languages.typescript.ModuleKind.ESNext,
    noEmit: true,
    esModuleInterop: true,
    jsx: monaco.languages.typescript.JsxEmit.React,
    reactNamespace: 'React',
    allowJs: true,
  });

  // 诊断选项 - 关闭语义验证以减少误报错误
  monaco.languages.typescript.typescriptDefaults.setDiagnosticsOptions({
    noSemanticValidation: true, // 关闭语义验证
    noSyntaxValidation: false, // 保留语法验证
  });

  monaco.languages.typescript.javascriptDefaults.setDiagnosticsOptions({
    noSemanticValidation: true,
    noSyntaxValidation: false,
  });
});

interface MonacoEditorProps {
  value: string;
  onChange?: (value: string | undefined) => void;
  language?: string;
}

function MonacoEditor({ value, onChange, language = 'c' }: MonacoEditorProps) {
  const { isEditorDarkMode } = useEditorTheme();
  const { dispatch } = useLayout();
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);

  // Throttled cursor position update
  const updateCursorPosition = useMemo(
    () =>
      throttle((line: number, column: number) => {
        dispatch({
          type: 'SET_CURSOR_POSITION',
          payload: { line, column },
        });
      }, 100),
    [dispatch]
  );

  const handleEditorDidMount: OnMount = (editor) => {
    editorRef.current = editor;

    // Listen to cursor position changes
    editor.onDidChangeCursorPosition((e) => {
      updateCursorPosition(e.position.lineNumber, e.position.column);
    });

    // Listen to selection changes
    editor.onDidChangeCursorSelection((_e) => {
      const selection = editor.getSelection();
      if (selection && !selection.isEmpty()) {
        const selectedText = editor.getModel()?.getValueInRange(selection) || '';
        const charCount = selectedText.length;
        const lineCount = selection.endLineNumber - selection.startLineNumber + 1;

        dispatch({
          type: 'SET_SELECTION',
          payload: { charCount, lineCount },
        });
      } else {
        dispatch({
          type: 'SET_SELECTION',
          payload: null,
        });
      }
    });

    // Set initial cursor position
    const position = editor.getPosition();
    if (position) {
      dispatch({
        type: 'SET_CURSOR_POSITION',
        payload: { line: position.lineNumber, column: position.column },
      });
    }
  };

  useEffect(() => {
    // 更新主题
    if (editorRef.current) {
      editorRef.current.updateOptions({
        theme: isEditorDarkMode ? 'vs-dark' : 'vs-light',
      });
    }
  }, [isEditorDarkMode]);

  return (
    <Editor
      height="100%"
      language={language}
      value={value}
      onChange={onChange}
      theme={isEditorDarkMode ? 'vs-dark' : 'vs-light'}
      onMount={handleEditorDidMount}
      options={{
        fontSize: 14,
        fontFamily: 'Cascadia Code, Fira Code, Consolas, Monaco, Courier New, monospace',
        minimap: { enabled: true },
        lineNumbers: 'on',
        rulers: [80, 120],
        wordWrap: 'off',
        automaticLayout: true,
        scrollBeyondLastLine: false,
        tabSize: 4,
        insertSpaces: true,
        formatOnPaste: true,
        formatOnType: true,
        fixedOverflowWidgets: true, // 将溢出小部件固定定位，避免被侧边栏遮挡
      }}
    />
  );
}

export default MonacoEditor;
