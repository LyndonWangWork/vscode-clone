import { useLayout } from '../../../contexts/LayoutContext';
import './styles.css';

export function Panel() {
  const { state, dispatch } = useLayout();

  if (!state.panel.visible) {
    return null;
  }

  const tabs = [
    { id: 'terminal' as const, label: '终端' },
    { id: 'output' as const, label: '输出' },
    { id: 'problems' as const, label: '问题' },
  ];

  return (
    <div className="panel" style={{ height: `${state.panel.height}px` }}>
      <div className="panel-header">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`panel-tab ${state.panel.activeTab === tab.id ? 'active' : ''}`}
            onClick={() => dispatch({ type: 'SET_PANEL_TAB', payload: tab.id })}
          >
            {tab.label}
          </button>
        ))}
        <div className="panel-actions">
          <button
            className="panel-action-btn"
            onClick={() => dispatch({ type: 'TOGGLE_PANEL' })}
            title="关闭面板"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path fillRule="evenodd" clipRule="evenodd" d="M8 8.707l3.646 3.647.708-.707L8.707 8l3.647-3.646-.707-.708L8 7.293 4.354 3.646l-.707.708L7.293 8l-3.646 3.646.707.708L8 8.707z"/>
            </svg>
          </button>
        </div>
      </div>
      <div className="panel-content">
        <div className="panel-placeholder">
          <p>{state.panel.activeTab === 'terminal' && '终端功能'}</p>
          <p>{state.panel.activeTab === 'output' && '输出功能'}</p>
          <p>{state.panel.activeTab === 'problems' && '问题面板'}</p>
          <span className="placeholder-text">即将推出</span>
        </div>
      </div>
    </div>
  );
}

export default Panel;
