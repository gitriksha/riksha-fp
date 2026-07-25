const { app, BrowserWindow } = require('electron');
const path = require('node:path');
const { initDatabase } = require('./db/database');
const { registerGrantsHandlers } = require('./ipc/grants');

let db;

function createWindow() {
    const win = new BrowserWindow({
        width: 1000,
        height: 700,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false
        }
    });

    win.loadFile(path.join(__dirname, '..', 'renderer', 'index.html'));
}

app.whenReady().then(() => {
    const dbPath = path.join(app.getPath('userData'), 'riksha-fp.db');

    db = initDatabase(dbPath);
    registerGrantsHandlers(db);
    createWindow();
});

app.on('window-all-closed', () => {
    if (db) db.close();
    if (process.platform !== 'darwin') {
        app.quit();
    }
});