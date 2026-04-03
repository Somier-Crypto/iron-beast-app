import { useState, useEffect, useRef } from 'react';
import Home from './pages/Home';
import Profile from './pages/Profile';
import DataEntry from './pages/DataEntry';
import Login from './pages/Login';
import BottomNav from './components/BottomNav';
import { supabase } from './lib/supabase';
import { loadProfile, saveProfile } from './lib/profile';
import { signOut } from './lib/auth';

export interface UserData {
  gender: 'male' | 'female';
  age: number | '';
  height: number | '';
  weight: number | '';
  activityFactor: number;
  avatarUrl?: string;
}

const defaultUserData: UserData = {
  gender: 'male',
  age: 25,
  height: 175,
  weight: 65.4,
  activityFactor: 1.55,
};

export default function App() {
  const [currentTab, setCurrentTab] = useState<'login' | 'home' | 'profile' | 'data-entry'>('login');
  const [userData, setUserData] = useState<UserData>(defaultUserData);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // 用于防抖自动保存的计时器
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ──────────────────────────────────────────────
  // 主题切换
  // ──────────────────────────────────────────────
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.remove('light');
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    }
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  // ──────────────────────────────────────────────
  // Supabase 认证状态管理（核心）
  // ──────────────────────────────────────────────
  useEffect(() => {
    // 1. 检查页面加载时是否已有登录会话
    const initAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        await handleUserSession(session.user.id);
      }
      setIsLoading(false);
    };

    initAuth();

    // 2. 监听认证状态变化（登录/注销）
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session) {
          await handleUserSession(session.user.id);
        } else if (event === 'SIGNED_OUT') {
          setUserId(null);
          setUserData(defaultUserData);
          setCurrentTab('login');
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  /** 用户登录后：加载档案，决定跳转到哪个页面 */
  const handleUserSession = async (uid: string) => {
    setUserId(uid);
    const profile = await loadProfile(uid);
    if (profile) {
      setUserData(profile);
      setCurrentTab('home');
    } else {
      // 新用户，引导填写数据
      setCurrentTab('data-entry');
    }
  };

  // ──────────────────────────────────────────────
  // 用户数据变更时，防抖自动保存到 Supabase
  // ──────────────────────────────────────────────
  useEffect(() => {
    if (!userId) return;

    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(async () => {
      try {
        await saveProfile(userId, userData);
      } catch (err) {
        console.error('自动保存失败:', err);
      }
    }, 1200); // 1.2 秒防抖

    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [userData, userId]);

  // ──────────────────────────────────────────────
  // 登出
  // ──────────────────────────────────────────────
  const handleLogout = async () => {
    await signOut();
    // onAuthStateChange 会监听到 SIGNED_OUT 并重置状态
  };

  // ──────────────────────────────────────────────
  // 全局加载屏（首次校验 Session 时显示）
  // ──────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-6">
        {/* 背景光晕 */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[400px] h-[400px] bg-primary-container/10 rounded-full blur-[100px] pointer-events-none" />
        {/* Logo */}
        <div className="w-24 h-24 rounded-full border-4 border-primary-container p-2 neon-glow flex items-center justify-center bg-surface-container">
          <span className="material-symbols-outlined text-[60px] text-primary-container">fitness_center</span>
        </div>
        <div className="text-center">
          <h1 className="text-2xl font-display font-black text-on-surface tracking-widest mb-1">IRON BEAST</h1>
          <div className="flex items-center justify-center gap-2 text-on-surface-variant text-xs">
            <span className="material-symbols-outlined text-primary-container text-sm animate-spin">autorenew</span>
            <span>正在连接训练营...</span>
          </div>
        </div>
      </div>
    );
  }

  // ──────────────────────────────────────────────
  // 主界面渲染
  // ──────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-background text-on-surface pb-24 transition-colors duration-300">
      {currentTab === 'login' && (
        <Login onLogin={() => {/* 由 onAuthStateChange 自动处理跳转 */}} />
      )}
      {currentTab === 'home' && (
        <Home
          onNavigate={setCurrentTab}
          userData={userData}
          toggleTheme={toggleTheme}
          isDarkMode={isDarkMode}
        />
      )}
      {currentTab === 'profile' && (
        <Profile
          userData={userData}
          setUserData={setUserData}
          onLogout={handleLogout}
          toggleTheme={toggleTheme}
          isDarkMode={isDarkMode}
          userId={userId}
        />
      )}
      {currentTab === 'data-entry' && (
        <DataEntry
          userData={userData}
          setUserData={setUserData}
          onComplete={() => setCurrentTab('home')}
          onBack={() => setCurrentTab('home')}
        />
      )}

      {currentTab !== 'data-entry' && currentTab !== 'login' && (
        <BottomNav currentTab={currentTab} onChange={setCurrentTab} />
      )}
    </div>
  );
}
