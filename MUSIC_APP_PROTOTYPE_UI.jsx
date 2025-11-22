import React, { useState, useEffect, useRef } from 'react';
import {
    Wifi, Battery, Plus, Sparkles, Wand2, Layers, Scissors, Mic2,
    Music4, ChevronRight, Loader, LayoutGrid, Disc, Users,
    ChevronDown, MoreHorizontal, Drum, Waves, Undo2, Check,
    Bot, PenTool, Settings2, Play, Pause, Heart, Share2,
    ArrowRight, FileText, ListMusic, Mic, User, Repeat, Shuffle,
    SkipBack, SkipForward, Sliders, AlignLeft, Minimize2, Maximize2
} from 'lucide-react';

// --- Стили и Анимации ---
const GlobalStyles = () => (
    <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
    
    :root {
      --font-sans: 'Inter', sans-serif;
      --font-mono: 'JetBrains Mono', monospace;
    }
    
    body { font-family: var(--font-sans); background-color: #09090b; }
    
    .no-scrollbar::-webkit-scrollbar { display: none; }
    .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

    .glass-panel {
      background: rgba(20, 20, 22, 0.7);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border: 1px solid rgba(255, 255, 255, 0.08);
    }

    .glass-player {
      background: rgba(10, 10, 12, 0.95);
      backdrop-filter: blur(40px);
    }

    /* Анимации */
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes slideUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
    @keyframes pulse-glow { 0%, 100% { box-shadow: 0 0 5px rgba(99, 102, 241, 0.2); } 50% { box-shadow: 0 0 20px rgba(99, 102, 241, 0.6); } }
    @keyframes wave-animation {
      0%, 100% { height: 20%; }
      50% { height: 100%; }
    }

    .animate-fade-in { animation: fadeIn 0.3s ease-out forwards; }
    .animate-slide-up-enter { animation: slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    .animate-pulse-glow { animation: pulse-glow 2s infinite; }
    
    .wave-bar {
      animation: wave-animation 1s ease-in-out infinite;
      border-radius: 99px;
    }

    input[type=range]::-webkit-slider-thumb {
      -webkit-appearance: none;
      height: 12px; width: 12px;
      border-radius: 50%; background: #fff;
      margin-top: -4px;
      box-shadow: 0 0 10px rgba(255,255,255,0.5);
      transition: transform 0.1s;
    }
    input[type=range]:active::-webkit-slider-thumb {
      transform: scale(1.2);
    }
    input[type=range]::-webkit-slider-runnable-track {
      width: 100%; height: 4px; background: #333; border-radius: 2px;
    }
  `}</style>
);

// --- Компоненты UI ---

const StatusBar = () => (
    <div className="flex justify-between items-center px-6 pt-3 pb-2 z-50 relative pointer-events-none">
        <div className="text-zinc-100 text-xs font-medium tracking-wide pointer-events-auto">10:35</div>
        <div className="flex items-center gap-1.5">
            <Wifi className="w-3.5 h-3.5 text-zinc-100" />
            <Battery className="w-4 h-4 text-zinc-100" />
        </div>
    </div>
);

// --- Полноэкранный Плеер ---

const FullScreenPlayer = ({ onClose }) => {
    const [viewMode, setViewMode] = useState('visual'); // 'visual', 'lyrics', 'stems'
    const [progress, setProgress] = useState(30);
    const [isPlaying, setIsPlaying] = useState(true);

    // Фейковые данные лирики
    const lyrics = [
        { time: "0:15", text: "Neon lights reflecting on the rain", active: false },
        { time: "0:22", text: "Lost inside this digital domain", active: true },
        { time: "0:28", text: "Signals fading in the static noise", active: false },
        { time: "0:35", text: "Echoes of a distant synthetic voice", active: false },
        { time: "0:42", text: "Can you hear the rhythm of the code?", active: false },
        { time: "0:50", text: "Running down this endless data road", active: false },
    ];

    // Компонент Слайдера Стема
    const StemSlider = ({ label, icon: Icon, color }) => (
        <div className="mb-6">
            <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-2 text-zinc-300">
                    <Icon className={`w-4 h-4 ${color}`} />
                    <span className="text-sm font-medium">{label}</span>
                </div>
                <span className="text-xs font-mono text-zinc-500">-2.4dB</span>
            </div>
            <input type="range" className="w-full accent-indigo-500" defaultValue={75} />
        </div>
    );

    return (
        <div className="absolute inset-0 z-50 glass-player flex flex-col animate-slide-up-enter text-white">
            {/* Header */}
            <div className="flex justify-between items-center px-6 pt-14 pb-4">
                <button onClick={onClose} className="p-2 -ml-2 text-zinc-400 hover:text-white">
                    <ChevronDown className="w-6 h-6" />
                </button>
                <div className="flex flex-col items-center">
                    <span className="text-[10px] font-mono text-indigo-400 tracking-widest uppercase">Сейчас играет</span>
                    <span className="text-xs text-zinc-400">Из проекта "Night City"</span>
                </div>
                <button className="p-2 -mr-2 text-zinc-400 hover:text-white">
                    <MoreHorizontal className="w-6 h-6" />
                </button>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col px-8 py-4 overflow-hidden">

                {/* View Switcher */}
                <div className="flex justify-center gap-6 mb-8">
                    <button onClick={() => setViewMode('visual')} className={`p-2 rounded-full transition ${viewMode === 'visual' ? 'bg-white/10 text-white' : 'text-zinc-600'}`}>
                        <Waves className="w-5 h-5" />
                    </button>
                    <button onClick={() => setViewMode('lyrics')} className={`p-2 rounded-full transition ${viewMode === 'lyrics' ? 'bg-white/10 text-white' : 'text-zinc-600'}`}>
                        <AlignLeft className="w-5 h-5" />
                    </button>
                    <button onClick={() => setViewMode('stems')} className={`p-2 rounded-full transition ${viewMode === 'stems' ? 'bg-white/10 text-white' : 'text-zinc-600'}`}>
                        <Sliders className="w-5 h-5" />
                    </button>
                </div>

                {/* Content Views */}
                <div className="flex-1 relative">

                    {/* VISUAL MODE */}
                    {viewMode === 'visual' && (
                        <div className="h-full flex flex-col items-center justify-center animate-fade-in">
                            <div className="w-64 h-64 rounded-3xl bg-gradient-to-br from-indigo-900 to-purple-900 shadow-[0_0_50px_rgba(79,70,229,0.3)] mb-8 flex items-center justify-center border border-white/10 relative overflow-hidden">
                                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=1000&auto=format&fit=crop')] bg-cover bg-center opacity-60 mix-blend-overlay"></div>
                                <Music4 className="w-20 h-20 text-white/80 relative z-10" />
                                {/* Visualizer Bars Overlay */}
                                <div className="absolute bottom-0 left-0 right-0 h-1/3 flex items-end justify-center gap-1 pb-4 px-4 opacity-50">
                                    {[...Array(12)].map((_, i) => (
                                        <div key={i} className="w-3 bg-white/80 wave-bar" style={{ animationDuration: `${0.6 + i * 0.1}s`, height: `${20 + Math.random() * 60}%` }}></div>
                                    ))}
                                </div>
                            </div>
                            <h2 className="text-2xl font-bold mb-1 text-center">Cyberpunk City Loop</h2>
                            <p className="text-zinc-400 text-sm mb-4">AI Agent • V3.0</p>
                        </div>
                    )}

                    {/* LYRICS MODE */}
                    {viewMode === 'lyrics' && (
                        <div className="h-full overflow-y-auto no-scrollbar py-4 animate-fade-in mask-image-gradient">
                            <div className="space-y-6 text-center">
                                {lyrics.map((line, idx) => (
                                    <div key={idx} className={`transition-all duration-500 cursor-pointer ${line.active ? 'scale-110 text-white blur-none font-semibold' : 'text-zinc-600 blur-[1px] hover:blur-none hover:text-zinc-400'}`}>
                                        <p className="text-xl leading-relaxed">{line.text}</p>
                                    </div>
                                ))}
                                <div className="h-20"></div> {/* Spacer */}
                            </div>
                        </div>
                    )}

                    {/* STEMS MODE */}
                    {viewMode === 'stems' && (
                        <div className="h-full flex flex-col justify-center animate-fade-in">
                            <h3 className="text-center text-zinc-400 text-xs uppercase tracking-widest mb-8">AI Stem Mixer</h3>
                            <StemSlider label="Ударные" icon={Drum} color="text-blue-400" />
                            <StemSlider label="Бас" icon={Waves} color="text-purple-400" />
                            <StemSlider label="Вокал" icon={Mic2} color="text-rose-400" />
                            <StemSlider label="Синтезаторы" icon={Wand2} color="text-emerald-400" />
                        </div>
                    )}
                </div>

                {/* Player Controls (Fixed at bottom) */}
                <div className="mt-6">
                    {/* Progress Bar */}
                    <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500 mb-2">
                        <span>0:22</span>
                        <span>2:45</span>
                    </div>
                    <div className="h-1 bg-zinc-800 rounded-full mb-8 group cursor-pointer relative">
                        <div className="absolute h-full bg-indigo-500 rounded-full" style={{ width: `${progress}%` }}></div>
                        <div className="absolute h-3 w-3 bg-white rounded-full shadow top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity" style={{ left: `${progress}%` }}></div>
                    </div>

                    {/* Buttons */}
                    <div className="flex items-center justify-between px-4 mb-8">
                        <button className="text-zinc-500 hover:text-white transition"><Shuffle className="w-5 h-5" /></button>
                        <button className="text-zinc-300 hover:text-white transition"><SkipBack className="w-7 h-7 fill-current" /></button>
                        <button
                            onClick={() => setIsPlaying(!isPlaying)}
                            className="w-16 h-16 bg-white rounded-full text-black flex items-center justify-center hover:scale-105 active:scale-95 transition shadow-[0_0_30px_rgba(255,255,255,0.2)]"
                        >
                            {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-1" />}
                        </button>
                        <button className="text-zinc-300 hover:text-white transition"><SkipForward className="w-7 h-7 fill-current" /></button>
                        <button className="text-zinc-500 hover:text-white transition"><Repeat className="w-5 h-5" /></button>
                    </div>

                    <div className="flex justify-between items-center px-4">
                        <button className="text-zinc-500 hover:text-rose-500 transition"><Heart className="w-5 h-5" /></button>
                        <div className="flex items-center gap-2 text-indigo-400 text-xs font-medium px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20">
                            <Sparkles className="w-3 h-3" />
                            <span>AI Mastering On</span>
                        </div>
                        <button className="text-zinc-500 hover:text-white transition"><Share2 className="w-5 h-5" /></button>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- Вкладка 4: Профиль (Обновленная) ---

const TabProfile = () => {
    const [activeTab, setActiveTab] = useState('tracks');

    const renderContent = () => {
        switch (activeTab) {
            case 'tracks':
                return (
                    <div className="space-y-2 animate-fade-in">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-zinc-900/40 border border-zinc-800">
                                <div className="w-10 h-10 rounded bg-zinc-800 flex items-center justify-center text-indigo-400">
                                    <Music4 className="w-5 h-5" />
                                </div>
                                <div className="flex-1">
                                    <h4 className="text-sm font-medium text-zinc-200">Neon Dreams v{i}</h4>
                                    <p className="text-[10px] text-zinc-500">128 BPM • 3:45</p>
                                </div>
                                <div className="text-xs text-zinc-500 font-mono">12K plays</div>
                            </div>
                        ))}
                    </div>
                );
            case 'albums':
                return (
                    <div className="grid grid-cols-2 gap-4 animate-fade-in">
                        {[1, 2].map((i) => (
                            <div key={i} className="bg-zinc-900/40 p-3 rounded-xl border border-zinc-800">
                                <div className="aspect-square bg-zinc-800 rounded-lg mb-3 relative overflow-hidden">
                                    <div className={`absolute inset-0 bg-gradient-to-br ${i === 1 ? 'from-purple-900 to-blue-900' : 'from-rose-900 to-orange-900'} opacity-60`}></div>
                                </div>
                                <h4 className="text-sm font-medium text-white">{i === 1 ? 'Synthetic Soul' : 'AI Resonance'}</h4>
                                <p className="text-[10px] text-zinc-500">2024 • EP</p>
                            </div>
                        ))}
                    </div>
                );
            case 'artists':
                return (
                    <div className="space-y-3 animate-fade-in">
                        <div className="flex items-center gap-4 p-3 bg-zinc-900/40 rounded-xl border border-zinc-800">
                            <div className="w-12 h-12 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold">AC</div>
                            <div>
                                <h4 className="text-sm font-medium text-white">Alex Creator</h4>
                                <p className="text-xs text-zinc-500">Main Artist</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4 p-3 bg-zinc-900/40 rounded-xl border border-zinc-800">
                            <div className="w-12 h-12 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 flex items-center justify-center text-white">
                                <Bot className="w-6 h-6" />
                            </div>
                            <div>
                                <h4 className="text-sm font-medium text-white">AI Co-Pilot</h4>
                                <p className="text-xs text-zinc-500">Collaborator</p>
                            </div>
                        </div>
                    </div>
                );
            default: return null;
        }
    };

    return (
        <div className="h-full flex flex-col px-6 pt-2 pb-32 overflow-y-auto no-scrollbar">
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-semibold text-white tracking-tight">Профиль</h1>
                <Settings2 className="w-6 h-6 text-zinc-400" />
            </div>

            <div className="flex flex-col items-center mb-8">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 p-1 mb-4 shadow-xl shadow-indigo-500/20 relative">
                    <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="Avatar" className="w-full h-full rounded-full bg-black object-cover" />
                    <div className="absolute bottom-0 right-0 w-6 h-6 bg-green-500 border-2 border-black rounded-full"></div>
                </div>
                <h2 className="text-xl font-bold text-white">Alex Creator</h2>
                <div className="flex gap-2 mt-1">
                    <span className="px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 text-[10px] font-medium border border-indigo-500/30">PRO</span>
                    <span className="px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-400 text-[10px] font-medium border border-zinc-700">Artist</span>
                </div>

                <div className="flex gap-8 mt-6 w-full justify-center border-b border-zinc-800 pb-6">
                    <div className="text-center">
                        <div className="text-xl font-bold text-white">12</div>
                        <div className="text-[10px] text-zinc-500 uppercase tracking-wide">Треков</div>
                    </div>
                    <div className="text-center">
                        <div className="text-xl font-bold text-white">2.4k</div>
                        <div className="text-[10px] text-zinc-500 uppercase tracking-wide">Слушателей</div>
                    </div>
                    <div className="text-center">
                        <div className="text-xl font-bold text-white">5</div>
                        <div className="text-[10px] text-zinc-500 uppercase tracking-wide">Агентов</div>
                    </div>
                </div>
            </div>

            {/* Profile Tabs */}
            <div className="flex p-1 bg-zinc-900/80 rounded-xl mb-6 sticky top-0 z-10 backdrop-blur-md border border-zinc-800">
                {['tracks', 'albums', 'artists'].map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`flex-1 py-2 text-xs font-medium rounded-lg transition-all ${activeTab === tab ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
                    >
                        {tab === 'tracks' && 'Треки'}
                        {tab === 'albums' && 'Альбомы'}
                        {tab === 'artists' && 'Артисты'}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <div className="flex-1 min-h-[200px]">
                {renderContent()}
            </div>
        </div>
    );
};

// --- Остальные компоненты (Студия, Создание, Библиотека - без изменений) ---

const ToolCard = ({ icon: Icon, colorClass, label, subLabel, delay }) => (
    <div className="glass-panel p-4 rounded-2xl active:scale-95 transition-transform duration-200 cursor-pointer animate-slide-up" style={{ animationDelay: `${delay}ms` }}>
        <div className="flex justify-between items-start mb-3">
            <div className={`p-2 rounded-lg bg-zinc-900/50 ${colorClass}`}>
                <Icon className="w-5 h-5" />
            </div>
            <ArrowRight className="w-4 h-4 text-zinc-600" />
        </div>
        <div>
            <div className={`text-[10px] font-mono font-bold mb-1 opacity-80 ${colorClass.replace('text-', 'text-')}`}>{label}</div>
            <h4 className="text-zinc-100 font-medium">{subLabel}</h4>
        </div>
    </div>
);

const TabStudio = () => (
    <div className="h-full overflow-y-auto pb-32 no-scrollbar">
        <div className="px-6 pt-2 pb-6">
            <div className="flex justify-between items-end mb-6">
                <div>
                    <h2 className="text-zinc-400 font-medium text-sm mb-1">Студия</h2>
                    <h1 className="text-white font-semibold text-2xl tracking-tight">Главная</h1>
                </div>
                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 p-[2px]">
                    <div className="w-full h-full rounded-full bg-zinc-900 flex items-center justify-center">
                        <User className="w-5 h-5 text-white" />
                    </div>
                </div>
            </div>

            {/* Быстрый старт */}
            <div className="glass-panel p-5 rounded-2xl mb-8 relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/20 to-purple-600/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative z-10 flex justify-between items-center">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
                            <span className="text-xs text-amber-400 font-medium uppercase tracking-wider">Новое</span>
                        </div>
                        <h3 className="text-lg font-medium text-white mb-1">Создать с AI</h3>
                        <p className="text-zinc-400 text-xs">От идеи до трека за 3 шага</p>
                    </div>
                    <button className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center shadow-lg shadow-white/20">
                        <Plus className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Сетка инструментов */}
            <h3 className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-4">Инструменты</h3>
            <div className="grid grid-cols-2 gap-3 mb-8">
                <ToolCard icon={Wand2} colorClass="text-indigo-400" label="TXT-2-AUDIO" subLabel="Генератор" delay={100} />
                <ToolCard icon={Layers} colorClass="text-emerald-400" label="STEMS" subLabel="Сплиттер" delay={200} />
                <ToolCard icon={Mic2} colorClass="text-rose-400" label="VOCALS" subLabel="Обработка" delay={300} />
                <ToolCard icon={Scissors} colorClass="text-amber-400" label="EDIT" subLabel="Редактор" delay={400} />
            </div>

            {/* Недавние */}
            <h3 className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-4">Недавние проекты</h3>
            <div className="space-y-2">
                <div className="flex items-center gap-4 p-3 rounded-xl bg-zinc-900/40 border border-zinc-800 hover:bg-zinc-800 transition">
                    <div className="w-12 h-12 rounded-lg bg-indigo-900/30 flex items-center justify-center text-indigo-400">
                        <Music4 className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                        <h4 className="text-sm font-medium text-zinc-200">Cyberpunk City Loop</h4>
                        <p className="text-xs text-zinc-500">128 BPM • F Minor</p>
                    </div>
                    <MoreHorizontal className="w-4 h-4 text-zinc-600" />
                </div>
                <div className="flex items-center gap-4 p-3 rounded-xl bg-zinc-900/40 border border-zinc-800 hover:bg-zinc-800 transition">
                    <div className="w-12 h-12 rounded-lg bg-rose-900/30 flex items-center justify-center text-rose-400">
                        <Mic className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                        <h4 className="text-sm font-medium text-zinc-200">Vocal Session #4</h4>
                        <p className="text-xs text-zinc-500">Processing complete</p>
                    </div>
                    <Check className="w-4 h-4 text-green-500" />
                </div>
            </div>
        </div>
    </div>
);

// --- Вкладка 2: Создание Проекта (Wizard) ---

const TabCreate = () => {
    const [step, setStep] = useState('concept'); // concept, details, result
    const [isGenerating, setIsGenerating] = useState(false);
    const [conceptText, setConceptText] = useState('');

    const handleGenerate = () => {
        if (!conceptText) return;
        setIsGenerating(true);
        setTimeout(() => {
            setIsGenerating(false);
            setStep('details');
        }, 2500);
    };

    const handleFinalize = () => {
        setIsGenerating(true);
        setTimeout(() => {
            setIsGenerating(false);
            setStep('result');
        }, 2500);
    };

    return (
        <div className="h-full flex flex-col px-6 pt-2 pb-32 relative">
            {/* Header */}
            <div className="mb-6">
                <h2 className="text-zinc-400 font-medium text-sm mb-1">Мастерская</h2>
                <h1 className="text-white font-semibold text-2xl tracking-tight">Новый Проект</h1>
            </div>

            {/* Progress Steps */}
            <div className="flex items-center gap-2 mb-8">
                <div className={`h-1 flex-1 rounded-full transition-colors ${step === 'concept' ? 'bg-indigo-500' : 'bg-indigo-500'}`}></div>
                <div className={`h-1 flex-1 rounded-full transition-colors ${step === 'details' || step === 'result' ? 'bg-indigo-500' : 'bg-zinc-800'}`}></div>
                <div className={`h-1 flex-1 rounded-full transition-colors ${step === 'result' ? 'bg-indigo-500' : 'bg-zinc-800'}`}></div>
            </div>

            {isGenerating ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center animate-fade-in">
                    <div className="relative w-24 h-24 mb-6">
                        <div className="absolute inset-0 rounded-full border-t-2 border-indigo-500 animate-spin"></div>
                        <div className="absolute inset-2 rounded-full border-r-2 border-purple-500 animate-spin reverse"></div>
                        <Bot className="absolute inset-0 m-auto w-8 h-8 text-white animate-pulse" />
                    </div>
                    <h3 className="text-lg font-medium text-white mb-2">AI Агент думает...</h3>
                    <p className="text-zinc-500 text-sm">Анализируем жанровые паттерны</p>
                </div>
            ) : (
                <>
                    {step === 'concept' && (
                        <div className="flex-1 animate-slide-up-enter">
                            <label className="block text-sm font-medium text-zinc-300 mb-2">Опишите идею</label>
                            <textarea
                                className="w-full h-40 bg-zinc-900 border border-zinc-700 rounded-xl p-4 text-white placeholder-zinc-600 focus:outline-none focus:border-indigo-500 transition resize-none mb-6"
                                placeholder="Например: Мрачный синтвейв в стиле 80-х с глубоким басом и женским вокалом про ночной город..."
                                value={conceptText}
                                onChange={(e) => setConceptText(e.target.value)}
                            />

                            <div className="flex gap-3 mb-6 overflow-x-auto no-scrollbar">
                                {['Lo-Fi', 'Trap', 'Techno', 'Ambient'].map(tag => (
                                    <button key={tag} onClick={() => setConceptText(prev => prev + ' ' + tag)} className="px-4 py-2 rounded-full bg-zinc-800 border border-zinc-700 text-xs text-zinc-300 hover:bg-zinc-700 whitespace-nowrap">
                                        + {tag}
                                    </button>
                                ))}
                            </div>

                            <button
                                onClick={handleGenerate}
                                disabled={!conceptText}
                                className="w-full py-4 bg-white text-black font-bold rounded-xl shadow-lg shadow-white/10 hover:scale-[1.02] active:scale-95 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                <Sparkles className="w-5 h-5" />
                                Сгенерировать концепцию
                            </button>
                        </div>
                    )}

                    {step === 'details' && (
                        <div className="flex-1 animate-slide-up-enter flex flex-col">
                            <div className="glass-panel p-4 rounded-xl mb-4 border-l-4 border-indigo-500">
                                <h3 className="text-zinc-400 text-xs uppercase tracking-wide mb-1">Концепция</h3>
                                <p className="text-white text-sm line-clamp-2 italic">"{conceptText}"</p>
                            </div>

                            <div className="bg-zinc-900/50 rounded-xl p-4 flex-1 mb-6 border border-zinc-800">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="text-white font-medium flex items-center gap-2"><ListMusic className="w-4 h-4 text-indigo-400" /> Структура трека</h3>
                                    <span className="text-xs text-green-500 font-mono">AI Suggestion</span>
                                </div>
                                <ul className="space-y-3">
                                    <li className="flex justify-between text-sm text-zinc-300 border-b border-zinc-800 pb-2">
                                        <span>0:00 - 0:30</span> <span className="text-zinc-500">Intro / Atmosphere</span>
                                    </li>
                                    <li className="flex justify-between text-sm text-zinc-300 border-b border-zinc-800 pb-2">
                                        <span>0:30 - 1:15</span> <span className="text-zinc-500">Verse 1 (Synth lead)</span>
                                    </li>
                                    <li className="flex justify-between text-sm text-zinc-300 border-b border-zinc-800 pb-2">
                                        <span>1:15 - 2:00</span> <span className="text-indigo-400 font-medium">Chorus (Hook)</span>
                                    </li>
                                    <li className="flex justify-between text-sm text-zinc-300 pb-2">
                                        <span>2:00 - 2:45</span> <span className="text-zinc-500">Bridge / Solo</span>
                                    </li>
                                </ul>

                                <div className="mt-6">
                                    <h3 className="text-white font-medium flex items-center gap-2 mb-2"><FileText className="w-4 h-4 text-rose-400" /> Генерация текста</h3>
                                    <div className="p-3 bg-black/40 rounded-lg text-zinc-400 text-xs font-mono leading-relaxed">
                                        [Verse 1]<br />
                                        Neon lights reflecting on the rain...<br />
                                        Lost inside this digital domain...
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={handleFinalize}
                                className="w-full py-4 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-500 active:scale-95 transition flex items-center justify-center gap-2"
                            >
                                <Layers className="w-5 h-5" />
                                Создать Проект
                            </button>
                        </div>
                    )}

                    {step === 'result' && (
                        <div className="flex-1 animate-slide-up-enter flex flex-col items-center justify-center">
                            <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mb-6 text-green-500 animate-pulse-glow">
                                <Check className="w-10 h-10" />
                            </div>
                            <h2 className="text-2xl font-bold text-white mb-2">Проект готов!</h2>
                            <p className="text-zinc-400 text-center mb-8">Все стемы, текст и MIDI файлы сгенерированы и добавлены в библиотеку.</p>

                            <div className="flex gap-4 w-full">
                                <button onClick={() => setStep('concept')} className="flex-1 py-3 bg-zinc-800 rounded-xl text-white font-medium">В меню</button>
                                <button className="flex-1 py-3 bg-white text-black rounded-xl font-bold">Открыть</button>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

// --- Вкладка 3: Библиотека ---

const TabLibrary = () => (
    <div className="h-full flex flex-col px-6 pt-2 pb-32">
        <div className="mb-6">
            <h2 className="text-zinc-400 font-medium text-sm mb-1">Ваши файлы</h2>
            <h1 className="text-white font-semibold text-2xl tracking-tight">Библиотека</h1>
        </div>

        {/* Categories */}
        <div className="flex gap-3 mb-6 overflow-x-auto no-scrollbar pb-2">
            <button className="px-4 py-2 bg-white text-black rounded-full text-xs font-bold">Все</button>
            <button className="px-4 py-2 bg-zinc-900 border border-zinc-800 text-zinc-400 rounded-full text-xs">Проекты</button>
            <button className="px-4 py-2 bg-zinc-900 border border-zinc-800 text-zinc-400 rounded-full text-xs">Стемы</button>
            <button className="px-4 py-2 bg-zinc-900 border border-zinc-800 text-zinc-400 rounded-full text-xs">Избранное</button>
        </div>

        <div className="space-y-3 overflow-y-auto no-scrollbar">
            {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center gap-4 p-3 rounded-xl bg-zinc-900/20 border border-zinc-800/50 hover:bg-zinc-900 transition cursor-pointer group">
                    <div className="w-10 h-10 rounded bg-zinc-800 flex items-center justify-center group-hover:bg-indigo-900/30 transition-colors">
                        {i % 2 === 0 ? <Music4 className="w-5 h-5 text-zinc-500 group-hover:text-indigo-400" /> : <Mic className="w-5 h-5 text-zinc-500 group-hover:text-rose-400" />}
                    </div>
                    <div className="flex-1">
                        <h4 className="text-sm font-medium text-zinc-200">Generated_Idea_0{i}.wav</h4>
                        <p className="text-[10px] text-zinc-500">24 MB • 2 мин назад</p>
                    </div>
                    <button className="p-2 rounded-full hover:bg-zinc-800">
                        <Play className="w-4 h-4 text-zinc-400 fill-current" />
                    </button>
                </div>
            ))}
        </div>
    </div>
);

// --- Основной Макет ---

const App = () => {
    const [isOnboarding, setIsOnboarding] = useState(false); // Skip onboarding for dev
    const [activeTab, setActiveTab] = useState('studio');
    const [isPlayerFullScreen, setIsPlayerFullScreen] = useState(false);

    // Мини Плеер
    const MiniPlayer = () => (
        <div
            onClick={() => setIsPlayerFullScreen(true)}
            className="absolute bottom-[104px] left-4 right-4 h-14 bg-zinc-900/95 backdrop-blur-xl border border-zinc-800 rounded-xl flex items-center px-3 gap-3 shadow-[0_10px_30px_rgba(0,0,0,0.5)] z-30 cursor-pointer hover:scale-[1.02] transition-transform"
        >
            <div className="w-10 h-10 bg-zinc-800 rounded-lg flex items-center justify-center overflow-hidden relative">
                <div className="absolute inset-0 bg-indigo-600/20 animate-pulse"></div>
                <Music4 className="w-5 h-5 text-indigo-400 relative z-10" />
            </div>
            <div className="flex-1 overflow-hidden">
                <div className="text-xs text-white font-medium truncate">Cyberpunk City Loop_v2</div>
                <div className="text-[10px] text-zinc-500 truncate">AI Agent • Playing</div>
            </div>
            <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                <button className="p-1.5 text-white hover:text-indigo-400"><SkipBack className="w-4 h-4 fill-current" /></button>
                <button className="p-1.5 text-white hover:text-indigo-400"><Pause className="w-4 h-4 fill-current" /></button>
                <button className="p-1.5 text-white hover:text-indigo-400"><SkipForward className="w-4 h-4 fill-current" /></button>
            </div>
            {/* Progress bar line */}
            <div className="absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-indigo-500 to-purple-500 w-1/3"></div>
        </div>
    );

    const NavButton = ({ id, icon: Icon, label }) => (
        <button
            onClick={() => setActiveTab(id)}
            className={`flex flex-col items-center gap-1 p-2 transition duration-300 flex-1 ${activeTab === id ? 'text-indigo-400 scale-105' : 'text-zinc-600 hover:text-zinc-300'
                }`}
        >
            <Icon className="w-6 h-6" strokeWidth={activeTab === id ? 2.5 : 2} />
            <span className="text-[10px] font-medium">{label}</span>
        </button>
    );

    return (
        <div className="min-h-screen flex items-center justify-center bg-zinc-950 p-8 overflow-hidden relative">
            <GlobalStyles />

            {/* Background Ambient */}
            <div className="fixed inset-0 pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-indigo-900/20 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-rose-900/10 rounded-full blur-[120px]" />
            </div>

            {/* Mobile Frame Container */}
            <div className="relative w-[400px] h-[850px] bg-black rounded-[50px] shadow-[0_0_60px_rgba(0,0,0,0.5)] border-[8px] border-zinc-900 overflow-hidden z-10 ring-1 ring-zinc-800 flex flex-col">

                <StatusBar />

                {/* Main Content Area */}
                <div className="flex-1 relative bg-gradient-to-b from-black via-zinc-900/20 to-black overflow-hidden">
                    {activeTab === 'studio' && <TabStudio />}
                    {activeTab === 'create' && <TabCreate />}
                    {activeTab === 'library' && <TabLibrary />}
                    {activeTab === 'profile' && <TabProfile />}

                    {/* Full Screen Player Overlay */}
                    {isPlayerFullScreen && (
                        <FullScreenPlayer onClose={() => setIsPlayerFullScreen(false)} />
                    )}
                </div>

                {/* Floating Mini Player (only if not full screen) */}
                {!isPlayerFullScreen && <MiniPlayer />}

                {/* Bottom Navigation Bar */}
                <div className="bg-black/90 backdrop-blur-xl border-t border-white/5 pb-8 pt-4 z-40 relative">
                    <div className="flex justify-around items-center px-2">
                        <NavButton id="studio" icon={LayoutGrid} label="Студия" />
                        <NavButton id="create" icon={Plus} label="Создать" />
                        <NavButton id="library" icon={Disc} label="Библиотека" />
                        <NavButton id="profile" icon={User} label="Профиль" />
                    </div>
                    {/* Home Indicator */}
                    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-32 h-1 bg-zinc-800 rounded-full opacity-50"></div>
                </div>

            </div>
        </div>
    );
};

export default App;