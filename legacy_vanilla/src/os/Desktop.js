import { eventBus } from './EventBus.js';

export class Desktop {
    constructor() {
        this.element = document.getElementById('desktop');
        this.icons = [];
        this.selection = {
            start: null,
            end: null,
            active: false,
            element: null
        };

        this.init();
    }

    init() {
        this.loadIcons();
        this.loadWallpaper();
        this.renderIcons();
        this.setupEventListeners();
        this.setupContextMenu();
    }

    loadWallpaper() {
        const savedWallpaper = localStorage.getItem('nexus_wallpaper');
        if (savedWallpaper) {
            document.body.style.backgroundImage = `url('${savedWallpaper}')`;
            document.body.style.backgroundSize = 'cover';
            document.body.style.backgroundPosition = 'center';
        }
    }

    loadIcons() {
        // Mock data for now
        const savedIcons = localStorage.getItem('nexus_icons');
        if (savedIcons) {
            this.icons = JSON.parse(savedIcons);
        } else {
            this.icons = [
                { id: 1, name: 'My Computer', icon: '💻', type: 'system' },
                { id: 2, name: 'Recycle Bin', icon: '🗑️', type: 'system' },
                { id: 3, name: 'Browser', icon: '🌐', type: 'app', action: 'browser' },
                { id: 4, name: 'File Explorer', icon: '📁', type: 'app', action: 'explorer' }
            ];
        }
    }

    renderIcons() {
        this.element.innerHTML = '';
        this.icons.forEach(icon => {
            const iconEl = document.createElement('div');
            iconEl.className = 'desktop-icon';
            iconEl.dataset.id = icon.id;
            iconEl.innerHTML = `
                <div class="icon-img">${icon.icon}</div>
                <div class="icon-label">${icon.name}</div>
            `;

            iconEl.addEventListener('dblclick', () => {
                this.openApp(icon);
            });

            this.element.appendChild(iconEl);
        });
    }

    openApp(icon) {
        console.log('Opening app:', icon.name);
        eventBus.emit('app:open', icon);
    }

    setupEventListeners() {
        // Click on desktop to deselect
        this.element.addEventListener('mousedown', (e) => {
            if (e.target === this.element) {
                this.deselectAll();
                this.startSelection(e);
            }
        });

        // Click on icon to select
        this.element.addEventListener('click', (e) => {
            const iconEl = e.target.closest('.desktop-icon');
            if (iconEl) {
                this.selectIcon(iconEl, e.ctrlKey || e.metaKey);
            }
        });

        // Drag selection
        document.addEventListener('mousemove', (e) => {
            if (this.selection.active) {
                this.updateSelection(e);
            }
        });

        document.addEventListener('mouseup', () => {
            if (this.selection.active) {
                this.endSelection();
            }
        });
    }

    startSelection(e) {
        this.selection.active = true;
        this.selection.start = { x: e.clientX, y: e.clientY };

        const box = document.createElement('div');
        box.className = 'selection-box';
        box.style.left = `${e.clientX}px`;
        box.style.top = `${e.clientY}px`;
        this.element.appendChild(box);
        this.selection.element = box;
    }

    updateSelection(e) {
        const currentX = e.clientX;
        const currentY = e.clientY;
        const startX = this.selection.start.x;
        const startY = this.selection.start.y;

        const left = Math.min(currentX, startX);
        const top = Math.min(currentY, startY);
        const width = Math.abs(currentX - startX);
        const height = Math.abs(currentY - startY);

        this.selection.element.style.left = `${left}px`;
        this.selection.element.style.top = `${top}px`;
        this.selection.element.style.width = `${width}px`;
        this.selection.element.style.height = `${height}px`;

        // Check intersections
        const icons = this.element.querySelectorAll('.desktop-icon');
        icons.forEach(icon => {
            const rect = icon.getBoundingClientRect();
            if (left < rect.right && left + width > rect.left &&
                top < rect.bottom && top + height > rect.top) {
                icon.classList.add('selected');
            } else {
                // Only deselect if not previously selected (unless we want strict box selection)
                // For now, simple box selection
                icon.classList.remove('selected');
            }
        });
    }

    endSelection() {
        this.selection.active = false;
        if (this.selection.element) {
            this.selection.element.remove();
            this.selection.element = null;
        }
    }

    selectIcon(iconEl, multi) {
        if (!multi) {
            this.deselectAll();
        }
        iconEl.classList.add('selected');
    }

    deselectAll() {
        this.element.querySelectorAll('.desktop-icon.selected').forEach(el => {
            el.classList.remove('selected');
        });
    }

    setupContextMenu() {
        this.element.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            this.showContextMenu(e.clientX, e.clientY);
        });

        document.addEventListener('click', () => {
            this.hideContextMenu();
        });
    }

    showContextMenu(x, y) {
        this.hideContextMenu();

        const menu = document.createElement('div');
        menu.className = 'context-menu';
        menu.style.left = `${x}px`;
        menu.style.top = `${y}px`;
        menu.innerHTML = `
            <div class="menu-item" data-action="new-shortcut">New Shortcut</div>
            <div class="menu-item" data-action="change-wallpaper">Change Wallpaper</div>
            <div class="separator"></div>
            <div class="menu-item" data-action="refresh">Refresh</div>
        `;

        menu.querySelectorAll('.menu-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const action = e.target.dataset.action;
                this.handleContextMenuAction(action);
            });
        });

        document.body.appendChild(menu);
        this.contextMenu = menu;
    }

    hideContextMenu() {
        if (this.contextMenu) {
            this.contextMenu.remove();
            this.contextMenu = null;
        }
    }

    handleContextMenuAction(action) {
        console.log('Context menu action:', action);
        if (action === 'new-shortcut') {
            this.createNewShortcut();
        } else if (action === 'refresh') {
            this.renderIcons();
        } else if (action === 'change-wallpaper') {
            this.changeWallpaper();
        }
    }

    changeWallpaper() {
        const url = prompt('Enter image URL for wallpaper:', 'https://images.unsplash.com/photo-1477346611705-65d1883cee1e?auto=format&fit=crop&w=1920&q=80');
        if (url) {
            document.body.style.backgroundImage = `url('${url}')`;
            document.body.style.backgroundSize = 'cover';
            document.body.style.backgroundPosition = 'center';
            localStorage.setItem('nexus_wallpaper', url);
        }
    }

    createNewShortcut() {
        const name = prompt('Enter shortcut name:');
        if (name) {
            const newIcon = {
                id: Date.now(),
                name: name,
                icon: '📄',
                type: 'file'
            };
            this.icons.push(newIcon);
            this.saveIcons();
            this.renderIcons();
        }
    }

    saveIcons() {
        localStorage.setItem('nexus_icons', JSON.stringify(this.icons));
    }
}
