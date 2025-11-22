'use client';

import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, RotateCcw, Plus, X } from 'lucide-react';

export default function Browser() {
    const [tabs, setTabs] = useState([{ id: 1, title: 'New Tab', url: 'https://www.google.com/webhp?igu=1' }]);
    const [activeTabId, setActiveTabId] = useState(1);
    const [urlInput, setUrlInput] = useState('https://www.google.com/webhp?igu=1');

    const activeTab = tabs.find(t => t.id === activeTabId) || tabs[0];

    const handleNavigate = (e) => {
        if (e.key === 'Enter') {
            let url = urlInput;
            if (!url.startsWith('http')) url = 'https://' + url;

            setTabs(tabs.map(t => t.id === activeTabId ? { ...t, url } : t));
        }
    };

    const addTab = () => {
        const newId = Date.now();
        setTabs([...tabs, { id: newId, title: 'New Tab', url: 'https://www.google.com/webhp?igu=1' }]);
        setActiveTabId(newId);
        setUrlInput('https://www.google.com/webhp?igu=1');
    };

    const closeTab = (id, e) => {
        e.stopPropagation();
        const newTabs = tabs.filter(t => t.id !== id);
        if (newTabs.length === 0) {
            addTab();
        } else {
            setTabs(newTabs);
            if (activeTabId === id) setActiveTabId(newTabs[newTabs.length - 1].id);
        }
    };

    return (
        <div className="flex flex-col h-full bg-slate-100">
            {/* Tabs Bar */}
            <div className="flex items-center bg-slate-900 px-2 pt-2 gap-1 overflow-x-auto">
                {tabs.map(tab => (
                    <div
                        key={tab.id}
                        onClick={() => { setActiveTabId(tab.id); setUrlInput(tab.url); }}
                        className={`
              flex items-center gap-2 px-3 py-1.5 rounded-t-lg text-xs max-w-[150px] cursor-pointer
              ${activeTabId === tab.id ? 'bg-slate-100 text-slate-900' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}
            `}
                    >
                        <span className="truncate flex-1">{tab.title}</span>
                        <button onClick={(e) => closeTab(tab.id, e)} className="hover:bg-black/10 rounded-full p-0.5">
                            <X size={12} />
                        </button>
                    </div>
                ))}
                <button onClick={addTab} className="p-1 text-slate-400 hover:text-white">
                    <Plus size={16} />
                </button>
            </div>

            {/* Toolbar */}
            <div className="flex items-center gap-2 p-2 bg-white border-b">
                <div className="flex gap-1">
                    <button className="p-1.5 hover:bg-slate-100 rounded text-slate-600"><ArrowLeft size={16} /></button>
                    <button className="p-1.5 hover:bg-slate-100 rounded text-slate-600"><ArrowRight size={16} /></button>
                    <button className="p-1.5 hover:bg-slate-100 rounded text-slate-600"><RotateCcw size={16} /></button>
                </div>
                <input
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    onKeyDown={handleNavigate}
                    className="flex-1 bg-slate-100 border-transparent focus:bg-white focus:border-blue-500 border rounded-full px-4 py-1.5 text-sm outline-none transition-all"
                />
            </div>

            {/* Content */}
            <div className="flex-1 relative">
                {tabs.map(tab => (
                    <iframe
                        key={tab.id}
                        src={tab.url}
                        className={`w-full h-full border-none ${activeTabId === tab.id ? 'block' : 'hidden'}`}
                        title={`tab-${tab.id}`}
                    />
                ))}
            </div>
        </div>
    );
}
