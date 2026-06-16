import React from 'react';

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

export const Switch: React.FC<SwitchProps> = ({ checked, onChange, disabled = false }) => {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => !disabled && onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-300 focus:outline-none focus:ring-1 focus:ring-zinc-400 focus:ring-offset-1 focus:ring-offset-black ${
        checked ? 'bg-white' : 'bg-zinc-800'
      } ${disabled ? 'opacity-40 cursor-not-allowed' : ''}`}
    >
      <span
        className={`pointer-events-none block h-5 w-5 rounded-full shadow-md transition-transform duration-300 ${
          checked ? 'translate-x-5 bg-black' : 'translate-x-0 bg-zinc-400'
        }`}
      />
    </button>
  );
};
