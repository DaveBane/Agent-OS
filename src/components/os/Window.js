'use client';

import React, { useRef, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { X, Minus, Square, Maximize2 } from 'lucide-react';
import { useOS } from '@/context/OSContext';

export default function Window({ window }) {
  const { closeWindow, focusWindow, toggleMinimize, toggleMaximize, activeWindowId } = useOS();
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState({ x: window.x || 50, y: window.y || 50 });
  const [size, setSize] = useState({ width: window.width || 800, height: window.height || 600 });
  const windowRef = useRef(null);
  const dragRef = useRef(null);
  const resizeRef = useRef(null);

  const isActive = activeWindowId === window.id;

  const handleMouseDown = () => {
    focusWindow(window.id);
  };

  useEffect(() => {
    if (isActive && windowRef.current) {
      // Bring to front logic is handled by zIndex in context
    }
  }, [isActive]);

  // Drag Implementation
  const handleDragStart = (e) => {
    if (window.maximized) return;
    setIsDragging(true);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initialLeft: position.x,
      initialTop: position.y,
    };
    document.addEventListener('mousemove', handleDragMove);
    document.addEventListener('mouseup', handleDragEnd);
  };

  const handleDragMove = (e) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;

    // Constrain Y to not go above 0 (keep title bar visible)
    const newY = Math.max(0, dragRef.current.initialTop + dy);

    setPosition({
      x: dragRef.current.initialLeft + dx,
      y: newY,
    });
  };

  const handleDragEnd = () => {
    setIsDragging(false);
    dragRef.current = null;
    document.removeEventListener('mousemove', handleDragMove);
    document.removeEventListener('mouseup', handleDragEnd);
  };

  // Resize Implementation
  const handleResizeStart = (e, direction) => {
    e.preventDefault();
    e.stopPropagation();
    resizeRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      startWidth: size.width,
      startHeight: size.height,
      startLeft: position.x,
      startTop: position.y,
      direction,
    };
    document.addEventListener('mousemove', handleResizeMove);
    document.addEventListener('mouseup', handleResizeEnd);
  };

  const handleResizeMove = (e) => {
    if (!resizeRef.current) return;
    const { startX, startY, startWidth, startHeight, startLeft, startTop, direction } = resizeRef.current;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    let newWidth = startWidth;
    let newHeight = startHeight;
    let newX = startLeft;
    let newY = startTop;

    if (direction.includes('e')) newWidth = Math.max(300, startWidth + dx);
    if (direction.includes('s')) newHeight = Math.max(200, startHeight + dy);
    if (direction.includes('w')) {
      newWidth = Math.max(300, startWidth - dx);
      newX = startLeft + (startWidth - newWidth);
    }
    if (direction.includes('n')) {
      newHeight = Math.max(200, startHeight - dy);
      newY = Math.max(0, startTop + (startHeight - newHeight)); // Also constrain top resize
    }

    setSize({ width: newWidth, height: newHeight });
    setPosition({ x: newX, y: newY });
  };

  const handleResizeEnd = () => {
    resizeRef.current = null;
    document.removeEventListener('mousemove', handleResizeMove);
    document.removeEventListener('mouseup', handleResizeEnd);
  };

  if (window.minimized) return null;

  return (
    <motion.div
      ref={windowRef}
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{
        scale: 1,
        opacity: 1,
        x: window.maximized ? 0 : position.x,
        y: window.maximized ? 0 : position.y,
        width: window.maximized ? '100%' : size.width,
        height: window.maximized ? '100%' : size.height,
      }}
      exit={{ scale: 0.9, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className={`absolute flex flex-col bg-slate-900/90 backdrop-blur-md border border-white/10 rounded-lg overflow-hidden shadow-2xl ${isActive ? 'ring-1 ring-white/20' : ''
        }`}
      style={{
        zIndex: window.zIndex,
        height: window.maximized ? 'calc(100% - 48px)' : size.height
      }}
      onMouseDown={handleMouseDown}
    >
      {/* Header */}
      <div
        className="h-10 bg-white/5 flex items-center justify-between px-3 select-none cursor-default"
        onMouseDown={handleDragStart}
        onDoubleClick={() => toggleMaximize(window.id)}
      >
        <div className="flex items-center gap-2 text-sm text-gray-300 font-medium">
          {/* Icon could go here */}
          <span>{window.title}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={(e) => { e.stopPropagation(); toggleMinimize(window.id); }}
            className="p-1.5 hover:bg-white/10 rounded-md text-gray-400 hover:text-white transition-colors"
          >
            <Minus size={14} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); toggleMaximize(window.id); }}
            className="p-1.5 hover:bg-white/10 rounded-md text-gray-400 hover:text-white transition-colors"
          >
            {window.maximized ? <Square size={12} /> : <Maximize2 size={12} />}
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); closeWindow(window.id); }}
            className="p-1.5 hover:bg-red-500/80 rounded-md text-gray-400 hover:text-white transition-colors"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 relative overflow-hidden bg-slate-950/50">
        {window.content}
      </div>

      {/* Resize Handles */}
      {!window.maximized && (
        <>
          <div className="absolute top-0 left-0 w-full h-1 cursor-n-resize z-50" onMouseDown={(e) => handleResizeStart(e, 'n')} />
          <div className="absolute bottom-0 left-0 w-full h-1 cursor-s-resize z-50" onMouseDown={(e) => handleResizeStart(e, 's')} />
          <div className="absolute top-0 left-0 w-1 h-full cursor-w-resize z-50" onMouseDown={(e) => handleResizeStart(e, 'w')} />
          <div className="absolute top-0 right-0 w-1 h-full cursor-e-resize z-50" onMouseDown={(e) => handleResizeStart(e, 'e')} />
          <div className="absolute top-0 left-0 w-4 h-4 cursor-nw-resize z-50" onMouseDown={(e) => handleResizeStart(e, 'nw')} />
          <div className="absolute top-0 right-0 w-4 h-4 cursor-ne-resize z-50" onMouseDown={(e) => handleResizeStart(e, 'ne')} />
          <div className="absolute bottom-0 left-0 w-4 h-4 cursor-sw-resize z-50" onMouseDown={(e) => handleResizeStart(e, 'sw')} />
          <div className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize z-50" onMouseDown={(e) => handleResizeStart(e, 'se')} />
        </>
      )}
    </motion.div>
  );
}
