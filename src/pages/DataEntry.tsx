import React, { useState, useRef, useEffect } from 'react';
import { UserData } from '../App';

export default function DataEntry({ 
  userData, 
  setUserData, 
  onComplete, 
  onBack 
}: { 
  userData: UserData, 
  setUserData: (data: UserData) => void, 
  onComplete: () => void, 
  onBack: () => void 
}) {
  const { gender, height, weight, age } = userData;
  const setGender = (g: 'male' | 'female') => setUserData({ ...userData, gender: g });
  const setHeight = (h: number | '') => setUserData({ ...userData, height: h });
  const setWeight = (w: number | '') => setUserData({ ...userData, weight: w });
  const setAge = (a: number | '') => setUserData({ ...userData, age: a });

  const [activeTab, setActiveTab] = useState<'height' | 'weight' | 'age'>('height');
  
  const [inputValue, setInputValue] = useState<string>('');

  const rulerRef = useRef<HTMLDivElement>(null);
  const isProgrammaticScroll = useRef(false);
  const scrollTimeout = useRef<NodeJS.Timeout | null>(null);

  // Drag to scroll state
  const isDragging = useRef(false);
  const startX = useRef(0);
  const scrollLeftRef = useRef(0);

  const getTabConfig = (tab: string) => {
    switch (tab) {
      case 'height': return { min: 100, max: 250, step: 0.5, ticks: 150 };
      case 'weight': return { min: 30, max: 200, step: 0.5, ticks: 170 };
      case 'age': return { min: 10, max: 100, step: 1, ticks: 90 };
      default: return { min: 0, max: 100, step: 1, ticks: 100 };
    }
  };

  const currentValue = activeTab === 'height' ? height : activeTab === 'weight' ? weight : age;
  const currentUnit = activeTab === 'height' ? 'cm' : activeTab === 'weight' ? 'kg' : 'yr';

  useEffect(() => {
    setInputValue('');
  }, [activeTab]);

  useEffect(() => {
    if (rulerRef.current && inputValue === '' && currentValue !== '') {
      const { min } = getTabConfig(activeTab);
      const targetScroll = (currentValue - min) * 14;
      
      isProgrammaticScroll.current = true;
      rulerRef.current.scrollLeft = targetScroll;
      
      setTimeout(() => {
        isProgrammaticScroll.current = false;
      }, 50);
    }
  }, [currentValue, activeTab, inputValue]);

  const handleScroll = () => {
    if (!rulerRef.current || isProgrammaticScroll.current) return;
    
    const { min, step } = getTabConfig(activeTab);
    const scrollLeft = rulerRef.current.scrollLeft;
    let val = min + scrollLeft / 14;
    val = Math.round(val / step) * step;
    
    if (activeTab === 'height') setHeight(val);
    else if (activeTab === 'weight') setWeight(val);
    else setAge(val);

    if (scrollTimeout.current) clearTimeout(scrollTimeout.current);
    scrollTimeout.current = setTimeout(() => {
      if (rulerRef.current && !isDragging.current) {
        isProgrammaticScroll.current = true;
        rulerRef.current.scrollTo({
          left: (val - min) * 14,
          behavior: 'smooth'
        });
        setTimeout(() => {
          isProgrammaticScroll.current = false;
        }, 300);
      }
    }, 150);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    isDragging.current = true;
    if (rulerRef.current) {
      startX.current = e.pageX - rulerRef.current.offsetLeft;
      scrollLeftRef.current = rulerRef.current.scrollLeft;
    }
  };

  const handleMouseLeave = () => {
    isDragging.current = false;
  };

  const handleMouseUp = () => {
    isDragging.current = false;
    // Trigger snap when mouse is released
    if (rulerRef.current) {
      const { min, step } = getTabConfig(activeTab);
      const scrollLeft = rulerRef.current.scrollLeft;
      let val = min + scrollLeft / 14;
      val = Math.round(val / step) * step;
      
      isProgrammaticScroll.current = true;
      rulerRef.current.scrollTo({
        left: (val - min) * 14,
        behavior: 'smooth'
      });
      setTimeout(() => {
        isProgrammaticScroll.current = false;
      }, 300);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current || !rulerRef.current) return;
    e.preventDefault();
    const x = e.pageX - rulerRef.current.offsetLeft;
    const walk = (x - startX.current) * 1.5;
    rulerRef.current.scrollLeft = scrollLeftRef.current - walk;
  };

  const adjustValue = (deltaMultiplier: number) => {
    const { min, max, step } = getTabConfig(activeTab);
    const delta = step * deltaMultiplier;
    const numCurrent = currentValue === '' ? min : currentValue;
    let newVal = numCurrent + delta;
    newVal = Math.max(min, Math.min(max, newVal));
    
    if (activeTab === 'height') setHeight(newVal);
    else if (activeTab === 'weight') setWeight(newVal);
    else setAge(newVal);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
  };

  const handleInputBlur = () => {
    if (inputValue === '') {
      if (activeTab === 'height') setHeight('');
      else if (activeTab === 'weight') setWeight('');
      else setAge('');
      return;
    }
    let val = parseFloat(inputValue);
    if (isNaN(val)) {
      setInputValue('');
      return;
    }
    
    const { min, max, step } = getTabConfig(activeTab);
    val = Math.max(min, Math.min(max, val));
    val = Math.round(val / step) * step;
    
    if (activeTab === 'height') setHeight(val);
    else if (activeTab === 'weight') setWeight(val);
    else setAge(val);
    
    setInputValue('');
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden flex flex-col">
      <div className="absolute inset-0 pointer-events-none opacity-20" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M10 50 Q 25 20 50 50 T 90 50' fill='none' stroke='%23cafd00' stroke-width='0.5' opacity='0.5'/%3E%3C/svg%3E")`,
        backgroundSize: '300px 300px'
      }}></div>
      
      <header className="w-full z-50 h-16 flex items-center justify-between px-6 bg-background/80 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-highest transition-colors active:scale-95">
            <span className="material-symbols-outlined text-on-surface-variant">arrow_back</span>
          </button>
        </div>
        <h1 className="text-xl font-bold text-primary-container uppercase tracking-widest font-display">肌能计算器</h1>
        <div className="w-10"></div>
      </header>

      <main className="flex-1 px-6 max-w-md mx-auto w-full pb-36 z-10">
        <section className="mb-10 mt-4">
          <h2 className="text-4xl font-display font-bold tracking-tight text-on-surface mb-2 leading-tight">数据录入</h2>
          <p className="text-on-surface-variant text-base opacity-80">运动员核心生理指标监控</p>
        </section>

        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={() => setGender('male')}
              className={`group flex items-center gap-4 p-6 rounded-[24px] border transition-all active:scale-[0.98] ${
                gender === 'male' ? 'bg-surface-container border-primary-container' : 'bg-surface-container border-outline-variant/30 hover:border-primary-container/50'
              }`}
            >
              <div className={`w-12 h-12 flex items-center justify-center rounded-full transition-colors ${
                gender === 'male' ? 'bg-primary-container text-background' : 'bg-surface-variant text-on-surface'
              }`}>
                <span className="material-symbols-outlined text-2xl font-bold" style={{ fontVariationSettings: '"FILL" 1' }}>male</span>
              </div>
              <span className="font-display font-bold text-lg tracking-wider">MALE</span>
            </button>
            
            <button 
              onClick={() => setGender('female')}
              className={`group flex items-center gap-4 p-6 rounded-[24px] border transition-all active:scale-[0.98] ${
                gender === 'female' ? 'bg-surface-container border-primary-container' : 'bg-surface-container border-outline-variant/30 hover:border-primary-container/50'
              }`}
            >
              <div className={`w-12 h-12 flex items-center justify-center rounded-full transition-colors ${
                gender === 'female' ? 'bg-primary-container text-background' : 'bg-surface-variant text-on-surface'
              }`}>
                <span className="material-symbols-outlined text-2xl font-bold" style={{ fontVariationSettings: '"FILL" 1' }}>female</span>
              </div>
              <span className="font-display font-bold text-lg tracking-wider">FEMALE</span>
            </button>
          </div>

          <div className="bg-surface-container rounded-[32px] overflow-hidden border border-outline-variant/20 shadow-2xl">
            <div className="grid grid-cols-3 divide-x divide-outline-variant/20 bg-surface-variant/30 py-6 border-b border-outline-variant/20">
              <div className="flex flex-col items-center justify-center space-y-1 cursor-pointer" onClick={() => setActiveTab('height')}>
                <span className={`text-[10px] uppercase font-bold tracking-[0.2em] ${activeTab === 'height' ? 'text-primary-container' : 'text-on-surface-variant'}`}>Height</span>
                <div className="flex items-baseline gap-1">
                  <span className={`text-2xl font-display font-black ${activeTab === 'height' ? 'text-primary-container' : 'text-on-surface'}`}>{height === '' ? '--' : height}</span>
                  <span className="text-[10px] font-bold text-on-surface-variant">cm</span>
                </div>
              </div>
              <div className="flex flex-col items-center justify-center space-y-1 cursor-pointer" onClick={() => setActiveTab('weight')}>
                <span className={`text-[10px] uppercase font-bold tracking-[0.2em] ${activeTab === 'weight' ? 'text-primary-container' : 'text-on-surface-variant'}`}>Weight</span>
                <div className="flex items-baseline gap-1">
                  <span className={`text-2xl font-display font-black ${activeTab === 'weight' ? 'text-primary-container' : 'text-on-surface'}`}>{weight === '' ? '--' : weight}</span>
                  <span className="text-[10px] font-bold text-on-surface-variant">kg</span>
                </div>
              </div>
              <div className="flex flex-col items-center justify-center space-y-1 cursor-pointer" onClick={() => setActiveTab('age')}>
                <span className={`text-[10px] uppercase font-bold tracking-[0.2em] ${activeTab === 'age' ? 'text-primary-container' : 'text-on-surface-variant'}`}>Age</span>
                <div className="flex items-baseline gap-1">
                  <span className={`text-2xl font-display font-black ${activeTab === 'age' ? 'text-primary-container' : 'text-on-surface'}`}>{age === '' ? '--' : age}</span>
                  <span className="text-[10px] font-bold text-on-surface-variant">yr</span>
                </div>
              </div>
            </div>

            <div className="p-8">
              <div className="flex p-1 bg-background rounded-xl mb-10">
                <button 
                  onClick={() => setActiveTab('height')}
                  className={`flex-1 py-2 text-xs font-bold uppercase tracking-widest transition-all rounded-lg ${activeTab === 'height' ? 'bg-surface-variant/50 text-primary-container' : 'text-on-surface-variant hover:text-on-surface'}`}
                >身高</button>
                <button 
                  onClick={() => setActiveTab('weight')}
                  className={`flex-1 py-2 text-xs font-bold uppercase tracking-widest transition-all rounded-lg ${activeTab === 'weight' ? 'bg-surface-variant/50 text-primary-container' : 'text-on-surface-variant hover:text-on-surface'}`}
                >体重</button>
                <button 
                  onClick={() => setActiveTab('age')}
                  className={`flex-1 py-2 text-xs font-bold uppercase tracking-widest transition-all rounded-lg ${activeTab === 'age' ? 'bg-surface-variant/50 text-primary-container' : 'text-on-surface-variant hover:text-on-surface'}`}
                >年龄</button>
              </div>

              <div className="relative py-4">
                <div className="flex justify-center mb-8">
                  <div className="flex items-baseline gap-3">
                    <input
                      type="number"
                      value={inputValue !== '' ? inputValue : currentValue}
                      onChange={handleInputChange}
                      onBlur={handleInputBlur}
                      onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }}
                      className="text-7xl font-display font-black text-primary-container drop-shadow-[0_0_20px_rgba(202,253,0,0.2)] bg-transparent border-none outline-none text-center w-48 p-0 m-0 hide-spin-button"
                      step={getTabConfig(activeTab).step}
                    />
                    <span className="text-xl font-bold text-on-surface-variant uppercase">{currentUnit}</span>
                  </div>
                </div>

                <div className="relative h-20 flex items-center">
                  <div className="absolute left-1/2 bottom-0 -translate-x-1/2 w-1 h-12 bg-primary-container rounded-full z-10 shadow-[0_0_15px_rgba(202,253,0,0.6)]"></div>
                  <div 
                    ref={rulerRef}
                    onScroll={handleScroll}
                    onMouseDown={handleMouseDown}
                    onMouseLeave={handleMouseLeave}
                    onMouseUp={handleMouseUp}
                    onMouseMove={handleMouseMove}
                    className="w-full h-full overflow-x-auto hide-scrollbar cursor-grab active:cursor-grabbing"
                    style={{ maskImage: 'linear-gradient(to right, transparent, black 15%, black 85%, transparent)', WebkitMaskImage: 'linear-gradient(to right, transparent, black 15%, black 85%, transparent)' }}
                  >
                    <div className="flex items-end pb-3 min-w-max" style={{ paddingLeft: '50%', paddingRight: '50%' }}>
                      {Array.from({ length: getTabConfig(activeTab).ticks + 1 }).map((_, i) => {
                        const val = getTabConfig(activeTab).min + i;
                        const isMajor = val % 10 === 0;
                        const isMedium = val % 5 === 0;
                        return (
                          <div key={i} className={`w-[2px] rounded-[1px] mr-[12px] shrink-0 ${isMajor ? 'h-8 bg-[#767575]' : isMedium ? 'h-6 bg-[#565555]' : 'h-4 bg-[#484847]'}`}></div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex justify-between items-center px-4">
                <span className="text-[10px] font-bold text-on-surface-variant/40 tracking-widest uppercase">精准调节</span>
                <div className="flex gap-4">
                  <button onClick={() => adjustValue(-1)} className="w-10 h-10 rounded-full border border-outline-variant/30 flex items-center justify-center active:scale-90 transition-transform hover:bg-surface-variant">
                    <span className="material-symbols-outlined text-sm">remove</span>
                  </button>
                  <button onClick={() => adjustValue(1)} className="w-10 h-10 rounded-full border border-outline-variant/30 flex items-center justify-center active:scale-90 transition-transform hover:bg-surface-variant">
                    <span className="material-symbols-outlined text-sm">add</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="fixed bottom-0 left-0 w-full px-6 pb-10 pt-8 bg-gradient-to-t from-background via-background/95 to-transparent z-40">
        <div className="max-w-md mx-auto">
          <button 
            onClick={onComplete}
            className="w-full py-5 bg-gradient-to-br from-primary-container to-[#beee00] text-background text-lg font-black font-display rounded-[24px] shadow-[0_12px_40px_rgba(202,253,0,0.25)] active:scale-[0.97] transition-all uppercase tracking-wide flex items-center justify-center gap-3"
          >
            <span>生成我的增肌方案</span>
            <span className="material-symbols-outlined font-bold">bolt</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
