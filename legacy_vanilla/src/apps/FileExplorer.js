import { fileSystem } from '../os/FileSystem.js';

export class FileExplorer {
    constructor() {
        this.currentPath = ['Root'];
        this.element = document.createElement('div');
        this.element.className = 'file-explorer';
        this.render();
    }

    render() {
        const folder = fileSystem.getFolder(this.currentPath);

        this.element.innerHTML = `
            <div class="explorer-toolbar">
                <button class="nav-btn back-btn">←</button>
                <div class="address-bar">${this.currentPath.join(' / ')}</div>
            </div>
            <div class="explorer-content">
                ${folder ? this.renderFiles(folder.children) : 'Folder not found'}
            </div>
        `;

        this.setupEventListeners();
    }

    renderFiles(files) {
        if (!files || files.length === 0) return '<div class="empty-folder">Empty folder</div>';

        return files.map(file => `
            <div class="explorer-item" data-name="${file.name}" data-type="${file.type}">
                <div class="item-icon">${file.icon || (file.type === 'folder' ? '📁' : '📄')}</div>
                <div class="item-name">${file.name}</div>
            </div>
        `).join('');
    }

    setupEventListeners() {
        this.element.querySelector('.back-btn').addEventListener('click', () => {
            if (this.currentPath.length > 1) {
                this.currentPath.pop();
                this.render();
            }
        });

        this.element.querySelectorAll('.explorer-item').forEach(item => {
            item.addEventListener('dblclick', () => {
                const name = item.dataset.name;
                const type = item.dataset.type;
                if (type === 'folder') {
                    this.currentPath.push(name);
                    this.render();
                } else {
                    // Open file (mock)
                    alert(`Opening ${name}...`);
                }
            });
        });
    }
}
