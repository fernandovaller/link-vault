const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

// Path to store our links JSON file securely in user data
const userDataPath = app.getPath('userData');
const linksFilePath = path.join(userDataPath, 'links.json');

// Ensure the links file exists with an empty array if not
if (!fs.existsSync(linksFilePath)) {
    fs.writeFileSync(linksFilePath, JSON.stringify([]));
}

function createWindow() {
    const mainWindow = new BrowserWindow({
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
}

/**
 * Reads links from the local JSON file.
 * @returns {Array} List of links.
 */
function readLinks() {
    try {
        const data = fs.readFileSync(linksFilePath, 'utf-8');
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
        fs.writeFileSync(linksFilePath, JSON.stringify(links, null, 2));
    } catch (error) {
        console.error('Error writing links:', error);
    }
}

app.whenReady().then(() => {
    createWindow();

    app.on('activate', function () {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

app.on('window-all-closed', function () {
    if (process.platform !== 'darwin') app.quit();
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
