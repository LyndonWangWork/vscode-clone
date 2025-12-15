import { memo, useState, useEffect } from 'react';
import {
  SubtractRegular,
  SquareRegular,
  SquareMultipleRegular,
  DismissRegular,
  WeatherMoonRegular,
  WeatherSunnyRegular,
  CodeRegular,
} from '@fluentui/react-icons';
import { Tooltip, makeStyles } from '@fluentui/react-components';
import { useTheme } from '../../../contexts/ThemeContext';

const useStyles = makeStyles({
  tooltip: {
    fontSize: '16px',
    paddingTop: '6px',
    paddingBottom: '6px',
  },
});

/**
 * WindowControls - 窗口控制按钮组件
 * 包含应用主题切换、最小化、最大化/还原、关闭按钮
 */
export const WindowControls = memo(function WindowControls() {
  const styles = useStyles();
  const { isDarkMode, toggleTheme } = useTheme();
  const [isMaximized, setIsMaximized] = useState(false);
  const [isDev, setIsDev] = useState(false);

  // 切换主题（统一的 ThemeProvider 会同步编辑器主题）
  const handleToggleTheme = () => {
    toggleTheme();
  };

  useEffect(() => {
    // 初始化时查询窗口状态
    window.electron.window.isMaximized().then(setIsMaximized);
    // 初始化时查询是否为开发环境
    window.electron.window.isDev().then(setIsDev).catch(() => setIsDev(false));

    // 监听窗口状态变化事件
    window.electron.window.onMaximize(() => setIsMaximized(true));
    window.electron.window.onUnmaximize(() => setIsMaximized(false));
  }, []);

  const handleMinimize = () => {
    window.electron.window.minimize();
  };

  const handleMaximize = () => {
    window.electron.window.maximize();
  };

  const handleClose = () => {
    window.electron.window.close();
  };

  const handleToggleDevTools = () => {
    window.electron.window.toggleDevTools();
  };

  return (
    <div className="window-controls">
      <Tooltip
        content={{ children: '切换应用主题', className: styles.tooltip }}
        positioning="below"
        relationship="label"
      >
        <button
          className="window-controls-button"
          onClick={handleToggleTheme}
          aria-label="切换应用主题"
        >
          {isDarkMode ? (
            <WeatherMoonRegular style={{ fontSize: 16 }} />
          ) : (
            <WeatherSunnyRegular style={{ fontSize: 16 }} />
          )}
        </button>
      </Tooltip>
      {isDev && (
        <Tooltip
          content={{ children: '开发者工具', className: styles.tooltip }}
          positioning="below"
          relationship="label"
        >
          <button
            className="window-controls-button"
            onClick={handleToggleDevTools}
            aria-label="开发者工具"
          >
            <CodeRegular style={{ fontSize: 16 }} />
          </button>
        </Tooltip>
      )}
      <button
        className="window-controls-button"
        onClick={handleMinimize}
        title="最小化"
        aria-label="最小化"
      >
        <SubtractRegular style={{ fontSize: 16 }} />
      </button>
      <button
        className="window-controls-button"
        onClick={handleMaximize}
        title={isMaximized ? '还原' : '最大化'}
        aria-label={isMaximized ? '还原' : '最大化'}
      >
        {isMaximized ? (
          <SquareMultipleRegular style={{ fontSize: 16 }} />
        ) : (
          <SquareRegular style={{ fontSize: 16 }} />
        )}
      </button>
      <button
        className="window-controls-button close"
        onClick={handleClose}
        title="关闭"
        aria-label="关闭"
      >
        <DismissRegular style={{ fontSize: 16 }} />
      </button>
    </div>
  );
});

export default WindowControls;
