import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const resolvedParams = 'then' in params ? await params : params;
    const id = resolvedParams.id;
    
    const body = await request.json();
    const { is_active, label, url } = body;
    
    const updates: string[] = [];
    const values: any[] = [];
    
    if (is_active !== undefined) {
      updates.push('is_active = ?');
      values.push(is_active ? 1 : 0);
    }
    
    if (label !== undefined) {
      if (typeof label !== 'string' || !label.trim()) {
        return NextResponse.json({ error: 'Label cannot be empty' }, { status: 400 });
      }
      updates.push('label = ?');
      values.push(label.trim());
    }
    
    if (url !== undefined) {
      if (typeof url !== 'string' || !url.trim()) {
        return NextResponse.json({ error: 'URL cannot be empty' }, { status: 400 });
      }
      updates.push('url = ?');
      values.push(url.trim());
    }
    
    if (updates.length === 0) {
      return NextResponse.json({ error: 'No fields to update' }, { status: 400 });
    }
    
    values.push(id);
    const sql = `UPDATE links SET ${updates.join(', ')} WHERE id = ?`;
    
    await query(sql, values);
    
    return NextResponse.json({ message: 'Link updated successfully' });
  } catch (error: any) {
    console.error('Error updating link:', error);
    return NextResponse.json({ error: 'Internal Server Error', details: error.message }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const resolvedParams = 'then' in params ? await params : params;
    const id = resolvedParams.id;
    
    await query('DELETE FROM links WHERE id = ?', [id]);
    return NextResponse.json({ message: 'Link deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting link:', error);
    return NextResponse.json({ error: 'Internal Server Error', details: error.message }, { status: 500 });
  }
}
