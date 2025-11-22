export class FileSystem {
    constructor() {
        this.root = {
            name: 'Root',
            type: 'folder',
            children: [
                {
                    name: 'Documents',
                    type: 'folder',
                    children: [
                        { name: 'Resume.pdf', type: 'file', icon: '📄' },
                        { name: 'Notes.txt', type: 'file', icon: '📝' }
                    ]
                },
                {
                    name: 'Images',
                    type: 'folder',
                    children: [
                        { name: 'Wallpaper.jpg', type: 'file', icon: '🖼️' },
                        { name: 'Screenshot.png', type: 'file', icon: '🖼️' }
                    ]
                },
                {
                    name: 'Music',
                    type: 'folder',
                    children: [
                        { name: 'Song.mp3', type: 'file', icon: '🎵' }
                    ]
                },
                { name: 'Readme.txt', type: 'file', icon: '📝' }
            ]
        };
    }

    getFolder(path) {
        // Simple path traversal
        // path is array of folder names
        let current = this.root;
        for (const part of path) {
            if (part === 'Root') continue;
            const found = current.children.find(c => c.name === part && c.type === 'folder');
            if (found) {
                current = found;
            } else {
                return null;
            }
        }
        return current;
    }
}

export const fileSystem = new FileSystem();
