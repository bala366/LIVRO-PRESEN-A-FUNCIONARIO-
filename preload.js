const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('desktopAPI', {
  saveBackup: data => ipcRenderer.invoke('save-backup', data),
  loadBackup: () => ipcRenderer.invoke('load-backup'),
  exportCSV: csv => ipcRenderer.invoke('export-csv', csv),
  printPDF: () => ipcRenderer.invoke('print-pdf')
});
