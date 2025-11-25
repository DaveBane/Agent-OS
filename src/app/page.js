"use client";

import React from "react";
import { OSProvider, useOS } from "@/context/OSContext";
import Desktop from "@/components/os/Desktop";
import Taskbar from "@/components/os/Taskbar";
import Window from "@/components/os/Window";
import AuthScreen from "@/components/auth/AuthScreen";

function OSLayout() {
  const {
    windows,
    authLoading,
    showAuthScreen,
    handleAuthSuccess,
    handleGuestMode,
  } = useOS();

  // Show loading screen while checking auth
  if (authLoading) {
    return (
      <div className="fixed inset-0 bg-linear-to-br from-indigo-900 via-purple-900 to-pink-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white text-lg">Loading Nexus OS...</p>
        </div>
      </div>
    );
  }

  // Show auth screen if not authenticated and not guest
  if (showAuthScreen) {
    return (
      <AuthScreen
        onAuthSuccess={handleAuthSuccess}
        onGuestMode={handleGuestMode}
      />
    );
  }

  return (
    <main className="fixed inset-0 w-screen h-screen overflow-hidden bg-black text-white font-sans select-none">
      <Desktop />

      {/* Windows Layer */}
      {windows.map((win) => (
        <Window key={win.id} window={win} />
      ))}

      <Taskbar />
    </main>
  );
}

export default function Home() {
  return (
    <OSProvider>
      <OSLayout />
    </OSProvider>
  );
}
