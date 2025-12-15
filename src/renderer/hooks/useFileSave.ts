import { useState, useCallback } from 'react';
import { useLayout } from '../contexts/LayoutContext';
import { logger } from '../utils/logger';

interface UseFileSaveReturn {
  isSaving: boolean;
  saveFile: (fileId?: string) => Promise<boolean>;
  saveAllFiles: () => Promise<boolean>;
}

export function useFileSave(): UseFileSaveReturn {
  const { state, dispatch } = useLayout();
  const [isSaving, setIsSaving] = useState(false);

  // 保存单个文件
  const saveFile = useCallback(
    async (fileId?: string): Promise<boolean> => {
      // 确定要保存的文件
      const targetId = fileId || state.activeFileId;
      if (!targetId) {
        logger.debug('No file to save');
        return false;
      }

      const file = state.openFiles.find((f) => f.id === targetId);
      if (!file) {
        logger.error('File not found:', targetId);
        return false;
      }

      // 如果文件没有修改，无需保存
      if (!file.isDirty) {
        logger.debug('File is not dirty, skip save');
        return true;
      }

      setIsSaving(true);

      try {
        // 检查是否为新建文件（untitled）
        const isUntitled = file.path.startsWith('untitled:');

        if (isUntitled) {
          // 新建文件需要"另存为"
          const result = await window.electron.file.saveAs(file.name, file.content);

          if (result.success && result.filePath) {
            // 更新文件信息
            dispatch({
              type: 'UPDATE_FILE',
              payload: {
                id: file.id,
                path: result.filePath,
                name: result.filePath.split(/[\\/]/).pop() || file.name,
                isDirty: false,
              },
            });

            // 添加到最近文件
            await window.electron.config.addRecentFile(result.filePath);

            logger.info('File saved as:', result.filePath);
            return true;
          } else {
            logger.warn('Save as cancelled or failed');
            return false;
          }
        } else {
          // 已有路径的文件直接保存
          const result = await window.electron.file.save(file.path, file.content);

          if (result.success) {
            dispatch({
              type: 'SET_FILE_DIRTY',
              payload: { id: file.id, isDirty: false },
            });

            logger.info('File saved:', file.path);
            return true;
          } else {
            logger.error('Failed to save file:', result.error);
            return false;
          }
        }
      } catch (error) {
        logger.error('Error saving file:', error);
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [state.activeFileId, state.openFiles, dispatch]
  );

  // 保存所有修改的文件
  const saveAllFiles = useCallback(async (): Promise<boolean> => {
    const dirtyFiles = state.openFiles.filter((f) => f.isDirty);

    if (dirtyFiles.length === 0) {
      logger.debug('No dirty files to save');
      return true;
    }

    setIsSaving(true);

    try {
      let allSuccess = true;

      for (const file of dirtyFiles) {
        // 跳过新建文件（需要用户手动另存为）
        if (file.path.startsWith('untitled:')) {
          continue;
        }

        const result = await window.electron.file.save(file.path, file.content);

        if (result.success) {
          dispatch({
            type: 'SET_FILE_DIRTY',
            payload: { id: file.id, isDirty: false },
          });
        } else {
          allSuccess = false;
          logger.error('Failed to save file:', file.path, result.error);
        }
      }

      return allSuccess;
    } catch (error) {
      logger.error('Error saving all files:', error);
      return false;
    } finally {
      setIsSaving(false);
    }
  }, [state.openFiles, dispatch]);

  return {
    isSaving,
    saveFile,
    saveAllFiles,
  };
}

export default useFileSave;
