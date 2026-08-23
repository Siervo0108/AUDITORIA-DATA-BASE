const { app, BrowserWindow, Menu, shell } = require('electron');
const path = require('path');

let mainWindow = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 850,
    minWidth: 1024,
    minHeight: 700,
    title: 'Sistema de Registro y Padrón de Afiliados',
    icon: path.join(__dirname, '../public/icon.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: false // Permite cargar recursos locales sin restricciones de CORS
    },
    autoHideMenuBar: false,
    show: false,
    backgroundColor: '#f8fafc'
  });

  // Cargar la aplicación compilada
  const indexPath = path.join(__dirname, '../dist/index.html');
  mainWindow.loadFile(indexPath).catch(() => {
    // Si aún no está compilado, intentar localhost si está en desarrollo
    mainWindow.loadURL('http://localhost:3000');
  });

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // Abrir enlaces externos en el navegador por defecto del sistema
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  // Menú superior en español
  const menuTemplate = [
    {
      label: 'Archivo',
      submenu: [
        {
          label: 'Recargar Sistema',
          accelerator: 'CmdOrCtrl+R',
          click: () => mainWindow.reload()
        },
        { type: 'separator' },
        {
          label: 'Salir',
          accelerator: 'CmdOrCtrl+Q',
          click: () => app.quit()
        }
      ]
    },
    {
      label: 'Ver',
      submenu: [
        { label: 'Pantalla Completa', role: 'togglefullscreen' },
        { label: 'Acercar Zoom', role: 'zoomIn' },
        { label: 'Alejar Zoom', role: 'zoomOut' },
        { label: 'Restablecer Zoom', role: 'resetZoom' }
      ]
    },
    {
      label: 'Ayuda',
      submenu: [
        {
          label: 'Acerca del Sistema',
          click: () => {
            const { dialog } = require('electron');
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: 'Sistema de Padrón de Afiliados',
              message: 'Sistema de Registro, Gestión y Fichas de Afiliados',
              detail: 'Versión 1.0.0\nCompatible con Windows 7, 8, 10 y 11.\nOperación 100% Offline con SQLite y LocalStorage.',
              buttons: ['Aceptar']
            });
          }
        }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(menuTemplate);
  Menu.setApplicationMenu(menu);

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
