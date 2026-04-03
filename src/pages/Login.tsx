import React, { useState } from 'react';
import { signIn, signUp } from '../lib/auth';

export default function Login({ onLogin }: { onLogin: () => void }) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState(''); // 提示性消息（非错误）
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);

    try {
      if (mode === 'login') {
        await signIn(email, password);
        // signIn 成功 → onAuthStateChange 自动跳转
      } else {
        const result = await signUp(email, password);
        // 检查是否需要邮箱确认（Supabase 默认开启）
        if (result?.user && !result.session) {
          // session 为空 = 需要点邮件确认
          setInfo('✉️ 注册成功！请检查邮箱并点击确认链接，然后回来登录。');
          setLoading(false);
          return;
        }
        // session 存在 → onAuthStateChange 自动跳转
      }
      onLogin();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '操作失败，请重试';
      if (msg.includes('Invalid login credentials')) {
        setError('邮箱或密码错误，请重试');
      } else if (msg.includes('User already registered')) {
        setError('该邮箱已注册，请切换到「登录」模式');
      } else if (msg.includes('Password should be at least')) {
        setError('密码至少需要 6 位');
      } else if (msg.includes('email rate limit exceeded') || msg.includes('429') || msg.includes('rate limit')) {
        setError('注册次数过多，请稍等几分钟后重试，或换一个邮箱');
      } else if (msg.includes('Unable to validate email') || msg.includes('invalid')) {
        setError('请输入有效的邮箱地址');
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-primary-container/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="flex-1 flex flex-col items-center justify-center w-full max-w-md z-10">
        {/* Logo */}
        <div className="w-28 h-28 rounded-full border-4 border-primary-container p-2 neon-glow mb-6 flex items-center justify-center bg-surface-container">
          <span className="material-symbols-outlined text-[72px] text-primary-container">fitness_center</span>
        </div>

        <h1 className="text-4xl font-display font-black tracking-tight text-on-surface mb-1 text-center">
          IRON BEAST
        </h1>
        <p className="text-on-surface-variant text-sm tracking-[0.2em] uppercase mb-10 text-center font-display">
          Muscle Gain Protocol
        </p>

        {/* Auth Form */}
        <form onSubmit={handleSubmit} className="w-full space-y-4">
          {/* Login / Register Toggle */}
          <div className="flex p-1 bg-surface-container rounded-2xl">
            <button
              type="button"
              id="btn-mode-login"
              onClick={() => { setMode('login'); setError(''); }}
              className={`flex-1 py-2.5 text-sm font-bold uppercase tracking-widest rounded-xl transition-all duration-200 ${
                mode === 'login'
                  ? 'bg-primary-container text-on-primary-fixed shadow-lg'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              登录
            </button>
            <button
              type="button"
              id="btn-mode-register"
              onClick={() => { setMode('register'); setError(''); }}
              className={`flex-1 py-2.5 text-sm font-bold uppercase tracking-widest rounded-xl transition-all duration-200 ${
                mode === 'register'
                  ? 'bg-primary-container text-on-primary-fixed shadow-lg'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              注册
            </button>
          </div>

          {/* Email */}
          <div className="bg-surface-container rounded-2xl px-5 py-3 border border-outline-variant/20 focus-within:border-primary-container/60 transition-colors">
            <p className="text-[10px] text-on-surface-variant font-bold uppercase tracking-widest mb-1">
              邮箱 · EMAIL
            </p>
            <input
              id="input-email"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="your@email.com"
              required
              autoComplete="email"
              className="w-full bg-transparent text-on-surface font-bold text-base outline-none placeholder:text-on-surface-variant/30"
            />
          </div>

          {/* Password */}
          <div className="bg-surface-container rounded-2xl px-5 py-3 border border-outline-variant/20 focus-within:border-primary-container/60 transition-colors relative">
            <p className="text-[10px] text-on-surface-variant font-bold uppercase tracking-widest mb-1">
              密码 · PASSWORD
            </p>
            <input
              id="input-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder={mode === 'register' ? '至少 6 位' : '••••••••'}
              required
              minLength={6}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              className="w-full bg-transparent text-on-surface font-bold text-base outline-none placeholder:text-on-surface-variant/30 pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-5 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary-container transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">
                {showPassword ? 'visibility_off' : 'visibility'}
              </span>
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="flex items-center gap-2 bg-secondary/10 border border-secondary/30 rounded-xl px-4 py-3">
              <span className="material-symbols-outlined text-secondary text-[18px]">error</span>
              <p className="text-secondary text-sm font-bold">{error}</p>
            </div>
          )}

          {/* Info Message (e.g. email confirmation needed) */}
          {info && (
            <div className="flex items-start gap-2 bg-primary-container/10 border border-primary-container/30 rounded-xl px-4 py-3">
              <span className="material-symbols-outlined text-primary-container text-[18px] mt-0.5">mail</span>
              <p className="text-primary-container text-sm font-bold leading-relaxed">{info}</p>
            </div>
          )}

          {/* Submit Button */}
          <button
            id="btn-submit-auth"
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-gradient-to-br from-primary-container to-[#beee00] text-on-primary-fixed text-lg font-black font-display rounded-[24px] shadow-[0_12px_40px_rgba(202,253,0,0.25)] active:scale-[0.97] transition-all uppercase tracking-wide flex items-center justify-center gap-3 disabled:opacity-60 disabled:cursor-not-allowed mt-2"
          >
            {loading ? (
              <>
                <span className="material-symbols-outlined animate-spin">autorenew</span>
                <span>处理中...</span>
              </>
            ) : (
              <>
                <span>{mode === 'login' ? '进入训练营' : '创建账号'}</span>
                <span className="material-symbols-outlined font-bold">bolt</span>
              </>
            )}
          </button>
        </form>

        <p className="mt-6 text-xs text-on-surface-variant/50 text-center px-4">
          登录即代表您同意
          <span className="text-primary-container/80 underline underline-offset-2 cursor-pointer">用户协议</span>
          与
          <span className="text-primary-container/80 underline underline-offset-2 cursor-pointer">隐私政策</span>
        </p>
      </div>
    </div>
  );
}
