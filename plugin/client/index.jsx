import React from 'react';
import MemoryCenter from './MemoryCenter.jsx';
import { SidebarImportAction } from './ImportWizardModal.jsx';
import {
  ComposerMemoryBadge,
  HeaderRecallBadge,
  HeroMemorySelector,
} from './SessionMemoryControls.jsx';
import cssText from './styles.css?raw';

const PANEL_ID = 'palimpsest-memory';
const LOCALE_NS = 'palimpsest';

const LOCALE_DICTIONARIES = {
  zh: {
    panel: '记忆',
    title: '记忆',
  },
  en: {
    panel: 'Memory',
    title: 'Memory',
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
export const inject = ['slots', 'locale'];

export function apply(ctx) {
  // 1. 注册中英文词典
  let t = (key) => LOCALE_DICTIONARIES.zh[key] || key;
  if (ctx.locale && typeof ctx.locale.register === 'function') {
    ctx.effect(() => ctx.locale.register(LOCALE_NS, LOCALE_DICTIONARIES), 'palimpsest: locale');
    if (typeof ctx.locale.bind === 'function') {
      t = ctx.locale.bind(LOCALE_NS);
    }
  }

  // 2. 挂载中性作用域样式，插件停用或热重载时自动移除
  ctx.effect(() => {
    if (typeof document === 'undefined') return () => {};
    const style = document.createElement('style');
    style.dataset.palimpsestStyle = 'true';
    style.textContent = cssText;
    document.head.appendChild(style);
    return () => style.remove();
  }, 'palimpsest: styles');

  // 3. 注册左侧栏「记忆」主面板与对话界面 3 处原生插槽
  ctx.effect(() => {
    const slotBase = ctx.locale ? { locale: LOCALE_NS } : {};
    const disposers = [];

    disposers.push(
      ctx.slots.inject('main', () =>
        ctx.slots.register(
          {
            name: 'main',
            key: PANEL_ID,
            ...slotBase,
          },
          MemoryCenter
        )
      )
    );

    disposers.push(
      ctx.slots.inject('sidebar.panellist', () =>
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
      )
    );

    // 新建对话界面上方：开始对话前选择记忆 AI 或无记忆
    disposers.push(
      ctx.slots.inject('conversation.hero.options', () =>
        ctx.slots.register(
          {
            name: 'conversation.hero.options',
            id: 'palimpsest-hero-mode',
            order: 10,
            inject: (sessionId) => ({ sessionId }),
            ...slotBase,
          },
          HeroMemorySelector
        )
      )
    );

    // 对话进行中左下角：只读显示当前锁定的记忆 AI 或无记忆
    disposers.push(
      ctx.slots.inject('conversation.input.left', () =>
        ctx.slots.register(
          {
            name: 'conversation.input.left',
            id: 'palimpsest-composer-mode',
            order: 20,
            inject: (sessionId) => ({ sessionId }),
            ...slotBase,
          },
          ComposerMemoryBadge
        )
      )
    );

    // 对话顶栏右侧：有想起相关记忆时展示轻量化查看徽章
    disposers.push(
      ctx.slots.inject('conversation.session.header.utilities', () =>
        ctx.slots.register(
          {
            name: 'conversation.session.header.utilities',
            id: 'palimpsest-header-recall',
            order: -10,
            inject: (sessionId) => ({ sessionId }),
            ...slotBase,
          },
          HeaderRecallBadge
        )
      )
    );

    // 侧边栏对话操作区：扩展选择性聊天记录导入与记忆提取向导
    disposers.push(
      ctx.slots.inject('sidebar.session.action', () =>
        ctx.slots.register(
          {
            name: 'sidebar.session.action',
            id: 'palimpsest-selective-import',
            order: 20,
            ...slotBase,
          },
          SidebarImportAction
        )
      )
    );

    return () => {
      for (let i = disposers.length - 1; i >= 0; i -= 1) {
        disposers[i]?.();
      }
    };
  }, 'palimpsest: slots');
}
