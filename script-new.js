// --- Global Variables ---
let desktop, dock, windowTemplate, contextMenu, launchpad, notificationCenter;
let finderIcon, notesIcon, safariIcon, calculatorIcon, trashIcon;
let currentTimeSpan, messageBox, messageText, closeMessageBoxBtn;
let dockFinder, dockNotes, dockSafari, dockCalculator, dockLaunchpad;
let appleMenu, finderMenu, fileMenu, editMenu, viewMenu, goMenu, windowMenu, helpMenu;
let wifiMenu, batteryMenu, searchMenu, controlCenterMenu, notificationsMenu;

// --- OS State Variables ---
let openWindows = [];
let zIndexCounter = 100;
let isDragging = false;
let currentDragWindow = null;
let dragOffsetX, dragOffsetY;
let selectedDesktopIcon = null;
let activeMenu = null;

// --- Application Data ---
const appData = {
    notes: {
        content: localStorage.getItem('notesContent') || 'Bem-vindo ao Notas!\n\nDigite aqui suas anotações.',
        windowId: null
    },
    finder: {
        items: [
            { name: 'Documento1.txt', icon: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23007AFF"><path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/></svg>' },
            { name: 'Imagem.jpg', icon: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23FF9500"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg>' },
            { name: 'Planilha.numbers', icon: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%2300C7BE"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z"/></svg>' },
            { name: 'Apresentação.key', icon: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23FF2D55"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z"/></svg>' },
            { name: 'Pasta1', icon: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23FFCC00"><path d="M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z"/></svg>' },
            { name: 'Pasta2', icon: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23FF9500"><path d="M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z"/></svg>' }
        ],
        windowId: null
    },
    safari: {
        url: 'https://www.apple.com',
        windowId: null
    },
    calculator: {
        display: '0',
        firstOperand: null,
        waitingForSecondOperand: false,
        operator: null,
        windowId: null
    },
    messages: {
        conversations: [
            { name: 'João', lastMessage: 'Olá, como você está?' },
            { name: 'Maria', lastMessage: 'Encontramos amanhã?' }
        ],
        windowId: null
    },
    photos: {
        albums: [
            { name: 'Férias 2023', count: 24 },
            { name: 'Aniversário', count: 18 }
        ],
        windowId: null
    }
};

// --- Helper Functions ---
function showMessage(message) {
    if (!messageText || !messageBox) {
        console.log('Mensagem do sistema:', message);
        return;
    }
    
    try {
        messageText.textContent = message;
        messageBox.style.display = 'flex';
    } catch (error) {
        console.log('Mensagem do sistema:', message);
    }
}

function hideMessage() {
    if (messageBox) {
        messageBox.style.display = 'none';
    }
}

function updateCurrentTime() {
    if (!currentTimeSpan) return;
    const now = new Date();
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    currentTimeSpan.textContent = `${hours}:${minutes}`;
}

function createWindow(id, title, type, contentHtml) {
    if (!desktop || !windowTemplate) return null;
    
    const newWindow = windowTemplate.content.cloneNode(true).firstElementChild;
    newWindow.id = id;
    newWindow.style.display = 'flex';
    newWindow.style.left = `${100 + Math.random() * 100}px`;
    newWindow.style.top = `${100 + Math.random() * 100}px`;
    newWindow.style.zIndex = ++zIndexCounter;
    newWindow.dataset.type = type;

    const titleElement = newWindow.querySelector('.window-title');
    if (titleElement) titleElement.textContent = title;
    
    const windowContent = newWindow.querySelector('.window-content');
    if (windowContent) windowContent.innerHTML = contentHtml;

    desktop.appendChild(newWindow);
    openWindows.push(newWindow);

    const closeBtn = newWindow.querySelector('.close-btn');
    const minimizeBtn = newWindow.querySelector('.minimize-btn');
    const maximizeBtn = newWindow.querySelector('.maximize-btn');
    const titleBar = newWindow.querySelector('.window-title-bar');

    if (closeBtn) closeBtn.addEventListener('click', () => closeWindow(newWindow));
    if (minimizeBtn) minimizeBtn.addEventListener('click', () => minimizeWindow(newWindow));
    if (maximizeBtn) maximizeBtn.addEventListener('click', () => maximizeWindow(newWindow));
    
    newWindow.addEventListener('mousedown', (e) => {
        if (e.target === newWindow || e.target === windowContent) {
            bringWindowToFront(newWindow);
        }
    });

    if (titleBar) {
        titleBar.addEventListener('mousedown', startDragging);
    }

    updateDockIcons();
    return newWindow;
}

function bringWindowToFront(windowEl) {
    if (!windowEl) return;
    windowEl.style.zIndex = ++zIndexCounter;
    updateDockIcons();
}

function closeWindow(windowEl) {
    if (!windowEl || !windowEl.parentNode) return;
    
    try {
        desktop.removeChild(windowEl);
        openWindows = openWindows.filter(w => w !== windowEl);
        
        if (windowEl.dataset.type === 'notes') appData.notes.windowId = null;
        else if (windowEl.dataset.type === 'finder') appData.finder.windowId = null;
        else if (windowEl.dataset.type === 'safari') appData.safari.windowId = null;
        else if (windowEl.dataset.type === 'calculator') appData.calculator.windowId = null;
        else if (windowEl.dataset.type === 'messages') appData.messages.windowId = null;
        else if (windowEl.dataset.type === 'photos') appData.photos.windowId = null;
        
        updateDockIcons();
    } catch (e) {
        console.error('Erro ao fechar janela:', e);
    }
}

function minimizeWindow(windowEl) {
    if (!windowEl) return;
    windowEl.classList.add('minimized');
    updateDockIcons();
}

function maximizeWindow(windowEl) {
    if (!windowEl) return;
    
    if (windowEl.classList.contains('maximized')) {
        windowEl.classList.remove('maximized');
        windowEl.style.width = '600px';
        windowEl.style.height = '400px';
        windowEl.style.left = '100px';
        windowEl.style.top = '100px';
    } else {
        windowEl.classList.add('maximized');
    }
    bringWindowToFront(windowEl);
}

function startDragging(e) {
    if (e.button !== 0) return;
    
    isDragging = true;
    currentDragWindow = e.target.closest('.window');
    if (!currentDragWindow) return;
    
    const rect = currentDragWindow.getBoundingClientRect();
    dragOffsetX = e.clientX - rect.left;
    dragOffsetY = e.clientY - rect.top;
    
    bringWindowToFront(currentDragWindow);
    e.preventDefault();
}

function handleMouseMove(e) {
    if (isDragging && currentDragWindow && !currentDragWindow.classList.contains('maximized')) {
        const newX = e.clientX - dragOffsetX;
        const newY = e.clientY - dragOffsetY;
        
        const maxX = window.innerWidth - currentDragWindow.offsetWidth;
        const maxY = window.innerHeight - 25;
        
        currentDragWindow.style.left = `${Math.max(0, Math.min(newX, maxX))}px`;
        currentDragWindow.style.top = `${Math.max(25, Math.min(newY, maxY))}px`;
    }
}

function handleMouseUp() {
    isDragging = false;
    currentDragWindow = null;
}

function updateDockIcons() {
    if (!dockFinder || !dockNotes || !dockSafari || !dockCalculator) return;
    
    dock.querySelectorAll('.dock-icon').forEach(icon => {
        icon.classList.remove('active');
    });
    
    openWindows.forEach(window => {
        if (!window.classList.contains('minimized')) {
            if (window.dataset.type === 'finder') dockFinder.classList.add('active');
            else if (window.dataset.type === 'notes') dockNotes.classList.add('active');
            else if (window.dataset.type === 'safari') dockSafari.classList.add('active');
            else if (window.dataset.type === 'calculator') dockCalculator.classList.add('active');
            else if (window.dataset.type === 'messages') {
                const messagesIcon = dock.querySelector('.dock-icon:nth-child(6)');
                if (messagesIcon) messagesIcon.classList.add('active');
            }
            else if (window.dataset.type === 'photos') {
                const photosIcon = dock.querySelector('.dock-icon:nth-child(7)');
                if (photosIcon) photosIcon.classList.add('active');
            }
        }
    });
}

function showContextMenu(x, y) {
    if (!contextMenu) return;
    
    contextMenu.style.left = `${x}px`;
    contextMenu.style.top = `${y}px`;
    contextMenu.style.display = 'block';
}

function hideContextMenu() {
    if (contextMenu) contextMenu.style.display = 'none';
}

function toggleLaunchpad() {
    if (!launchpad) return;
    
    if (launchpad.style.display === 'flex') {
        launchpad.style.display = 'none';
    } else {
        const grid = launchpad.querySelector('.launchpad-grid');
        grid.innerHTML = '';
        
        const apps = [
            { name: 'Finder', icon: 'images/1(3).png', action: openFinder },
            { name: 'Notas', icon: 'images/1(5).png', action: openNotes },
            { name: 'Safari', icon: 'images/1(1).png', action: openSafari },
            { name: 'Calculadora', icon: 'images/1(4).png', action: openCalculator },
            { name: 'Mensagens', icon: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%235AC8FA"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15h-2v-6h2v6zm4 0h-2V7h2v10z"/></svg>', action: openMessages },
            { name: 'Fotos', icon: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23565656"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9.5 8.5H11V7H8v4h1.5V8.5zM16 11h-1.5v1.5H13V11h-1.5V7H16v4zm-5 0H9.5v1.5H8V11h3z"/></svg>', action: openPhotos },
            { name: 'Preferências', icon: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23FF3B30"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>', action: () => showMessage('Abrindo Preferências do Sistema') }
        ];
        
        apps.forEach(app => {
            const appEl = document.createElement('div');
            appEl.className = 'launchpad-app';
            appEl.innerHTML = `
                <img src="${app.icon}" alt="${app.name}">
                <span>${app.name}</span>
            `;
            appEl.addEventListener('click', () => {
                app.action();
                launchpad.style.display = 'none';
            });
            grid.appendChild(appEl);
        });
        
        launchpad.style.display = 'flex';
    }
}

function toggleNotificationCenter() {
    if (!notificationCenter) return;
    
    if (notificationCenter.style.display === 'flex') {
        notificationCenter.style.display = 'none';
    } else {
        notificationCenter.style.display = 'flex';
    }
}

// --- Application Specific Functions ---
function openNotes() {
    if (appData.notes.windowId && document.getElementById(appData.notes.windowId)) {
        const existingWindow = document.getElementById(appData.notes.windowId);
        existingWindow.classList.remove('minimized');
        bringWindowToFront(existingWindow);
        return;
    }

    const notesWindowId = `notes-window-${Date.now()}`;
    const contentHtml = `
        <textarea class="notes-textarea">${appData.notes.content}</textarea>
    `;
    
    const newNotesWindow = createWindow(notesWindowId, 'Notas', 'notes', contentHtml);
    if (!newNotesWindow) return;
    
    appData.notes.windowId = notesWindowId;

    const textarea = newNotesWindow.querySelector('.notes-textarea');
    if (textarea) {
        textarea.addEventListener('input', (e) => {
            appData.notes.content = e.target.value;
            localStorage.setItem('notesContent', appData.notes.content);
        });
        
        setTimeout(() => {
            textarea.focus();
        }, 100);
    }
}
function toggleLaunchpad() {
    if (!launchpad) return;
    
    if (launchpad.style.display === 'flex') {
        launchpad.style.display = 'none';
    } else {
        const grid = launchpad.querySelector('.launchpad-grid');
        grid.innerHTML = '';
        
        const apps = [
            { name: 'Finder', icon: 'images/1(3).png', action: openFinder },
            { name: 'Notas', icon: 'images/1(5).png', action: openNotes },
            { name: 'Safari', icon: 'images/1(1).png', action: openSafari },
            { name: 'Calculadora', icon: 'images/1(4).png', action: openCalculator },
            { name: 'Mensagens', icon: 'images/1(6).png', action: openMessages },
            { name: 'Fotos', icon: 'images/1(8).png', action: openPhotos },
            { name: 'Launchpad', icon: 'images/1(7).png', action: toggleLaunchpad },
            { name: 'Preferências', icon: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23FF3B30"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>', action: () => showMessage('Abrindo Preferências do Sistema') }
        ];
        
        apps.forEach(app => {
            const appEl = document.createElement('div');
            appEl.className = 'launchpad-app';
            appEl.innerHTML = `
                <img src="${app.icon}" alt="${app.name}">
                <span>${app.name}</span>
            `;
            appEl.addEventListener('click', () => {
                app.action();
                launchpad.style.display = 'none';
            });
            grid.appendChild(appEl);
        });
        
        launchpad.style.display = 'flex';
    }
}
function openMessages() {
    // ... código existente ...
    
    appData.messages.conversations.forEach(conv => {
        messagesContentHtml += `
            <div class="finder-item">
                <img src="images/1(6).png" alt="${conv.name}">
                <div style="text-align: left;">
                    <div style="font-weight: bold;">${conv.name}</div>
                    <div style="font-size: 10px; color: #666;">${conv.lastMessage}</div>
                </div>
            </div>
        `;
    });
    
    // ... resto do código ...
}

function openPhotos() {
    // ... código existente ...
    
    appData.photos.albums.forEach(album => {
        photosContentHtml += `
            <div class="finder-item">
                <img src="images/1(8).png" alt="${album.name}">
                <div style="text-align: left;">
                    <div style="font-weight: bold;">${album.name}</div>
                    <div style="font-size: 10px; color: #666;">${album.count} fotos</div>
                </div>
            </div>
        `;
    });
    
    // ... resto do código ...
}

function openFinder() {
    if (appData.finder.windowId && document.getElementById(appData.finder.windowId)) {
        const existingWindow = document.getElementById(appData.finder.windowId);
        existingWindow.classList.remove('minimized');
        bringWindowToFront(existingWindow);
        return;
    }

    const finderWindowId = `finder-window-${Date.now()}`;
    let finderContentHtml = `
        <div class="finder-toolbar">
            <button id="finder-back"><i class="fas fa-arrow-left"></i></button>
            <button id="finder-forward"><i class="fas fa-arrow-right"></i></button>
            <button id="finder-view"><i class="fas fa-eye"></i></button>
            <button id="finder-share"><i class="fas fa-share-alt"></i></button>
        </div>
        <div class="search-bar">
            <input type="text" placeholder="Pesquisar">
        </div>
        <div class="finder-main">
            <div class="finder-sidebar">
                <div class="finder-sidebar-item"><i class="fas fa-air-freshener"></i> Recentes</div>
                <div class="finder-sidebar-item"><i class="fas fa-desktop"></i> Área de Trabalho</div>
                <div class="finder-sidebar-item"><i class="fas fa-download"></i> Downloads</div>
                <div class="finder-sidebar-item"><i class="fas fa-home"></i> Página Inicial</div>
                <div class="finder-sidebar-item"><i class="fas fa-hdd"></i> Aplicativos</div>
            </div>
            <div class="finder-files">
                <div class="view-options">
                    <button class="view-option active"><i class="fas fa-th-large"></i></button>
                    <button class="view-option"><i class="fas fa-list"></i></button>
                    <button class="view-option"><i class="fas fa-columns"></i></button>
                </div>
                <div class="finder-content">
    `;
    
    appData.finder.items.forEach(item => {
        finderContentHtml += `
            <div class="finder-item">
                <img src="${item.icon}" alt="${item.name}">
                <span>${item.name}</span>
            </div>
        `;
    });
    
    finderContentHtml += `
                </div>
                <div class="status-bar">
                    ${appData.finder.items.length} itens
                </div>
            </div>
        </div>
    `;

    const newFinderWindow = createWindow(finderWindowId, 'Finder', 'finder', finderContentHtml);
    if (!newFinderWindow) return;
    
    appData.finder.windowId = finderWindowId;
    
    // Add event listeners
    const backBtn = newFinderWindow.querySelector('#finder-back');
    const forwardBtn = newFinderWindow.querySelector('#finder-forward');
    const viewBtn = newFinderWindow.querySelector('#finder-view');
    const shareBtn = newFinderWindow.querySelector('#finder-share');
    
    if (backBtn) backBtn.addEventListener('click', () => showMessage('Voltando...'));
    if (forwardBtn) forwardBtn.addEventListener('click', () => showMessage('Avançando...'));
    if (viewBtn) viewBtn.addEventListener('click', () => showMessage('Alternando visualização...'));
    if (shareBtn) shareBtn.addEventListener('click', () => showMessage('Compartilhando...'));
    
    const viewOptions = newFinderWindow.querySelectorAll('.view-option');
    if (viewOptions) {
        viewOptions.forEach(option => {
            option.addEventListener('click', (e) => {
                newFinderWindow.querySelectorAll('.view-option').forEach(btn => {
                    btn.classList.remove('active');
                });
                e.target.classList.add('active');
            });
        });
    }
    
    const finderItems = newFinderWindow.querySelectorAll('.finder-item');
    if (finderItems) {
        finderItems.forEach(item => {
            item.addEventListener('click', (e) => {
                newFinderWindow.querySelectorAll('.finder-item').forEach(i => {
                    i.classList.remove('selected');
                });
                e.currentTarget.classList.add('selected');
            });
            
            item.addEventListener('dblclick', (e) => {
                showMessage(`Abrindo: ${e.currentTarget.querySelector('span').textContent}`);
            });
        });
    }
    
    const searchInput = newFinderWindow.querySelector('input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            if (e.target.value) {
                showMessage(`Pesquisando por: ${e.target.value}`);
            }
        });
    }
}

function openSafari() {
    if (appData.safari.windowId && document.getElementById(appData.safari.windowId)) {
        const existingWindow = document.getElementById(appData.safari.windowId);
        existingWindow.classList.remove('minimized');
        bringWindowToFront(existingWindow);
        return;
    }

    const safariWindowId = `safari-window-${Date.now()}`;
    const contentHtml = `
        <div class="safari-toolbar">
            <button id="safari-back"><i class="fas fa-arrow-left"></i></button>
            <button id="safari-forward"><i class="fas fa-arrow-right"></i></button>
            <button id="safari-reload"><i class="fas fa-redo"></i></button>
            <button id="safari-share"><i class="fas fa-share-alt"></i></button>
            <div class="safari-url-bar">
                <input type="text" value="${appData.safari.url}">
            </div>
        </div>
        <div class="safari-content">
            <div style="text-align: center;">
                <i class="fas fa-compass" style="font-size: 48px; margin-bottom: 20px; display: block;"></i>
                <p>Safari - Navegador da Web</p>
                <p style="font-size: 14px; margin-top: 10px;">Digite um endereço na barra de pesquisa</p>
            </div>
        </div>
    `;
    
    const newSafariWindow = createWindow(safariWindowId, 'Safari', 'safari', contentHtml);
    if (!newSafariWindow) return;
    
    appData.safari.windowId = safariWindowId;
    
    const backBtn = newSafariWindow.querySelector('#safari-back');
    const forwardBtn = newSafariWindow.querySelector('#safari-forward');
    const reloadBtn = newSafariWindow.querySelector('#safari-reload');
    const shareBtn = newSafariWindow.querySelector('#safari-share');
    const urlInput = newSafariWindow.querySelector('input');
    
    if (backBtn) backBtn.addEventListener('click', () => showMessage('Navegando para trás'));
    if (forwardBtn) forwardBtn.addEventListener('click', () => showMessage('Navegando para frente'));
    if (reloadBtn) reloadBtn.addEventListener('click', () => showMessage('Recarregando página'));
    if (shareBtn) shareBtn.addEventListener('click', () => showMessage('Compartilhando página'));
    if (urlInput) {
        urlInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                showMessage(`Navegando para: ${e.target.value}`);
                appData.safari.url = e.target.value;
            }
        });
    }
}

function openCalculator() {
    if (appData.calculator.windowId && document.getElementById(appData.calculator.windowId)) {
        const existingWindow = document.getElementById(appData.calculator.windowId);
        existingWindow.classList.remove('minimized');
        bringWindowToFront(existingWindow);
        return;
    }

    const calculatorWindowId = `calculator-window-${Date.now()}`;
    const contentHtml = `
        <div class="calculator">
            <div class="calculator-display" id="calc-display">0</div>
            <button class="calculator-btn" data-action="clear">C</button>
            <button class="calculator-btn" data-action="clear-entry">CE</button>
            <button class="calculator-btn" data-action="backspace">⌫</button>
            <button class="calculator-btn operator" data-action="divide">÷</button>
            
            <button class="calculator-btn" data-action="7">7</button>
            <button class="calculator-btn" data-action="8">8</button>
            <button class="calculator-btn" data-action="9">9</button>
            <button class="calculator-btn operator" data-action="multiply">×</button>
            
            <button class="calculator-btn" data-action="4">4</button>
            <button class="calculator-btn" data-action="5">5</button>
            <button class="calculator-btn" data-action="6">6</button>
            <button class="calculator-btn operator" data-action="subtract">−</button>
            
            <button class="calculator-btn" data-action="1">1</button>
            <button class="calculator-btn" data-action="2">2</button>
            <button class="calculator-btn" data-action="3">3</button>
            <button class="calculator-btn operator" data-action="add">+</button>
            
            <button class="calculator-btn" data-action="0" style="grid-column: 1 / span 2;">0</button>
            <button class="calculator-btn" data-action="decimal">.</button>
            <button class="calculator-btn operator" data-action="calculate">=</button>
        </div>
    `;
    
    const newCalculatorWindow = createWindow(calculatorWindowId, 'Calculadora', 'calculator', contentHtml);
    if (!newCalculatorWindow) return;
    
    appData.calculator.windowId = calculatorWindowId;
    
    const display = newCalculatorWindow.querySelector('#calc-display');
    const buttons = newCalculatorWindow.querySelectorAll('.calculator-btn');
    
    function updateDisplay() {
        display.textContent = appData.calculator.display;
    }
    
    function inputDigit(digit) {
        const { display, waitingForSecondOperand } = appData.calculator;
        
        if (waitingForSecondOperand) {
            appData.calculator.display = digit;
            appData.calculator.waitingForSecondOperand = false;
        } else {
            appData.calculator.display = display === '0' ? digit : display + digit;
        }
    }
    
    function inputDecimal() {
        if (appData.calculator.waitingForSecondOperand) {
            appData.calculator.display = '0.';
            appData.calculator.waitingForSecondOperand = false;
            return;
        }
        
        if (!appData.calculator.display.includes('.')) {
            appData.calculator.display += '.';
        }
    }
    
    function handleOperator(nextOperator) {
        const { firstOperand, display, operator } = appData.calculator;
        const inputValue = parseFloat(display);
        
        if (operator && appData.calculator.waitingForSecondOperand) {
            appData.calculator.operator = nextOperator;
            return;
        }
        
        if (firstOperand === null) {
            appData.calculator.firstOperand = inputValue;
        } else if (operator) {
            const result = performCalculation[operator](firstOperand, inputValue);
            appData.calculator.display = `${parseFloat(result.toFixed(7))}`;
            appData.calculator.firstOperand = result;
        }
        
        appData.calculator.waitingForSecondOperand = true;
        appData.calculator.operator = nextOperator;
    }
    
    const performCalculation = {
        '/': (firstOperand, secondOperand) => firstOperand / secondOperand,
        '*': (firstOperand, secondOperand) => firstOperand * secondOperand,
        '+': (firstOperand, secondOperand) => firstOperand + secondOperand,
        '-': (firstOperand, secondOperand) => firstOperand - secondOperand,
        '=': (firstOperand, secondOperand) => secondOperand
    };
    
    function resetCalculator() {
        appData.calculator.display = '0';
        appData.calculator.firstOperand = null;
        appData.calculator.waitingForSecondOperand = false;
        appData.calculator.operator = null;
    }
    
    buttons.forEach(button => {
        button.addEventListener('click', () => {
            const { action } = button.dataset;
            
            if (!action) return;
            
            switch (action) {
                case 'clear':
                    resetCalculator();
                    break;
                case 'clear-entry':
                    appData.calculator.display = '0';
                    break;
                case 'backspace':
                    appData.calculator.display = appData.calculator.display.length > 1 
                        ? appData.calculator.display.slice(0, -1) 
                        : '0';
                    break;
                case 'add':
                case 'subtract':
                case 'multiply':
                case 'divide':
                    handleOperator(action);
                    break;
                case 'calculate':
                    if (appData.calculator.operator && !appData.calculator.waitingForSecondOperand) {
                        const inputValue = parseFloat(appData.calculator.display);
                        const result = performCalculation[appData.calculator.operator](
                            appData.calculator.firstOperand, 
                            inputValue
                        );
                        appData.calculator.display = `${parseFloat(result.toFixed(7))}`;
                        appData.calculator.firstOperand = null;
                        appData.calculator.operator = null;
                        appData.calculator.waitingForSecondOperand = false;
                    }
                    break;
                case 'decimal':
                    inputDecimal();
                    break;
                default:
                    if (Number.isInteger(parseFloat(action))) {
                        inputDigit(action);
                    }
            }
            
            updateDisplay();
        });
    });
    
    updateDisplay();
}

function openMessages() {
    if (appData.messages.windowId && document.getElementById(appData.messages.windowId)) {
        const existingWindow = document.getElementById(appData.messages.windowId);
        existingWindow.classList.remove('minimized');
        bringWindowToFront(existingWindow);
        return;
    }

    const messagesWindowId = `messages-window-${Date.now()}`;
    let messagesContentHtml = `
        <div class="finder-toolbar">
            <button><i class="fas fa-edit"></i> Nova Mensagem</button>
            <button><i class="fas fa-search"></i> Pesquisar</button>
        </div>
        <div class="finder-main">
            <div class="finder-sidebar">
                <div class="finder-sidebar-item"><i class="fas fa-inbox"></i> Caixa de Entrada</div>
                <div class="finder-sidebar-item"><i class="fas fa-paper-plane"></i> Enviadas</div>
                <div class="finder-sidebar-item"><i class="fas fa-star"></i> Favoritas</div>
                <div class="finder-sidebar-item"><i class="fas fa-trash"></i> Lixeira</div>
            </div>
            <div class="finder-files">
                <div class="finder-content">
    `;
    
    appData.messages.conversations.forEach(conv => {
        messagesContentHtml += `
            <div class="finder-item">
                <img src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%235AC8FA'><path d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z'/></svg>" alt="${conv.name}">
                <div style="text-align: left;">
                    <div style="font-weight: bold;">${conv.name}</div>
                    <div style="font-size: 10px; color: #666;">${conv.lastMessage}</div>
                </div>
            </div>
        `;
    });
    
    messagesContentHtml += `
                </div>
            </div>
        </div>
    `;

    const newMessagesWindow = createWindow(messagesWindowId, 'Mensagens', 'messages', messagesContentHtml);
    if (!newMessagesWindow) return;
    
    appData.messages.windowId = messagesWindowId;
}

function openPhotos() {
    if (appData.photos.windowId && document.getElementById(appData.photos.windowId)) {
        const existingWindow = document.getElementById(appData.photos.windowId);
        existingWindow.classList.remove('minimized');
        bringWindowToFront(existingWindow);
        return;
    }

    const photosWindowId = `photos-window-${Date.now()}`;
    let photosContentHtml = `
        <div class="finder-toolbar">
            <button><i class="fas fa-plus"></i> Importar</button>
            <button><i class="fas fa-sliders-h"></i> Editar</button>
            <button><i class="fas fa-share-alt"></i> Compartilhar</button>
        </div>
        <div class="finder-main">
            <div class="finder-sidebar">
                <div class="finder-sidebar-item"><i class="fas fa-images"></i> Todas as Fotos</div>
                <div class="finder-sidebar-item"><i class="fas fa-heart"></i> Favoritas</div>
                <div class="finder-sidebar-item"><i class="fas fa-users"></i> Pessoas</div>
                <div class="finder-sidebar-item"><i class="fas fa-map-marker-alt"></i> Lugares</div>
            </div>
            <div class="finder-files">
                <div class="view-options">
                    <button class="view-option active"><i class="fas fa-th-large"></i> Fotos</button>
                    <button class="view-option"><i class="fas fa-book"></i> Álbuns</button>
                </div>
                <div class="finder-content">
    `;
    
    appData.photos.albums.forEach(album => {
        photosContentHtml += `
            <div class="finder-item">
                <img src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23565656'><path d='M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9.5 8.5H11V7H8v4h1.5V8.5zM16 11h-1.5v1.5H13V11h-1.5V7H16v4zm-5 0H9.5v1.5H8V11h3z'/></svg>" alt="${album.name}">
                <div style="text-align: left;">
                    <div style="font-weight: bold;">${album.name}</div>
                    <div style="font-size: 10px; color: #666;">${album.count} fotos</div>
                </div>
            </div>
        `;
    });
    
    photosContentHtml += `
                </div>
            </div>
        </div>
    `;

    const newPhotosWindow = createWindow(photosWindowId, 'Fotos', 'photos', photosContentHtml);
    if (!newPhotosWindow) return;
    
    appData.photos.windowId = photosWindowId;
}

function openTrash() {
    showMessage('Lixeira vazia');
}

// --- Menu Functions ---
function showAppleMenu() {
    showMessage('Menu Apple - Sistema macOS Simulator v1.0');
}

function showFileMenu() {
    showMessage('Menu Arquivo - Opções de arquivo');
}

function showEditMenu() {
    showMessage('Menu Editar - Copiar, colar, desfazer');
}

function showViewMenu() {
    showMessage('Menu Visualizar - Opções de visualização');
}

function showGoMenu() {
    showMessage('Menu Ir - Navegação entre pastas');
}

function showWindowMenu() {
    showMessage('Menu Janela - Gerenciamento de janelas');
}

function showHelpMenu() {
    showMessage('Menu Ajuda - Documentação e suporte');
}

// --- Initialize the OS ---
function initializeOS() {
    console.log('macOS inicializando...');
    
    try {
        // Get DOM elements
        desktop = document.getElementById('desktop');
        dock = document.querySelector('.dock');
        windowTemplate = document.getElementById('window-template');
        contextMenu = document.getElementById('context-menu');
        launchpad = document.getElementById('launchpad');
        notificationCenter = document.getElementById('notification-center');
        
        finderIcon = document.getElementById('finder-icon');
        notesIcon = document.getElementById('notes-icon');
        safariIcon = document.getElementById('safari-icon');
        calculatorIcon = document.getElementById('calculator-icon');
        trashIcon = document.getElementById('trash-icon');
        
        currentTimeSpan = document.getElementById('current-time');
        messageBox = document.getElementById('message-box');
        messageText = document.getElementById('message-text');
        closeMessageBoxBtn = document.getElementById('close-message-btn');
        
        dockFinder = document.getElementById('dock-finder');
        dockNotes = document.getElementById('dock-notes');
        dockSafari = document.getElementById('dock-safari');
        dockCalculator = document.getElementById('dock-calculator');
        dockLaunchpad = document.getElementById('dock-launchpad');
        
        appleMenu = document.getElementById('apple-menu');
        finderMenu = document.getElementById('finder-menu');
        fileMenu = document.getElementById('file-menu');
        editMenu = document.getElementById('edit-menu');
        viewMenu = document.getElementById('view-menu');
        goMenu = document.getElementById('go-menu');
        windowMenu = document.getElementById('window-menu');
        helpMenu = document.getElementById('help-menu');
        
        wifiMenu = document.getElementById('wifi-menu');
        batteryMenu = document.getElementById('battery-menu');
        searchMenu = document.getElementById('search-menu');
        controlCenterMenu = document.getElementById('control-center-menu');
        notificationsMenu = document.getElementById('notifications-menu');

        if (!desktop || !dock || !windowTemplate) {
            throw new Error('Elementos essenciais do DOM não encontrados');
        }

        // Set up event listeners
        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
        document.addEventListener('click', () => {
            hideContextMenu();
        });

        // Message box
        if (closeMessageBoxBtn) {
            closeMessageBoxBtn.addEventListener('click', hideMessage);
        }
        
        if (messageBox) {
            messageBox.addEventListener('click', (e) => {
                if (e.target === messageBox) hideMessage();
            });
        }

        // Desktop icons
        finderIcon.addEventListener('dblclick', openFinder);
        notesIcon.addEventListener('dblclick', openNotes);
        safariIcon.addEventListener('dblclick', openSafari);
        calculatorIcon.addEventListener('dblclick', openCalculator);
        trashIcon.addEventListener('dblclick', openTrash);
        
        // Desktop icon selection
        desktop.addEventListener('click', (e) => {
            if (e.target.classList.contains('desktop-icon') || 
                e.target.parentElement.classList.contains('desktop-icon')) {
                const icon = e.target.classList.contains('desktop-icon') ? 
                    e.target : e.target.parentElement;
                
                desktop.querySelectorAll('.desktop-icon').forEach(i => {
                    i.classList.remove('selected');
                });
                
                icon.classList.add('selected');
                selectedDesktopIcon = icon;
            } else {
                desktop.querySelectorAll('.desktop-icon').forEach(i => {
                    i.classList.remove('selected');
                });
                selectedDesktopIcon = null;
            }
        });
        
        // Desktop context menu
        desktop.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            showContextMenu(e.clientX, e.clientY);
        });

        // Context menu actions
        document.getElementById('context-open').addEventListener('click', () => {
            if (selectedDesktopIcon) {
                if (selectedDesktopIcon.id === 'finder-icon') openFinder();
                else if (selectedDesktopIcon.id === 'notes-icon') openNotes();
                else if (selectedDesktopIcon.id === 'safari-icon') openSafari();
                else if (selectedDesktopIcon.id === 'calculator-icon') openCalculator();
                else if (selectedDesktopIcon.id === 'trash-icon') openTrash();
            }
            hideContextMenu();
        });
        
        document.getElementById('context-get-info').addEventListener('click', () => {
            if (selectedDesktopIcon) {
                showMessage(`Informações sobre ${selectedDesktopIcon.querySelector('span').textContent}`);
            }
            hideContextMenu();
        });
        
        document.getElementById('context-move-to-trash').addEventListener('click', () => {
            if (selectedDesktopIcon && selectedDesktopIcon.id !== 'trash-icon') {
                showMessage(`Movendo ${selectedDesktopIcon.querySelector('span').textContent} para a Lixeira`);
            }
            hideContextMenu();
        });

        // Dock icons
        dockFinder.addEventListener('click', openFinder);
        dockNotes.addEventListener('click', openNotes);
        dockSafari.addEventListener('click', openSafari);
        dockCalculator.addEventListener('click', openCalculator);
        dockLaunchpad.addEventListener('click', toggleLaunchpad);
        
        // Mensagens e Fotos no Dock
        const messagesDockIcon = dock.querySelector('.dock-icon:nth-child(6)');
        const photosDockIcon = dock.querySelector('.dock-icon:nth-child(7)');
        const trashDockIcon = dock.querySelector('.dock-icon:nth-child(8)');
        
        if (messagesDockIcon) messagesDockIcon.addEventListener('click', openMessages);
        if (photosDockIcon) photosDockIcon.addEventListener('click', openPhotos);
        if (trashDockIcon) trashDockIcon.addEventListener('click', openTrash);

        // Menu bar items
        appleMenu.addEventListener('click', showAppleMenu);
        finderMenu.addEventListener('click', () => showMessage('Menu Finder'));
        fileMenu.addEventListener('click', showFileMenu);
        editMenu.addEventListener('click', showEditMenu);
        viewMenu.addEventListener('click', showViewMenu);
        goMenu.addEventListener('click', showGoMenu);
        windowMenu.addEventListener('click', showWindowMenu);
        helpMenu.addEventListener('click', showHelpMenu);
        
        // System menu items
        wifiMenu.addEventListener('click', () => showMessage('Wi-Fi: Conectado à rede "Casa"'));
        batteryMenu.addEventListener('click', () => showMessage('Bateria: 85% - Tempo restante: 5h 30min'));
        searchMenu.addEventListener('click', () => showMessage('Spotlight Search - Digite para pesquisar'));
        controlCenterMenu.addEventListener('click', () => showMessage('Centro de Controle - Ajustes rápidos'));
        notificationsMenu.addEventListener('click', toggleNotificationCenter);

        // Initialize clock
        if (currentTimeSpan) {
            setInterval(updateCurrentTime, 1000);
            updateCurrentTime();
        }
        
        console.log('macOS inicializado com sucesso!');
    } catch (error) {
        console.error('Erro ao inicializar o macOS:', error);
        showMessage('Ocorreu um erro ao inicializar o sistema. Por favor, recarregue a página.');
    }
}

// Start the OS when the DOM is fully loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeOS);
} else {
    initializeOS();
}

// Make functions globally available for debugging
window.openNotes = openNotes;
window.openFinder = openFinder;
window.openSafari = openSafari;
window.openCalculator = openCalculator;
window.openMessages = openMessages;
window.openPhotos = openPhotos;