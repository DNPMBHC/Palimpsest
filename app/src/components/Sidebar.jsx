import React from 'react';
import {
  Brain,
  CalendarClock,
  Blocks,
  Plus,
  Settings,
  Archive,
  FolderCode,
  Pin,
  Trash2,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  Moon,
  Monitor,
} from 'lucide-react';

/**
 * 单一可折叠侧边栏（彻底消除展开前/展开后重复导航与 macOS 红绿灯重叠）
 */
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
  sidebarOpen,
  onToggleSidebar,
  themePref,
  onCycleTheme,
}) {
  const agentName = bootstrap?.config?.agent?.name || 'Palimpsest';
  const pendingDreams = bootstrap?.pendingDreamCount || 0;
  const ThemeIcon = themePref === 'dark' ? Moon : themePref === 'light' ? Sun : Monitor;

  const isCollapsed = !sidebarOpen;

  return (
    <aside className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>
      {/* 顶部统一 48px 原生标题安全区（macOS 下左侧自动留出 82px 给红绿灯，零重叠） */}
      <div className="sidebar-top">
        {!isCollapsed && (
          <div className="sidebar-brand">
            <img src="./icon.svg" alt="Palimpsest" className="sidebar-brand-icon" />
            <span className="sidebar-brand-name">{agentName}</span>
          </div>
        )}
        <button
          className="icon-btn"
          onClick={onToggleSidebar}
          title={isCollapsed ? '展开侧边栏 (⌘B)' : '收起侧边栏 (⌘B)'}
        >
          {isCollapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
        </button>
      </div>

      {/* 精简一级导航（仅 4 项高频入口） */}
      <nav className="sidebar-nav">
        <button
          className={`nav-item ${activeView === 'memory' ? 'active' : ''}`}
          onClick={() => onSelectView('memory')}
          title="记忆中心"
        >
          <Brain size={16} />
          {!isCollapsed && (
            <>
              <span>记忆中心</span>
              {pendingDreams > 0 ? (
                <span className="nav-badge">{pendingDreams} PR</span>
              ) : (
                <span className="nav-badge-muted">{bootstrap?.stats?.memoryFiles || 0}</span>
              )}
            </>
          )}
        </button>

        <button
          className={`nav-item ${activeView === 'schedules' ? 'active' : ''}`}
          onClick={() => onSelectView('schedules')}
          title="定时任务"
        >
          <CalendarClock size={16} />
          {!isCollapsed && <span>定时任务</span>}
        </button>

        <button
          className={`nav-item ${activeView === 'extensions' ? 'active' : ''}`}
          onClick={() => onSelectView('extensions')}
          title="扩展工具（MCP · 技能 · 凭据）"
        >
          <Blocks size={16} />
          {!isCollapsed && <span>扩展工具</span>}
        </button>

        <button
          className="nav-item"
          onClick={onNewChat}
          title="新建对话 (⌘N)"
          style={{ marginTop: 4, color: 'var(--text-primary)' }}
        >
          <Plus size={16} />
          {!isCollapsed && <span>新建对话</span>}
        </button>
      </nav>

      {/* 对话历史列表（仅展开态展示） */}
      {!isCollapsed ? (
        <>
          <div className="sidebar-section-label">
            <span>对话</span>
            <span>{conversations.length}</span>
          </div>

          <div className="conv-list">
            {conversations.length === 0 && (
              <div style={{ padding: '6px 10px', color: 'var(--text-muted)', fontSize: 12.5 }}>
                暂无对话，点击上方新建
              </div>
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
                    <button className="icon-btn" style={{ width: 24, height: 24 }} title={c.pinned ? '取消置顶' : '置顶'} onClick={() => onTogglePinConv(c)}>
                      <Pin size={12} />
                    </button>
                    <button className="icon-btn" style={{ width: 24, height: 24 }} title="删除" onClick={() => onDeleteConv(c.id)}>
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <div style={{ flex: 1 }} />
      )}

      {/* 底部克制工具栏（低频功能收纳于此） */}
      <div className="sidebar-footer">
        <button
          className={`icon-btn ${activeView === 'computer' ? 'active' : ''}`}
          onClick={() => onSelectView('computer')}
          title="本地工作区"
        >
          <FolderCode size={16} />
        </button>
        <button
          className={`icon-btn ${activeView === 'archives' ? 'active' : ''}`}
          onClick={() => onSelectView('archives')}
          title="历史归档"
        >
          <Archive size={16} />
        </button>
        <button className="icon-btn" onClick={onCycleTheme} title={`切换外观（当前：${themePref}）`}>
          <ThemeIcon size={16} />
        </button>
        <button
          className={`icon-btn ${activeView === 'settings' ? 'active' : ''}`}
          onClick={() => onSelectView('settings')}
          title="设置 (⌘,)"
        >
          <Settings size={16} />
        </button>
      </div>
    </aside>
  );
}
