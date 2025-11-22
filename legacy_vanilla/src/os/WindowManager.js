
import { Window } from './Window.js';
import { eventBus } from './EventBus.js';
import { FileExplorer } from '../apps/FileExplorer.js';
import { Browser } from '../apps/Browser.js';

export class WindowManager {
    constructor() {
        this.windows = new Map();
        this.activeWindowId = null;
        this.baseZIndex = 10;
        this.desktop = document.getElementById('desktop');

        this.init();
    }

    init() {
        eventBus.on('app:open', (appConfig) => this.openWindow(appConfig));
        eventBus.on('window:focus', (id) => this.focusWindow(id));
        eventBus.on('window:close', (id) => this.closeWindow(id));

        // Handle requests from Taskbar
        eventBus.on('window:request-restore', (id) => {
            if (this.windows.has(id)) {
                this.windows.get(id).restore();
            }
        });
        eventBus.on('window:request-minimize', (id) => {
            if (this.windows.has(id)) {
                this.windows.get(id).minimize();
            }
        });
    }

    openWindow(config) {
        // Check if single instance app is already open
        // For now, allow multiple instances unless specified

        let content = config.content || '';

        // Instantiate app if action is provided
        if (config.action === 'explorer') {
            const app = new FileExplorer();
            content = app.element;
        } else if (config.action === 'browser') {
            const app = new Browser();
            content = app.element;
        } else if (config.action === 'settings') {
            content = '<div style="padding: 20px;">Settings not implemented yet.</div>';
        }

        const win = new Window({
            title: config.name,
            icon: config.icon,
            content: content,
            ...config
        });

        // If content is an element, append it after render
        if (content instanceof HTMLElement) {
            const contentContainer = win.element.querySelector('.window-content');
            contentContainer.innerHTML = '';
            contentContainer.appendChild(content);
        }

        this.windows.set(win.id, win);
        this.desktop.appendChild(win.element);
        this.focusWindow(win.id);

        eventBus.emit('window:created', { id: win.id, title: win.title, icon: win.icon });
    }

    closeWindow(id) {
        if (this.windows.has(id)) {
            this.windows.delete(id);
            if (this.activeWindowId === id) {
                this.activeWindowId = null;
                // Focus next top window
                this.focusTopWindow();
            }
        }
    }

    focusWindow(id) {
        if (!this.windows.has(id)) return;

        const win = this.windows.get(id);

        // Bring to front
        // Simple strategy: increment max z-index or re-sort
        // Let's just re-assign z-indices based on recency

        this.activeWindowId = id;

        // Update z-indices
        // First, set all to base
        // Then set active to highest
        // A better way: maintain a stack of window IDs

        // For simplicity:
        // 1. Get all windows
        // 2. Sort them? No.
        // 3. Just bump the focused one to top?
        //    If we just bump, z-index can grow indefinitely.
        //    Let's re-normalize.

        // Move this ID to end of keys (conceptually)
        // We can't easily reorder Map keys for this purpose.

        // Let's just use a high counter for now, it's easiest.
        const maxZ = Math.max(...Array.from(this.windows.values()).map(w => w.zIndex), this.baseZIndex);
        win.setZIndex(maxZ + 1);

        // Update visual state if needed (e.g. shadow)
        this.windows.forEach(w => {
            if (w.id === id) w.element.classList.add('active');
            else w.element.classList.remove('active');
        });
    }

    focusTopWindow() {
        // Find window with highest z-index that is not minimized
        let topWin = null;
        let maxZ = -1;

        this.windows.forEach(win => {
            if (!win.minimized && win.zIndex > maxZ) {
                maxZ = win.zIndex;
                topWin = win;
            }
        });

        if (topWin) {
            this.focusWindow(topWin.id);
        }
    }
}
