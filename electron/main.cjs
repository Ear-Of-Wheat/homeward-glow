const { app, BrowserWindow, Menu } = require('electron')
const path = require('node:path')

function createWindow() {
  const title = '微光归途 · HOMEWARD GLOW'
  const mainWindow = new BrowserWindow({
    title,
    icon: path.join(__dirname, '..', 'build', 'icon.ico'),
    width: 1280,
    height: 720,
    minWidth: 960,
    minHeight: 540,
    backgroundColor: '#F9F4E8',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  mainWindow.on('page-title-updated', event => event.preventDefault())
  mainWindow.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown' || input.isAutoRepeat) return

    if (input.key === 'F11') {
      event.preventDefault()
      mainWindow.setFullScreen(!mainWindow.isFullScreen())
    } else if (input.key === 'Escape' && mainWindow.isFullScreen()) {
      event.preventDefault()
      mainWindow.setFullScreen(false)
    }
  })

  mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'))
    .catch(error => console.error('Unable to open the game:', error))
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(null)
  createWindow()
})
app.on('window-all-closed', () => app.quit())
