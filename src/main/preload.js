const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('rikshaAPI', {
    getGrants: () => ipcRenderer.invoke('grants:getAll')
});