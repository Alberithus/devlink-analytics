'use client';

import React, { useState } from 'react';

interface LinkItem {
  id: number;
  label: string;
  url: string;
}

interface LinkButtonsProps {
  links: LinkItem[];
  buttonStyle?: string;
}

export const LinkButtons: React.FC<LinkButtonsProps> = ({ links, buttonStyle = 'bordered' }) => {
  const [clickedId, setClickedId] = useState<number | null>(null);

  const handleLinkClick = async (id: number, url: string) => {
    setClickedId(id);
    try {
      await fetch('/api/click', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
    } catch (err) {
      console.error('Failed to record click:', err);
    } finally {
      setClickedId(null);
      const targetUrl = url.match(/^https?:\/\//i) ? url : `https://${url}`;
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const getButtonStyleClasses = (style: string) => {
    switch (style) {
      case 'filled':
        return 'bg-white text-black hover:bg-black hover:text-white border border-white';
      case 'glass':
        return 'bg-zinc-900/20 backdrop-blur-md border border-zinc-800/80 hover:bg-zinc-800/40 hover:border-zinc-700 text-white shadow-[0_4px_30px_rgba(0,0,0,0.2)]';
      case 'bordered':
      default:
        return 'bg-zinc-900/40 hover:bg-white hover:text-black border border-zinc-850 hover:border-white text-white';
    }
  };

  const buttonStyleClass = getButtonStyleClasses(buttonStyle);

  return (
    <div className="w-full max-w-md space-y-4 px-4 animate-fade-in-up">
      {links.map((link) => (
        <button
          key={link.id}
          onClick={() => handleLinkClick(link.id, link.url)}
          disabled={clickedId === link.id}
          className={`w-full group relative flex items-center justify-between p-4 rounded-lg transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 shadow-[0_4px_20px_rgba(0,0,0,0.4)] ${buttonStyleClass} ${
            clickedId === link.id ? 'opacity-70 scale-[0.98] cursor-wait' : ''
          }`}
        >
          <span className="font-semibold tracking-wide flex-1 text-left pr-4">
            {link.label}
          </span>
          <span className={`transition-colors duration-200 ${buttonStyle === 'filled' ? 'text-zinc-500 group-hover:text-zinc-400' : 'text-zinc-550 group-hover:text-white'}`}>
            {clickedId === link.id ? (
              <span className="inline-block animate-pulse font-sans">•••</span>
            ) : (
              '→'
            )}
          </span>
        </button>
      ))}
    </div>
  );
};
