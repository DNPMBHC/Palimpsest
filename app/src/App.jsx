import React, { useCallback, useEffect, useState } from 'react';
import { PanelLeftOpen, Search, Sparkles } from 'lucide-react';
import { rpc, subscribeEvents, onMenuAction, platformInfo, setNativeTheme } from './api/transport.js';
import Sidebar from './components/Sidebar.jsx';
import MemoryView from './components/MemoryView.jsx';
import ChatView from './components/ChatView.jsx';
import ExtensionsView from './components/ExtensionsView.jsx';
import SchedulesView from './components/SchedulesView.jsx';
import ArchiveView from './components/ArchiveView.jsx';
import ComputerView from './components/ComputerView.jsx';
import SettingsView from './components/SettingsView.jsx';
import SearchModal from './components/SearchModal.jsx';
import OnboardingModal from './components/OnboardingModal.jsx';

const VIEW_TITLES = {
  chat: '对话',
  memory: '记忆中心',
  schedules: '定时任务',
  extensions: '扩展工具',
  archives: '历史归档',
  computer: '本地工作区',
  settings: '设置',
};

export default function App() {
  const [bootstrap, setBootstrap] = useState(null);
  const [activeView, setActiveView] = useState('memory');
  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState('');
  const [convEvents, setConvEvents] = useState({});
  const [liveByConv, setLiveByConv] = useState({});
  const [statsByConv, setStatsByConv] = useState({});
  const [skills, setSkills] = useState([]);

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [rightDockOpen, setRightDockOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [memoryFileToOpen, setMemoryFileToOpen] = useState('');
  const [themePref, setThemePref] = useState(() => localStorage.getItem('palimpsest:theme') || 'system');

  useEffect(() => {
    if (platformInfo.isElectron && platformInfo.isMac) {
      document.body.classList.add('is-electron-mac');
    }
    return () => document.body.classList.remove('is-electron-mac');
  }, []);

  const refreshBootstrap = useCallback(async () => {
    const data = await rpc('app:bootstrap');
    setBootstrap(data);
    setConversations(data.conversations || []);
    if (!activeConvId && data.conversations?.length > 0) {
      setActiveConvId(data.conversations[0].id);
    }
    if (data.config && data.config.onboarded === false && data.stats?.memoryFiles <= 6) {
      setOnboardingOpen(true);
    }
    return data;
  }, [activeConvId]);

  const loadConvEvents = useCallback(async (cid) => {
    if (!cid) return;
    const [evs, stats] = await Promise.all([
      rpc('chat:getEvents', { convId: cid }),
      rpc('chat:getStats', { convId: cid }).catch(() => null),
    ]);
    setConvEvents((prev) => ({ ...prev, [cid]: evs }));
    if (stats) setStatsByConv((prev) => ({ ...prev, [cid]: stats }));
  }, []);

  useEffect(() => {
    refreshBootstrap();
    rpc('skills:list').then(setSkills).catch(() => {});
  }, []);

  useEffect(() => {
    if (activeConvId) loadConvEvents(activeConvId);
  }, [activeConvId, loadConvEvents]);

  useEffect(() => {
    const unsub = subscribeEvents((ev) => {
      if (!ev || !ev.type) return;
      const cid = ev.convId;

      if (ev.type === 'turn_start' && cid) {
        setLiveByConv((prev) => ({
          ...prev,
          [cid]: {
            ...(prev[cid] || {}),
            running: true,
            assistantDelta: '',
            reasoningDelta: '',
            activeRecall: [],
            retryInfo: null,
            pendingApproval: null,
          },
        }));
        if (ev.userEvent) {
          setConvEvents((prev) => ({ ...prev, [cid]: [...(prev[cid] || []), ev.userEvent] }));
        }
        rpc('chat:listConversations').then(setConversations).catch(() => {});
      } else if ((ev.type === 'turn_queued' || ev.type === 'turn_queue_updated') && cid) {
        setLiveByConv((prev) => ({ ...prev, [cid]: { ...(prev[cid] || {}), queue: ev.queue || [] } }));
      } else if (ev.type === 'active_recall' && cid) {
        setLiveByConv((prev) => ({
          ...prev,
          [cid]: { ...(prev[cid] || {}), activeRecall: ev.results || [], recallElapsedMs: ev.elapsedMs || 0 },
        }));
      } else if (ev.type === 'retry' && cid) {
        setLiveByConv((prev) => ({ ...prev, [cid]: { ...(prev[cid] || {}), retryInfo: ev } }));
      } else if (ev.type === 'reasoning_delta' && cid) {
        setLiveByConv((prev) => ({
          ...prev,
          [cid]: { ...(prev[cid] || {}), retryInfo: null, reasoningDelta: `${prev[cid]?.reasoningDelta || ''}${ev.delta}` },
        }));
      } else if (ev.type === 'assistant_delta' && cid) {
        setLiveByConv((prev) => ({
          ...prev,
          [cid]: { ...(prev[cid] || {}), retryInfo: null, assistantDelta: `${prev[cid]?.assistantDelta || ''}${ev.delta}` },
        }));
      } else if (ev.type === 'tool_call' && cid && ev.event) {
        setConvEvents((prev) => ({ ...prev, [cid]: [...(prev[cid] || []), ev.event] }));
        setLiveByConv((prev) => ({ ...prev, [cid]: { ...(prev[cid] || {}), reasoningDelta: '', assistantDelta: '' } }));
      } else if (ev.type === 'tool_result' && cid && ev.event) {
        setConvEvents((prev) => ({ ...prev, [cid]: [...(prev[cid] || []), ev.event] }));
      } else if (ev.type === 'approval_required' && cid) {
        setLiveByConv((prev) => ({ ...prev, [cid]: { ...(prev[cid] || {}), pendingApproval: ev } }));
      } else if (ev.type === 'approval_resolved' && cid) {
        setLiveByConv((prev) => ({ ...prev, [cid]: { ...(prev[cid] || {}), pendingApproval: null } }));
      } else if (ev.type === 'assistant_done' && cid && ev.event) {
        setConvEvents((prev) => ({ ...prev, [cid]: [...(prev[cid] || []), ev.event] }));
        setLiveByConv((prev) => ({ ...prev, [cid]: { ...(prev[cid] || {}), assistantDelta: '', reasoningDelta: '' } }));
        if (ev.sessionStats) setStatsByConv((prev) => ({ ...prev, [cid]: ev.sessionStats }));
      } else if (ev.type === 'turn_end' && cid) {
        setLiveByConv((prev) => ({ ...prev, [cid]: { ...(prev[cid] || {}), running: false, assistantDelta: '', reasoningDelta: '', pendingApproval: null } }));
        if (ev.sessionStats) setStatsByConv((prev) => ({ ...prev, [cid]: ev.sessionStats }));
        loadConvEvents(cid);
        rpc('chat:listConversations').then(setConversations).catch(() => {});
      } else if (['dream_finished', 'dream_approved', 'dream_rejected', 'memory_updated', 'workspace_reloaded'].includes(ev.type)) {
        refreshBootstrap();
      }
    });
    return unsub;
  }, [loadConvEvents, refreshBootstrap]);

  const handleNewChat = useCallback(async () => {
    const conv = await rpc('chat:createConversation', { title: '新对话' });
    setConversations((prev) => [conv, ...prev]);
    setActiveConvId(conv.id);
    setConvEvents((prev) => ({ ...prev, [conv.id]: [] }));
    setActiveView('chat');
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;
      if (e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      } else if (e.key === ',') {
        e.preventDefault();
        setActiveView('settings');
      } else if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        handleNewChat();
      } else if (e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setSidebarOpen((v) => !v);
      } else if (e.key === '\\') {
        e.preventDefault();
        setRightDockOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    const unsubMenu = onMenuAction((action) => {
      if (action === 'new-chat') handleNewChat();
      else if (action === 'open-settings') setActiveView('settings');
      else if (action === 'open-memory') setActiveView('memory');
      else if (action === 'toggle-sidebar') setSidebarOpen((v) => !v);
      else if (action === 'toggle-right-dock') setRightDockOpen((v) => !v);
      else if (action === 'open-search') setSearchOpen(true);
    });
    return () => {
      window.removeEventListener('keydown', onKey);
      unsubMenu?.();
    };
  }, [handleNewChat]);

  const handleSendMessage = async (content, references = []) => {
    let cid = activeConvId;
    if (!cid) {
      const conv = await rpc('chat:createConversation', { title: content.slice(0, 24) });
      setConversations((prev) => [conv, ...prev]);
      cid = conv.id;
      setActiveConvId(cid);
    }
    await rpc('chat:send', { convId: cid, content, references });
  };

  const handleTogglePrefetch = async () => {
    const current = bootstrap?.config?.memory?.autoPrefetch !== false;
    await rpc('app:updateConfig', { memory: { autoPrefetch: !current } });
    refreshBootstrap();
  };

  const handleCycleTheme = () => {
    const order = ['dark', 'light', 'system'];
    const next = order[(order.indexOf(themePref) + 1) % order.length];
    setThemePref(next);
    setNativeTheme(next);
    rpc('app:updateConfig', { theme: next }).catch(() => {});
  };

  const openMemoryFile = (relPath) => {
    setMemoryFileToOpen(relPath);
    setActiveView('memory');
  };

  const activeRunningIds = Object.entries(liveByConv)
    .filter(([, st]) => st?.running)
    .map(([id]) => id);

  return (
    <div className="app-shell">
      <Sidebar
        bootstrap={bootstrap}
        activeView={activeView}
        onSelectView={setActiveView}
        conversations={conversations}
        activeConvId={activeConvId}
        activeRunningIds={activeRunningIds}
        onSelectConv={(id) => {
          setActiveConvId(id);
          setActiveView('chat');
        }}
        onNewChat={handleNewChat}
        onTogglePinConv={async (c) => {
          await rpc('chat:updateConversation', { id: c.id, patch: { pinned: !c.pinned } });
          setConversations(await rpc('chat:listConversations'));
        }}
        onDeleteConv={async (id) => {
          await rpc('chat:deleteConversation', { id });
          const next = await rpc('chat:listConversations');
          setConversations(next);
          if (activeConvId === id) setActiveConvId(next[0]?.id || '');
        }}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
        themePref={themePref}
        onCycleTheme={handleCycleTheme}
      />

      <main className="main-stage">
        <header className="topbar">
          <div className="topbar-left">
            {/* macOS 收起侧栏后，展开按钮自然落在红绿灯右侧安全区 */}
            {!sidebarOpen && (
              <button className="icon-btn mac-expand-btn" onClick={() => setSidebarOpen(true)} title="展开侧边栏 (⌘B)">
                <PanelLeftOpen size={16} />
              </button>
            )}
            <span className="topbar-title">{VIEW_TITLES[activeView] || 'Palimpsest'}</span>
          </div>

          <div className="topbar-right">
            <button className="btn btn-sm btn-ghost" onClick={() => setSearchOpen(true)}>
              <Search size={13} /> 搜索 <kbd style={{ opacity: 0.6, fontSize: 11 }}>⌘K</kbd>
            </button>
            {activeView !== 'memory' && (bootstrap?.pendingDreamCount || 0) > 0 && (
              <button className="btn btn-sm btn-primary" onClick={() => setActiveView('memory')}>
                <Sparkles size={13} /> {bootstrap.pendingDreamCount} 个待审梦境 PR
              </button>
            )}
          </div>
        </header>

        {activeView === 'memory' && (
          <MemoryView
            bootstrap={bootstrap}
            onRefreshBootstrap={refreshBootstrap}
            initialFileToOpen={memoryFileToOpen}
            onClearInitialFile={() => setMemoryFileToOpen('')}
          />
        )}

        {activeView === 'chat' && (
          <ChatView
            bootstrap={bootstrap}
            convId={activeConvId}
            events={convEvents[activeConvId] || []}
            liveState={liveByConv[activeConvId]}
            sessionStats={statsByConv[activeConvId]}
            skills={skills}
            onSendMessage={handleSendMessage}
            onAbort={() => activeConvId && rpc('chat:abort', { convId: activeConvId })}
            onResolveApproval={(approvalId, decision) => rpc('chat:resolveApproval', { approvalId, decision })}
            onOpenMemoryFile={openMemoryFile}
            onNavigateView={setActiveView}
            onTogglePrefetch={handleTogglePrefetch}
            rightDockOpen={rightDockOpen}
            onToggleRightDock={() => setRightDockOpen((v) => !v)}
          />
        )}

        {activeView === 'extensions' && <ExtensionsView onSkillsChanged={setSkills} />}
        {activeView === 'schedules' && <SchedulesView />}
        {activeView === 'archives' && <ArchiveView />}
        {activeView === 'computer' && <ComputerView bootstrap={bootstrap} onRefreshBootstrap={refreshBootstrap} />}
        {activeView === 'settings' && (
          <SettingsView
            bootstrap={bootstrap}
            onRefreshBootstrap={refreshBootstrap}
            themePref={themePref}
            onChangeTheme={setThemePref}
          />
        )}
      </main>

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onOpenMemoryFile={openMemoryFile}
        onOpenConv={(cid) => {
          setActiveConvId(cid);
          setActiveView('chat');
        }}
      />

      <OnboardingModal
        open={onboardingOpen}
        onClose={() => setOnboardingOpen(false)}
        bootstrap={bootstrap}
        onCompleted={refreshBootstrap}
      />
    </div>
  );
}
