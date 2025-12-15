import { useLayout } from '../../../contexts/LayoutContext';
import { useEditorTheme } from '../../../contexts/ThemeContext';
import {
  BranchRegular,
  ErrorCircleRegular,
  WarningRegular,
  WeatherMoonRegular,
  WeatherSunnyRegular,
} from '@fluentui/react-icons';
import { Tooltip, makeStyles } from '@fluentui/react-components';
import { toggleEOL, convertEOL } from '../../../utils/eol';
import './styles.css';

const useStyles = makeStyles({
  tooltip: {
    fontSize: '16px',
    paddingTop: '6px',
    paddingBottom: '6px',
  },
});

export function StatusBar() {
  const styles = useStyles();
  const { state, dispatch } = useLayout();
  const { isEditorDarkMode, toggleEditorTheme } = useEditorTheme();

  const activeFile = state.openFiles.find((f) => f.id === state.activeFileId);

  const handleToggleEOL = () => {
    if (!activeFile || !activeFile.eol) return;

    const newEOL = toggleEOL(activeFile.eol);
    const newContent = convertEOL(activeFile.content, newEOL);

    // Update file content with new EOL
    dispatch({
      type: 'UPDATE_FILE_CONTENT',
      payload: { id: activeFile.id, content: newContent },
    });

    // Update EOL type and mark as dirty
    dispatch({
      type: 'UPDATE_FILE',
      payload: { id: activeFile.id, eol: newEOL, isDirty: true },
    });
  };

  return (
    <div className="status-bar">
      <div className="status-bar-left">
        <Tooltip content={{ children: "当前 Git 分支", className: styles.tooltip }} positioning="above" relationship="label">
          <div className="status-bar-item">
            <BranchRegular style={{ fontSize: 16, marginRight: 4 }} />
            <span>main</span>
          </div>
        </Tooltip>
        <Tooltip content={{ children: "警告和错误", className: styles.tooltip }} positioning="above" relationship="label">
          <div className="status-bar-item">
            <WarningRegular style={{ fontSize: 16, marginRight: 4 }} />
            <span>0</span>
            <ErrorCircleRegular style={{ fontSize: 16, marginLeft: 8, marginRight: 4 }} />
            <span>0</span>
          </div>
        </Tooltip>
      </div>

      <div className="status-bar-right">
        {activeFile && (
          <>
            {state.cursorPosition && (
              <Tooltip content={{ children: "当前光标位置", className: styles.tooltip }} positioning="above" relationship="label">
                <div className="status-bar-item">
                  <span>
                    Ln {state.cursorPosition.line}, Col {state.cursorPosition.column}
                    {state.selection && (
                      <span className="status-bar-selection">
                        ({state.selection.charCount} 个字符{state.selection.lineCount > 1 && `, ${state.selection.lineCount} 行`})
                      </span>
                    )}
                  </span>
                </div>
              </Tooltip>
            )}
            <Tooltip content={{ children: "行尾符类型 (点击切换)", className: styles.tooltip }} positioning="above" relationship="label">
              <div
                className="status-bar-item status-bar-button"
                onClick={handleToggleEOL}
              >
                <span>{activeFile.eol || 'LF'}</span>
              </div>
            </Tooltip>
            <Tooltip content={{ children: "文件编码", className: styles.tooltip }} positioning="above" relationship="label">
              <div className="status-bar-item">
                <span>UTF-8</span>
              </div>
            </Tooltip>
            <Tooltip content={{ children: "语言模式", className: styles.tooltip }} positioning="above" relationship="label">
              <div className="status-bar-item">
                <span>{activeFile.language || 'Plain Text'}</span>
              </div>
            </Tooltip>
          </>
        )}
        <Tooltip content={{ children: "切换编辑器主题", className: styles.tooltip }} positioning="above" relationship="label">
          <button
            className="status-bar-item status-bar-button"
            onClick={toggleEditorTheme}
          >
            {isEditorDarkMode ? (
              <WeatherMoonRegular style={{ fontSize: 16, marginRight: 4 }} />
            ) : (
              <WeatherSunnyRegular style={{ fontSize: 16, marginRight: 4 }} />
            )}
            <span>{isEditorDarkMode ? '深色' : '亮色'}</span>
          </button>
        </Tooltip>
      </div>
    </div>
  );
}

export default StatusBar;
