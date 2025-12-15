import { useEffect, useRef, useCallback } from 'react';
import { useLayout } from '../contexts/LayoutContext';
import { useEditorConfig } from './useConfig';
import { useFileSave } from './useFileSave';
import { logger } from '../utils/logger';

export function useAutoSave(): void {
  const { state } = useLayout();
  const { config } = useEditorConfig();
  const { saveFile } = useFileSave();
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const lastContentRef = useRef<Map<string, string>>(new Map());

  // 清除定时器
  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // 执行自动保存
  const performAutoSave = useCallback(async () => {
    const dirtyFiles = state.openFiles.filter((f) => {
      // 跳过新建文件（untitled）
      if (f.path.startsWith('untitled:')) {
        return false;
      }
      // 只保存有修改的文件
      return f.isDirty;
    });

    for (const file of dirtyFiles) {
      const lastContent = lastContentRef.current.get(file.id);
      // 只有内容真正变化了才保存
      if (lastContent !== file.content) {
        logger.debug('Auto-saving file:', file.path);
        await saveFile(file.id);
        lastContentRef.current.set(file.id, file.content);
      }
    }
  }, [state.openFiles, saveFile]);

  // 监听文件内容变化
  useEffect(() => {
    // 如果自动保存未启用，不做任何处理
    if (!config.autoSave) {
      clearTimer();
      return;
    }

    // 检查是否有脏文件
    const hasDirtyFiles = state.openFiles.some((f) => f.isDirty && !f.path.startsWith('untitled:'));

    if (!hasDirtyFiles) {
      clearTimer();
      return;
    }

    // 重置定时器
    clearTimer();
    timerRef.current = setTimeout(() => {
      performAutoSave();
    }, config.autoSaveDelay);

    return () => {
      clearTimer();
    };
  }, [config.autoSave, config.autoSaveDelay, state.openFiles, clearTimer, performAutoSave]);

  // 组件卸载时清理
  useEffect(() => {
    return () => {
      clearTimer();
    };
  }, [clearTimer]);
}

export default useAutoSave;
