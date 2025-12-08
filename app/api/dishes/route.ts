import { NextRequest, NextResponse } from 'next/server';
import { supabaseServer } from '../../../lib/supabase';

export async function GET(request: NextRequest) {
  try {
    // 从查询参数获取筛选标签
    const tags = request.nextUrl.searchParams.getAll('tags');
    
    let query = supabaseServer.from('dishes').select('*').order('creation_date', { ascending: false });
    
    // 如果有筛选标签，添加筛选条件
    if (tags.length > 0) {
      query = query.contains('tags', tags);
    }
    
    const { data: dishes, error } = await query;
    
    if (error) {
      throw error;
    }
    
    return NextResponse.json(dishes, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const { data: dish, error } = await supabaseServer
      .from('dishes')
      .insert([body])
      .select()
      .single();
    
    if (error) {
      throw error;
    }
    
    return NextResponse.json(dish, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const id = url.pathname.split('/').pop();
    
    if (!id) {
      return NextResponse.json({ error: 'Missing dish ID' }, { status: 400 });
    }
    
    const body = await request.json();
    
    const { data: dish, error } = await supabaseServer
      .from('dishes')
      .update(body)
      .eq('id', id)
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

export async function DELETE(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const id = url.pathname.split('/').pop();
    
    if (!id) {
      return NextResponse.json({ error: 'Missing dish ID' }, { status: 400 });
    }
    
    const { error } = await supabaseServer
      .from('dishes')
      .delete()
      .eq('id', id);
    
    if (error) {
      throw error;
    }
    
    return NextResponse.json({ message: 'Dish deleted successfully' }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
