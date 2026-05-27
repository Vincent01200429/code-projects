const { app, BrowserWindow, ipcMain, Tray, Menu } = require('electron')
const path = require('path')

let mainWindow = null
let tray = null
let isWidgetMode = false
let isLocked = false
let isQuitting = false

const iconPath = path.join(__dirname, 'icon.png')

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 390,
    height: 360,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    skipTaskbar: false,
    resizable: false,
    hasShadow: false,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  mainWindow.setAlwaysOnTop(true, 'floating')
  mainWindow.center()

  const isDev = process.argv.includes('--dev')
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173')
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'))
  }

  // Minimize to tray on close instead of quitting
  mainWindow.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault()
      mainWindow.hide()
    }
  })

  mainWindow.on('closed', () => { mainWindow = null })
}

function createTray() {
  tray = new Tray(iconPath)
  tray.setToolTip('Apple Clock')

  const contextMenu = Menu.buildFromTemplate([
    {
      label: '显示',
      click: () => {
        if (mainWindow) {
          mainWindow.show()
          mainWindow.center()
        }
      },
    },
    { type: 'separator' },
    {
      label: '退出',
      click: () => {
        isQuitting = true
        app.quit()
      },
    },
  ])

  tray.setContextMenu(contextMenu)
  tray.on('double-click', () => {
    if (mainWindow) {
      mainWindow.show()
      mainWindow.center()
    }
  })
}

ipcMain.handle('get-widget-mode', () => isWidgetMode)
ipcMain.handle('get-locked', () => isLocked)

ipcMain.handle('set-widget-mode', (_event, enabled) => {
  isWidgetMode = enabled
  if (mainWindow) {
    if (enabled) {
      mainWindow.setSize(180, 100)
    } else {
      mainWindow.setSize(390, 480)
    }
    mainWindow.center()
  }
  return isWidgetMode
})

ipcMain.handle('set-locked', (_event, locked) => {
  isLocked = locked
  return isLocked
})

ipcMain.handle('set-ignore-mouse', (_event, ignore) => {
  if (mainWindow) {
    mainWindow.setIgnoreMouseEvents(ignore, { forward: true })
  }
})

ipcMain.handle('move-window', (_event, deltaX, deltaY) => {
  if (mainWindow && !isLocked) {
    const [x, y] = mainWindow.getPosition()
    mainWindow.setPosition(x + deltaX, y + deltaY)
  }
})

ipcMain.handle('get-auto-launch', () => {
  return app.getLoginItemSettings().openAtLogin
})

ipcMain.handle('set-auto-launch', (_event, enabled) => {
  app.setLoginItemSettings({
    openAtLogin: enabled,
    openAsHidden: true,
    args: ['--autolaunch'],
  })
  return enabled
})

app.whenReady().then(() => {
  createWindow()
  createTray()

  // If launched as a login item, start minimized to tray
  const loginSettings = app.getLoginItemSettings()
  const wasAutoLaunched = loginSettings.wasOpenedAtLogin
    || process.argv.includes('--hidden')
    || process.argv.includes('--autolaunch')

  if (wasAutoLaunched) {
    if (mainWindow) {
      mainWindow.hide()
    }
  }
})

app.on('before-quit', () => {
  isQuitting = true
})

app.on('window-all-closed', () => {
  // Don't quit — stay in tray
})

app.on('activate', () => {
  if (mainWindow) {
    mainWindow.show()
  } else {
    createWindow()
  }
})
