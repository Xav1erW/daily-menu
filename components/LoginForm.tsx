'use client';

import { Auth } from '@supabase/auth-ui-react';
import { supabase } from '../lib/supabase';

interface LoginFormProps {
  onLoginSuccess?: () => void;
}

export function LoginForm({ onLoginSuccess }: LoginFormProps) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">今天吃什么？</h1>
          <p className="text-gray-500">极简记录，快乐随机，拒绝纠结。</p>
        </div>
        
        <Auth
          supabaseClient={supabase}
          appearance={{
            className: {
              container: 'space-y-6',
              button: 'w-full px-4 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors font-medium text-lg',
              input: 'w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-colors',
              label: 'block text-sm font-medium text-gray-700 mb-1',
              divider: 'flex items-center my-6',
              dividerText: 'text-gray-500 text-sm',
              link: 'text-orange-500 hover:text-orange-700 transition-colors',
              message: 'text-sm',
              messageError: 'text-red-500',
              messageSuccess: 'text-green-500',
            },
            variables: {
              borderRadius: '0.5rem',
              colors: {
                brand: '#f97316',
                brandAccent: '#ea580c',
                brandButtonText: 'white',
                brandBorder: '#f97316',
                inputBackground: 'white',
                inputBorder: '#e5e7eb',
                inputBorderHover: '#d1d5db',
                inputBorderFocus: '#f97316',
              },
            },
          }}
          theme="light"
          providers={[]}
          view="sign_in"
          showLinks={false}
          redirectTo={`${window.location.origin}/`}
          onAuthStateChange={(event, session) => {
            if (event === 'SIGNED_IN' && session) {
              if (onLoginSuccess) {
                onLoginSuccess();
              }
            }
          }}
          localization={{ 
            variables: {
              sign_in: {
                email_label: '邮箱',
                password_label: '密码',
                button_label: '登录',
                forgot_password_link: '忘记密码？',
              }
            }
          }}
        />
      </div>
    </div>
  );
}
