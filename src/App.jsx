import React, { useState, useEffect } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Flame, 
  Footprints, 
  Utensils, 
  Droplets, 
  Dumbbell, 
  Scale,
  X,
  Settings,
  Check,
  User
} from 'lucide-react';

// --- Theme Constants (Duolingo-ish) ---
const THEME = {
  green: 'bg-[#58CC02] border-[#46a302] text-white',
  greenLight: 'bg-[#d7ffb8] text-[#58CC02]',
  blue: 'bg-[#1CB0F6] border-[#1899d6] text-white',
  blueLight: 'bg-[#ddf4ff] text-[#1CB0F6]',
  yellow: 'bg-[#FFD900] border-[#ceb000] text-slate-700',
  yellowLight: 'bg-[#fff5bf] text-[#dcb600]',
  red: 'bg-[#FF4B4B] border-[#d42c2c] text-white',
  gray: 'bg-[#E5E5E5] border-[#CECECE] text-[#AFAFAF]',
  slate: 'bg-slate-100 border-slate-200 text-slate-600',
  card: 'bg-white border-2 border-slate-200 rounded-2xl',
};

// --- Helper Components ---

const FitButton = ({ children, onClick, color = 'green', className = "", size = 'md' }) => {
  const sizeClasses = size === 'sm' ? 'px-3 py-1 text-sm' : 'px-6 py-3 text-lg';
  
  // Map color prop to theme styles
  let styleClass = THEME.green;
  if (color === 'blue') styleClass = THEME.blue;
  if (color === 'yellow') styleClass = THEME.yellow;
  if (color === 'red') styleClass = THEME.red;
  if (color === 'slate') styleClass = THEME.slate;

  return (
    <button
      onClick={onClick}
      className={`
        ${styleClass} 
        ${sizeClasses} 
        ${className}
        font-bold uppercase tracking-wide rounded-2xl border-b-4 
        active:border-b-0 active:translate-y-1 transition-all
      `}
    >
      {children}
    </button>
  );
};

const ProgressBar = ({ value, max, colorClass }) => {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div className="w-full h-4 bg-slate-200 rounded-full overflow-hidden border border-slate-300">
      <div 
        className={`h-full ${colorClass} transition-all duration-500`}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
};

// --- Concentric Rings Component ---
const ConcentricRings = ({ deficitPct, stepsPct, mealsPct }) => {
  const size = 50;
  const center = size / 2;
  const strokeWidth = 3;
  
  // Radius for the 3 rings
  const r1 = 20;
  const r2 = 14;
  const r3 = 8;

  const calcStroke = (radius, pct) => {
    const circ = 2 * Math.PI * radius;
    const strokePct = circ - (pct / 100) * circ; // Draw inverse for progress or standard
    return { dash: circ, offset: circ - (pct / 100) * circ };
  };

  // Deficit (Green - Outer)
  const c1 = calcStroke(r1, Math.min(100, Math.max(0, deficitPct)));
  // Steps (Blue - Middle)
  const c2 = calcStroke(r2, Math.min(100, Math.max(0, stepsPct)));
  // Meals (Yellow - Inner). Special case: 100% is 1 meal. 0% is many meals.
  const c3 = calcStroke(r3, Math.min(100, Math.max(0, mealsPct)));

  return (
    <svg width={size} height={size} className="transform -rotate-90">
      {/* Background Rings */}
      <circle cx={center} cy={center} r={r1} fill="none" stroke="#e2e8f0" strokeWidth={strokeWidth} />
      <circle cx={center} cy={center} r={r2} fill="none" stroke="#e2e8f0" strokeWidth={strokeWidth} />
      <circle cx={center} cy={center} r={r3} fill="none" stroke="#e2e8f0" strokeWidth={strokeWidth} />

      {/* Progress Rings */}
      {/* Deficit - Green */}
      <circle 
        cx={center} cy={center} r={r1} 
        fill="none" stroke="#58CC02" strokeWidth={strokeWidth} 
        strokeDasharray={c1.dash} strokeDashoffset={c1.offset} 
        strokeLinecap="round"
      />
      {/* Steps - Blue */}
      <circle 
        cx={center} cy={center} r={r2} 
        fill="none" stroke="#1CB0F6" strokeWidth={strokeWidth} 
        strokeDasharray={c2.dash} strokeDashoffset={c2.offset} 
        strokeLinecap="round"
      />
      {/* Meals - Yellow */}
      <circle 
        cx={center} cy={center} r={r3} 
        fill="none" stroke="#FFD900" strokeWidth={strokeWidth} 
        strokeDasharray={c3.dash} strokeDashoffset={c3.offset} 
        strokeLinecap="round"
      />
    </svg>
  );
};

