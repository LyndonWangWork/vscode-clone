import { useEffect, useRef } from 'react';

// 快捷键配置
export interface ShortcutConfig {
  key: string; // 按键，如 's', 'n', 'Escape'
  ctrl?: boolean;
  alt?: boolean;
  shift?: boolean;
  meta?: boolean; // Command 键 (Mac)
  action: () => void;
  preventDefault?: boolean; // 是否阻止默认行为，默认 true
}

// 快捷键注册表（用于处理冲突）
const shortcutRegistry = new Map<string, Array<{ id: string; action: () => void }>>();

// 生成快捷键标识
function getShortcutKey(config: ShortcutConfig): string {
  const modifiers: string[] = [];
  if (config.ctrl) modifiers.push('ctrl');
  if (config.alt) modifiers.push('alt');
  if (config.shift) modifiers.push('shift');
  if (config.meta) modifiers.push('meta');
  modifiers.push(config.key.toLowerCase());
  return modifiers.join('+');
}

// 检查事件是否匹配快捷键
function matchesShortcut(event: KeyboardEvent, config: ShortcutConfig): boolean {
  const keyMatches = event.key.toLowerCase() === config.key.toLowerCase();
  const ctrlMatches = !!config.ctrl === (event.ctrlKey || event.metaKey); // Mac 兼容
  const altMatches = !!config.alt === event.altKey;
  const shiftMatches = !!config.shift === event.shiftKey;
  const metaMatches = !!config.meta === event.metaKey;

  return keyMatches && ctrlMatches && altMatches && shiftMatches && metaMatches;
}

export function useKeyboardShortcuts(shortcuts: ShortcutConfig[]): void {
  const idRef = useRef<string>(Math.random().toString(36).substring(7));

  useEffect(() => {
    const id = idRef.current;

    // 注册快捷键
    shortcuts.forEach((shortcut) => {
      const key = getShortcutKey(shortcut);
      if (!shortcutRegistry.has(key)) {
        shortcutRegistry.set(key, []);
      }
      shortcutRegistry.get(key)!.push({ id, action: shortcut.action });
    });

    // 键盘事件处理器
    const handleKeyDown = (event: KeyboardEvent) => {
      // 忽略输入框中的快捷键（除非明确需要）
      const target = event.target as HTMLElement;
      const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;

      for (const shortcut of shortcuts) {
        if (matchesShortcut(event, shortcut)) {
          // 输入框中只响应带修饰键的快捷键
          if (isInput && !shortcut.ctrl && !shortcut.alt && !shortcut.meta) {
            continue;
          }

          const key = getShortcutKey(shortcut);
          const registrations = shortcutRegistry.get(key);

          // 只执行最后注册的（处理冲突）
          if (registrations && registrations.length > 0) {
            const lastRegistration = registrations[registrations.length - 1];
            if (lastRegistration.id === id) {
              if (shortcut.preventDefault !== false) {
                event.preventDefault();
              }
              shortcut.action();
            }
          }
          break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    // 清理：卸载时移除注册
    return () => {
      window.removeEventListener('keydown', handleKeyDown);

      shortcuts.forEach((shortcut) => {
        const key = getShortcutKey(shortcut);
        const registrations = shortcutRegistry.get(key);
        if (registrations) {
          const index = registrations.findIndex((r) => r.id === id);
          if (index !== -1) {
            registrations.splice(index, 1);
          }
          if (registrations.length === 0) {
            shortcutRegistry.delete(key);
          }
        }
      });
    };
  }, [shortcuts]);
}

// 便捷方法：创建快捷键配置
export function createShortcut(
  key: string,
  action: () => void,
  modifiers: { ctrl?: boolean; alt?: boolean; shift?: boolean; meta?: boolean } = {}
): ShortcutConfig {
  return {
    key,
    ...modifiers,
    action,
  };
}

export default useKeyboardShortcuts;
