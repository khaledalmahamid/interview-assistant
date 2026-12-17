const {
  app,
  BrowserWindow,
  globalShortcut,
  ipcMain,
  Menu,
  safeStorage,
  screen,
  session,
  systemPreferences,
} = require("electron");
const path = require("path");
const fs = require("fs");

const APP_NAME = "Interview Assistant";
app.setName(APP_NAME);

let win;

const WINDOW_LAYOUT_DEFAULTS = {
  layout: "vertical",
  position: "right",
  bounds: { width: 480, height: 720, x: 0, y: 0 },
};

let windowLayout = null;
let applyingWindowBounds = false;

function windowLayoutFile() {
  return path.join(app.getPath("userData"), "window-layout.json");
}

function readWindowLayout() {
  try {
    const saved = JSON.parse(fs.readFileSync(windowLayoutFile(), "utf8"));
    return {
      ...WINDOW_LAYOUT_DEFAULTS,
      ...saved,
      bounds: { ...WINDOW_LAYOUT_DEFAULTS.bounds, ...(saved.bounds || {}) },
    };
  } catch (_) {
    return { ...WINDOW_LAYOUT_DEFAULTS, bounds: { ...WINDOW_LAYOUT_DEFAULTS.bounds } };
  }
}

function writeWindowLayout() {
  try {
    fs.mkdirSync(path.dirname(windowLayoutFile()), { recursive: true });
    fs.writeFileSync(windowLayoutFile(), JSON.stringify(windowLayout, null, 2), { mode: 0o600 });
  } catch (_) {}
}

function validWindowLayout(value) {
  return ["vertical", "horizontal", "custom", "compact"].includes(value) ? value : "vertical";
}

function validWindowPosition(value) {
  return ["top-center", "center", "bottom-center", "left", "right", "custom"].includes(value)
    ? value : "right";
}

function displayForBounds(bounds) {
  try { return screen.getDisplayMatching(bounds); } catch (_) { return screen.getPrimaryDisplay(); }
}

function clampBounds(bounds, workArea) {
  const width = Math.max(260, Math.min(Math.round(bounds.width || 480), workArea.width));
  const height = Math.max(260, Math.min(Math.round(bounds.height || 720), workArea.height));
  const x = Math.max(workArea.x, Math.min(Math.round(bounds.x || workArea.x), workArea.x + workArea.width - width));
  const y = Math.max(workArea.y, Math.min(Math.round(bounds.y || workArea.y), workArea.y + workArea.height - height));
  return { x, y, width, height };
}

function boundsForLayout() {
  const current = win?.getBounds() || windowLayout.bounds;
  const display = displayForBounds(current);
  const area = display.workArea;
  const layout = validWindowLayout(windowLayout.layout);
  const position = validWindowPosition(windowLayout.position);
  if (layout === "custom" && position === "custom") return clampBounds(windowLayout.bounds, area);
  let width = layout === "horizontal" ? Math.min(980, area.width - 24)
    : layout === "compact" ? Math.min(420, area.width - 24) : 480;
  let height = layout === "vertical" ? area.height
    : layout === "compact" ? Math.min(320, area.height - 24) : Math.min(700, area.height - 24);
  if (layout === "custom") {
    width = windowLayout.bounds.width || 480;
    height = windowLayout.bounds.height || 720;
  }

  width = Math.max(260, width);
  height = Math.max(260, height);
  const centeredX = area.x + Math.round((area.width - width) / 2);
  const centeredY = area.y + Math.round((area.height - height) / 2);
  const positions = {
    "top-center": { x: centeredX, y: area.y },
    center: { x: centeredX, y: centeredY },
    "bottom-center": { x: centeredX, y: area.y + area.height - height },
    left: { x: area.x, y: centeredY },
    right: { x: area.x + area.width - width, y: centeredY },
    custom: { x: windowLayout.bounds.x, y: windowLayout.bounds.y },
  };
  return clampBounds({ ...positions[position], width, height }, area);
}

