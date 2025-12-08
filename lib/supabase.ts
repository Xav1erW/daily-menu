import { createClient } from '@supabase/supabase-js';

// 公共 Supabase URL
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://default-url.supabase.co';

/**
 * 前端客户端 - 用于身份认证和客户端侧操作
 * 使用 ANON_KEY，有严格的 RLS 限制
 */
export const supabase = createClient(
  supabaseUrl,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'default-anon-key'
);

/**
 * 后端客户端 - 用于服务端 API 路由
 * 使用 SERVICE_ROLE_KEY，具有管理员权限，不受 RLS 限制
 * 仅在服务端使用，不要暴露给客户端
 */
export const supabaseServer = createClient(
  supabaseUrl,
  process.env.SUPABASE_SERVICE_ROLE_KEY || 'default-service-role-key'
);
