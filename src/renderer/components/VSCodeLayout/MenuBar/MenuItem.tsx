import { memo } from 'react';

interface MenuItemProps {
  label: string;
  shortcut?: string;
  disabled?: boolean;
  selected?: boolean;
  onClick: () => void;
}

export const MenuItem = memo(function MenuItem({
  label,
  shortcut,
  disabled,
  selected,
  onClick,
}: MenuItemProps) {
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // 阻止事件冒泡，防止触发外部点击关闭
    if (!disabled && onClick) {
      onClick();
    }
  };

  return (
    <div
      className={`menu-item ${disabled ? 'disabled' : ''} ${selected ? 'selected' : ''}`}
      onClick={handleClick}
    >
      <span className="menu-item-label">{label}</span>
      {shortcut && <span className="menu-item-shortcut">{shortcut}</span>}
    </div>
  );
});

export default MenuItem;
