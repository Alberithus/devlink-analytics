import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const { id } = await request.json();

    if (id === undefined || id === null) {
      return NextResponse.json({ error: 'Link ID is required' }, { status: 400 });
    }

    await query('UPDATE links SET click_count = click_count + 1 WHERE id = ?', [id]);

    return NextResponse.json({ message: 'Click recorded successfully' });
  } catch (error: any) {
    console.error('Error recording click:', error);
    return NextResponse.json({ error: 'Internal Server Error', details: error.message }, { status: 500 });
  }
}
