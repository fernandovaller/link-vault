// DOM Elements
const addLinkForm = document.getElementById('addLinkForm');
const urlInput = document.getElementById('url');
const descriptionInput = document.getElementById('description');
const tagsInput = document.getElementById('tags');
const linksList = document.getElementById('linksList');
const searchInput = document.getElementById('searchInput');
const linkCountBadge = document.getElementById('linkCount');
const template = document.getElementById('linkCardTemplate');

const settingsBtn = document.getElementById('settingsBtn');
const settingsModal = document.getElementById('settingsModal');
const cancelSettingsBtn = document.getElementById('cancelSettingsBtn');
const saveSettingsBtn = document.getElementById('saveSettingsBtn');
const browseDirBtn = document.getElementById('browseDirBtn');
const linksPathDisplay = document.getElementById('linksPathDisplay');

// In-memory state
let allLinks = [];
let currentConfigPath = '';

// Initialize
async function init() {
    await fetchAndRenderLinks();

    // Event Listeners
    addLinkForm.addEventListener('submit', handleAddLink);
    searchInput.addEventListener('input', handleSearch);

    settingsBtn.addEventListener('click', openSettings);
    cancelSettingsBtn.addEventListener('click', closeSettings);
    browseDirBtn.addEventListener('click', handleBrowseDir);
    saveSettingsBtn.addEventListener('click', handleSaveSettings);
}

async function fetchAndRenderLinks() {
    try {
        allLinks = await window.api.getLinks();
        // The requirements say: "list the last 10 sites registered"
        const top10 = allLinks.slice(0, 10);
        renderLinks(top10);
    } catch (error) {
        console.error("Failed to load links:", error);
    }
}

function renderLinks(linksToRender) {
    linksList.innerHTML = ''; // Clear current

    if (linksToRender.length === 0) {
        linksList.innerHTML = '<div class="empty-state">No links found. Vault is empty!</div>';
        linkCountBadge.textContent = '0';
        return;
    }

    linkCountBadge.textContent = linksToRender.length.toString();

    linksToRender.forEach(link => {
        const clone = template.content.cloneNode(true);
        const card = clone.querySelector('.link-card');

        // Populate URL
        const urlEl = clone.querySelector('.link-url');
        urlEl.href = link.url;
        // Simple domain extraction for display if description is missing
        let displayUrl = link.url;
        try {
            displayUrl = new URL(link.url).hostname;
        } catch (e) { }
        urlEl.textContent = displayUrl;

        // Populate Description
        const descEl = clone.querySelector('.link-description');
        descEl.textContent = link.description || link.url;

        // Populate Tags
        const tagsContainer = clone.querySelector('.link-tags');
        if (link.tags && link.tags.length > 0) {
            link.tags.forEach(tag => {
                const span = document.createElement('span');
                span.className = 'tag';
                span.textContent = tag;
                tagsContainer.appendChild(span);
            });
        }

        // Populate Date
        const dateEl = clone.querySelector('.link-date');
        const dateObj = new Date(parseInt(link.timestamp || link.id));
        dateEl.textContent = dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

        // Attach delete listener
        const deleteBtn = clone.querySelector('.delete-btn');
        deleteBtn.addEventListener('click', () => handleDelete(link.id));

        linksList.appendChild(clone);
    });
}

async function handleAddLink(e) {
    e.preventDefault();

    const url = urlInput.value.trim();
    const description = descriptionInput.value.trim();
    // split by comma, trim whitespace, and filter out empties
    const tags = tagsInput.value.split(',').map(t => t.trim()).filter(t => t !== '');

    if (!url) return;

    // Ensure it starts with http/https
    let finalUrl = url;
    if (!finalUrl.startsWith('http')) {
        finalUrl = 'https://' + finalUrl;
    }

    const newLink = {
        url: finalUrl,
        description,
        tags,
        timestamp: Date.now()
    };

    try {
        await window.api.saveLink(newLink);
        // Reset form
        addLinkForm.reset();
        urlInput.focus();

        // Refresh UI
        searchInput.value = ''; // Reset search
        await fetchAndRenderLinks();
    } catch (error) {
        console.error("Failed to save link:", error);
        alert("Failed to save link. Please try again.");
    }
}

async function handleDelete(id) {
    // In a premium app, maybe add a custom confirm dialog, but browser confirm is okay for now.
    // Let's just delete directly for a smoother experience, or use a soft confirm on the button.
    try {
        await window.api.deleteLink(id);
        await fetchAndRenderLinks();
        // Re-apply search if it was active
        handleSearch();
    } catch (err) {
        console.error("Error deleting link", err);
    }
}

function handleSearch() {
    const query = searchInput.value.toLowerCase().trim();

    if (!query) {
        // Show top 10 if no search
        renderLinks(allLinks.slice(0, 10));
        return;
    }

    // Filter ALL links based on query
    const filtered = allLinks.filter(link => {
        const inUrl = link.url.toLowerCase().includes(query);
        const inDesc = link.description ? link.description.toLowerCase().includes(query) : false;
        const inTags = link.tags ? link.tags.some(tag => tag.toLowerCase().includes(query)) : false;
        return inUrl || inDesc || inTags;
    });

    // We can show top 10 *search results* or all search results. We'll show top 10 relevant.
    renderLinks(filtered.slice(0, 10));
}

// --- Settings Modal Logic ---

async function openSettings() {
    settingsModal.classList.remove('hidden');
    try {
        const config = await window.api.getConfig();
        currentConfigPath = config.linksPath;
        linksPathDisplay.value = currentConfigPath;
    } catch (e) {
        console.error("Error loading config", e);
        linksPathDisplay.value = "Error loading path";
    }
}

function closeSettings() {
    settingsModal.classList.add('hidden');
}

async function handleBrowseDir() {
    const selectedPath = await window.api.selectDirectory();
    if (selectedPath) {
        currentConfigPath = selectedPath;
        linksPathDisplay.value = currentConfigPath;
    }
}

async function handleSaveSettings() {
    if (!currentConfigPath) return;

    saveSettingsBtn.textContent = 'Saving...';
    saveSettingsBtn.disabled = true;

    try {
        const success = await window.api.saveConfig(currentConfigPath);
        if (success) {
            closeSettings();
            await fetchAndRenderLinks(); // refresh links from new location
            handleSearch(); // re-apply search term if it exists
        } else {
            alert('Failed to save configuration or move data.');
        }
    } catch (e) {
        console.error("Error saving config", e);
        alert('An error occurred while saving.');
    } finally {
        saveSettingsBtn.textContent = 'Save Changes';
        saveSettingsBtn.disabled = false;
    }
}

// Start
init();
