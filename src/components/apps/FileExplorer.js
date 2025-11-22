'use client';

import React, { useState } from 'react';
import { Folder, FileText, Image, Music, Video, ArrowLeft, Search } from 'lucide-react';

const MOCK_FILES = [
    {
        id: 1, name: 'Documents', type: 'folder', items: [
            { id: 11, name: 'Resume.pdf', type: 'file', icon: FileText },
            { id: 12, name: 'Notes.txt', type: 'file', icon: FileText },
        ]
    },
    {
        id: 2, name: 'Images', type: 'folder', items: [
            { id: 21, name: 'Vacation.jpg', type: 'file', icon: Image },
            { id: 22, name: 'Profile.png', type: 'file', icon: Image },
        ]
    },
    {
        id: 3, name: 'Music', type: 'folder', items: [
            { id: 31, name: 'Song.mp3', type: 'file', icon: Music },
        ]
    },
    { id: 4, name: 'Project Specs.docx', type: 'file', icon: FileText },
];

export default function FileExplorer() {
    const [currentPath, setCurrentPath] = useState([]);
    const [currentFiles, setCurrentFiles] = useState(MOCK_FILES);

    const handleNavigate = (folder) => {
        setCurrentPath([...currentPath, folder]);
        setCurrentFiles(folder.items || []);
    };

    const handleBack = () => {
        if (currentPath.length === 0) return;
        const newPath = currentPath.slice(0, -1);
        setCurrentPath(newPath);

        if (newPath.length === 0) {
            setCurrentFiles(MOCK_FILES);
        } else {
            setCurrentFiles(newPath[newPath.length - 1].items);
        }
    };

    return (
        <div className="flex flex-col h-full bg-white text-slate-800">
            {/* Toolbar */}
            <div className="flex items-center gap-2 p-2 border-b bg-slate-50">
                <button
                    onClick={handleBack}
                    disabled={currentPath.length === 0}
                    className="p-1.5 hover:bg-slate-200 rounded disabled:opacity-30"
                >
                    <ArrowLeft size={18} />
                </button>

                <div className="flex-1 flex items-center gap-1 bg-white border px-3 py-1 rounded text-sm text-slate-600">
                    <span>Home</span>
                    {currentPath.map(p => (
                        <React.Fragment key={p.id}>
                            <span>/</span>
                            <span>{p.name}</span>
                        </React.Fragment>
                    ))}
                </div>

                <div className="relative">
                    <Search size={14} className="absolute left-2 top-2 text-slate-400" />
                    <input placeholder="Search" className="pl-8 pr-2 py-1 border rounded text-sm w-40 focus:w-60 transition-all outline-none focus:border-blue-500" />
                </div>
            </div>

            {/* Sidebar & Content Grid */}
            <div className="flex flex-1 overflow-hidden">
                <div className="w-40 bg-slate-50 border-r p-2 space-y-1 text-sm">
                    <button className="w-full text-left px-2 py-1 hover:bg-slate-200 rounded flex items-center gap-2 text-blue-600 font-medium"><Folder size={14} /> Home</button>
                    <button className="w-full text-left px-2 py-1 hover:bg-slate-200 rounded flex items-center gap-2"><Folder size={14} /> Documents</button>
                    <button className="w-full text-left px-2 py-1 hover:bg-slate-200 rounded flex items-center gap-2"><Folder size={14} /> Downloads</button>
                    <button className="w-full text-left px-2 py-1 hover:bg-slate-200 rounded flex items-center gap-2"><Folder size={14} /> Pictures</button>
                </div>

                <div className="flex-1 p-4 overflow-y-auto">
                    <div className="grid grid-cols-4 gap-4">
                        {currentFiles.map(file => (
                            <div
                                key={file.id}
                                onDoubleClick={() => file.type === 'folder' && handleNavigate(file)}
                                className="flex flex-col items-center gap-2 p-2 hover:bg-blue-50 rounded border border-transparent hover:border-blue-100 cursor-pointer group"
                            >
                                <div className="w-16 h-16 flex items-center justify-center text-slate-500 group-hover:scale-105 transition-transform">
                                    {file.type === 'folder' ? (
                                        <Folder size={48} className="text-yellow-400 fill-yellow-100" />
                                    ) : (
                                        <file.icon size={40} className="text-slate-400" />
                                    )}
                                </div>
                                <span className="text-xs text-center truncate w-full px-1 select-none">{file.name}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
