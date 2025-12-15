import { renderHook, act } from '@testing-library/react';
import { useKeyboardShortcuts, createShortcut, ShortcutConfig } from '../../../src/renderer/hooks/useKeyboardShortcuts';

// 模拟键盘事件
function fireKeyDown(key: string, options: { ctrl?: boolean; alt?: boolean; shift?: boolean; meta?: boolean } = {}): void {
  const event = new KeyboardEvent('keydown', {
    key,
    ctrlKey: options.ctrl || false,
    altKey: options.alt || false,
    shiftKey: options.shift || false,
    metaKey: options.meta || false,
    bubbles: true,
    cancelable: true,
  });
  window.dispatchEvent(event);
}

describe('useKeyboardShortcuts', () => {
  describe('基本功能', () => {
    it('应该注册并响应快捷键', () => {
      const action = jest.fn();
      const shortcuts: ShortcutConfig[] = [
        { key: 's', ctrl: true, action },
      ];

      renderHook(() => useKeyboardShortcuts(shortcuts));

      act(() => {
        fireKeyDown('s', { ctrl: true });
      });

      expect(action).toHaveBeenCalledTimes(1);
    });

    it('不匹配的按键不应该触发 action', () => {
      const action = jest.fn();
      const shortcuts: ShortcutConfig[] = [
        { key: 's', ctrl: true, action },
      ];

      renderHook(() => useKeyboardShortcuts(shortcuts));

      act(() => {
        fireKeyDown('s'); // 没有 Ctrl
      });

      expect(action).not.toHaveBeenCalled();
    });

    it('应该支持多个快捷键', () => {
      const actionSave = jest.fn();
      const actionNew = jest.fn();
      const shortcuts: ShortcutConfig[] = [
        { key: 's', ctrl: true, action: actionSave },
        { key: 'n', ctrl: true, action: actionNew },
      ];

      renderHook(() => useKeyboardShortcuts(shortcuts));

      act(() => {
        fireKeyDown('s', { ctrl: true });
        fireKeyDown('n', { ctrl: true });
      });

      expect(actionSave).toHaveBeenCalledTimes(1);
      expect(actionNew).toHaveBeenCalledTimes(1);
    });
  });

  describe('修饰键组合', () => {
    it('应该支持 Ctrl+Shift 组合', () => {
      const action = jest.fn();
      const shortcuts: ShortcutConfig[] = [
        { key: 's', ctrl: true, shift: true, action },
      ];

      renderHook(() => useKeyboardShortcuts(shortcuts));

      act(() => {
        fireKeyDown('s', { ctrl: true, shift: true });
      });

      expect(action).toHaveBeenCalledTimes(1);
    });

    it('应该支持 Alt 组合', () => {
      const action = jest.fn();
      const shortcuts: ShortcutConfig[] = [
        { key: 'f', alt: true, action },
      ];

      renderHook(() => useKeyboardShortcuts(shortcuts));

      act(() => {
        fireKeyDown('f', { alt: true });
      });

      expect(action).toHaveBeenCalledTimes(1);
    });

    it('Ctrl+Shift+S 不应该触发 Ctrl+S', () => {
      const action = jest.fn();
      const shortcuts: ShortcutConfig[] = [
        { key: 's', ctrl: true, action },
      ];

      renderHook(() => useKeyboardShortcuts(shortcuts));

      act(() => {
        fireKeyDown('s', { ctrl: true, shift: true });
      });

      expect(action).not.toHaveBeenCalled();
    });
  });

  describe('清理逻辑', () => {
    it('卸载时应该移除事件监听器', () => {
      const action = jest.fn();
      const shortcuts: ShortcutConfig[] = [
        { key: 's', ctrl: true, action },
      ];

      const { unmount } = renderHook(() => useKeyboardShortcuts(shortcuts));

      unmount();

      act(() => {
        fireKeyDown('s', { ctrl: true });
      });

      expect(action).not.toHaveBeenCalled();
    });
  });

  describe('快捷键冲突处理', () => {
    it('多个组件注册相同快捷键时，只有最后一个生效', () => {
      const action1 = jest.fn();
      const action2 = jest.fn();

      const shortcuts1: ShortcutConfig[] = [{ key: 's', ctrl: true, action: action1 }];
      const shortcuts2: ShortcutConfig[] = [{ key: 's', ctrl: true, action: action2 }];

      // 模拟两个组件同时注册
      renderHook(() => useKeyboardShortcuts(shortcuts1));
      renderHook(() => useKeyboardShortcuts(shortcuts2));

      act(() => {
        fireKeyDown('s', { ctrl: true });
      });

      // 只有最后注册的应该被调用
      expect(action1).not.toHaveBeenCalled();
      expect(action2).toHaveBeenCalledTimes(1);
    });

    it('后注册的组件卸载后，前一个组件的快捷键应该恢复', () => {
      const action1 = jest.fn();
      const action2 = jest.fn();

      const shortcuts1: ShortcutConfig[] = [{ key: 's', ctrl: true, action: action1 }];
      const shortcuts2: ShortcutConfig[] = [{ key: 's', ctrl: true, action: action2 }];

      renderHook(() => useKeyboardShortcuts(shortcuts1));
      const { unmount: unmount2 } = renderHook(() => useKeyboardShortcuts(shortcuts2));

      // 卸载第二个
      unmount2();

      act(() => {
        fireKeyDown('s', { ctrl: true });
      });

      // 第一个应该恢复
      expect(action1).toHaveBeenCalledTimes(1);
      expect(action2).not.toHaveBeenCalled();
    });
  });

  describe('createShortcut 辅助函数', () => {
    it('应该创建正确的快捷键配置', () => {
      const action = jest.fn();
      const shortcut = createShortcut('s', action, { ctrl: true });

      expect(shortcut).toEqual({
        key: 's',
        ctrl: true,
        action,
      });
    });

    it('应该支持多个修饰键', () => {
      const action = jest.fn();
      const shortcut = createShortcut('s', action, { ctrl: true, shift: true, alt: true });

      expect(shortcut).toEqual({
        key: 's',
        ctrl: true,
        shift: true,
        alt: true,
        action,
      });
    });

    it('没有修饰键时应该只有 key 和 action', () => {
      const action = jest.fn();
      const shortcut = createShortcut('Escape', action);

      expect(shortcut).toEqual({
        key: 'Escape',
        action,
      });
    });
  });

  describe('大小写不敏感', () => {
    it('应该忽略按键大小写', () => {
      const action = jest.fn();
      const shortcuts: ShortcutConfig[] = [
        { key: 'S', ctrl: true, action },
      ];

      renderHook(() => useKeyboardShortcuts(shortcuts));

      act(() => {
        fireKeyDown('s', { ctrl: true });
      });

      expect(action).toHaveBeenCalledTimes(1);
    });
  });
});
