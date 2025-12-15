import { useLayout } from '../../../contexts/LayoutContext';
import ActivityBarItem from './ActivityBarItem';
import {
  Folder24Regular,
  Search24Regular,
  BranchFork24Regular,
  Apps24Regular,
  Person24Regular,
  Settings24Regular,
} from '@fluentui/react-icons';
import './styles.css';

export function ActivityBar() {
  const { state, dispatch } = useLayout();

  const handleViewClick = (view: typeof state.sidebar.activeView) => {
    if (state.sidebar.activeView === view && state.sidebar.visible) {
      dispatch({ type: 'TOGGLE_SIDEBAR' });
    } else {
      dispatch({ type: 'SET_SIDEBAR_VIEW', payload: view });
      if (!state.sidebar.visible) {
        dispatch({ type: 'SET_SIDEBAR_VISIBLE', payload: true });
      }
    }
  };

  return (
    <div className="activity-bar">
      <div className="activity-bar-top">
        <ActivityBarItem
          icon={<Folder24Regular />}
          active={state.sidebar.activeView === 'explorer' && state.sidebar.visible}
          onClick={() => handleViewClick('explorer')}
          title="资源管理器"
          shortcut="Ctrl+Shift+E"
        />
        <ActivityBarItem
          icon={<Search24Regular />}
          active={state.sidebar.activeView === 'search' && state.sidebar.visible}
          onClick={() => handleViewClick('search')}
          title="搜索"
          shortcut="Ctrl+Shift+F"
        />
        <ActivityBarItem
          icon={<BranchFork24Regular />}
          active={state.sidebar.activeView === 'scm' && state.sidebar.visible}
          onClick={() => handleViewClick('scm')}
          title="源代码管理"
          shortcut="Ctrl+Shift+G"
        />
        <ActivityBarItem
          icon={<Apps24Regular />}
          active={state.sidebar.activeView === 'extensions' && state.sidebar.visible}
          onClick={() => handleViewClick('extensions')}
          title="扩展"
          shortcut="Ctrl+Shift+X"
        />
      </div>
      <div className="activity-bar-bottom">
        <ActivityBarItem
          icon={<Person24Regular />}
          onClick={() => {}}
          title="账户"
        />
        <ActivityBarItem
          icon={<Settings24Regular />}
          onClick={() => {}}
          title="设置"
          shortcut="Ctrl+,"
        />
      </div>
    </div>
  );
}

export default ActivityBar;
