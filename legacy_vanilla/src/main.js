import './style.css';
import { Desktop } from './os/Desktop.js';
import { WindowManager } from './os/WindowManager.js';
import { Taskbar } from './os/Taskbar.js';

console.log('Nexus OS Booting...');

// Initialize OS components here
document.addEventListener('DOMContentLoaded', () => {
    const desktop = new Desktop();
    const windowManager = new WindowManager();
    const taskbar = new Taskbar();
    console.log('Nexus OS Initialized');
});
