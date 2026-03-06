const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
    getLinks: () => ipcRenderer.invoke('get-links'),
    saveLink: (linkData) => ipcRenderer.invoke('save-link', linkData),
    deleteLink: (linkId) => ipcRenderer.invoke('delete-link', linkId),
    getConfig: () => ipcRenderer.invoke('get-config'),
    selectDirectory: () => ipcRenderer.invoke('select-directory'),
    saveConfig: (newPath) => ipcRenderer.invoke('save-config', newPath)
});
