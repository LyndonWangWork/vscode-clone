import { ReactElement } from 'react';
import { Tooltip, PositioningShorthand } from '@fluentui/react-components';

export interface TooltipButtonProps {
  content: string;
  shortcut?: string;
  position?: PositioningShorthand;
  children: ReactElement;
}

export function TooltipButton({
  content,
  shortcut,
  position = 'above',
  children,
}: TooltipButtonProps) {
  const tooltipContent = shortcut ? `${content} (${shortcut})` : content;

  return (
    <Tooltip content={tooltipContent} positioning={position} relationship="label">
      {children}
    </Tooltip>
  );
}

export default TooltipButton;
