'use client';

import React, { useState, useEffect } from 'react';
import { useOS } from '@/context/OSContext';
import { Monitor, Wifi, Battery, Power, Settings, User, LogOut } from 'lucide-react';

import Browser from '@/components/apps/Browser';
import FileExplorer from '@/components/apps/FileExplorer';
import CanvasApp from '@/components/apps/CanvasApp';

export default function Taskbar() {
    const {
        windows,
        activeWindowId,
        focusWindow,
        toggleMinimize,
        restoreWindow,
        isStartMenuOpen,
        setIsStartMenuOpen,
        openWindow
    } = useOS();

    const [time, setTime] = useState('');

    useEffect(() => {
        const updateTime = () => {
            setTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        };
        updateTime();
        const interval = setInterval(updateTime, 1000);
        return () => clearInterval(interval);
    }, []);

    const handleAppClick = (id) => {
        const win = windows.find(w => w.id === id);
        if (win) {
            if (win.minimized) {
                restoreWindow(id);
            } else if (activeWindowId === id) {
                toggleMinimize(id);
            } else {
                focusWindow(id);
            }
        }
    };

    return (
        <>
            {/* Taskbar */}
            <div className="absolute bottom-0 w-full h-12 bg-slate-900/90 backdrop-blur-md border-t border-white/10 flex items-center justify-between px-2 z-[100]">
                <div className="flex items-center gap-2 h-full">
                    {/* Start Button */}
                    <button
                        onClick={() => setIsStartMenuOpen(!isStartMenuOpen)}
                        className={`
              p-2 rounded-md transition-all duration-300
              ${isStartMenuOpen ? 'bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.5)]' : 'hover:bg-white/10 text-blue-400'}
            `}
                    >
                        <Monitor size={20} />
                    </button>

                    <div className="w-px h-6 bg-white/10 mx-1" />

                    {/* Open Apps */}
                    <div className="flex gap-1">
                        {windows.map((win) => (
                            <button
                                key={win.id}
                                onClick={() => handleAppClick(win.id)}
                                className={`
                  px-3 py-1.5 rounded-md text-sm flex items-center gap-2 transition-all max-w-[150px]
                  ${activeWindowId === win.id && !win.minimized
                                        ? 'bg-white/10 text-white border-b-2 border-blue-500'
                                        : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'}
                `}
                            >
                                <span className="truncate">{win.title}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* System Tray */}
                <div className="flex items-center gap-4 px-2">
                    <div className="flex items-center gap-3 text-gray-400">
                        <div className="flex items-center gap-1 text-xs hover:text-white cursor-help" title="Connected: 100 Mbps">
                            <Wifi size={14} />
                        </div>
                        <Battery size={14} />
                    </div>
                    <div className="text-xs font-medium text-gray-200 tabular-nums">
                        {time}
                    </div>
                </div>
            </div>

            {/* Start Menu */}
            {isStartMenuOpen && (
                <div
                    className="absolute bottom-14 left-2 w-80 bg-slate-900/95 backdrop-blur-xl border border-white/10 rounded-lg shadow-2xl overflow-hidden z-[100] animate-in slide-in-from-bottom-2 duration-200"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* User Profile */}
                    <div className="p-4 border-b border-white/10 flex items-center gap-3 bg-white/5">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold shadow-lg">
                            U
                        </div>
                        <div>
                            <div className="font-medium text-white">User</div>
                            <div className="text-xs text-gray-400">Local Account</div>
                        </div>
                    </div>

                    {/* App List */}
                    <div className="p-2 space-y-1">
                        <button onClick={() => openWindow({ title: 'Browser', id: 'browser', content: <Browser /> })} className="w-full flex items-center gap-3 p-2 hover:bg-white/10 rounded-md text-gray-300 hover:text-white transition-colors text-left">
                            <span>🌐</span> Browser
                        </button>
                        <button onClick={() => openWindow({ title: 'File Explorer', id: 'explorer', content: <FileExplorer /> })} className="w-full flex items-center gap-3 p-2 hover:bg-white/10 rounded-md text-gray-300 hover:text-white transition-colors text-left">
                            <span>📁</span> File Explorer
                        </button>
                        <button onClick={() => openWindow({ title: 'Canvas App', id: 'canvas', content: <CanvasApp /> })} className="w-full flex items-center gap-3 p-2 hover:bg-white/10 rounded-md text-gray-300 hover:text-white transition-colors text-left">
                            <span>✨</span> Canvas App (AI)
                        </button>
                        <button onClick={() => openWindow({ title: 'Settings', id: 'settings', content: <div className="p-4 text-white">Settings</div> })} className="w-full flex items-center gap-3 p-2 hover:bg-white/10 rounded-md text-gray-300 hover:text-white transition-colors text-left">
                            <span>⚙️</span> Settings
                        </button>
                    </div>

                    {/* Footer */}
                    <div className="p-2 border-t border-white/10 bg-black/20 flex justify-between">
                        <button className="p-2 hover:bg-white/10 rounded-md text-gray-400 hover:text-white" title="Settings">
                            <Settings size={16} />
                        </button>
                        <button className="p-2 hover:bg-red-500/20 rounded-md text-gray-400 hover:text-red-400 flex items-center gap-2 text-xs" title="Sign Out">
                            <LogOut size={16} /> Sign Out
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}