function applyWindowLayout() {
  if (!win || win.isDestroyed()) return;
  const bounds = boundsForLayout();
  applyingWindowBounds = true;
  win.setBounds(bounds, true);
  applyingWindowBounds = false;
  windowLayout.bounds = bounds;
  writeWindowLayout();
}

function currentWindowLayout() {
  return {
    layout: validWindowLayout(windowLayout.layout),
    position: validWindowPosition(windowLayout.position),
    bounds: { ...(windowLayout.bounds || {}) },
  };
}

function reconcileWindowLayout() {
  if (!win || win.isDestroyed()) return;
  applyWindowLayout();
}

function credentialsFile() {
  return path.join(app.getPath("userData"), "credentials.bin");
}

async function readCredentials() {
  const file = credentialsFile();
  if (!(await safeStorage.isAsyncEncryptionAvailable()) || !fs.existsSync(file)) return {};
  try {
    const decrypted = await safeStorage.decryptStringAsync(fs.readFileSync(file));
    // decryptStringAsync reads data written by both the old synchronous API and
    // the current asynchronous API. The object form is returned by Electron 45+.
    const text = typeof decrypted === "string" ? decrypted : decrypted?.result;
    if (!text) return {};
    const credentials = JSON.parse(text);
    if (decrypted?.shouldReEncrypt) await writeCredentials(credentials);
    return credentials;
  } catch (_) {
    return {};
  }
}

async function writeCredentials(credentials) {
  if (!(await safeStorage.isAsyncEncryptionAvailable())) throw new Error("Secure credential storage is unavailable");
  const file = credentialsFile();
  const encrypted = await safeStorage.encryptStringAsync(JSON.stringify(credentials));
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, encrypted, { mode: 0o600 });
  fs.chmodSync(file, 0o600);
}

function readProfileDefaults() {
  // New installations intentionally start with an empty editable profile.
  // Personal profile defaults must never ship in the distributable package.
  return null;
}

function isTrustedRenderer(event) {
  return Boolean(
    win && !win.isDestroyed() && event?.sender === win.webContents &&
    event.senderFrame?.url?.startsWith("file://")
  );
}

function requireTrustedRenderer(event) {
  if (!isTrustedRenderer(event)) throw new Error("Unauthorized renderer request");
}

// Safe send — never throw if the window/webContents was already destroyed.
function send(channel, ...args) {
  if (win && !win.isDestroyed() && win.webContents && !win.webContents.isDestroyed()) {
    win.webContents.send(channel, ...args);
  }
}

function createWindow() {
  windowLayout = readWindowLayout();
  const initialBounds = boundsForLayout();

  win = new BrowserWindow({
    ...initialBounds,
    icon: path.join(__dirname, "build", "icon.png"),
    transparent: false,
    frame: true,
    alwaysOnTop: false,
    skipTaskbar: false,
    resizable: true,
    minWidth: 260,
    minHeight: 260,
    focusable: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      // Keep timers active while the app is not focused so silence detection remains responsive.
      backgroundThrottling: false,
    },
  });
  win.setTitle(APP_NAME);

  win.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  win.webContents.on("will-navigate", (event, url) => {
    if (!url.startsWith("file://")) event.preventDefault();
  });

  win.loadFile("index.html");

  win.on("move", () => {
    if (!applyingWindowBounds && windowLayout?.layout === "custom") {
      windowLayout.bounds = win.getBounds();
      writeWindowLayout();
    }
  });
  win.on("resize", () => {
    if (!applyingWindowBounds && windowLayout?.layout === "custom") {
      windowLayout.bounds = win.getBounds();
      writeWindowLayout();
    }
  });

  win.on("closed", () => { win = null; });
}

// Register a global shortcut and warn (instead of failing silently) if the OS refuses it.
function reg(accel, fn) {
  try {
    const ok = globalShortcut.register(accel, fn);
    if (!ok) console.warn(`Hotkey not registered (already in use?): ${accel}`);
  } catch (e) {
    console.warn(`Hotkey error for ${accel}: ${e.message}`);
  }
}

