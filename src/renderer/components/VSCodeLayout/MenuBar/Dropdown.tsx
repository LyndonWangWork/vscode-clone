import { memo, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import MenuItem from './MenuItem';
import { MenuItemConfig } from './MenuBarItem';

interface DropdownProps {
  items: MenuItemConfig[];
  anchorRef: React.RefObject<HTMLDivElement>;
  onClose: () => void;
}

export const Dropdown = memo(function Dropdown({
  items,
  anchorRef,
  onClose,
}: DropdownProps) {
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  useEffect(() => {
    // 定位下拉菜单
    if (dropdownRef.current && anchorRef.current) {
      const anchorRect = anchorRef.current.getBoundingClientRect();
      dropdownRef.current.style.left = `${anchorRect.left}px`;
      dropdownRef.current.style.top = `${anchorRect.bottom}px`;
    }
  }, [anchorRef]);

  // 处理键盘导航
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // 过滤掉分隔符，获取有效菜单项
      const validItems = items
        .map((item, index) => ({ item, index }))
        .filter(({ item }) => !item.separator);

      switch (event.key) {
        case 'ArrowDown':
          event.preventDefault();
          setSelectedIndex((prev) => {
            const currentValidIndex = validItems.findIndex(({ index }) => index === prev);
            const nextValidIndex =
              currentValidIndex < validItems.length - 1 ? currentValidIndex + 1 : 0;
            return validItems[nextValidIndex].index;
          });
          break;

        case 'ArrowUp':
          event.preventDefault();
          setSelectedIndex((prev) => {
            const currentValidIndex = validItems.findIndex(({ index }) => index === prev);
            const prevValidIndex =
              currentValidIndex > 0 ? currentValidIndex - 1 : validItems.length - 1;
            return validItems[prevValidIndex].index;
          });
          break;

        case 'Enter': {
          event.preventDefault();
          const selectedItem = items[selectedIndex];
          if (selectedItem && !selectedItem.separator && !selectedItem.disabled && selectedItem.onClick) {
            selectedItem.onClick();
            onClose();
          }
          break;
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [items, selectedIndex, onClose]);

  return createPortal(
    <div ref={dropdownRef} className="menu-dropdown">
      {items.map((item, index) =>
        item.separator ? (
          <div key={`separator-${index}`} className="menu-separator" />
        ) : (
          <MenuItem
            key={index}
            label={item.label}
            shortcut={item.shortcut}
            disabled={item.disabled}
            selected={index === selectedIndex}
            onClick={() => {
              if (item.onClick && !item.disabled) {
                item.onClick();
                onClose();
              }
            }}
          />
        )
      )}
    </div>,
    document.body
  );
});

export default Dropdown;
