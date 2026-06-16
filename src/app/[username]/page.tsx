import { query } from '@/lib/db';
import { Avatar } from '@/components/ui/Avatar';
import { LinkButtons } from '@/components/LinkButtons';
import { notFound } from 'next/navigation';

interface LinkItem {
  id: number;
  label: string;
  url: string;
  is_active: number;
}

interface SettingsItem {
  id: number;
  username: string;
  name: string;
  bio: string;
  avatar_url: string;
  bg_style?: string;
  button_style?: string;
  font_style?: string;
}

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ username: string }> | { username: string };
}) {
  const resolvedParams = 'then' in params ? await params : params;
  const urlUsername = resolvedParams.username.toLowerCase();

  let settings: SettingsItem | null = null;
  try {
    const rows = await query<SettingsItem[]>('SELECT * FROM settings WHERE id = 1');
    if (Array.isArray(rows) && rows.length > 0) {
      settings = rows[0];
    }
  } catch (error) {
    console.error('Database query error (settings):', error);
  }

  if (!settings || settings.username.toLowerCase() !== urlUsername) {
    notFound();
  }

  let links: LinkItem[] = [];
  try {
    links = await query<LinkItem[]>(
      'SELECT * FROM links WHERE is_active = 1 ORDER BY id DESC'
    );
  } catch (error) {
    console.error('Database query error (links):', error);
  }

  const bgStyle = settings.bg_style || 'solid-black';
  const buttonStyle = settings.button_style || 'bordered';
  const fontStyle = settings.font_style || 'mono';

  // Background style configuration helper
  const getBgStyleConfig = (style: string) => {
    switch (style) {
      case 'solid-zinc':
        return { className: 'bg-zinc-950', styles: {} };
      case 'grid':
        return {
          className: 'bg-black',
          styles: {
            backgroundImage: 'linear-gradient(to right, #18181b 1px, transparent 1px), linear-gradient(to bottom, #18181b 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          },
        };
      case 'dots':
        return {
          className: 'bg-black',
          styles: {
            backgroundImage: 'radial-gradient(#27272a 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          },
        };
      case 'gradient':
        return {
          className: '',
          styles: {
            backgroundImage: 'linear-gradient(to bottom, #000000, #18181b)',
          },
        };
      case 'solid-black':
      default:
        return { className: 'bg-black', styles: {} };
    }
  };

  // Font style class mapping helper
  const getFontClass = (font: string) => {
    switch (font) {
      case 'sans':
        return 'font-sans';
      case 'serif':
        return 'font-serif';
      case 'mono':
      default:
        return 'font-mono';
    }
  };

  const bgConfig = getBgStyleConfig(bgStyle);
  const fontClass = getFontClass(fontStyle);

  return (
    <main 
      className={`min-h-screen text-white flex flex-col items-center justify-between py-16 px-4 selection:bg-white selection:text-black ${bgConfig.className} ${fontClass}`}
      style={bgConfig.styles}
    >
      <div className="w-full flex flex-col items-center max-w-md z-10">
        {/* Avatar and Info */}
        <div className="flex flex-col items-center text-center mb-10 animate-fade-in-up">
          <Avatar
            src={settings.avatar_url || undefined}
            fallback={settings.username.substring(0, 2).toUpperCase()}
            className="mb-4"
          />
          <h1 className="text-2xl font-bold tracking-tight text-white">
            {settings.name}
          </h1>
          {settings.bio && (
            <p className="text-zinc-400 text-sm mt-2 max-w-xs leading-relaxed">
              {settings.bio}
            </p>
          )}
          <p className="text-zinc-600 text-[10px] mt-3 uppercase tracking-widest">
            @{settings.username}
          </p>
        </div>

        {/* Links Button Container */}
        {links.length > 0 ? (
          <LinkButtons links={links} buttonStyle={buttonStyle} />
        ) : (
          <div className="text-center p-8 border border-dashed border-zinc-800 rounded-lg w-full">
            <p className="text-zinc-550 text-sm">No active links found.</p>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="mt-16 text-center text-xs text-zinc-650 tracking-wider z-10">
        <a
          href="/admin"
          className="hover:text-white transition-colors duration-200"
        >
          [ DEVLINK ANALYTICS DASHBOARD ]
        </a>
      </footer>
    </main>
  );
}
