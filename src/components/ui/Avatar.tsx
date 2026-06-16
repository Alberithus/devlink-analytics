import React from 'react';

interface AvatarProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src?: string;
  alt?: string;
  fallback?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const Avatar: React.FC<AvatarProps> = ({
  src,
  alt = 'User Avatar',
  fallback = 'U',
  size = 'md',
  className = '',
  ...props
}) => {
  const sizeClasses = {
    sm: 'w-12 h-12 text-sm border-2',
    md: 'w-24 h-24 text-xl border-[3px]',
    lg: 'w-32 h-32 text-2xl border-4',
  };

  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-full overflow-hidden border-zinc-850 bg-black text-white font-mono select-none transition-all duration-305 hover:border-white shadow-[0_0_15px_rgba(0,0,0,0.5)] ${sizeClasses[size]} ${className}`}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          className="w-full h-full object-cover filter grayscale contrast-[1.1] brightness-[0.9] transition-transform duration-300 hover:scale-105"
          {...props}
        />
      ) : (
        <span className="font-semibold uppercase tracking-wider text-zinc-400">
          {fallback.substring(0, 2)}
        </span>
      )}
    </div>
  );
};
