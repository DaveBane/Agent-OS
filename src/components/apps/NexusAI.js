"use client";

import React, { useState } from "react";
import { RefreshCw, ExternalLink, Home } from "lucide-react";

export default function NexusAI() {
  const [url, setUrl] = useState("https://thenexusof.ai");
  const [isLoading, setIsLoading] = useState(true);

  const handleRefresh = () => {
    setIsLoading(true);
    const iframe = document.getElementById("nexus-ai-iframe");
    if (iframe) {
      iframe.src = iframe.src;
    }
  };

  const handleHome = () => {
    setUrl("https://thenexusof.ai");
    setIsLoading(true);
  };

  const handleOpenExternal = () => {
    window.open(url, "_blank");
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Toolbar */}
      {/* <div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleHome}
            className="p-1.5 hover:bg-white/20 rounded transition-colors"
            title="Home"
          >
            <Home size={18} />
          </button>
          <button
            onClick={handleRefresh}
            className="p-1.5 hover:bg-white/20 rounded transition-colors"
            title="Refresh"
          >
            <RefreshCw size={18} />
          </button>
          <button
            onClick={handleOpenExternal}
            className="p-1.5 hover:bg-white/20 rounded transition-colors"
            title="Open in Browser"
          >
            <ExternalLink size={18} />
          </button>
        </div>
        <div className="flex-1 mx-4">
          <div className="bg-white/20 backdrop-blur-sm rounded-full px-4 py-1.5 text-sm font-medium">
            The Nexus of AI
          </div>
        </div>
      </div> */}

      {/* Loading Indicator */}
      {isLoading && (
        <div className="absolute top-14 left-0 right-0 h-1 bg-gray-200">
          <div className="h-full bg-gradient-to-r from-purple-500 to-blue-500 animate-pulse w-1/2"></div>
        </div>
      )}

      {/* Content */}
      <div className="flex-1 relative">
        <iframe
          id="nexus-ai-iframe"
          src={url}
          className="w-full h-full border-none"
          title="The Nexus of AI"
          onLoad={() => setIsLoading(false)}
          sandbox="allow-same-origin allow-scripts allow-popups allow-forms allow-modals allow-top-navigation"
        />
      </div>
    </div>
  );
}
