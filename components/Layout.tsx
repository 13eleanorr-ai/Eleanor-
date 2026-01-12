
import React from 'react';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen bg-black text-white selection:bg-white selection:text-black">
      <header className="border-b border-zinc-800 p-6 sticky top-0 bg-black/80 backdrop-blur-md z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-black tracking-tighter uppercase italic">Simplism</h1>
          <nav className="flex gap-8 text-xs font-medium uppercase tracking-widest text-zinc-500">
            <span className="hover:text-white cursor-pointer transition-colors">Workspace</span>
            <span className="hover:text-white cursor-pointer transition-colors">Archive</span>
            <span className="hover:text-white cursor-pointer transition-colors">Profile</span>
          </nav>
        </div>
      </header>
      <main className="max-w-7xl mx-auto p-4 md:p-8">
        {children}
      </main>
    </div>
  );
};
