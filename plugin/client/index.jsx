import React from 'react';
import MemoryCenter from './MemoryCenter.jsx';
import { bindConnection } from './rpc.js';
import cssText from './styles.css?raw';

const PANEL_ID = 'palimpsest-memory';
const LOCALE_NS = 'palimpsest';

const LOCALE_DICTIONARIES = {
  zh: {
    panel: '记忆中心',
    title: '记忆中心',
  },
  en: {
    panel: 'Memory',
    title: 'Memory Center',
  },
};

function PalimpsestNavIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="2.2" width="10" height="11.6" rx="2" />
      <path d="M5.5 5.6h5" />
      <path d="M5.5 8.2h3.6" />
      <circle cx="6.2" cy="11" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="9.8" cy="11" r="0.9" fill="currentColor" stroke="none" />
      <path d="M7.1 11h1.8" />
    </svg>
  );
}

export const name = 'palimpsest-ui';
export const inject = ['slots', 'locale', 'connection'];

export function apply(ctx) {
  // 1. 绑定 DSH 传输无关 RPC 连接（自动适配 Electron 桌面端 IPC 与 Web HTTP）
  if (ctx.connection) {
    ctx.effect(() => bindConnection(ctx.connection), 'palimpsest: connection');
  }

  // 2. 注册中英文词典
  let t = (key) => LOCALE_DICTIONARIES.zh[key] || key;
  if (ctx.locale && typeof ctx.locale.register === 'function') {
    ctx.effect(() => ctx.locale.register(LOCALE_NS, LOCALE_DICTIONARIES), 'palimpsest: locale');
    if (typeof ctx.locale.bind === 'function') {
      t = ctx.locale.bind(LOCALE_NS);
    }
  }

  // 3. 挂载中性作用域样式，插件停用或热重载时自动移除
  ctx.effect(() => {
    if (typeof document === 'undefined') return () => {};
    const style = document.createElement('style');
    style.dataset.palimpsestStyle = 'true';
    style.textContent = cssText;
    document.head.appendChild(style);
    return () => style.remove();
  }, 'palimpsest: styles');

  // 4. 向 DSH 主面板与侧边栏插槽注册「记忆中心」（原生跟随展开/收起与红绿灯避让）
  ctx.effect(() => {
    const slotBase = ctx.locale ? { locale: LOCALE_NS } : {};

    const disposeMain = ctx.slots.inject('main', () =>
      ctx.slots.register(
        {
          name: 'main',
          key: PANEL_ID,
          ...slotBase,
        },
        MemoryCenter
      )
    );

    const disposeNav = ctx.slots.inject('sidebar.panellist', () =>
      ctx.slots.register(
        {
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 15,
          label: () => t('panel'),
          ...slotBase,
        },
        PalimpsestNavIcon
      )
    );

    return () => {
      disposeNav?.();
      disposeMain?.();
    };
  }, 'palimpsest: slots');
}
