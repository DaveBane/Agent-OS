"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import {
  getCurrentUser,
  getCurrentSession,
  logout as appwriteLogout,
  getOrCreateUserProfile,
} from "@/lib/appwrite";

const OSContext = createContext();

export const useOS = () => useContext(OSContext);

export const OSProvider = ({ children }) => {
  const [windows, setWindows] = useState([]);
  const [activeWindowId, setActiveWindowId] = useState(null);
  const [desktopIcons, setDesktopIcons] = useState([]);
  const [wallpaper, setWallpaper] = useState("nebula");
  const [isStartMenuOpen, setIsStartMenuOpen] = useState(false);

  // Auth state
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [isGuest, setIsGuest] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [showAuthScreen, setShowAuthScreen] = useState(false);

  // Check authentication on mount
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      setAuthLoading(true);
      const session = await getCurrentSession();

      if (session) {
        const currentUser = await getCurrentUser();
        if (currentUser) {
          setUser(currentUser);
          // Sync user profile from database
          const profile = await getOrCreateUserProfile(currentUser);
          setUserProfile(profile);
        }
      } else {
        // No session - show auth screen
        setShowAuthScreen(true);
      }
    } catch (error) {
      console.error("Auth check failed:", error);
      setShowAuthScreen(true);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleAuthSuccess = async () => {
    await checkAuth();
    setShowAuthScreen(false);
  };

  const handleGuestMode = () => {
    setIsGuest(true);
    setShowAuthScreen(false);
    setAuthLoading(false);
  };

  const logout = async () => {
    try {
      await appwriteLogout();
      setUser(null);
      setUserProfile(null);
      setIsGuest(false);
      setShowAuthScreen(true);
      // Clear windows and reset to defaults
      setWindows([]);
      setActiveWindowId(null);
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  // Load desktop state from localStorage on mount
  useEffect(() => {
    const savedWallpaper = localStorage.getItem("nexus_wallpaper");
    if (savedWallpaper) setWallpaper(savedWallpaper);

    const savedIcons = localStorage.getItem("nexus_icons");
    if (savedIcons) {
      setDesktopIcons(JSON.parse(savedIcons));
    } else {
      // Default Icons
      setDesktopIcons([
        {
          id: "browser",
          name: "Browser",
          icon: "globe",
          type: "app",
          action: "browser",
          x: 20,
          y: 20,
        },
        {
          id: "explorer",
          name: "File Explorer",
          icon: "folder",
          type: "app",
          action: "explorer",
          x: 20,
          y: 110,
        },
        {
          id: "canvas",
          name: "Canvas App",
          icon: "sparkles",
          type: "app",
          action: "canvas",
          x: 20,
          y: 200,
        },
        {
          id: "nexusai",
          name: "The Nexus AI",
          icon: "sparkles",
          type: "app",
          action: "nexusai",
          x: 20,
          y: 290,
        },
      ]);
    }
  }, []);

  const openWindow = (appConfig) => {
    const id = Date.now();
    const newWindow = {
      id,
      ...appConfig,
      minimized: false,
      maximized: false,
      zIndex: windows.length + 1,
    };
    setWindows((prev) => [...prev, newWindow]);
    setActiveWindowId(id);
    setIsStartMenuOpen(false);
  };

  const closeWindow = (id) => {
    setWindows((prev) => prev.filter((w) => w.id !== id));
    if (activeWindowId === id) {
      setActiveWindowId(null);
    }
  };

  const focusWindow = (id) => {
    setActiveWindowId(id);
    setWindows((prev) => {
      const maxZ = Math.max(...prev.map((w) => w.zIndex), 0);
      return prev.map((w) => ({
        ...w,
        zIndex: w.id === id ? maxZ + 1 : w.zIndex,
      }));
    });
  };

  const toggleMinimize = (id) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, minimized: !w.minimized } : w))
    );
  };

  const toggleMaximize = (id) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, maximized: !w.maximized } : w))
    );
  };

  const restoreWindow = (id) => {
    setActiveWindowId(id);
    setWindows((prev) => {
      const maxZ = Math.max(...prev.map((w) => w.zIndex), 0);
      return prev.map((w) =>
        w.id === id ? { ...w, minimized: false, zIndex: maxZ + 1 } : w
      );
    });
  };

  const addIcon = (icon) => {
    const newIcons = [...desktopIcons, icon];
    setDesktopIcons(newIcons);
    localStorage.setItem("nexus_icons", JSON.stringify(newIcons));
  };

  const removeIcon = (id) => {
    const newIcons = desktopIcons.filter((i) => i.id !== id);
    setDesktopIcons(newIcons);
    localStorage.setItem("nexus_icons", JSON.stringify(newIcons));
  };

  const setWallpaperAndSave = (bg) => {
    setWallpaper(bg);
    localStorage.setItem("nexus_wallpaper", bg);
  };

  return (
    <OSContext.Provider
      value={{
        windows,
        activeWindowId,
        desktopIcons,
        wallpaper,
        isStartMenuOpen,
        openWindow,
        closeWindow,
        focusWindow,
        toggleMinimize,
        toggleMaximize,
        restoreWindow,
        setIsStartMenuOpen,
        addIcon,
        removeIcon,
        setWallpaper: setWallpaperAndSave,
        // Auth state and methods
        user,
        userProfile,
        isGuest,
        authLoading,
        showAuthScreen,
        handleAuthSuccess,
        handleGuestMode,
        logout,
      }}
    >
      {children}
    </OSContext.Provider>
  );
};
