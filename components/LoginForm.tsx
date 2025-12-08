'use client';

import { Auth } from '@supabase/auth-ui-react';
import { supabase } from '../lib/supabase';

import { ThemeSupa } from '@supabase/auth-ui-shared';

// 假设你有 icons，这里用文字或 emoji 代替，或者你可以用 lucide-react 的 <Utensils />
const LogoIcon = () => (
  <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner text-3xl">
    🍱
  </div>
);

interface LoginFormProps {
  onLoginSuccess?: () => void;
}

export function LoginForm({ onLoginSuccess }: LoginFormProps) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-orange-50/80 relative overflow-hidden">
      
      {/* 2. 装饰性背景光斑 (Blobs) - 增加氛围感而不改变主题色 */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-orange-200/50 rounded-full mix-blend-multiply filter blur-3xl animate-blob"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-yellow-200/50 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000"></div>
      <div className="absolute bottom-[20%] left-[20%] w-72 h-72 bg-orange-100/40 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-4000"></div>
      <div className="absolute bottom-[80%] left-[60%] w-72 h-72 bg-yellow-100/50 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-4000"></div>

      {/* 3. 主卡片：增加 backdrop-blur (毛玻璃) 和更细腻的阴影 */}
      <div className="w-full max-w-md relative z-10 m-4">
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-8 border border-white/50 animate-fadeIn">
          
          <div className="text-center mb-10 animate-slideUp">
            <LogoIcon />
            <h1 className="text-3xl font-extrabold text-gray-800 mb-2 tracking-tight">
              今天<span className="text-orange-500">吃什么？</span>
            </h1>
            <p className="text-gray-500 text-sm font-medium tracking-wide">
              极简记录 · 快乐随机 · 拒绝纠结
            </p>
          </div>
          
          <div className="animate-slideUp-1">
            <Auth
              supabaseClient={supabase}
              providers={[]} // 如果你有 provider (如 Google)，这里填入
              showLinks={false} // 是否显示 "忘记密码" 等链接，按需开启
              appearance={{
                theme: ThemeSupa,
                variables: {
                  default: {
                    colors: {
                      brand: '#f97316', // orange-500
                      brandAccent: '#ea580c', // orange-600
                    },
                  },
                },
                className: {
                  container: 'space-y-5',
                  button: 'w-full px-4 py-3.5 bg-gradient-to-r from-orange-400 to-orange-600 text-white rounded-2xl hover:from-orange-500 hover:to-orange-700 transition-all duration-300 font-bold text-base shadow-lg shadow-orange-200 hover:shadow-orange-300 transform hover:-translate-y-0.5 active:scale-95',
                  input: 'w-full px-5 py-3.5 bg-orange-50/50 border border-orange-100 rounded-2xl focus:ring-4 focus:ring-orange-100 focus:border-orange-400 transition-all duration-300 text-gray-700 placeholder-gray-400 outline-none',
                  label: 'block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 ml-1',
                  divider: 'hidden',
                  message: 'text-sm text-red-500 mt-2 text-center bg-red-50 py-2 rounded-lg',
                },
              }}
              view="sign_in"
              localization={{
                variables: {
                  sign_in: {
                    email_label: '邮箱',
                    password_label: '密码',
                    button_label: '开始干饭', // 改个有趣的按钮文案
                    loading_button_label: '准备碗筷中...',
                    email_input_placeholder: '输入你的邮箱',
                    password_input_placeholder: '输入你的密码',
                  },
                },
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
