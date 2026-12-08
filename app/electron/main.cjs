const { app, BrowserWindow, Menu, dialog, ipcMain, nativeTheme, shell } = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const isMac = process.platform === 'darwin';
const DEV_URL = process.env.PALIMPSEST_DEV_URL || '';
const PROJECT_ROOT = path.resolve(__dirname, '../..');

let mainWindow = null;
let service = null;
let dispatchRpcFn = null;
let isQuitting = false;

async function bootCoreService() {
  const [{ WorkspaceService }, { dispatchRpc }] = await Promise.all([
    import(pathToFileURL(path.join(PROJECT_ROOT, 'core/workspace-service.mjs')).href),
    import(pathToFileURL(path.join(PROJECT_ROOT, 'server/rpc-dispatch.mjs')).href),
  ]);
  dispatchRpcFn = dispatchRpc;
  // 打包后默认存放在用户 Application Support/Palimpsest，开发态使用项目 dataDir 或 PALIMPSEST_DATA_DIR
  const dataDir =
    process.env.PALIMPSEST_DATA_DIR ||
    (app.isPackaged ? path.join(app.getPath('userData'), 'data') : path.join(PROJECT_ROOT, 'data'));

  service = new WorkspaceService({ dataDir });
  await service.init();

  service.subscribe((event) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('palimpsest:event', event);
    }
  });
}

function sendMenuAction(action) {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  mainWindow.show();
  mainWindow.webContents.send('palimpsest:menu', action);
}

function buildAppMenu() {
  const template = [
    ...(isMac
      ? [
          {
            label: 'Palimpsest',
            submenu: [
              { label: '关于 Palimpsest（重卷）', role: 'about' },
              { type: 'separator' },
              {
                label: '偏好设置…',
                accelerator: 'CmdOrCtrl+,',
                click: () => sendMenuAction('open-settings'),
              },
              { type: 'separator' },
              { label: '服务', role: 'services' },
              { type: 'separator' },
              { label: '隐藏 Palimpsest', role: 'hide' },
              { label: '隐藏其他', role: 'hideOthers' },
              { label: '全部显示', role: 'unhide' },
              { type: 'separator' },
              { label: '退出 Palimpsest', role: 'quit' },
            ],
          },
        ]
      : []),
    {
      label: '文件',
      submenu: [
        { label: '新建对话', accelerator: 'CmdOrCtrl+N', click: () => sendMenuAction('new-chat') },
        { label: '打开记忆中心', accelerator: 'CmdOrCtrl+1', click: () => sendMenuAction('open-memory') },
        { label: '全局搜索', accelerator: 'CmdOrCtrl+K', click: () => sendMenuAction('open-search') },
        { type: 'separator' },
        isMac ? { label: '关闭窗口', role: 'close' } : { label: '退出', role: 'quit' },
      ],
    },
    {
      label: '编辑',
      submenu: [
        { role: 'undo', label: '撤销' },
        { role: 'redo', label: '重做' },
        { type: 'separator' },
        { role: 'cut', label: '剪切' },
        { role: 'copy', label: '拷贝' },
        { role: 'paste', label: '粘贴' },
        { role: 'selectAll', label: '全选' },
      ],
    },
    {
      label: '视图',
      submenu: [
        { label: '切换左侧栏', accelerator: 'CmdOrCtrl+B', click: () => sendMenuAction('toggle-sidebar') },
        { label: '切换右侧工作区', accelerator: 'CmdOrCtrl+\\', click: () => sendMenuAction('toggle-right-dock') },
        { type: 'separator' },
        { role: 'reload', label: '重新加载' },
        { role: 'toggleDevTools', label: '开发者工具', accelerator: isMac ? 'Alt+Command+I' : 'Ctrl+Shift+I' },
        { type: 'separator' },
        { role: 'resetZoom', label: '实际大小' },
        { role: 'zoomIn', label: '放大' },
        { role: 'zoomOut', label: '缩小' },
        { type: 'separator' },
        { role: 'togglefullscreen', label: '全屏' },
      ],
    },
    {
      label: '窗口',
      submenu: [
        { role: 'minimize', label: '最小化' },
        { role: 'zoom', label: '缩放' },
        ...(isMac ? [{ type: 'separator' }, { role: 'front', label: '前置全部窗口' }] : []),
      ],
    },
  ];

  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

function createWindow() {
  const isDark = nativeTheme.shouldUseDarkColors;
  mainWindow = new BrowserWindow({
    width: 1380,
    height: 880,
    minWidth: 960,
    minHeight: 640,
    title: 'Palimpsest',
    backgroundColor: isMac ? '#00000000' : isDark ? '#111114' : '#f5f5f7',
    ...(isMac
      ? {
          titleBarStyle: 'hiddenInset',
          trafficLightPosition: { x: 16, y: 16 },
          vibrancy: 'sidebar',
          visualEffectState: 'followWindow',
        }
      : {}),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      acceptFirstMouse: true,
    },
  });

  // 全屏时自动切换不透明背景色，退出全屏恢复 macOS 原生侧栏毛玻璃
  if (isMac) {
    mainWindow.on('enter-full-screen', () => {
      mainWindow.setVibrancy(null);
      mainWindow.setBackgroundColor(nativeTheme.shouldUseDarkColors ? '#111114' : '#f5f5f7');
    });
    mainWindow.on('leave-full-screen', () => {
      mainWindow.setBackgroundColor('#00000000');
      mainWindow.setVibrancy('sidebar');
    });
  }

  // 外链交给系统默认浏览器
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  // macOS 关窗隐藏保活（后台定时任务与梦境引擎继续运行）
  mainWindow.on('close', (e) => {
    if (isMac && !isQuitting) {
      e.preventDefault();
      mainWindow.hide();
    }
  });

  if (DEV_URL) {
    mainWindow.loadURL(DEV_URL);
  } else {
    mainWindow.loadFile(path.join(PROJECT_ROOT, 'app/dist/index.html'));
  }
}

