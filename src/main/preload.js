const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('rikshaAPI', {
    getGrants: () => ipcRenderer.invoke('grants:getAll'),
    addGrant: (grant) => ipcRenderer.invoke('grants:add', grant)
});