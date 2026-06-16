import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const settings = await query('SELECT * FROM settings WHERE id = 1');
    if (Array.isArray(settings) && settings.length > 0) {
      return NextResponse.json(settings[0]);
    }
    return NextResponse.json({
      username: 'developer',
      name: 'Developer Name',
      bio: 'Software Engineer',
      avatar_url: '',
      bg_style: 'solid-black',
      button_style: 'bordered',
      font_style: 'mono',
    });
  } catch (error: any) {
    console.error('Error fetching settings:', error);
    return NextResponse.json({ error: 'Internal Server Error', details: error.message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { username, name, bio, avatar_url, bg_style, button_style, font_style } = body;

    if (!username || typeof username !== 'string' || !/^[a-zA-Z0-9_-]+$/.test(username)) {
      return NextResponse.json(
        { error: 'Username must be non-empty and contain only letters, numbers, dashes, and underscores.' },
        { status: 400 }
      );
    }

    if (!name || typeof name !== 'string' || !name.trim()) {
      return NextResponse.json({ error: 'Display Name is required.' }, { status: 400 });
    }

    const cleanBio = typeof bio === 'string' ? bio.trim() : '';
    const cleanAvatar = typeof avatar_url === 'string' ? avatar_url.trim() : '';

    const validBgStyles = ['solid-black', 'solid-zinc', 'grid', 'dots', 'gradient'];
    const validButtonStyles = ['bordered', 'filled', 'glass'];
    const validFontStyles = ['mono', 'sans', 'serif'];

    const cleanBgStyle = bg_style && validBgStyles.includes(bg_style) ? bg_style : 'solid-black';
    const cleanButtonStyle = button_style && validButtonStyles.includes(button_style) ? button_style : 'bordered';
    const cleanFontStyle = font_style && validFontStyles.includes(font_style) ? font_style : 'mono';

    const existing = await query('SELECT id FROM settings WHERE username = ? AND id != 1', [username.trim()]);
    if (Array.isArray(existing) && existing.length > 0) {
      return NextResponse.json({ error: 'Username is already in use.' }, { status: 400 });
    }

    await query(
      'UPDATE settings SET username = ?, name = ?, bio = ?, avatar_url = ?, bg_style = ?, button_style = ?, font_style = ? WHERE id = 1',
      [
        username.trim().toLowerCase(),
        name.trim(),
        cleanBio,
        cleanAvatar,
        cleanBgStyle,
        cleanButtonStyle,
        cleanFontStyle
      ]
    );

    return NextResponse.json({
      message: 'Profile settings updated successfully',
      username: username.trim().toLowerCase(),
      name: name.trim(),
      bio: cleanBio,
      avatar_url: cleanAvatar,
      bg_style: cleanBgStyle,
      button_style: cleanButtonStyle,
      font_style: cleanFontStyle,
    });
  } catch (error: any) {
    console.error('Error updating settings:', error);
    return NextResponse.json({ error: 'Internal Server Error', details: error.message }, { status: 500 });
  }
}
