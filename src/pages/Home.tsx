import React, { useState, useEffect } from 'react';
import { UserData } from '../App';
import ThemeToggle from '../components/ThemeToggle';

export default function Home({ onNavigate, userData }: { onNavigate: (tab: 'data-entry') => void, userData: UserData }) {
  const { gender, age, height, weight, activityFactor } = userData;

  // 2. Derived State / Real-time calculation
  const numWeight = weight === '' ? 0 : weight;
  const numHeight = height === '' ? 0 : height;
  const numAge = age === '' ? 0 : age;

  const bmi = numHeight > 0 ? numWeight / ((numHeight / 100) * (numHeight / 100)) : 0;
  
  const bmr = gender === 'male' 
    ? (10 * numWeight) + (6.25 * numHeight) - (5 * numAge) + 5
    : (10 * numWeight) + (6.25 * numHeight) - (5 * numAge) - 161;

  const recommendedTDEE = Math.round(bmr * activityFactor + 300);
  const recommendedProtein = Math.round(numWeight * 2);
  const recommendedFat = Math.round(numWeight * 1);
  const recommendedCarbs = Math.round((recommendedTDEE - (recommendedProtein * 4) - (recommendedFat * 9)) / 4);

  // 3. Core linkage: TDEE display and adjustment
  const [macroMethod, setMacroMethod] = useState<'anchored' | 'percentage'>('percentage');
  const [tdee, setTdee] = useState<number | ''>(recommendedTDEE);
  const [protein, setProtein] = useState<number | ''>(recommendedProtein);
  const [fat, setFat] = useState<number | ''>(recommendedFat);
  const [carbs, setCarbs] = useState<number | ''>(recommendedCarbs);

  const [showInfoModal, setShowInfoModal] = useState(false);
  const [showAlgorithmModal, setShowAlgorithmModal] = useState(false);
  const [showBmiDetails, setShowBmiDetails] = useState(false);
  const [showLbmDetails, setShowLbmDetails] = useState(false);

  useEffect(() => {
    setTdee(recommendedTDEE);
    if (macroMethod === 'anchored') {
      setProtein(recommendedProtein);
      setFat(recommendedFat);
      setCarbs(recommendedCarbs);
    } else {
      setCarbs(Math.round((recommendedTDEE * 0.5) / 4));
      setProtein(Math.round((recommendedTDEE * 0.3) / 4));
      setFat(Math.round((recommendedTDEE * 0.2) / 9));
    }
  }, [recommendedTDEE, recommendedProtein, recommendedFat, recommendedCarbs]);

  const toggleMacroMethod = () => {
    setMacroMethod(prev => {
      const newMethod = prev === 'anchored' ? 'percentage' : 'anchored';
      const numTdee = tdee === '' ? 0 : tdee;
      if (newMethod === 'percentage') {
        setCarbs(Math.round((numTdee * 0.5) / 4));
        setProtein(Math.round((numTdee * 0.3) / 4));
        setFat(Math.round((numTdee * 0.2) / 9));
      } else {
        const newPro = Math.round(numWeight * 2);
        const newFat = Math.round(numWeight * 1);
        const newCarbs = Math.round((numTdee - (newPro * 4) - (newFat * 9)) / 4);
        setProtein(newPro);
        setFat(newFat);
        setCarbs(Math.max(0, newCarbs));
      }
      return newMethod;
    });
  };

  const handleTdeeChange = (val: number | '') => {
    setTdee(val);
    const numVal = val === '' ? 0 : val;
    if (macroMethod === 'anchored') {
      const numPro = protein === '' ? 0 : protein;
      const numFat = fat === '' ? 0 : fat;
      let newCarbs = Math.round((numVal - numPro * 4 - numFat * 9) / 4);
      if (newCarbs < 0) newCarbs = 0;
      setCarbs(newCarbs);
    } else {
      setCarbs(Math.round((numVal * 0.5) / 4));
      setProtein(Math.round((numVal * 0.3) / 4));
      setFat(Math.round((numVal * 0.2) / 9));
    }
  };

  const handleMacroChange = (type: 'protein' | 'fat' | 'carbs', val: number | '') => {
    const numVal = val === '' ? 0 : val;

    if (macroMethod === 'anchored') {
      let newPro = type === 'protein' ? val : protein;
      let newFat = type === 'fat' ? val : fat;
      let newCarbs = type === 'carbs' ? val : carbs;

      setProtein(newPro);
      setFat(newFat);
      setCarbs(newCarbs);

      const calcPro = newPro === '' ? 0 : newPro;
      const calcFat = newFat === '' ? 0 : newFat;
      const calcCarbs = newCarbs === '' ? 0 : newCarbs;

      setTdee(calcPro * 4 + calcFat * 9 + calcCarbs * 4);
    } else {
      let newTdee = 0;
      if (type === 'carbs') {
        newTdee = (numVal * 4) / 0.5;
      } else if (type === 'protein') {
        newTdee = (numVal * 4) / 0.3;
      } else if (type === 'fat') {
        newTdee = (numVal * 9) / 0.2;
      }
      newTdee = Math.round(newTdee);
      setTdee(newTdee);
      setCarbs(type === 'carbs' ? val : Math.round((newTdee * 0.5) / 4));
      setProtein(type === 'protein' ? val : Math.round((newTdee * 0.3) / 4));
      setFat(type === 'fat' ? val : Math.round((newTdee * 0.2) / 9));
    }
  };

  // 5. Meal plan calculation
  const numCarbs = carbs === '' ? 0 : carbs;
  const numProtein = protein === '' ? 0 : protein;
  const numTdee = tdee === '' ? 0 : tdee;

  const postWorkoutCarbs = numCarbs * 0.30;
  const riceAmount = Math.round(postWorkoutCarbs / 0.26);
  const riceCals = Math.round(riceAmount * 1.3); // approx 130kcal per 100g cooked rice

  const postWorkoutProtein = numProtein * 0.30;
  const chickenAmount = Math.round(postWorkoutProtein / 0.30);
  const chickenCals = Math.round(chickenAmount * 1.65); // approx 165kcal per 100g chicken breast

  const broccoliAmount = 100;
  const broccoliCals = 34;

  // BMI Status
  let bmiStatus = '正常';
  let bmiColor = 'bg-primary-container text-on-primary-fixed';
  if (bmi < 18.5) {
    bmiStatus = '偏瘦';
    bmiColor = 'bg-blue-400 text-blue-900';
  } else if (bmi >= 24 && bmi < 28) {
    bmiStatus = '超重';
    bmiColor = 'bg-yellow-400 text-yellow-900';
  } else if (bmi >= 28) {
    bmiStatus = '肥胖';
    bmiColor = 'bg-red-400 text-red-900';
  }

  // Lean body mass (approximate)
  const bodyFatPercentage = gender === 'male' 
    ? (1.2 * bmi) + (0.23 * numAge) - 16.2
    : (1.2 * bmi) + (0.23 * numAge) - 5.4;
  const leanBodyMass = numWeight * (1 - (Math.max(5, Math.min(50, bodyFatPercentage)) / 100));

  return (
    <div className="pt-16 px-5 max-w-md mx-auto space-y-8">
      {/* Header */}
      <header className="fixed top-0 left-0 w-full z-50 h-16 bg-surface-container flex items-center justify-between px-6">
        <div className="flex items-center gap-4 max-w-md mx-auto w-full justify-between">
          <div className="flex flex-col justify-center">
            <h1 className="font-display font-bold text-xl text-primary-container uppercase tracking-widest leading-none">肌能计算器</h1>
            <span className="text-[9px] text-on-surface-variant font-display uppercase tracking-wider mt-1 truncate">Physique Performance Calculator</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => onNavigate('data-entry')} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-highest transition-colors active:scale-95">
              <span className="material-symbols-outlined text-primary-container">edit</span>
            </button>
          </div>
        </div>
      </header>

      {/* Top Section */}
      <div className="pt-4 space-y-4">
        <div className="flex justify-end items-center gap-2">
          <button 
            onClick={() => setShowAlgorithmModal(true)}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-surface-container border border-outline-variant/30 hover:border-primary-container/50 transition-colors active:scale-95"
          >
            <span className="material-symbols-outlined text-on-surface-variant text-[16px]">help_outline</span>
          </button>
          <button 
            onClick={toggleMacroMethod}
            className="flex items-center gap-2 bg-surface-container px-3 py-1.5 rounded-full border border-outline-variant/30 hover:border-primary-container/50 transition-colors active:scale-95"
          >
            <span className="material-symbols-outlined text-[14px] text-primary-container">
              {macroMethod === 'anchored' ? 'anchor' : 'pie_chart'}
            </span>
            <span className="text-[10px] font-bold text-on-surface-variant tracking-wider">
              {macroMethod === 'anchored' ? '体重锚定算法' : '固定比例 (5:3:2)'}
            </span>
            <span className="material-symbols-outlined text-[14px] text-on-surface-variant">swap_horiz</span>
          </button>
        </div>

        {/* Top Stats */}
        <section className="grid grid-cols-2 gap-4">
          <div className="bg-surface-container p-6 rounded-[24px] relative overflow-hidden">
            <div className="absolute -right-4 -top-4 opacity-5">
              <span className="material-symbols-outlined text-9xl">monitor_weight</span>
            </div>
            <p className="text-on-surface-variant text-xs font-bold uppercase tracking-wider mb-2 font-display">您的BMI数值</p>
            <div className="flex items-end gap-2">
              <span className="text-4xl font-display font-bold">{bmi.toFixed(1)}</span>
              <span className={`${bmiColor} text-[10px] font-black px-2 py-0.5 rounded-full mb-1`}>{bmiStatus}</span>
            </div>
          </div>
          <div className="bg-surface-container p-6 rounded-[24px] relative overflow-hidden">
            <div className="absolute -right-4 -top-4 opacity-5">
              <span className="material-symbols-outlined text-9xl">fitness_center</span>
            </div>
            <p className="text-on-surface-variant text-xs font-bold uppercase tracking-wider mb-2 font-display">您的瘦体重</p>
            <div className="flex items-end gap-1">
              <span className="text-4xl font-display font-bold">{leanBodyMass.toFixed(1)}</span>
              <span className="text-on-surface-variant text-sm font-bold mb-1 ml-1">KG</span>
            </div>
            <span 
              onClick={() => setShowInfoModal(true)}
              className="material-symbols-outlined absolute top-4 right-4 text-[18px] text-primary-container opacity-80 cursor-pointer hover:opacity-100 transition-opacity"
            >
              open_in_new
            </span>
          </div>
        </section>
      </div>

      {/* Calorie Ring */}
      <section className="flex flex-col items-center py-6">
        <div className="relative w-72 h-72 flex items-center justify-center">
          <svg className="absolute inset-0 w-full h-full -rotate-90">
            <circle className="text-surface-container-highest" cx="144" cy="144" fill="transparent" r="130" stroke="currentColor" strokeWidth="12"></circle>
            <circle className="text-primary-container neon-glow" cx="144" cy="144" fill="transparent" r="130" stroke="currentColor" strokeDasharray="816" strokeDashoffset={816 - (816 * Math.min(1, (tdee === '' ? 0 : tdee) / 4000))} strokeLinecap="round" strokeWidth="12" style={{ transition: 'stroke-dashoffset 0.5s ease' }}></circle>
          </svg>
          <div className="text-center z-10">
            <p className="text-on-surface-variant text-xs font-bold tracking-[0.2em] mb-1 font-display">热量目标</p>
            <div className="flex items-center justify-center gap-1">
              <button onClick={() => handleTdeeChange(Math.max(0, (tdee === '' ? 0 : tdee) - 50))} className="p-1 text-on-surface-variant hover:text-primary-container transition-colors active:scale-90">
                <span className="material-symbols-outlined text-3xl">remove_circle_outline</span>
              </button>
              <input
                type="number"
                value={tdee}
                onChange={(e) => handleTdeeChange(e.target.value === '' ? '' : Number(e.target.value))}
                onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }}
                className="text-6xl font-display font-black tracking-tighter text-secondary bg-transparent border-none outline-none text-center w-44 p-0 m-0 hide-spin-button"
              />
              <button onClick={() => handleTdeeChange((tdee === '' ? 0 : tdee) + 50)} className="p-1 text-on-surface-variant hover:text-primary-container transition-colors active:scale-90">
                <span className="material-symbols-outlined text-3xl">add_circle_outline</span>
              </button>
            </div>
            <span className="text-primary-container font-display font-bold text-lg tracking-widest">KCAL</span>
          </div>
        </div>

        {/* Macros */}
        <div className="grid grid-cols-3 gap-3 w-full mt-10">
          <div className="bg-surface-container p-4 rounded-[24px] flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary-container text-sm">bakery_dining</span>
              <span className="text-[10px] font-bold text-on-surface-variant font-display uppercase">碳水</span>
            </div>
            <div className="flex justify-between items-baseline">
              <div className="flex items-baseline border-b border-transparent focus-within:border-primary-container/50 transition-colors">
                <input
                  type="number"
                  value={carbs}
                  onChange={(e) => handleMacroChange('carbs', e.target.value === '' ? '' : Number(e.target.value))}
                  onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }}
                  className="text-xl font-display font-bold bg-transparent border-none outline-none p-0 m-0 w-12 text-on-surface hide-spin-button"
                />
                <span className="text-xl font-display font-bold text-on-surface">g</span>
              </div>
            </div>
            <div className="h-1 w-full bg-surface-container-highest rounded-full overflow-hidden">
              <div className="h-full bg-primary-container rounded-full" style={{ width: `${Math.min(100, ((carbs === '' ? 0 : carbs) / 500) * 100)}%` }}></div>
            </div>
          </div>
          <div className="bg-surface-container p-4 rounded-[24px] flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary text-sm">egg_alt</span>
              <span className="text-[10px] font-bold text-on-surface-variant font-display uppercase">蛋白质</span>
            </div>
            <div className="flex justify-between items-baseline">
              <div className="flex items-baseline border-b border-transparent focus-within:border-secondary/50 transition-colors">
                <input
                  type="number"
                  value={protein}
                  onChange={(e) => handleMacroChange('protein', e.target.value === '' ? '' : Number(e.target.value))}
                  onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }}
                  className="text-xl font-display font-bold bg-transparent border-none outline-none p-0 m-0 w-12 text-on-surface hide-spin-button"
                />
                <span className="text-xl font-display font-bold text-on-surface">g</span>
              </div>
            </div>
            <div className="h-1 w-full bg-surface-container-highest rounded-full overflow-hidden">
              <div className="h-full bg-secondary rounded-full" style={{ width: `${Math.min(100, ((protein === '' ? 0 : protein) / 250) * 100)}%` }}></div>
            </div>
          </div>
          <div className="bg-surface-container p-4 rounded-[24px] flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#ffeea5] text-sm">opacity</span>
              <span className="text-[10px] font-bold text-on-surface-variant font-display uppercase">脂肪</span>
            </div>
            <div className="flex justify-between items-baseline">
              <div className="flex items-baseline border-b border-transparent focus-within:border-[#ffeea5]/50 transition-colors">
                <input
                  type="number"
                  value={fat}
                  onChange={(e) => handleMacroChange('fat', e.target.value === '' ? '' : Number(e.target.value))}
                  onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }}
                  className="text-xl font-display font-bold bg-transparent border-none outline-none p-0 m-0 w-12 text-on-surface hide-spin-button"
                />
                <span className="text-xl font-display font-bold text-on-surface">g</span>
              </div>
            </div>
            <div className="h-1 w-full bg-surface-container-highest rounded-full overflow-hidden">
              <div className="h-full bg-[#ffeea5] rounded-full" style={{ width: `${Math.min(100, ((fat === '' ? 0 : fat) / 150) * 100)}%` }}></div>
            </div>
          </div>
        </div>
      </section>

      {/* Meal Plan */}
      <section className="space-y-4 pb-8">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-display font-bold tracking-tight">你的专属练后餐推荐</h2>
          <div className="flex items-center gap-2 bg-primary-container/10 px-3 py-1 rounded-full">
            <span className="material-symbols-outlined text-primary-container text-xs" style={{ fontVariationSettings: '"FILL" 1' }}>sync</span>
            <span className="text-[10px] font-bold text-primary-container">实时联动</span>
          </div>
        </div>
        
        <div className="space-y-3">
          <MealItem icon="🍚" name="泰国香米" desc="优质复合碳水化合物" amount={`${riceAmount}g`} cals={riceCals.toString()} />
          <MealItem icon="🍗" name="低脂鸡胸肉" desc="高效蛋白质修复肌肉" amount={`${chickenAmount}g`} cals={chickenCals.toString()} />
          <MealItem icon="🥦" name="水煮西蓝花" desc="必需微量元素与纤维" amount={`${broccoliAmount}g`} cals={broccoliCals.toString()} />
        </div>

        <div className="bg-surface-container-lowest p-4 rounded-[24px] border border-primary-container/5 mt-4">
          <p className="text-xs text-on-surface-variant leading-relaxed">
            <span className="text-primary-container font-bold italic">💡 专家建议：</span> 根据您当前的 {tdee} kcal 目标，练后补充 {Math.round(postWorkoutCarbs)}g 碳水与 {Math.round(postWorkoutProtein)}g 蛋白质能最快启动胰岛素敏感窗口，加速肌肉合成。
          </p>
        </div>
      </section>

      {/* Info Modal */}
      {showInfoModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-5 bg-black/80 backdrop-blur-sm" onClick={() => setShowInfoModal(false)}>
          <div 
            className="bg-surface-container w-full max-w-sm rounded-[32px] p-8 relative border border-outline-variant/20 shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            <button 
              onClick={() => setShowInfoModal(false)}
              className="absolute top-6 right-6 w-8 h-8 flex items-center justify-center rounded-full bg-surface-container-highest hover:bg-outline-variant/20 transition-colors"
            >
              <span className="material-symbols-outlined text-[18px] text-on-surface-variant">close</span>
            </button>
            
            <h3 className="text-xl font-display font-bold text-on-surface mb-6 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary-container">science</span>
              科学计算说明
            </h3>
            
            <div className="space-y-6">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-bold text-primary-container flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px]">monitor_weight</span>
                    BMI (身体质量指数)
                  </h4>
                  <button 
                    onClick={() => setShowBmiDetails(!showBmiDetails)}
                    className="w-6 h-6 flex items-center justify-center rounded-full bg-primary-container/10 hover:bg-primary-container/20 transition-colors"
                  >
                    <span className="material-symbols-outlined text-[14px] text-primary-container">
                      {showBmiDetails ? 'expand_less' : 'expand_more'}
                    </span>
                  </button>
                </div>
                <p className="text-xs text-on-surface-variant leading-relaxed mb-2">
                  国际上常用的衡量人体胖瘦程度以及是否健康的一个标准。
                </p>
                <div className="bg-surface-container-lowest p-3 rounded-[16px] border border-outline-variant/10">
                  <p className="text-[10px] font-mono text-on-surface-variant">
                    <span className="text-primary-container">公式：</span> BMI = 体重(kg) / 身高(m)²
                  </p>
                </div>
                
                {showBmiDetails && (
                  <div className="mt-3 bg-surface-container-highest p-3 rounded-[16px] border border-outline-variant/5">
                    <h5 className="text-[10px] font-bold text-on-surface mb-2">BMI 阶段与体型对应：</h5>
                    <ul className="space-y-1.5">
                      <li className="flex justify-between items-center text-[10px]">
                        <span className="text-blue-400 font-medium">&lt; 18.5 (偏瘦)</span>
                        <span className="text-on-surface-variant">需增加营养，抵抗力可能较弱</span>
                      </li>
                      <li className="flex justify-between items-center text-[10px]">
                        <span className="text-primary-container font-medium">18.5 - 23.9 (正常)</span>
                        <span className="text-on-surface-variant">健康体型，疾病风险最低</span>
                      </li>
                      <li className="flex justify-between items-center text-[10px]">
                        <span className="text-yellow-400 font-medium">24.0 - 27.9 (超重)</span>
                        <span className="text-on-surface-variant">需注意控制饮食，增加运动</span>
                      </li>
                      <li className="flex justify-between items-center text-[10px]">
                        <span className="text-red-400 font-medium">&ge; 28.0 (肥胖)</span>
                        <span className="text-on-surface-variant">健康风险较高，建议减脂</span>
                      </li>
                    </ul>
                    <p className="text-[9px] text-on-surface-variant/70 mt-2 italic">
                      * 亚洲人平均正常 BMI 约为 22。健美人群由于肌肉量大，BMI 可能偏高，但不代表不健康。
                    </p>
                  </div>
                )}
              </div>
              
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-bold text-primary-container flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px]">fitness_center</span>
                    瘦体重 (Lean Body Mass)
                  </h4>
                  <button 
                    onClick={() => setShowLbmDetails(!showLbmDetails)}
                    className="w-6 h-6 flex items-center justify-center rounded-full bg-primary-container/10 hover:bg-primary-container/20 transition-colors"
                  >
                    <span className="material-symbols-outlined text-[14px] text-primary-container">
                      {showLbmDetails ? 'expand_less' : 'expand_more'}
                    </span>
                  </button>
                </div>
                <p className="text-xs text-on-surface-variant leading-relaxed mb-2">
                  也称去脂体重，是总体重减去脂肪重量后的重量。它是决定基础代谢率和运动表现的关键指标。
                </p>
                <div className="bg-surface-container-lowest p-3 rounded-[16px] border border-outline-variant/10 space-y-1">
                  <p className="text-[10px] font-mono text-on-surface-variant">
                    <span className="text-primary-container">公式：</span> 瘦体重 = 体重 × (1 - 体脂率)
                  </p>
                  <p className="text-[10px] font-mono text-on-surface-variant opacity-70">
                    *本程序使用基于BMI和年龄的估算公式推导体脂率
                  </p>
                </div>

                {showLbmDetails && (
                  <div className="mt-3 bg-surface-container-highest p-3 rounded-[16px] border border-outline-variant/5">
                    <h5 className="text-[10px] font-bold text-on-surface mb-2">瘦体重 (LBM) 与健康：</h5>
                    <p className="text-[10px] text-on-surface-variant leading-relaxed mb-2">
                      瘦体重包含肌肉、骨骼、器官和水分。较高的瘦体重通常意味着：
                    </p>
                    <ul className="space-y-1.5 list-disc list-inside text-[10px] text-on-surface-variant">
                      <li>更高的基础代谢率 (BMR)，更容易消耗热量</li>
                      <li>更强的力量和运动表现</li>
                      <li>更好的胰岛素敏感性和代谢健康</li>
                    </ul>
                    <div className="mt-2 pt-2 border-t border-outline-variant/10">
                      <p className="text-[10px] text-on-surface-variant">
                        <span className="font-bold text-primary-container">FFMI (无脂体重指数)：</span> 
                        进阶指标 (瘦体重 / 身高²)。
                        正常男性平均约 19，大于 22 为肌肉发达，自然健身极限约 25。
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            <button 
              onClick={() => setShowInfoModal(false)}
              className="w-full mt-8 py-4 rounded-full bg-primary-container text-on-primary-fixed font-bold tracking-widest hover:bg-primary-container/90 transition-colors active:scale-95"
            >
              我了解了
            </button>
          </div>
        </div>
      )}

      {/* Algorithm Modal */}
      {showAlgorithmModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-5 bg-black/80 backdrop-blur-sm" onClick={() => setShowAlgorithmModal(false)}>
          <div 
            className="bg-surface-container w-full max-w-sm rounded-[32px] p-8 relative border border-outline-variant/20 shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            <button 
              onClick={() => setShowAlgorithmModal(false)}
              className="absolute top-6 right-6 w-8 h-8 flex items-center justify-center rounded-full bg-surface-container-highest hover:bg-outline-variant/20 transition-colors"
            >
              <span className="material-symbols-outlined text-[18px] text-on-surface-variant">close</span>
            </button>
            
            <h3 className="text-xl font-display font-bold text-on-surface mb-6 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary-container">calculate</span>
              营养素算法说明
            </h3>
            
            <div className="space-y-6">
              <div>
                <h4 className="text-sm font-bold text-primary-container mb-2 flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px]">pie_chart</span>
                  固定比例 (5:3:2)
                </h4>
                <p className="text-xs text-on-surface-variant leading-relaxed mb-2">
                  基于总热量目标的经典分配方式。适合大多数人的基础增肌/减脂需求。
                </p>
                <div className="bg-surface-container-lowest p-3 rounded-[16px] border border-outline-variant/10">
                  <p className="text-[10px] font-mono text-on-surface-variant">
                    <span className="text-primary-container">分配：</span> 碳水 50% | 蛋白 30% | 脂肪 20%
                  </p>
                </div>
              </div>
              
              <div>
                <h4 className="text-sm font-bold text-primary-container mb-2 flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px]">anchor</span>
                  体重锚定算法
                </h4>
                <p className="text-xs text-on-surface-variant leading-relaxed mb-2">
                  更专业的健美/力量举算法。优先确保蛋白质和脂肪的绝对摄入量，剩余热量分配给碳水。
                </p>
                <div className="bg-surface-container-lowest p-3 rounded-[16px] border border-outline-variant/10 space-y-1">
                  <p className="text-[10px] font-mono text-on-surface-variant">
                    <span className="text-primary-container">蛋白：</span> 2g / kg 体重
                  </p>
                  <p className="text-[10px] font-mono text-on-surface-variant">
                    <span className="text-primary-container">脂肪：</span> 1g / kg 体重
                  </p>
                  <p className="text-[10px] font-mono text-on-surface-variant">
                    <span className="text-primary-container">碳水：</span> 填补剩余热量
                  </p>
                </div>
              </div>
            </div>
            
            <button 
              onClick={() => setShowAlgorithmModal(false)}
              className="w-full mt-8 py-4 rounded-full bg-primary-container text-on-primary-fixed font-bold tracking-widest hover:bg-primary-container/90 transition-colors active:scale-95"
            >
              我了解了
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function MealItem({ icon, name, desc, amount, cals }: { icon: string, name: string, desc: string, amount: string, cals: string }) {
  return (
    <div className="bg-surface-container p-4 rounded-[24px] flex items-center justify-between hover:bg-surface-container-highest transition-colors cursor-pointer">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-surface-container-highest rounded-full flex items-center justify-center text-2xl">{icon}</div>
        <div>
          <p className="font-bold text-on-surface">{name}</p>
          <p className="text-xs text-on-surface-variant">{desc}</p>
        </div>
      </div>
      <div className="text-right">
        <p className="font-display font-black text-primary-container text-lg">{amount}</p>
        <p className="text-[10px] text-on-surface-variant font-bold">≈ {cals} KCAL</p>
      </div>
    </div>
  );
}
