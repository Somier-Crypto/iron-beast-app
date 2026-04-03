import React from 'react';

interface BottomNavProps {
  currentTab: 'home' | 'profile' | 'data-entry';
  onChange: (tab: 'home' | 'profile') => void;
}

export default function BottomNav({ currentTab, onChange }: BottomNavProps) {
  return (
    <nav className="fixed bottom-0 w-full z-50 pb-safe rounded-t-[2.5rem] bg-background/80 backdrop-blur-xl border-t border-primary-container/10 shadow-[0_-8px_30px_rgba(0,0,0,0.05)]">
      <div className="flex justify-around items-center px-4 py-3 w-full max-w-md mx-auto">
        <button 
          onClick={() => onChange('home')}
          className={`flex flex-col items-center justify-center rounded-full px-5 py-2 transition-all duration-200 ease-out ${
            currentTab === 'home' 
              ? 'bg-primary-container text-on-primary-fixed scale-110' 
              : 'text-on-surface-variant hover:text-primary-container active:scale-90'
          }`}
        >
          <span className="material-symbols-outlined" style={{ fontVariationSettings: currentTab === 'home' ? '"FILL" 1' : '"FILL" 0' }}>speed</span>
          <span className="font-display text-[10px] font-bold uppercase tracking-tighter mt-1">数据中心</span>
        </button>
        
        <button 
          onClick={() => onChange('profile')}
          className={`flex flex-col items-center justify-center rounded-full px-5 py-2 transition-all duration-200 ease-out ${
            currentTab === 'profile' 
              ? 'bg-primary-container text-on-primary-fixed scale-110' 
              : 'text-on-surface-variant hover:text-primary-container active:scale-90'
          }`}
        >
          <span className="material-symbols-outlined" style={{ fontVariationSettings: currentTab === 'profile' ? '"FILL" 1' : '"FILL" 0' }}>person</span>
          <span className="font-display text-[10px] font-bold uppercase tracking-tighter mt-1">用户中心</span>
        </button>
      </div>
    </nav>
  );
}
