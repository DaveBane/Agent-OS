"use client";

import React, { useState } from "react";
import { useOS } from "@/context/OSContext";
import { Globe, Folder, Sparkles, Trash2, FileText, Box } from "lucide-react";

import Browser from "@/components/apps/Browser";
import FileExplorer from "@/components/apps/FileExplorer";
import CanvasApp from "@/components/apps/CanvasApp";
import NexusAI from "@/components/apps/NexusAI";

const IconMap = {
  globe: Globe,
  folder: Folder,
  sparkles: Sparkles,
  trash: Trash2,
  file: FileText,
  box: Box,
};

export default function Desktop() {
  const { desktopIcons, wallpaper, openWindow, activeWindowId } = useOS();
  const [selectedIconId, setSelectedIconId] = useState(null);

  const handleIconClick = (id) => {
    setSelectedIconId(id);
  };

  const handleIconDoubleClick = (icon) => {
    openWindow({
      title: icon.name,
      id: icon.action, // Use action as ID prefix or type
      type: icon.type,
      content: getAppContent(icon.action, icon.code),
    });
  };

  const getAppContent = (action, code) => {
    // Dynamic import or switch case for app content
    switch (action) {
      case "browser":
        return <Browser />;
      case "explorer":
        return <FileExplorer />;
      case "canvas":
        return <CanvasApp />;
      case "nexusai":
        return <NexusAI />;
      default:
        if (code) {
          return (
            <iframe
              srcDoc={code}
              className="w-full h-full border-none bg-white"
              sandbox="allow-scripts allow-forms allow-popups allow-modals allow-same-origin"
            />
          );
        }
        return <div className="p-4 text-white">Unknown App</div>;
    }
  };

  const getBackgroundStyle = () => {
    switch (wallpaper) {
      case "forest":
        return "bg-gradient-to-br from-green-900 to-teal-900";
      case "sunset":
        return "bg-gradient-to-br from-orange-800 to-purple-900";
      case "dark":
        return "bg-gray-900";
      case "nebula":
      default:
        return "bg-gradient-to-br from-indigo-900 to-blue-900";
    }
  };

  return (
    <div
      className={`absolute inset-0 w-full h-full ${getBackgroundStyle()} transition-colors duration-1000`}
      onClick={() => setSelectedIconId(null)}
    >
      {/* Icons Grid */}
      <div className="p-4 flex flex-col flex-wrap content-start gap-4 h-[calc(100%-48px)]">
        {desktopIcons.map((icon) => {
          const IconComponent = IconMap[icon.icon] || Box;
          const isSelected = selectedIconId === icon.id;

          return (
            <div
              key={icon.id}
              className={`
                w-24 flex flex-col items-center gap-2 p-2 rounded-lg cursor-pointer transition-all
                ${
                  isSelected
                    ? "bg-white/20 ring-1 ring-white/30"
                    : "hover:bg-white/10"
                }
              `}
              onClick={(e) => {
                e.stopPropagation();
                handleIconClick(icon.id);
              }}
              onDoubleClick={(e) => {
                e.stopPropagation();
                handleIconDoubleClick(icon);
              }}
            >
              <div className="p-3 bg-white/10 rounded-xl backdrop-blur-sm shadow-lg text-blue-300">
                <IconComponent size={32} />
              </div>
              <span className="text-xs text-white font-medium text-center drop-shadow-md select-none bg-black/20 px-2 py-0.5 rounded">
                {icon.name}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