// --- Main Application ---

export default function App() {
  // --- State ---
  const [view, setView] = useState('dashboard'); // 'profile', 'dashboard'
  const [selectedDate, setSelectedDate] = useState(null); // 'YYYY-MM-DD'
  const [showEditor, setShowEditor] = useState(false);
  
  const [profile, setProfile] = useState({
    name: '',
    height: '', // cm
    age: '',
    gender: 'male',
    isSetup: false
  });

  const [entries, setEntries] = useState({}); // { '2023-10-27': { weight: 80, ... } }
  const [currentMonth, setCurrentMonth] = useState(new Date());

  // --- Initialization ---
  useEffect(() => {
    const savedProfile = localStorage.getItem('fittrack_profile');
    const savedEntries = localStorage.getItem('fittrack_entries');

    if (savedProfile) {
      setProfile(JSON.parse(savedProfile));
    } else {
      setView('profile');
    }

    if (savedEntries) {
      setEntries(JSON.parse(savedEntries));
    }
  }, []);

  useEffect(() => {
    if (profile.isSetup) localStorage.setItem('fittrack_profile', JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem('fittrack_entries', JSON.stringify(entries));
  }, [entries]);

  // --- Calculations ---

  const getLatestWeight = () => {
    const dates = Object.keys(entries).sort();
    if (dates.length === 0) return 0;
    return entries[dates[dates.length - 1]].weight || 0;
  };

  const calculateBMR = () => {
    // Mifflin-St Jeor
    // Men: 10W + 6.25H - 5A + 5
    // Women: 10W + 6.25H - 5A - 161
    const weight = getLatestWeight() || 70;
    if (!profile.height || !profile.age) return 1600; // Fallback

    let bmr = (10 * weight) + (6.25 * profile.height) - (5 * profile.age);
    bmr += profile.gender === 'male' ? 5 : -161;
    return Math.round(bmr);
  };

  const calculateBMI = () => {
    const weight = getLatestWeight();
    if (!weight || !profile.height) return 0;
    const hM = profile.height / 100;
    return (weight / (hM * hM)).toFixed(1);
  };

  const getAvgSteps = () => {
    // Last 7 days
    const today = new Date();
    let total = 0;
    let count = 0;
    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      if (entries[dateStr]?.steps) {
        total += parseInt(entries[dateStr].steps);
        count++;
      }
    }
    return count === 0 ? 0 : Math.round(total / count);
  };

  // Score Logic for rings
  const getDayScores = (dateStr) => {
    const entry = entries[dateStr];
    if (!entry) return { deficit: 0, steps: 0, meals: 0 };

    const bmr = calculateBMR();
    const calsOut = parseInt(entry.caloriesOut || 0);
    const calsIn = parseInt(entry.caloriesIn || 0);
    const steps = parseInt(entry.steps || 0);
    const meals = parseInt(entry.meals || 0);

    // Deficit Target: 1000
    // Actual Deficit = (BMR + Workout) - Food
    const actualDeficit = (bmr + calsOut) - calsIn;
    const deficitPct = Math.min(100, Math.max(0, (actualDeficit / 1000) * 100));

    // Steps Target: 10000
    const stepsPct = Math.min(100, (steps / 10000) * 100);

    // Meals Target: 1 (OMAD)
    // 1 meal = 100%, 2 meals = 66%, 3 meals = 33%, 4+ = 0%
    let mealsPct = 0;
    if (meals === 0) mealsPct = 0; // Fasting (or display as full?) Let's say empty if 0 logged
    else if (meals === 1) mealsPct = 100;
    else if (meals === 2) mealsPct = 66;
    else if (meals === 3) mealsPct = 33;
    else mealsPct = 0;

    return { deficit: deficitPct, steps: stepsPct, meals: mealsPct };
  };

  // --- Handlers ---

  const handleDateClick = (day) => {
    const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    setSelectedDate(dateStr);
    setShowEditor(true);
  };

  const updateEntry = (field, value) => {
    setEntries(prev => ({
      ...prev,
      [selectedDate]: {
        ...prev[selectedDate],
        [field]: value
      }
    }));
  };

  // --- Views ---

  if (view === 'profile') {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 font-sans">
        <div className="max-w-md w-full space-y-8 text-center">
          <Dumbbell className="w-20 h-20 text-[#58CC02] mx-auto animate-bounce" />
          <h1 className="text-3xl font-extrabold text-slate-700">Welcome to FitTrack</h1>
          
          <div className="space-y-4 text-left">
            <div>
              <label className="font-bold text-slate-500 uppercase text-xs">Name</label>
              <input 
                type="text" 
                className="w-full p-4 bg-slate-100 rounded-2xl border-2 border-slate-200 focus:border-[#1CB0F6] outline-none text-lg font-bold text-slate-700"
                placeholder="Your Name"
                value={profile.name}
                onChange={e => setProfile({...profile, name: e.target.value})}
              />
            </div>
            <div>
              <label className="font-bold text-slate-500 uppercase text-xs">Height (cm)</label>
              <input 
                type="number" 
                className="w-full p-4 bg-slate-100 rounded-2xl border-2 border-slate-200 focus:border-[#1CB0F6] outline-none text-lg font-bold text-slate-700"
                placeholder="175"
                value={profile.height}
                onChange={e => setProfile({...profile, height: e.target.value})}
              />
            </div>
            <div>
              <label className="font-bold text-slate-500 uppercase text-xs">Age</label>
              <input 
                type="number" 
                className="w-full p-4 bg-slate-100 rounded-2xl border-2 border-slate-200 focus:border-[#1CB0F6] outline-none text-lg font-bold text-slate-700"
                placeholder="30"
                value={profile.age}
                onChange={e => setProfile({...profile, age: e.target.value})}
              />
            </div>
            <div>
              <label className="font-bold text-slate-500 uppercase text-xs">Gender</label>
              <div className="flex gap-4 mt-2">
                {['male', 'female'].map(g => (
                  <button
                    key={g}
                    onClick={() => setProfile({...profile, gender: g})}
                    className={`flex-1 py-4 rounded-2xl font-bold border-b-4 active:border-b-0 active:translate-y-1 transition-all capitalize ${
                      profile.gender === g 
                      ? 'bg-[#1CB0F6] border-[#1899d6] text-white' 
                      : 'bg-white border-slate-200 text-slate-400 border-2'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <FitButton 
            className="w-full" 
            onClick={() => {
              if(profile.height && profile.age && profile.name) {
                setProfile({...profile, isSetup: true});
                setView('dashboard');
              }
            }}
          >
            Let's Go!
          </FitButton>
        </div>
      </div>
    );
  }

  const bmr = calculateBMR();
  
  const defaultEntry = { 
    weight: '', 
    caloriesIn: '', 
    caloriesOut: '', 
    steps: '', 
    water: 0, 
    meals: 0 
  };
  
  const currentEntry = { ...defaultEntry, ...(entries[selectedDate] || {}) };

  // Calendar Generation
  const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay();

  return (
    <div className="min-h-screen bg-white font-sans text-slate-700">
      
      {/* --- Header --- */}
      <header className="border-b-2 border-slate-200 sticky top-0 bg-white/95 backdrop-blur z-10">
        <div className="max-w-xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-[#58CC02] p-1.5 rounded-lg">
              <Flame className="w-6 h-6 text-white fill-white" />
            </div>
            <div className="flex flex-col justify-center">
              <span className="text-[10px] font-bold text-slate-400 leading-none uppercase tracking-wider">FitTrack</span>
              <span className="font-extrabold text-xl tracking-tight text-[#58CC02] leading-none">Hi {profile.name || 'FitFan'}</span>
            </div>
          </div>
          <div className="flex gap-4">
             <button onClick={() => setView('profile')} className="text-slate-400 hover:text-[#1CB0F6]">
               <Settings className="w-6 h-6" />
             </button>
          </div>
        </div>
      </header>

      <main className="max-w-xl mx-auto p-4 pb-24 space-y-8">

        {/* --- Dashboard Section --- */}
        <section className="grid grid-cols-2 gap-4">
          {/* Weight Card */}
          <div className={`${THEME.card} p-4 flex flex-col items-center justify-center bg-gradient-to-b from-white to-slate-50`}>
             <span className="text-xs font-extrabold uppercase text-slate-400 tracking-widest mb-1">Weight</span>
             <div className="text-3xl font-extrabold text-slate-700 mb-1">
               {getLatestWeight() || '--'} <span className="text-base font-medium text-slate-400">kg</span>
             </div>
             <div className="text-xs font-bold text-[#58CC02] bg-[#d7ffb8] px-2 py-0.5 rounded-full">Latest</div>
          </div>

          {/* BMI Card */}
          <div className={`${THEME.card} p-4 flex flex-col items-center justify-center`}>
             <span className="text-xs font-extrabold uppercase text-slate-400 tracking-widest mb-1">BMI</span>
             <div className="text-3xl font-extrabold text-[#1CB0F6] mb-1">{calculateBMI()}</div>
             <span className="text-xs text-slate-400 font-bold">Normal Range</span>
          </div>

          {/* BMR & Steps Row */}
          <div className="col-span-2 grid grid-cols-2 gap-4">
            <div className={`${THEME.card} p-4 flex items-center gap-3`}>
              <div className="bg-orange-100 p-2 rounded-xl text-orange-500">
                <Flame className="w-5 h-5 fill-current" />
              </div>
              <div>
                <div className="text-lg font-extrabold">{bmr}</div>
                <div className="text-[10px] font-bold text-slate-400 uppercase">Metabolism</div>
              </div>
            </div>
            <div className={`${THEME.card} p-4 flex items-center gap-3`}>
              <div className="bg-blue-100 p-2 rounded-xl text-[#1CB0F6]">
                <Footprints className="w-5 h-5 fill-current" />
              </div>
              <div>
                <div className="text-lg font-extrabold">{getAvgSteps()}</div>
                <div className="text-[10px] font-bold text-slate-400 uppercase">Avg Steps</div>
              </div>
            </div>
          </div>
        </section>

        {/* --- Calendar Section --- */}
        <section className="space-y-4">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-xl font-extrabold text-slate-700">
              {currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}
            </h2>
            <div className="flex gap-2">
              <button 
                className="p-2 hover:bg-slate-100 rounded-xl text-slate-400"
                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button 
                className="p-2 hover:bg-slate-100 rounded-xl text-slate-400"
                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
              <div key={`header-${i}`} className="text-center text-xs font-bold text-slate-400 uppercase">{d}</div>
            ))}
            
            {/* Padding for start of month */}
            {[...Array(firstDayOfMonth)].map((_, i) => <div key={`pad-${i}`} />)}

            {/* Days */}
            {[...Array(daysInMonth)].map((_, i) => {
              const day = i + 1;
              const dStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const scores = getDayScores(dStr);
              
              return (
                <div 
                  key={day} 
                  onClick={() => handleDateClick(day)}
                  className="aspect-square cursor-pointer flex flex-col items-center justify-center relative hover:bg-slate-50 rounded-xl transition-colors"
                >
                  <div className="absolute inset-0 flex items-center justify-center opacity-80">
                    <ConcentricRings 
                      deficitPct={scores.deficit}
                      stepsPct={scores.steps}
                      mealsPct={scores.meals}
                    />
                  </div>
                  <span className="text-sm font-bold text-slate-600 z-10 relative">{day}</span>
                </div>
              );
            })}
          </div>
          
          {/* Legend */}
          <div className="flex justify-center gap-4 text-xs font-bold text-slate-400 pt-4">
            <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-[#58CC02]"></div>Deficit</div>
            <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-[#1CB0F6]"></div>Steps</div>
            <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-[#FFD900]"></div>Meals (1)</div>
          </div>
        </section>
      </main>

      {/* --- Day View Editor (Modal Overlay) --- */}
      {showEditor && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl animate-slide-up h-[85vh] sm:h-auto sm:max-h-[90vh] overflow-y-auto">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between mb-6 sticky top-0 bg-white z-10 py-2 border-b-2 border-slate-100">
              <div>
                <h2 className="text-2xl font-extrabold text-slate-700">Edit Day</h2>
                <p className="text-slate-400 font-medium">{selectedDate}</p>
              </div>
              <button 
                onClick={() => setShowEditor(false)}
                className="p-2 bg-slate-100 rounded-full hover:bg-slate-200 transition-colors"
              >
                <X className="w-6 h-6 text-slate-500" />
              </button>
            </div>

            {/* Inputs */}
            <div className="space-y-6 pb-20">
              
              {/* Weight */}
              <div className="bg-slate-50 p-4 rounded-2xl border-2 border-slate-100">
                <label className="flex items-center gap-2 font-extrabold text-slate-500 uppercase text-xs mb-2">
                  <Scale className="w-4 h-4" /> Weight (kg)
                </label>
                <input 
                  type="number" 
                  className="w-full bg-white p-3 rounded-xl text-xl font-bold text-slate-700 border-2 border-slate-200 focus:border-[#58CC02] outline-none"
                  value={currentEntry.weight}
                  onChange={(e) => updateEntry('weight', e.target.value)}
                  placeholder="Enter weight..."
                />
              </div>

              {/* Calories Section */}
              <div className="grid grid-cols-2 gap-4">
                 <div className="bg-red-50 p-4 rounded-2xl border-2 border-red-100">
                  <label className="font-extrabold text-red-400 uppercase text-xs mb-2 block">Calories In</label>
                  <input 
                    type="number" 
                    className="w-full bg-white p-2 rounded-xl text-lg font-bold text-slate-700 border-2 border-red-100 focus:border-red-400 outline-none"
                    value={currentEntry.caloriesIn}
                    onChange={(e) => updateEntry('caloriesIn', e.target.value)}
                  />
                </div>
                <div className="bg-orange-50 p-4 rounded-2xl border-2 border-orange-100">
                  <label className="font-extrabold text-orange-400 uppercase text-xs mb-2 block">Burned (Workout)</label>
                  <input 
                    type="number" 
                    className="w-full bg-white p-2 rounded-xl text-lg font-bold text-slate-700 border-2 border-orange-100 focus:border-orange-400 outline-none"
                    value={currentEntry.caloriesOut}
                    onChange={(e) => updateEntry('caloriesOut', e.target.value)}
                  />
                </div>
              </div>
              
              {/* Deficit Check */}
              <div className="text-center bg-slate-100 p-3 rounded-xl">
                <div className="text-xs uppercase font-bold text-slate-400">Projected Deficit</div>
                <div className={`text-xl font-extrabold ${(bmr + parseInt(currentEntry.caloriesOut||0) - parseInt(currentEntry.caloriesIn||0)) >= 1000 ? 'text-[#58CC02]' : 'text-slate-700'}`}>
                   {bmr + parseInt(currentEntry.caloriesOut||0) - parseInt(currentEntry.caloriesIn||0)} kcal
                </div>
                <div className="text-xs text-slate-400">Target: 1000</div>
              </div>

              {/* Steps */}
              <div className="bg-blue-50 p-4 rounded-2xl border-2 border-blue-100">
                <div className="flex justify-between items-center mb-2">
                   <label className="flex items-center gap-2 font-extrabold text-[#1CB0F6] uppercase text-xs">
                    <Footprints className="w-4 h-4" /> Steps
                  </label>
                  <span className="text-xs font-bold text-[#1CB0F6]">Goal: 10,000</span>
                </div>
                <input 
                  type="number" 
                  className="w-full bg-white p-3 rounded-xl text-xl font-bold text-slate-700 border-2 border-blue-100 focus:border-[#1CB0F6] outline-none"
                  value={currentEntry.steps}
                  onChange={(e) => updateEntry('steps', e.target.value)}
                />
              </div>

              {/* Water & Meals Grid */}
              <div className="grid grid-cols-2 gap-4">
                {/* Water */}
                <div className="bg-cyan-50 p-4 rounded-2xl border-2 border-cyan-100 flex flex-col items-center">
                  <label className="font-extrabold text-cyan-500 uppercase text-xs mb-2 flex items-center gap-1">
                    <Droplets className="w-4 h-4" /> Water
                  </label>
                  <div className="flex items-center gap-3">
                    <button 
                      className="w-8 h-8 rounded-lg bg-white text-cyan-500 font-bold border-b-2 border-cyan-200 active:border-b-0 active:translate-y-0.5"
                      onClick={() => updateEntry('water', Math.max(0, parseInt(currentEntry.water||0) - 1))}
                    >-</button>
                    <span className="text-2xl font-extrabold text-slate-700">{currentEntry.water || 0}</span>
                    <button 
                      className="w-8 h-8 rounded-lg bg-cyan-400 text-white font-bold border-b-2 border-cyan-600 active:border-b-0 active:translate-y-0.5"
                      onClick={() => updateEntry('water', parseInt(currentEntry.water||0) + 1)}
                    >+</button>
                  </div>
                </div>

                {/* Meals */}
                <div className="bg-yellow-50 p-4 rounded-2xl border-2 border-yellow-100 flex flex-col items-center">
                  <label className="font-extrabold text-[#dcb600] uppercase text-xs mb-2 flex items-center gap-1">
                    <Utensils className="w-4 h-4" /> Meals
                  </label>
                  <div className="flex items-center gap-3">
                    <button 
                       className="w-8 h-8 rounded-lg bg-white text-[#dcb600] font-bold border-b-2 border-yellow-200 active:border-b-0 active:translate-y-0.5"
                       onClick={() => updateEntry('meals', Math.max(0, parseInt(currentEntry.meals||0) - 1))}
                    >-</button>
                    <span className="text-2xl font-extrabold text-slate-700">{currentEntry.meals || 0}</span>
                    <button 
                       className="w-8 h-8 rounded-lg bg-[#FFD900] text-white font-bold border-b-2 border-[#ceb000] active:border-b-0 active:translate-y-0.5"
                       onClick={() => updateEntry('meals', parseInt(currentEntry.meals||0) + 1)}
                    >+</button>
                  </div>
                  <span className="text-[10px] font-bold text-[#dcb600] mt-1">Target: 1</span>
                </div>
              </div>

              <FitButton color="green" className="w-full" onClick={() => setShowEditor(false)}>
                <Check className="w-5 h-5 inline-block mr-2" /> Done
              </FitButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}