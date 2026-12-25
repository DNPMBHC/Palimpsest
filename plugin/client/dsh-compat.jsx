import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

const MOBILE_MEDIA_QUERY = '(max-width: 720px)';

const useAbsentNull = () => null;
const useAbsentBool = () => false;

export function isDocumentDarkNow() {
  if (typeof document === 'undefined') return false;
  return Boolean(
    document.body?.hasAttribute('data-ds-dark-theme') ||
      document.documentElement?.getAttribute('data-theme') === 'dark'
  );
}

/**
 * 优先订阅 DSH 0.3.x+ 标准 prop `useTheme`，旧版或独立预览模式平滑回退 DOM 主题监听
 */
export function useDshDarkMode(useTheme) {
  const hasThemeHook = typeof useTheme === 'function';
  const useThemeSafe = hasThemeHook ? useTheme : useAbsentNull;
  const themeDark = useThemeSafe((snap) => snap?.active?.colorScheme === 'dark');
  const [domDark, setDomDark] = useState(() => isDocumentDarkNow());

  useEffect(() => {
    if (hasThemeHook || typeof MutationObserver === 'undefined' || typeof document === 'undefined') {
      return undefined;
    }
    const sync = () => setDomDark(isDocumentDarkNow());
    sync();
    const obs = new MutationObserver(sync);
    if (document.body) obs.observe(document.body, { attributes: true, attributeFilter: ['data-ds-dark-theme'] });
    if (document.documentElement) obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => obs.disconnect();
  }, [hasThemeHook]);

  return hasThemeHook ? Boolean(themeDark) : domDark;
}

/**
 * 结合 DSH 设备分类（`useMobile`）与视口宽度媒体查询（`useMediaQuery` / `matchMedia`）：
 * 既覆盖手机/平板 UA（含桌面模式 iPad），又在桌面窄窗口（<= 720px）时正确启用窄屏布局
 */
export function useDshMobile(useMobile, useMediaQuery) {
  const useMobileSafe = typeof useMobile === 'function' ? useMobile : useAbsentBool;
  const hasMediaHook = typeof useMediaQuery === 'function';
  const useMediaSafe = hasMediaHook ? useMediaQuery : useAbsentNull;

  const deviceMobile = Boolean(useMobileSafe());
  const hostNarrow = useMediaSafe(MOBILE_MEDIA_QUERY);
  const [domNarrow, setDomNarrow] = useState(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia(MOBILE_MEDIA_QUERY).matches;
  });

  useEffect(() => {
    if (hasMediaHook || typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }
    const mq = window.matchMedia(MOBILE_MEDIA_QUERY);
    const onChange = () => setDomNarrow(mq.matches);
    onChange();
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, [hasMediaHook]);

  return Boolean(deviceMobile || (hasMediaHook ? hostNarrow : domNarrow));
}

export function isWindowsTitlebarNow() {
  if (typeof document === 'undefined') return false;
  return Boolean(document.documentElement?.hasAttribute('data-windows-titlebar'));
}

/**
 * 优先走 DSH 0.3.x+ `useDocumentPortal`（自动保留 data-plugin 样式隔离标记），旧版回退 createPortal
 */
export function DshPortal({ useDocumentPortal, children }) {
  const usePortalSafe = typeof useDocumentPortal === 'function' ? useDocumentPortal : useAbsentNull;
  const PortalComp = usePortalSafe();
  if (PortalComp) {
    return <PortalComp>{children}</PortalComp>;
  }
  if (typeof document === 'undefined') return null;
  return createPortal(children, document.body);
}
