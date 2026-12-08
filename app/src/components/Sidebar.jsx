import React from 'react';
import {
  Brain,
  CalendarClock,
  Plug,
  KeyRound,
  Plus,
  Search,
  Settings,
  Archive,
  FolderCode,
  Sparkles,
  Pin,
  Trash2,
  MessageSquare,
  PanelLeftClose,
  Sun,
  Moon,
  Monitor,
} from 'lucide-react';

export default function Sidebar({
  bootstrap,
  activeView,
  onSelectView,
  conversations,
  activeConvId,
  activeRunningIds = [],
  onSelectConv,
  onNewChat,
  onTogglePinConv,
  onDeleteConv,
  onOpenSearch,
  sidebarOpen,
  onToggleSidebar,
  themePref,
  onCycleTheme,
}) {
  const agentName = bootstrap?.config?.agent?.name || 'Palimpsest';
  const pendingDreams = bootstrap?.pendingDreamCount || 0;

  const ThemeIcon = themePref === 'dark' ? Moon : themePref === 'light' ? Sun : Monitor;

  return (
    <>
      {/* 最左侧极窄图标轨 */}
      <aside className="icon-rail">
        <div
          className="brand-avatar"
          onClick={() => onSelectView('chat')}
          title="Palimpsest（重卷 / 叠书）"
        >
          <img src="./icon.svg" alt="Palimpsest" />
        </div>

        <button className={`rail-btn ${activeView === 'chat' ? 'active' : ''}`} onClick={() => onSelectView('chat')} title="对话">
          <MessageSquare size={17} />
        </button>
        <button className={`rail-btn ${activeView === 'memory' ? 'active' : ''}`} onClick={() => onSelectView('memory')} title="记忆中心">
          <Brain size={17} />
          {pendingDreams > 0 && (
            <span
              style={{
                position: 'absolute',
                top: 4,
                right: 4,
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: 'var(--accent)',
              }}
            />
          )}
        </button>
        <button className={`rail-btn ${activeView === 'skills' ? 'active' : ''}`} onClick={() => onSelectView('skills')} title="本地技能 Skills">
          <Sparkles size={17} />
        </button>
        <button className={`rail-btn ${activeView === 'connections' ? 'active' : ''}`} onClick={() => onSelectView('connections')} title="MCP 连接">
          <Plug size={17} />
        </button>
        <button className={`rail-btn ${activeView === 'computer' ? 'active' : ''}`} onClick={() => onSelectView('computer')} title="本地工作区">
          <FolderCode size={17} />
        </button>
        <button className="rail-btn" onClick={onOpenSearch} title="全局搜索 (⌘K)">
          <Search size={17} />
        </button>

        <div className="rail-spacer" />

        <button className="rail-btn" onClick={onCycleTheme} title={`切换外观（当前：${themePref}）`}>
          <ThemeIcon size={16} />
        </button>
        <button className={`rail-btn ${activeView === 'settings' ? 'active' : ''}`} onClick={() => onSelectView('settings')} title="设置 (⌘,)">
          <Settings size={17} />
        </button>
      </aside>

      {/* 次侧栏：核心导航 + 对话列表 */}
      {sidebarOpen && (
        <aside className="sidebar-panel">
          <div className="sidebar-header mac-drag-bar">
            <div className="sidebar-title">
              <span>{agentName}</span>
            </div>
            <button className="icon-btn" onClick={onToggleSidebar} title="收起侧栏 (⌘B)">
              <PanelLeftClose size={15} />
            </button>
          </div>

          <nav className="sidebar-nav">
            <button className={`nav-item ${activeView === 'memory' ? 'active' : ''}`} onClick={() => onSelectView('memory')}>
              <Brain size={15} />
              <span>记忆中心</span>
              {pendingDreams > 0 ? (
                <span className="nav-badge">{pendingDreams} PR</span>
              ) : (
                <span className="nav-badge-muted">{bootstrap?.stats?.memoryFiles || 0}</span>
              )}
            </button>
            <button className={`nav-item ${activeView === 'schedules' ? 'active' : ''}`} onClick={() => onSelectView('schedules')}>
              <CalendarClock size={15} />
              <span>定时任务</span>
            </button>
            <button className={`nav-item ${activeView === 'connections' ? 'active' : ''}`} onClick={() => onSelectView('connections')}>
              <Plug size={15} />
              <span>MCP 连接</span>
            </button>
            <button className={`nav-item ${activeView === 'skills' ? 'active' : ''}`} onClick={() => onSelectView('skills')}>
              <Sparkles size={15} />
              <span>技能 Skills</span>
            </button>
            <button className={`nav-item ${activeView === 'vault' ? 'active' : ''}`} onClick={() => onSelectView('vault')}>
              <KeyRound size={15} />
              <span>凭据库 Vault</span>
            </button>
            <button className={`nav-item ${activeView === 'archives' ? 'active' : ''}`} onClick={() => onSelectView('archives')}>
              <Archive size={15} />
              <span>历史归档</span>
            </button>
            <button className="nav-item" onClick={onNewChat} style={{ marginTop: 4, color: 'var(--text-primary)' }}>
              <Plus size={15} />
              <span>新建对话</span>
            </button>
          </nav>

          <div className="sidebar-section-label">
            <span>对话</span>
            <span>{conversations.length}</span>
          </div>

          <div className="conv-list">
            {conversations.length === 0 && (
              <div style={{ padding: '8px 10px', color: 'var(--text-muted)', fontSize: 12 }}>暂无对话，点击上方新建</div>
            )}
            {conversations.map((c) => {
              const running = activeRunningIds.includes(c.id);
              return (
                <div
                  key={c.id}
                  className={`conv-item ${activeView === 'chat' && activeConvId === c.id ? 'active' : ''}`}
                  onClick={() => onSelectConv(c.id)}
                >
                  <div className="conv-item-main">
                    <div className="conv-item-title">
                      {c.pinned ? '📌 ' : ''}
                      {c.title || '新对话'}
                    </div>
                    <div className="conv-item-sub">
                      {running ? (
                        <>
                          <span className="pulse-dot" />
                          <span style={{ color: 'var(--accent)' }}>思考中…</span>
                        </>
                      ) : (
                        <span>{c.messageCount || 0} 条消息</span>
                      )}
                    </div>
                  </div>
                  <div className="conv-actions" onClick={(e) => e.stopPropagation()}>
                    <button className="icon-btn" title={c.pinned ? '取消置顶' : '置顶'} onClick={() => onTogglePinConv(c)}>
                      <Pin size={12} />
                    </button>
                    <button className="icon-btn" title="删除" onClick={() => onDeleteConv(c.id)}>
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </aside>
      )}
    </>
  );
}
