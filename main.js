const { app, BrowserWindow, ipcMain, dialog, Tray, Menu } = require('electron');
const path = require('path');
const fs = require('fs');

// Paths
const userDataPath = app.getPath('userData');
const configFilePath = path.join(userDataPath, 'config.json');

function getConfig() {
    if (!fs.existsSync(configFilePath)) {
        const defaultConfig = { linksPath: userDataPath };
        fs.writeFileSync(configFilePath, JSON.stringify(defaultConfig, null, 2));
        return defaultConfig;
    }
    try {
        const data = fs.readFileSync(configFilePath, 'utf-8');
        return JSON.parse(data);
    } catch (e) {
        return { linksPath: userDataPath };
    }
}

function getLinksFilePath() {
    const config = getConfig();
    return path.join(config.linksPath, 'links.json');
}

// Ensure the links file exists with an empty array if not
function ensureLinksFile() {
    const filePath = getLinksFilePath();
    if (!fs.existsSync(filePath)) {
        fs.writeFileSync(filePath, JSON.stringify([]));
    }
}

ensureLinksFile();

let mainWindow;
let tray;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 800,
        height: 600,
        minWidth: 600,
        minHeight: 500,
        // Remove frame for modern look if desired, but native dark is good too.
        // frame: false, 
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false
        },
        autoHideMenuBar: true,
        show: false // Wait for ready-to-show to prevent visual flash
    });

    mainWindow.loadFile('index.html');

    mainWindow.once('ready-to-show', () => {
        mainWindow.show();
    });

    // Hide instead of close to keep in tray
    mainWindow.on('close', (event) => {
        if (!app.isQuiting) {
            event.preventDefault();
            mainWindow.hide();
        }
        return false;
    });
}

/**
 * Reads links from the local JSON file.
 * @returns {Array} List of links.
 */
function readLinks() {
    try {
        const filePath = getLinksFilePath();
        const data = fs.readFileSync(filePath, 'utf-8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading links:', error);
        return [];
    }
}

/**
 * Writes links to the local JSON file.
 * @param {Array} links List of links.
 */
function writeLinks(links) {
    try {
        const filePath = getLinksFilePath();
        fs.writeFileSync(filePath, JSON.stringify(links, null, 2));
    } catch (error) {
        console.error('Error writing links:', error);
    }
}

app.whenReady().then(() => {
    createWindow();

    // Create Tray icon
    // Using a fallback empty image or the svg. System tray prefers NativeImage, we can load from file.
    let iconPath;
    if (process.platform === 'win32') {
        iconPath = path.join(__dirname, 'assets', 'icon.png'); // Ideally .ico on windows
    } else {
        iconPath = path.join(__dirname, 'assets', 'icon.png'); // Typically .png for linux/mac
    }

    // Electron's NativeImage might not render standard standard SVGs perfectly on all OS trays without conversions, 
    // but we use it as placeholder here. 
    tray = new Tray(iconPath);
    const contextMenu = Menu.buildFromTemplate([
        { label: 'Show Link Vault', click: () => { mainWindow.show(); } },
        { type: 'separator' },
        {
            label: 'Quit', click: () => {
                app.isQuiting = true;
                app.quit();
            }
        }
    ]);

    tray.setToolTip('Link Vault');
    tray.setContextMenu(contextMenu);

    // On single click, show app
    tray.on('click', () => {
        if (mainWindow.isVisible()) {
            mainWindow.focus();
        } else {
            mainWindow.show();
        }
    });

    app.on('activate', function () {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

app.on('window-all-closed', function () {
    // We don't quit on window-all-closed because we are using a tray!
    // But if we're on mac (darwin) we usually keep it alive anyway.
    // We only quit if app.isQuiting is explicitly true.
    if (!app.isQuiting) {
        // Just hide the window if it's the last one
    } else {
        app.quit();
    }
});

// --- IPC Handlers ---

// Get all links
ipcMain.handle('get-links', () => {
    return readLinks();
});

// Save a new link
ipcMain.handle('save-link', (event, linkData) => {
    // linkData = { url, description, tags, timestamp }
    const currentLinks = readLinks();

    // Add new link at the beginning
    currentLinks.unshift({
        ...linkData,
        id: Date.now().toString()
    });

    writeLinks(currentLinks);
    return true; // Success
});

// (Optional) Delete a link
ipcMain.handle('delete-link', (event, linkId) => {
    let currentLinks = readLinks();
    currentLinks = currentLinks.filter(l => l.id !== linkId);
    writeLinks(currentLinks);
    return true;
});

// --- Configuration Handlers ---

ipcMain.handle('get-config', () => {
    return getConfig();
});

ipcMain.handle('select-directory', async () => {
    const mainWindow = BrowserWindow.getAllWindows()[0];
    const result = await dialog.showOpenDialog(mainWindow, {
        properties: ['openDirectory']
    });
    if (result.canceled) {
        return null;
    }
    return result.filePaths[0];
});

ipcMain.handle('save-config', (event, newPath) => {
    try {
        const oldLinksPath = getLinksFilePath();
        const oldLinks = readLinks(); // read current links before moving

        // Save new config
        const newConfig = { linksPath: newPath };
        fs.writeFileSync(configFilePath, JSON.stringify(newConfig, null, 2));

        // Create new links file with existing data
        writeLinks(oldLinks);

        // Optional: Remove old file to strictly "move" it, or keep it as backup.
        // We will remove it if it's not the same path.
        if (oldLinksPath !== getLinksFilePath() && fs.existsSync(oldLinksPath)) {
            fs.unlinkSync(oldLinksPath);
        }

        return true;
    } catch (e) {
        console.error('Error saving config or moving data:', e);
        return false;
    }
});
