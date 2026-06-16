import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const links = await query('SELECT * FROM links ORDER BY id DESC');
    return NextResponse.json(links);
  } catch (error: any) {
    console.error('Error fetching links:', error);
    return NextResponse.json({ error: 'Internal Server Error', details: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { label, url } = await request.json();

    if (!label || typeof label !== 'string' || !label.trim()) {
      return NextResponse.json({ error: 'Label is required' }, { status: 400 });
    }

    if (!url || typeof url !== 'string' || !url.trim()) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }

    const result = await query(
      'INSERT INTO links (label, url, click_count, is_active) VALUES (?, ?, 0, 1)',
      [label.trim(), url.trim()]
    );

    const insertId = (result as any).insertId;

    return NextResponse.json({
      id: insertId,
      label: label.trim(),
      url: url.trim(),
      click_count: 0,
      is_active: 1
    }, { status: 201 });
  } catch (error: any) {
    console.error('Error creating link:', error);
    return NextResponse.json({ error: 'Internal Server Error', details: error.message }, { status: 500 });
  }
}
