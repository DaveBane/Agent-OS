import { eventBus } from './EventBus.js';

export class Taskbar {
    constructor() {
        this.element = document.getElementById('taskbar');
        this.startMenuOpen = false;
        this.windows = new Map(); // id -> element

        this.init();
    }

    init() {
        this.render();
        this.setupSystemTray();
        this.setupEventListeners();
        this.setupEventBusListeners();
    }

    render() {
        this.element.innerHTML = `
            <button class="start-btn">
                <span class="start-icon">❖</span>
                Start
            </button>
            <div class="taskbar-divider"></div>
            <div class="taskbar-apps"></div>
            <div class="system-tray">
                <div class="tray-network" title="Network Status">
                    <span class="net-icon">📶</span>
                    <span class="net-speed">100 Mbps</span>
                </div>
                <div class="tray-clock">00:00</div>
            </div>
            <div class="start-menu">
                <div class="start-menu-sidebar">
                    <button class="sidebar-btn" title="Settings">⚙</button>
                    <button class="sidebar-btn" title="User">👤</button>
                </div>
                <div class="start-menu-content">
                    <div class="app-grid">
                        <!-- Apps will be injected here -->
                    </div>
                </div>
            </div>
        `;

        this.renderStartMenuApps();
    }

    renderStartMenuApps() {
        const apps = [
            { name: 'Browser', icon: '🌐', action: 'browser' },
            { name: 'File Explorer', icon: '📁', action: 'explorer' },
            { name: 'Text Editor', icon: '📝', action: 'editor' },
            { name: 'Calculator', icon: '🧮', action: 'calculator' },
            { name: 'Settings', icon: '⚙', action: 'settings' }
        ];

        const grid = this.element.querySelector('.app-grid');
        apps.forEach(app => {
            const el = document.createElement('div');
            el.className = 'start-menu-app';
            el.innerHTML = `
                <div class="app-icon">${app.icon}</div>
                <div class="app-name">${app.name}</div>
            `;
            el.addEventListener('click', () => {
                this.toggleStartMenu(false);
                eventBus.emit('app:open', app);
            });
            grid.appendChild(el);
        });
    }

    setupSystemTray() { // Renamed from setupClock
        const updateClock = () => {
            const now = new Date();
            const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            const date = now.toLocaleDateString();
            const clockEl = this.element.querySelector('.tray-clock');
            if (clockEl) {
                clockEl.textContent = time;
                clockEl.title = date;
            }
        };
        updateClock();
        setInterval(updateClock, 1000);

        // Network Status Mock
        const updateNetwork = () => {
            const netEl = this.element.querySelector('.tray-network');
            const speedEl = this.element.querySelector('.net-speed');
            const iconEl = this.element.querySelector('.net-icon');

            if (navigator.onLine) {
                const speed = Math.floor(Math.random() * 50) + 50; // Mock speed 50-100 Mbps
                speedEl.textContent = `${speed} Mbps`;
                iconEl.textContent = '📶';
                netEl.classList.remove('offline');
            } else {
                speedEl.textContent = 'Offline';
                iconEl.textContent = '⚠️';
                netEl.classList.add('offline');
            }
        };

        window.addEventListener('online', updateNetwork);
        window.addEventListener('offline', updateNetwork);
        updateNetwork();
        setInterval(updateNetwork, 5000); // Update mock speed
    }

    setupEventListeners() {
        const startBtn = this.element.querySelector('.start-btn');
        startBtn.addEventListener('click', () => {
            this.toggleStartMenu();
        });

        // Close start menu when clicking outside
        document.addEventListener('click', (e) => {
            if (this.startMenuOpen &&
                !e.target.closest('.start-menu') &&
                !e.target.closest('.start-btn')) {
                this.toggleStartMenu(false);
            }
        });
    }

    setupEventBusListeners() {
        eventBus.on('window:created', (win) => this.addWindow(win));
        eventBus.on('window:close', (id) => this.removeWindow(id));
        eventBus.on('window:focus', (id) => this.setActiveWindow(id));
    }

    toggleStartMenu(forceState) {
        this.startMenuOpen = forceState !== undefined ? forceState : !this.startMenuOpen;
        const menu = this.element.querySelector('.start-menu');
        const btn = this.element.querySelector('.start-btn');

        if (this.startMenuOpen) {
            menu.classList.add('open');
            btn.classList.add('active');
        } else {
            menu.classList.remove('open');
            btn.classList.remove('active');
        }
    }

    addWindow(win) {
        const container = this.element.querySelector('.taskbar-apps');
        const btn = document.createElement('button');
        btn.className = 'taskbar-app';
        btn.dataset.id = win.id;
        btn.innerHTML = `
            <span class="app-icon">${win.icon}</span>
            <span class="app-name">${win.title}</span>
        `;

        btn.addEventListener('click', () => {
            const winEl = document.querySelector(`.window[data-id="${win.id}"]`);
            if (winEl) {
                // If minimized, restore
                if (winEl.style.display === 'none') {
                    eventBus.emit('window:request-restore', win.id);
                }
                // If active and top-most, minimize
                else if (btn.classList.contains('active') && this.isTopWindow(win.id)) {
                    eventBus.emit('window:request-minimize', win.id);
                }
                // Otherwise (not active OR active but not top), focus
                else {
                    eventBus.emit('window:focus', win.id);
                }
            }
        });

        container.appendChild(btn);
        this.windows.set(win.id, btn);
        this.setActiveWindow(win.id);
    }

    isTopWindow(id) {
        // This is a bit hacky without direct access to WindowManager state,
        // but we can check if it has the highest z-index in DOM
        const wins = Array.from(document.querySelectorAll('.window'));
        if (wins.length === 0) return false;

        const sorted = wins.sort((a, b) => {
            return parseInt(b.style.zIndex || 0) - parseInt(a.style.zIndex || 0);
        });

        return sorted[0].dataset.id == id;
    }

    removeWindow(id) {
        const btn = this.windows.get(id);
        if (btn) {
            btn.remove();
            this.windows.delete(id);
        }
    }

    setActiveWindow(id) {
        this.windows.forEach((btn, winId) => {
            if (winId === id) btn.classList.add('active');
            else btn.classList.remove('active');
        });
    }
}
