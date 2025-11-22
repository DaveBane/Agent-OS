'use client';

import React from 'react';
import { OSProvider, useOS } from '@/context/OSContext';
import Desktop from '@/components/os/Desktop';
import Taskbar from '@/components/os/Taskbar';
import Window from '@/components/os/Window';

function OSLayout() {
  const { windows } = useOS();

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
