import { NextRequest, NextResponse } from 'next/server';
import { supabaseServer } from '../../../../lib/supabase';

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    
    if (!id) {
      return NextResponse.json({ error: 'Missing dish ID' }, { status: 400 });
    }
    
    const body = await request.json();
    
    const { data: dish, error } = await supabaseServer
      .from('dishes')
      .update(body)
      .eq('dish_id', id)
      .select()
      .single();
    
    if (error) {
      throw error;
    }
    
    return NextResponse.json(dish, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    
    if (!id) {
      return NextResponse.json({ error: 'Missing dish ID' }, { status: 400 });
    }
    
    const { error } = await supabaseServer
      .from('dishes')
      .delete()
      .eq('dish_id', id);
    
    if (error) {
      throw error;
    }
    
    return NextResponse.json({ message: 'Dish deleted successfully' }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
