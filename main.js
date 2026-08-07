const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

function createWindow() {
  const win = new BrowserWindow({
    width: 1500,
    height: 940,
    minWidth: 1100,
    minHeight: 720,
    backgroundColor: '#06111d',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  win.loadFile(path.join(__dirname, 'index.html'));
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

ipcMain.handle('save-backup', async (_event, data) => {
  const result = await dialog.showSaveDialog({
    title: 'Salvar backup do Livro de Ponto',
    defaultPath: `livro-de-ponto-backup-${new Date().toISOString().slice(0,10)}.json`,
    filters: [{ name: 'Backup JSON', extensions: ['json'] }]
  });
  if (result.canceled || !result.filePath) return { ok: false };
  fs.writeFileSync(result.filePath, JSON.stringify(data, null, 2), 'utf8');
  return { ok: true, filePath: result.filePath };
});

ipcMain.handle('load-backup', async () => {
  const result = await dialog.showOpenDialog({
    title: 'Abrir backup do Livro de Ponto',
    properties: ['openFile'],
    filters: [{ name: 'Backup JSON', extensions: ['json'] }]
  });
  if (result.canceled || !result.filePaths[0]) return { ok: false };
  const raw = fs.readFileSync(result.filePaths[0], 'utf8');
  return { ok: true, data: JSON.parse(raw), filePath: result.filePaths[0] };
});

ipcMain.handle('export-csv', async (_event, csv) => {
  const result = await dialog.showSaveDialog({
    title: 'Exportar relatório',
    defaultPath: `relatorio-ponto-${new Date().toISOString().slice(0,10)}.csv`,
    filters: [{ name: 'Planilha CSV', extensions: ['csv'] }]
  });
  if (result.canceled || !result.filePath) return { ok: false };
  fs.writeFileSync(result.filePath, '\uFEFF' + csv, 'utf8');
  return { ok: true, filePath: result.filePath };
});

ipcMain.handle('print-pdf', async () => {
  const win = BrowserWindow.getFocusedWindow();
  if (!win) return { ok: false };
  const result = await dialog.showSaveDialog({
    title: 'Salvar relatório em PDF',
    defaultPath: `relatorio-ponto-${new Date().toISOString().slice(0,10)}.pdf`,
    filters: [{ name: 'PDF', extensions: ['pdf'] }]
  });
  if (result.canceled || !result.filePath) return { ok: false };
  const pdf = await win.webContents.printToPDF({ printBackground: true, pageSize: 'A4' });
  fs.writeFileSync(result.filePath, pdf);
  return { ok: true, filePath: result.filePath };
});
