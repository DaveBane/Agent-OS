import { eventBus } from './EventBus.js';

export class Window {
    constructor(config) {
        this.id = config.id || Date.now();
        this.title = config.title || 'Window';
        this.content = config.content || '';
        this.icon = config.icon || '🔲';
        this.x = config.x || 100;
        this.y = config.y || 100;
        this.width = config.width || 600;
        this.height = config.height || 400;
        this.minimized = false;
        this.maximized = false;
        this.zIndex = 0;

        this.element = null;
        this.render();
    }

    render() {
        this.element = document.createElement('div');
        this.element.className = 'window';
        this.element.style.left = `${this.x}px`;
        this.element.style.top = `${this.y}px`;
        this.element.style.width = `${this.width}px`;
        this.element.style.height = `${this.height}px`;
        this.element.dataset.id = this.id;

        this.element.innerHTML = `
            <div class="window-header">
                <div class="window-title">
                    <span class="window-icon">${this.icon}</span>
                    ${this.title}
                </div>
                <div class="window-controls">
                    <button class="control-btn minimize">_</button>
                    <button class="control-btn maximize">□</button>
                    <button class="control-btn close">×</button>
                </div>
            </div>
            <div class="window-content">
                ${this.content}
            </div>
            <div class="resize-handle n"></div>
            <div class="resize-handle e"></div>
            <div class="resize-handle s"></div>
            <div class="resize-handle w"></div>
            <div class="resize-handle ne"></div>
            <div class="resize-handle nw"></div>
            <div class="resize-handle se"></div>
            <div class="resize-handle sw"></div>
        `;

        this.setupEventListeners();
    }

    setupEventListeners() {
        // Focus on click
        this.element.addEventListener('mousedown', () => {
            eventBus.emit('window:focus', this.id);
        });

        // Controls
        this.element.querySelector('.close').addEventListener('click', (e) => {
            e.stopPropagation();
            this.close();
        });
        this.element.querySelector('.minimize').addEventListener('click', (e) => {
            e.stopPropagation();
            this.minimize();
        });
        this.element.querySelector('.maximize').addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleMaximize();
        });

        // Dragging
        const header = this.element.querySelector('.window-header');
        header.addEventListener('mousedown', (e) => {
            if (e.target.closest('.control-btn')) return;
            this.startDrag(e);
        });

        // Resizing
        this.element.querySelectorAll('.resize-handle').forEach(handle => {
            handle.addEventListener('mousedown', (e) => {
                const direction = Array.from(handle.classList).find(c => c !== 'resize-handle');
                this.startResize(e, direction);
            });
        });
    }

    startDrag(e) {
        if (this.maximized) return;

        const startX = e.clientX;
        const startY = e.clientY;
        const startLeft = this.element.offsetLeft;
        const startTop = this.element.offsetTop;

        const onMouseMove = (e) => {
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;
            this.element.style.left = `${startLeft + dx}px`;
            this.element.style.top = `${startTop + dy}px`;
        };

        const onMouseUp = () => {
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
        };

        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    }

    startResize(e, direction) {
        if (this.maximized) return;
        e.stopPropagation();
        e.preventDefault(); // Prevent text selection

        const startX = e.clientX;
        const startY = e.clientY;
        const startWidth = this.element.offsetWidth;
        const startHeight = this.element.offsetHeight;
        const startLeft = this.element.offsetLeft;
        const startTop = this.element.offsetTop;

        const onMouseMove = (e) => {
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;

            let newWidth = startWidth;
            let newHeight = startHeight;
            let newLeft = startLeft;
            let newTop = startTop;

            if (direction.includes('e')) {
                newWidth = Math.max(200, startWidth + dx);
            }
            if (direction.includes('s')) {
                newHeight = Math.max(150, startHeight + dy);
            }
            if (direction.includes('w')) {
                newWidth = Math.max(200, startWidth - dx);
                newLeft = startLeft + (startWidth - newWidth);
            }
            if (direction.includes('n')) {
                newHeight = Math.max(150, startHeight - dy);
                newTop = startTop + (startHeight - newHeight);
            }

            this.element.style.width = `${newWidth}px`;
            this.element.style.height = `${newHeight}px`;
            this.element.style.left = `${newLeft}px`;
            this.element.style.top = `${newTop}px`;
        };

        const onMouseUp = () => {
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
        };

        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    }

    close() {
        this.element.remove();
        eventBus.emit('window:close', this.id);
    }

    minimize() {
        this.minimized = true;
        this.element.style.display = 'none';
        eventBus.emit('window:minimize', this.id);
    }

    restore() {
        this.minimized = false;
        this.element.style.display = 'flex';
        eventBus.emit('window:restore', this.id);
        eventBus.emit('window:focus', this.id);
    }

    toggleMaximize() {
        if (this.maximized) {
            this.maximized = false;
            this.element.style.left = `${this.x}px`;
            this.element.style.top = `${this.y}px`;
            this.element.style.width = `${this.width}px`;
            this.element.style.height = `${this.height}px`;
            this.element.classList.remove('maximized');
        } else {
            // Save current state
            this.x = this.element.offsetLeft;
            this.y = this.element.offsetTop;
            this.width = this.element.offsetWidth;
            this.height = this.element.offsetHeight;

            this.maximized = true;
            this.element.style.left = '0';
            this.element.style.top = '0';
            this.element.style.width = '100%';
            this.element.style.height = '100%';
            this.element.classList.add('maximized');
        }
    }

    setZIndex(index) {
        this.zIndex = index;
        this.element.style.zIndex = index;
    }
}
