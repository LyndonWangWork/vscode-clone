import { ReactNode } from 'react';
import { Tooltip, makeStyles } from '@fluentui/react-components';

const useStyles = makeStyles({
  tooltip: {
    fontSize: '16px',
    paddingTop: '6px',
    paddingBottom: '6px',
  },
});

interface ActivityBarItemProps {
  icon: ReactNode;
  active?: boolean;
  onClick?: () => void;
  title?: string;
  shortcut?: string;
}

export function ActivityBarItem({ icon, active, onClick, title, shortcut }: ActivityBarItemProps) {
  const styles = useStyles();
  const tooltipContent = title && shortcut ? `${title} (${shortcut})` : title;

  const button = (
    <button
      className="activity-bar-item"
      onClick={onClick}
      aria-label={title}
      data-active={active}
    >
      {icon}
    </button>
  );

  if (!tooltipContent) {
    return button;
  }

  return (
    <Tooltip
      content={{ children: tooltipContent, className: styles.tooltip }}
      positioning="after"
      relationship="label"
    >
      {button}
    </Tooltip>
  );
}

export default ActivityBarItem;