ipcMain.handle('palimpsest:rpc', async (_event, { method, params }) => {
  try {
    const result = await dispatchRpcFn(service, method, params || {});
    return { ok: true, result };
  } catch (err) {
    return { ok: false, error: err.message };
  }
});

ipcMain.handle('palimpsest:pickDirectory', async (_event, title) => {
  const res = await dialog.showOpenDialog(mainWindow, {
    title: title || '选择目录',
    properties: ['openDirectory', 'createDirectory'],
  });
  if (res.canceled || !res.filePaths.length) return null;
  return res.filePaths[0];
});

ipcMain.handle('palimpsest:setTheme', (_event, pref) => {
  if (['system', 'dark', 'light'].includes(pref)) {
    nativeTheme.themeSource = pref;
  }
  return nativeTheme.shouldUseDarkColors ? 'dark' : 'light';
});

app.whenReady().then(async () => {
  app.setName('Palimpsest');
  await bootCoreService();
  buildAppMenu();
  createWindow();

  app.on('activate', () => {
    if (!mainWindow || mainWindow.isDestroyed()) {
      createWindow();
    } else {
      mainWindow.show();
    }
  });
});

app.on('before-quit', async (e) => {
  if (isQuitting) return;
  if (service && service.hasActiveWork()) {
    e.preventDefault();
    const { response } = await dialog.showMessageBox(mainWindow, {
      type: 'warning',
      buttons: ['继续在后台运行', '强制退出'],
      defaultId: 0,
      cancelId: 0,
      title: 'Palimpsest 有活跃任务正在运行',
      message: '当前有正在生成的对话、后台梦境整理或定时任务，确定立即退出吗？',
    });
    if (response === 1) {
      isQuitting = true;
      await service.shutdown();
      app.quit();
    }
    return;
  }
  isQuitting = true;
  await service?.shutdown();
});

app.on('window-all-closed', () => {
  if (!isMac) app.quit();
});
