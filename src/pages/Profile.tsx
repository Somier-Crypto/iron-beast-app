import React, { useRef, useState } from 'react';
import { UserData } from '../App';
import ThemeToggle from '../components/ThemeToggle';

interface ProfileProps {
  userData: UserData;
  setUserData: React.Dispatch<React.SetStateAction<UserData>>;
  onLogout: () => void;
  toggleTheme?: () => void;
  isDarkMode?: boolean;
  userId?: string | null;
}

/**
 * 使用 Canvas 把图片压缩到 150×150px，转成 JPEG base64
 * 压缩后体积通常 < 20KB，可以直接存数据库
 */
function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const SIZE = 150;
        const canvas = document.createElement('canvas');
        canvas.width = SIZE;
        canvas.height = SIZE;
        const ctx = canvas.getContext('2d');
        if (!ctx) { reject(new Error('Canvas not supported')); return; }

        // 居中裁切为正方形
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, SIZE, SIZE);

        resolve(canvas.toDataURL('image/jpeg', 0.75));
      };
      img.onerror = reject;
      img.src = e.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function Profile({ userData, setUserData, onLogout }: ProfileProps) {
  const { weight, height, age, gender, avatarUrl } = userData;
  const numWeight = weight === '' ? 0 : weight;
  const numHeight = height === '' ? 0 : height;
  const numAge = age === '' ? 0 : age;
  const bmi = numHeight > 0 ? numWeight / ((numHeight / 100) * (numHeight / 100)) : 0;

  // 瘦体重计算
  const bodyFatPercentage = gender === 'male'
    ? (1.2 * bmi) + (0.23 * numAge) - 16.2
    : (1.2 * bmi) + (0.23 * numAge) - 5.4;
  const leanBodyMass = numWeight * (1 - (Math.max(5, Math.min(50, bodyFatPercentage)) / 100));

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingAvatar(true);
    try {
      // 在浏览器内压缩图片 → 150×150 JPEG (~15KB base64)
      const compressed = await compressImage(file);
      // 直接更新状态，App.tsx 的自动保存会同步到数据库
      setUserData(prev => ({ ...prev, avatarUrl: compressed }));
    } catch (err) {
      console.error('图片压缩失败:', err);
    } finally {
      setUploadingAvatar(false);
      // 清空 input value，允许重复选同一张图
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  let bmiColor = 'text-primary-container border-primary-container';
  if (bmi < 18.5) {
    bmiColor = 'text-blue-400 border-blue-400';
  } else if (bmi >= 24 && bmi < 28) {
    bmiColor = 'text-yellow-400 border-yellow-400';
  } else if (bmi >= 28) {
    bmiColor = 'text-red-400 border-red-400';
  }

  return (
    <div className="pt-16 px-5 max-w-md mx-auto space-y-8">
      {/* Header */}
      <header className="fixed top-0 left-0 w-full z-50 h-16 bg-background flex items-center justify-between px-6">
        <div className="flex items-center gap-4 max-w-md mx-auto w-full justify-center relative">
          <h1 className="font-display font-bold text-xl text-primary-container uppercase tracking-widest">PROFILE</h1>
          <div className="absolute right-0 flex items-center gap-2">
            <ThemeToggle />
            <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-highest transition-colors active:scale-95">
              <span className="material-symbols-outlined text-primary-container">settings</span>
            </button>
          </div>
        </div>
      </header>

      {/* Avatar & Info */}
      <section className="flex flex-col items-center pt-8">
        <div className="relative">
          <div
            className="w-32 h-32 rounded-full border-4 border-primary-container p-1 neon-glow cursor-pointer group relative"
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="w-full h-full rounded-full overflow-hidden relative bg-surface-container-highest">
              {/* 上传中：显示旋转遮罩 */}
              {uploadingAvatar && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 z-10 gap-1">
                  <span className="material-symbols-outlined text-primary-container animate-spin text-3xl">autorenew</span>
                  <span className="text-[9px] text-primary-container font-bold">压缩中</span>
                </div>
              )}
              <img
                src={avatarUrl || 'https://api.dicebear.com/7.x/avataaars/svg?seed=IronBeast&backgroundColor=0e0e0e'}
                alt="Avatar"
                className="w-full h-full object-cover transition-opacity group-hover:opacity-40"
              />
              {/* 悬停：显示相机图标 */}
              {!uploadingAvatar && (
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                  <span className="material-symbols-outlined text-white text-3xl drop-shadow-md">photo_camera</span>
                </div>
              )}
            </div>
          </div>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageUpload}
            accept="image/*"
            className="hidden"
          />

          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-primary-container text-on-primary-fixed text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider pointer-events-none">
            PRO
          </div>
        </div>

        <h2 className="mt-6 text-3xl font-display font-black tracking-tight">IRON BEAST</h2>
        <p className="text-on-surface-variant text-xs tracking-[0.2em] uppercase mt-1">Muscle Gain Protocol</p>
      </section>

      {/* Stats Cards */}
      <section className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          {/* Weight */}
          <div className="bg-surface-container p-6 rounded-[24px] relative overflow-hidden">
            <div className="absolute right-0 bottom-0 opacity-[0.03] pointer-events-none">
              <span className="font-display font-black text-7xl leading-none tracking-tighter">WT</span>
            </div>
            <p className="text-on-surface-variant text-[10px] font-bold uppercase tracking-widest mb-2">体重 / WEIGHT</p>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-display font-bold">{numWeight.toFixed(1)}</span>
              <span className="text-on-surface-variant text-sm font-bold">KG</span>
            </div>
          </div>

          {/* LBM */}
          <div className="bg-surface-container p-6 rounded-[24px] relative overflow-hidden">
            <div className="absolute right-0 bottom-0 opacity-[0.03] pointer-events-none">
              <span className="font-display font-black text-7xl leading-none tracking-tighter">LBM</span>
            </div>
            <p className="text-on-surface-variant text-[10px] font-bold uppercase tracking-widest mb-2">瘦体重 / LBM</p>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-display font-bold">{leanBodyMass.toFixed(1)}</span>
              <span className="text-on-surface-variant text-sm font-bold">KG</span>
            </div>
          </div>
        </div>

        {/* Logout Button */}
        <button
          onClick={onLogout}
          className="w-full bg-surface-container p-6 rounded-[24px] text-left hover:bg-surface-container-highest transition-colors active:scale-[0.98] group"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-on-surface-variant text-[10px] font-bold uppercase tracking-widest mb-2 group-hover:text-primary-container transition-colors">LOGOUT</p>
              <span className="text-2xl font-display font-bold text-secondary">退出登录</span>
            </div>
            <span className="material-symbols-outlined text-on-surface-variant group-hover:text-primary-container transition-colors text-3xl">logout</span>
          </div>
        </button>
      </section>
    </div>
  );
}
