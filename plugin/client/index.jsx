import React from 'react';
import MemoryCenter from './MemoryCenter.jsx';
import { SidebarImportAction } from './ImportWizardModal.jsx';
import {
  AssistantFeedbackAction,
  ComposerMemoryBadge,
  ComposerMemoryPlaceholder,
  HeaderRecallBadge,
  HeroMemorySelector,
  SidebarPanelTrailingBadge,
  SidebarSessionMemoryDot,
  selectMemoryPlaceholder,
} from './SessionMemoryControls.jsx';
import { getPlaceholderVersionKey, subscribePalimpsestStore } from './store.js';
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

function PalimpsestNavIcon({ size = 16 } = {}) {
  const px = Number.isFinite(Number(size)) && Number(size) > 0 ? Number(size) : 16;
  return (
    <svg
      width={px}
      height={px}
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

function readOptionalService(ctx, serviceName) {
  if (!ctx) return null;
  if (typeof ctx.get === 'function') {
    try {
      return ctx.get(serviceName) || null;
    } catch {
      return null;
    }
  }
  try {
    return ctx[serviceName] || null;
  } catch {
    return null;
  }
}

export function apply(ctx) {
  // 1. 注册中英文词典
  let t = (key) => LOCALE_DICTIONARIES.zh[key] || key;
  if (ctx.locale && typeof ctx.locale.register === 'function') {
    ctx.effect(() => ctx.locale.register(LOCALE_NS, LOCALE_DICTIONARIES), 'palimpsest: locale');
    if (typeof ctx.locale.bind === 'function') {
      t = ctx.locale.bind(LOCALE_NS);
    }
  }

  // 2. 样式挂载：DSH 0.2.2-rc.2+ 的 ClientModuleSystem 具备 subscribeModules + activeRecords，
  //    宿主会在 mountClient 阶段通过 meta.stylesheets 自动托管并应用 @scope 隔离，此处必须跳过避免双重注入与破环隔离；
  //    旧版 DSH（如 0.2.2-rc.1）或独立预览模式无该能力时自动兜底注入并在卸载时移除
  ctx.effect(() => {
    if (typeof document === 'undefined') return () => {};
    const modulesService = readOptionalService(ctx, 'modules');
    const hostManagesStyles =
      (typeof modulesService?.subscribeModules === 'function' &&
        typeof modulesService?.activeRecords === 'function') ||
      Boolean(typeof document.querySelector === 'function' && document.querySelector('style[data-plugin="palimpsest"]'));
    if (hostManagesStyles) return () => {};
    const style = document.createElement('style');
    style.dataset.plugin = 'palimpsest';
    style.dataset.palimpsestStyle = 'true';
    style.textContent = cssText;
    document.head.appendChild(style);
    return () => style.remove();
  }, 'palimpsest: styles');

  // 3. 注册左侧栏「记忆」主面板、对话界面原生插槽与新版 DSH 渐进增强插槽
  ctx.effect(() => {
    const slotBase = ctx.locale ? { locale: LOCALE_NS } : {};
    const disposers = [];

    // 动态追踪 layout 服务，避免 ui-layout 晚于 palimpsest-ui 启动时永久丢失「记忆中心」直达入口
    let layoutService = readOptionalService(ctx, 'layout');
    if (typeof ctx.inject === 'function') {
      try {
        const disposeLayout = ctx.inject(['layout'], (scope) => {
          layoutService = scope.layout || layoutService;
          if (typeof scope.effect === 'function') {
            scope.effect(() => () => {
              if (layoutService === scope.layout) layoutService = null;
            });
          }
        });
        if (typeof disposeLayout === 'function') disposers.push(disposeLayout);
      } catch {
        // 兼容未提供 layout 注入的精简测试环境
      }
    }
    const openMemoryCenter =
      typeof layoutService?.selectPanel === 'function' || typeof ctx.inject === 'function'
        ? () => {
            const svc = layoutService || readOptionalService(ctx, 'layout');
            if (typeof svc?.selectPanel === 'function') svc.selectPanel(PANEL_ID);
          }
        : undefined;

    // 可选新版插槽安全注册器：旧版 DSH 未声明对应 slot 时静默跳过，零报错
    const registerOptionalSlot = (slotName, registerFn) => {
      try {
        const dispose = ctx.slots.inject(slotName, () => {
          try {
            return registerFn();
          } catch {
            return () => {};
          }
        });
        if (typeof dispose === 'function') disposers.push(dispose);
      } catch {
        // 兼容旧版 DSH：忽略未支持的新插槽
      }
    };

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

    // 对话顶栏右侧：有想起相关记忆时展示轻巧展开胶囊弹窗
    disposers.push(
      ctx.slots.inject('conversation.session.header.utilities', () =>
        ctx.slots.register(
          {
            name: 'conversation.session.header.utilities',
            id: 'palimpsest-header-recall',
            order: -10,
            inject: (sessionId) => ({ sessionId, onOpenCenter: openMemoryCenter }),
            ...slotBase,
          },
          HeaderRecallBadge
        )
      )
    );

    // 侧边栏新建对话行 HOC 层：透传原生「新建对话」按钮并附加选择性导入向导入口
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

    // --- DSH 0.3.x / 0.4.x 渐进增强插槽（旧版自动静默跳过） ---

    // 侧栏「记忆」入口行尾：后台导入进度 / 待办反馈与梦境微角标
    registerOptionalSlot('sidebar.panellist.trailing', () =>
      ctx.slots.register(
        {
          name: 'sidebar.panellist.trailing',
          id: PANEL_ID,
          order: 10,
          ...slotBase,
        },
        SidebarPanelTrailingBadge
      )
    );

    // 侧栏历史会话行尾：记忆体归属 6px 彩色小圆点
    registerOptionalSlot('sidebar.session.row.trailing', () =>
      ctx.slots.register(
        {
          name: 'sidebar.session.row.trailing',
          id: 'palimpsest-session-dot',
          order: 10,
          ...slotBase,
        },
        SidebarSessionMemoryDot
      )
    );

    // 助手回复底部操作栏：就地风格反馈快捷入口（仅记忆模式显示）
    registerOptionalSlot('conversation.chat.assistant-actions', () =>
      ctx.slots.register(
        {
          name: 'conversation.chat.assistant-actions',
          id: 'palimpsest-assistant-feedback',
          order: 60,
          inject: (sessionId) => ({ sessionId }),
          ...slotBase,
        },
        AssistantFeedbackAction
      )
    );

    // 空白输入框情境化柔和提示（无记忆模式自动返回 null 保留原生默认）
    // 订阅绑定状态指纹：仅当默认记忆体或某会话 mode/bodyName 真实变更时重新注册以触发 chain 重选
    let placeholderEntryDispose = null;
    let placeholderSlotActive = false;
    let lastPlaceholderKey = getPlaceholderVersionKey();
    const mountPlaceholderEntry = () => {
      try {
        placeholderEntryDispose?.();
      } catch {
        // ignore
      }
      placeholderEntryDispose = null;
      const dispose = ctx.slots.register(
        {
          name: 'conversation.input.placeholder',
          priority: 50,
          select: selectMemoryPlaceholder,
          ...slotBase,
        },
        ComposerMemoryPlaceholder
      );
      placeholderEntryDispose = typeof dispose === 'function' ? dispose : null;
      return () => {
        placeholderSlotActive = false;
        try {
          placeholderEntryDispose?.();
        } catch {
          // ignore
        }
        placeholderEntryDispose = null;
      };
    };
    registerOptionalSlot('conversation.input.placeholder', () => {
      placeholderSlotActive = true;
      lastPlaceholderKey = getPlaceholderVersionKey();
      return mountPlaceholderEntry();
    });
    const unsubPlaceholder = subscribePalimpsestStore(() => {
      if (!placeholderSlotActive) return;
      const nextKey = getPlaceholderVersionKey();
      if (nextKey === lastPlaceholderKey) return;
      lastPlaceholderKey = nextKey;
      try {
        mountPlaceholderEntry();
      } catch {
        // 避免槽位已被卸载时抛错
      }
    });
    disposers.push(unsubPlaceholder);

    return () => {
      for (let i = disposers.length - 1; i >= 0; i -= 1) {
        disposers[i]?.();
      }
    };
  }, 'palimpsest: slots');
}
