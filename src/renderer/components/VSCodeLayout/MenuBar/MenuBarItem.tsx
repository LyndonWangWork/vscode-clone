import { memo, useRef } from 'react';
import Dropdown from './Dropdown';

export interface MenuItemConfig {
  label: string;
  shortcut?: string;
  onClick?: () => void;
  disabled?: boolean;
  separator?: boolean;
}

interface MenuBarItemProps {
  label: string;
  items: MenuItemConfig[];
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
}

export const MenuBarItem = memo(function MenuBarItem({
  label,
  items,
  isOpen,
  onToggle,
  onClose,
}: MenuBarItemProps) {
  const itemRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={itemRef}
      className={`menu-bar-item ${isOpen ? 'active' : ''}`}
      onClick={onToggle}
    >
      {label}
      {isOpen && (
        <Dropdown
          items={items}
          anchorRef={itemRef}
          onClose={onClose}
        />
      )}
    </div>
  );
});

export default MenuBarItem;
