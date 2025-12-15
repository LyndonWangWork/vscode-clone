import { memo, useState, useRef, useEffect, useCallback } from 'react';
import { useLayout, OpenFile } from '../../../contexts/LayoutContext';
import MenuBarItem, { MenuItemConfig } from './MenuBarItem';
import { createMenus } from './menuConfig';
import WindowControls from './WindowControls';
import { useUnsavedChangesDialog } from '../../../hooks/useUnsavedChangesDialog';
import { UnsavedChangesDialog } from '../UnsavedChangesDialog';
import './styles.css';

export interface MenuConfig {
  label: string;
  items: MenuItemConfig[];
}

export const MenuBar = memo(function MenuBar() {
  const { state, dispatch } = useLayout();
  const [openMenuIndex, setOpenMenuIndex] = useState<number | null>(null);
  const untitledCounterRef = useRef(1);
  const menuBarRef = useRef<HTMLDivElement>(null);

  // 文件操作回调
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

  const handleOpenFile = async () => {
    try {
      const filePath = await window.electron.file.open();
      if (!filePath) return;

      const result = await window.electron.file.read(filePath);
      if (!result.success) {
        console.error('Failed to read file:', result.error);
        return;
      }

      const fileName = filePath.split(/[/\\]/).pop() || '';
      const ext = fileName.split('.').pop()?.toLowerCase();
      let language = 'plaintext';
      if (ext === 'ts' || ext === 'tsx') language = 'typescript';
      else if (ext === 'js' || ext === 'jsx') language = 'javascript';
      else if (ext === 'json') language = 'json';
      else if (ext === 'css') language = 'css';
      else if (ext === 'md') language = 'markdown';
      else if (ext === 'c' || ext === 'cpp') language = 'cpp';
      else if (ext === 'h') language = 'c';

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
    } catch (error) {
      console.error('Failed to open file:', error);
    }
  };

  const handleOpenFolder = async () => {
    try {
      const folderPath = await window.electron.file.openFolder();
      if (!folderPath) return;

      dispatch({ type: 'SET_CURRENT_FOLDER', payload: folderPath });
      dispatch({ type: 'SET_SIDEBAR_VIEW', payload: 'explorer' });
      dispatch({ type: 'SET_SIDEBAR_VISIBLE', payload: true });
    } catch (error) {
      console.error('Failed to open folder:', error);
    }
  };

  const handleSave = async () => {
    if (!state.activeFileId) return;

    const activeFile = state.openFiles.find((f) => f.id === state.activeFileId);
    if (!activeFile) return;

    try {
      const isUntitled = activeFile.path.startsWith('untitled-');

      if (isUntitled) {
        const result = await window.electron.file.saveAs(
          activeFile.name,
          activeFile.content
        );

        if (result.success && result.filePath) {
          const fileName = result.filePath.split(/[/\\]/).pop() || activeFile.name;
          dispatch({
            type: 'UPDATE_FILE',
            payload: {
              id: activeFile.id,
              path: result.filePath,
              name: fileName,
              isDirty: false,
            },
          });
        } else {
          console.error('Failed to save file:', result.error);
        }
      } else {
        const result = await window.electron.file.save(
          activeFile.path,
          activeFile.content
        );

        if (result.success) {
          dispatch({
            type: 'SET_FILE_DIRTY',
            payload: { id: activeFile.id, isDirty: false },
          });
        } else {
          console.error('Failed to save file:', result.error);
        }
      }
    } catch (error) {
      console.error('Failed to save file:', error);
    }
  };

  const handleSaveAs = async () => {
    if (!state.activeFileId) return;

    const activeFile = state.openFiles.find((f) => f.id === state.activeFileId);
    if (!activeFile) return;

    try {
      const result = await window.electron.file.saveAs(
        activeFile.name,
        activeFile.content
      );

      if (result.success && result.filePath) {
        const fileName = result.filePath.split(/[/\\]/).pop() || activeFile.name;
        dispatch({
          type: 'UPDATE_FILE',
          payload: {
            id: activeFile.id,
            path: result.filePath,
            name: fileName,
            isDirty: false,
          },
        });
      } else {
        console.error('Failed to save file as:', result.error);
      }
    } catch (error) {
      console.error('Failed to save file as:', error);
    }
  };

  // 保存文件的回调（用于未保存对话框）
  const handleSaveFileForDialog = useCallback(async (file: OpenFile) => {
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

  // 关闭文件的回调（直接关闭，无提示）
  const handleCloseFileDirectly = useCallback((fileId: string) => {
    dispatch({ type: 'CLOSE_FILE', payload: fileId });
  }, [dispatch]);

  // 未保存更改对话框 hook
  const {
    dialogOpen,
    fileToClose,
    requestClose,
    handleSave: handleDialogSave,
    handleDiscard: handleDialogDiscard,
    handleCancel: handleDialogCancel,
  } = useUnsavedChangesDialog({
    openFiles: state.openFiles,
    onSaveFile: handleSaveFileForDialog,
    onCloseFile: handleCloseFileDirectly,
  });

  // 通过菜单关闭文件（检查是否需要提示保存）
  const handleCloseFile = () => {
    if (state.activeFileId) {
      requestClose(state.activeFileId);
    }
  };

  const handleExit = () => {
    window.close();
  };

  // 视图操作回调
  const handleToggleSidebar = () => {
    dispatch({ type: 'TOGGLE_SIDEBAR' });
  };

  const handleTogglePanel = () => {
    dispatch({ type: 'TOGGLE_PANEL' });
  };

  const handleToggleActivityBar = () => {
    // 暂未实现活动栏切换
    console.log('Toggle activity bar (not implemented yet)');
  };

  // 帮助操作回调
  const handleShowWelcome = () => {
    // 关闭所有文件以显示欢迎页
    state.openFiles.forEach((file) => {
      dispatch({ type: 'CLOSE_FILE', payload: file.id });
    });
  };

  const handleAbout = () => {
    alert('Driver IDE\n\n版本: 0.1.0\n\n专业的驱动程序开发环境');
  };

  // 创建菜单配置（不使用 useMemo 避免闭包陷阱）
  const menus = createMenus({
    onNewFile: handleNewFile,
    onOpenFile: handleOpenFile,
    onOpenFolder: handleOpenFolder,
    onSave: handleSave,
    onSaveAs: handleSaveAs,
    onCloseFile: handleCloseFile,
    onExit: handleExit,
    onToggleSidebar: handleToggleSidebar,
    onTogglePanel: handleTogglePanel,
    onToggleActivityBar: handleToggleActivityBar,
    onShowWelcome: handleShowWelcome,
    onAbout: handleAbout,
  });

  const handleToggle = (index: number) => {
    setOpenMenuIndex(openMenuIndex === index ? null : index);
  };

  const handleClose = () => {
    setOpenMenuIndex(null);
  };

  // 处理菜单外部点击关闭
  useEffect(() => {
    if (openMenuIndex === null) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;

      // 检查点击是否在菜单栏内部
      const isInsideMenuBar = menuBarRef.current?.contains(target);

      // 检查点击是否在下拉菜单内部（通过 Portal 渲染的）
      const isInsideDropdown = (target as Element).closest?.('.menu-dropdown');

      // 如果点击在外部（既不在菜单栏也不在下拉菜单），关闭菜单
      if (!isInsideMenuBar && !isInsideDropdown) {
        setOpenMenuIndex(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [openMenuIndex]);

  // 处理键盘导航
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Alt 键激活第一个菜单
      if (event.altKey && openMenuIndex === null) {
        event.preventDefault();
        setOpenMenuIndex(0);
        return;
      }

      // 如果没有打开的菜单，不处理其他键
      if (openMenuIndex === null) return;

      switch (event.key) {
        case 'Escape':
          event.preventDefault();
          setOpenMenuIndex(null);
          break;

        case 'ArrowLeft':
          event.preventDefault();
          setOpenMenuIndex((prev) => {
            if (prev === null) return 0;
            return prev > 0 ? prev - 1 : menus.length - 1;
          });
          break;

        case 'ArrowRight':
          event.preventDefault();
          setOpenMenuIndex((prev) => {
            if (prev === null) return 0;
            return prev < menus.length - 1 ? prev + 1 : 0;
          });
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMenuIndex, menus.length]);

  // 双击 MenuBar 切换最大化/还原
  const handleDoubleClick = (event: React.MouseEvent) => {
    // 确保双击的是 MenuBar 空白区域，而不是菜单项或窗口控制按钮
    const target = event.target as HTMLElement;
    if (target.classList.contains('menu-bar')) {
      window.electron.window.maximize();
    }
  };

  return (
    <>
      <div ref={menuBarRef} className="menu-bar" onDoubleClick={handleDoubleClick}>
        <div className="menu-bar-left">
          {menus.map((menu, index) => (
            <MenuBarItem
              key={index}
              label={menu.label}
              items={menu.items}
              isOpen={openMenuIndex === index}
              onToggle={() => handleToggle(index)}
              onClose={handleClose}
            />
          ))}
        </div>
        <WindowControls />
      </div>
      <UnsavedChangesDialog
        open={dialogOpen}
        fileName={fileToClose?.name || ''}
        onSave={handleDialogSave}
        onDiscard={handleDialogDiscard}
        onCancel={handleDialogCancel}
      />
    </>
  );
});

export default MenuBar;