app.whenReady().then(async () => {
  app.setAppUserModelId("com.ai.interviewassistant");

  Menu.setApplicationMenu(Menu.buildFromTemplate([
    {
      label: APP_NAME,
      submenu: [
        { role: "about", label: `About ${APP_NAME}` },
        { type: "separator" },
        { role: "services" },
        { type: "separator" },
        { role: "hide", label: `Hide ${APP_NAME}` },
        { role: "hideOthers" },
        { role: "unhide" },
        { type: "separator" },
        { role: "quit", label: `Quit ${APP_NAME}` },
      ],
    },
    { role: "editMenu" },
    { role: "viewMenu" },
    { role: "windowMenu" },
    { role: "help", submenu: [{ label: `${APP_NAME} Help`, enabled: false }] },
  ]));

  if (process.platform === "darwin" && app.dock) {
    app.dock.setIcon(path.join(__dirname, "build", "icon.png"));
  }

  // macOS: proactively request the OS-level microphone permission (TCC) so voice
  // works in a packaged build, not just the in-app permission grant below.
  if (process.platform === "darwin") {
    try { await systemPreferences.askForMediaAccess("microphone"); } catch (e) {}
  }

  // Grant microphone permission for audio capture
  session.defaultSession.setPermissionRequestHandler((webContents, permission, callback) => {
    if (permission === "media" || permission === "microphone" || permission === "audioCapture") {
      callback(true);
    } else {
      callback(false);
    }
  });

  ipcMain.handle("credentials:get", (event) => {
    requireTrustedRenderer(event);
    return readCredentials();
  });
  ipcMain.handle("credentials:set", (event, credentials) => {
    requireTrustedRenderer(event);
    const allowed = ["keyGroq", "keyAnthropic", "keyOpenAI"];
    const sanitized = Object.fromEntries(allowed.map((key) => {
      const value = typeof credentials?.[key] === "string" ? credentials[key] : "";
      return [key, value.length <= 512 ? value : ""];
    }));
    writeCredentials(sanitized);
    return true;
  });
  ipcMain.handle("profile:get-defaults", (event) => {
    requireTrustedRenderer(event);
    return readProfileDefaults();
  });
  ipcMain.handle("window-layout:get", (event) => {
    requireTrustedRenderer(event);
    return currentWindowLayout();
  });
  ipcMain.handle("window-layout:set", (event, next) => {
    requireTrustedRenderer(event);
    const nextLayout = validWindowLayout(next?.layout ?? windowLayout.layout);
    if (nextLayout === "custom" && windowLayout.layout !== "custom" && win && !win.isDestroyed()) {
      windowLayout.bounds = win.getBounds();
    }
    windowLayout = {
      ...windowLayout,
      layout: nextLayout,
      position: validWindowPosition(next?.position ?? windowLayout.position),
    };
    applyWindowLayout();
    return currentWindowLayout();
  });
  ipcMain.handle("window-layout:reset", (event) => {
    requireTrustedRenderer(event);
    windowLayout = { ...WINDOW_LAYOUT_DEFAULTS, bounds: { ...WINDOW_LAYOUT_DEFAULTS.bounds } };
    applyWindowLayout();
    return currentWindowLayout();
  });

  createWindow();

  screen.on("display-added", reconcileWindowLayout);
  screen.on("display-removed", reconcileWindowLayout);
  screen.on("display-metrics-changed", reconcileWindowLayout);

  // Ctrl+Shift+L — toggle listen mode
  reg("CommandOrControl+Shift+L", () => send("toggle-listen"));

  // Ctrl+Shift+C — clear the current session
  reg("CommandOrControl+Shift+C", () => send("clear"));

  // Ctrl+Shift+Q — panic kill switch: close everything instantly, no confirmation
  reg("CommandOrControl+Shift+Q", () => app.exit(0));

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("will-quit", () => globalShortcut.unregisterAll());
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
