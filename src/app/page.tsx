'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight, Shield } from 'lucide-react';

export default function Home() {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2300);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      {showSplash && (
        <div className="fixed inset-0 bg-black flex items-center justify-center z-50 select-none animate-splash-screen pointer-events-none">
          <h1 className="text-3xl md:text-5xl font-black font-mono tracking-[0.8em] text-white text-center uppercase animate-splash-text">
            DEVLINK ANALYTICS
          </h1>
        </div>
      )}

      <main className="min-h-screen bg-black text-white flex flex-col justify-between p-8 md:p-16 selection:bg-white selection:text-black">
        {/* Upper Navigation/Header */}
        <div className="flex justify-between items-center w-full max-w-5xl mx-auto">
          <h1 className="text-xl font-bold font-mono tracking-wider">
            DEVLINK <span className="text-zinc-650 font-normal">ANALYTICS</span>
          </h1>
          <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase bg-zinc-900 border border-zinc-800 px-2 py-1 rounded">
            v1.0.0
          </span>
        </div>

        {/* Main Content */}
        <div className="flex flex-col items-center justify-center flex-1 max-w-3xl mx-auto text-center my-12 space-y-8">
          <div className="space-y-4">
            <h2 className="text-4xl md:text-6xl font-extrabold tracking-tight font-sans text-white uppercase">
              Click Analytics <br />
              <span className="text-zinc-500 font-light text-3xl md:text-5xl lowercase italic block mt-2">for developers</span>
            </h2>
            <p className="text-zinc-400 font-mono text-sm max-w-lg mx-auto">
              An elegant, engineering-oriented Linktree alternative with high-performance tracking database integrations.
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
            <Link
              href="/admin"
              className="flex items-center justify-center gap-2 px-6 py-3 border border-white bg-white hover:bg-black text-black hover:text-white rounded font-mono text-xs uppercase font-bold transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0"
            >
              Go to Admin Panel <Shield size={14} />
            </Link>
            <Link
              href="/developer"
              className="flex items-center justify-center gap-2 px-6 py-3 border border-zinc-800 bg-zinc-900/40 hover:bg-white hover:text-black hover:border-white rounded font-mono text-xs uppercase font-bold transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0"
            >
              View Demo Profile <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        {/* Grid of features */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-5xl mx-auto border-t border-zinc-900 pt-12 text-left">
          <div className="space-y-2">
            <h3 className="font-mono text-xs uppercase font-bold text-zinc-400">01 / MySQL Backend Integration</h3>
            <p className="text-xs font-mono text-zinc-550 leading-relaxed">
              Every link redirect executes atomic increments inside your database, keeping click records accurate and fast.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-mono text-xs uppercase font-bold text-zinc-400">02 / Clean B&W Aesthetics</h3>
            <p className="text-xs font-mono text-zinc-550 leading-relaxed">
              Minimalist, high-contrast user interface styled using premium typography, monochrome components, and smooth micro-animations.
            </p>
          </div>
        </div>
      </main>
    </>
  );
}
