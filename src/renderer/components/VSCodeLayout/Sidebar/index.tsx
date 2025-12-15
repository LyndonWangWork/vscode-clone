import { useLayout } from '../../../contexts/LayoutContext';
import FileExplorer from './FileExplorer';
import './styles.css';

// Placeholder components for other views
function SearchView() {
  return (
    <div className="sidebar-placeholder">
      <p>搜索功能</p>
      <span className="placeholder-text">即将推出</span>
    </div>
  );
}

function SourceControlView() {
  return (
    <div className="sidebar-placeholder">
      <p>源代码管理</p>
      <span className="placeholder-text">即将推出</span>
    </div>
  );
}

function ExtensionsView() {
  return (
    <div className="sidebar-placeholder">
      <p>扩展</p>
      <span className="placeholder-text">即将推出</span>
    </div>
  );
}

export function Sidebar() {
  const { state } = useLayout();

  if (!state.sidebar.visible) {
    return null;
  }

  const renderView = () => {
    switch (state.sidebar.activeView) {
      case 'explorer':
        return <FileExplorer />;
      case 'search':
        return <SearchView />;
      case 'scm':
        return <SourceControlView />;
      case 'extensions':
        return <ExtensionsView />;
      default:
        return <FileExplorer />;
    }
  };

  return (
    <div className="sidebar" style={{ width: `${state.sidebar.width}px` }}>
      {renderView()}
    </div>
  );
}

export default Sidebar;
